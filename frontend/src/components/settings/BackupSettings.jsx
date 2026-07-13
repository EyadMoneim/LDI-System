import React, { useState, useEffect } from "react";
import {
  Download,
  Upload,
  RefreshCw,
  Clock,
  HardDrive,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import api from "../../api/axios";
import { useTranslation } from 'react-i18next';

const BackupSettings = () => {
  const { t } = useTranslation();
  const [autoBackup, setAutoBackup] = useState(true);
  const [loading, setLoading] = useState(true);
  const [backupStatus, setBackupStatus] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success'|'error', text: '...' }

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      setLoading(true);
      const res = await api.get("/settings/backup/status");
      if (res.data?.data) {
        setBackupStatus(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load backup status", err);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleManualBackup = async () => {
    setActionLoading(true);
    setMessage(null);
    try {
      const response = await api.post("/settings/backup/create", null, {
        responseType: "blob",
      });

      // Download the file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;

      // Extract filename from Content-Disposition header
      const disposition = response.headers["content-disposition"];
      let filename = "ldi_backup.json";
      if (disposition) {
        const match = disposition.match(/filename="?([^"]+)"?/);
        if (match) filename = match[1];
      }

      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      showMessage("success", t("backup_success_msg", { filename }));
      await loadStatus(); // Refresh status
    } catch (err) {
      console.error("Backup failed", err);
      showMessage("error", t("backup_create_fail_msg"));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      setActionLoading(true);
      setMessage(null);

      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await api.post("/settings/backup/restore", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (res.data?.success) {
          const result = res.data.data;
          showMessage(
            "success",
            t("backup_verify_success_msg", { createdAt: result.createdAt, counts: JSON.stringify(result.recordCounts) })
          );
        } else {
          showMessage("error", res.data?.message || t("backup_verify_fail_msg"));
        }
      } catch (err) {
        console.error("Restore failed", err);
        showMessage("error", err.response?.data?.message || t("backup_verify_file_fail_msg"));
      } finally {
        setActionLoading(false);
      }
    };
    input.click();
  };

  if (loading) {
    return <div style={{ padding: "20px", display: "flex", alignItems: "center", gap: "8px" }}><Loader2 size={18} className="spin" /> {t("backup_loading_settings")}</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* Message Banner */}
      {message && (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "14px",
            fontWeight: "500",
            backgroundColor: message.type === "success" ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
            color: message.type === "success" ? "#10b981" : "#ef4444",
            border: `1px solid ${message.type === "success" ? "rgba(16, 185, 129, 0.3)" : "rgba(239, 68, 68, 0.3)"}`,
          }}
        >
          {message.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {message.text}
        </div>
      )}

      {/* Last Backup */}
      <div style={{ padding: "15px", border: "1px solid var(--border-color)", borderRadius: "10px", background: "var(--bg-primary)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
          <Clock size={18} color="#2563eb" />
          <strong style={{ color: "var(--text-primary)" }}>{t("backup_last")}</strong>
        </div>
        <p style={{ margin: 0, color: "var(--text-secondary)" }}>
          {backupStatus?.lastBackupTime
            ? new Date(backupStatus.lastBackupTime).toLocaleString()
            : t("backup_none_found")}
        </p>
      </div>

      {/* Backup Size */}
      <div style={{ padding: "15px", border: "1px solid var(--border-color)", borderRadius: "10px", background: "var(--bg-primary)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
          <HardDrive size={18} color="#16a34a" />
          <strong style={{ color: "var(--text-primary)" }}>{t("backup_size")}</strong>
        </div>
        <p style={{ margin: 0, color: "var(--text-secondary)" }}>
          {backupStatus?.lastBackupSize || t("backup_na")}
        </p>
      </div>

      {/* Current Record Counts */}
      {backupStatus?.currentCounts && (
        <div style={{ padding: "15px", border: "1px solid var(--border-color)", borderRadius: "10px", background: "var(--bg-primary)" }}>
          <strong style={{ color: "var(--text-primary)", display: "block", marginBottom: "10px" }}>{t("backup_current_records")}</strong>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", fontSize: "13px", color: "var(--text-secondary)" }}>
            {Object.entries(backupStatus.currentCounts).map(([key, val]) => (
              <div key={key} style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ textTransform: "capitalize" }}>{key}</span>
                <span style={{ fontWeight: "600", color: "var(--text-primary)" }}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Buttons */}
      <button onClick={handleManualBackup} disabled={actionLoading} style={primaryButton}>
        {actionLoading ? <Loader2 size={18} className="spin" /> : <Download size={18} />}
        {actionLoading ? t("backup_creating") : t("backup_create")}
      </button>

      <button onClick={handleRestore} disabled={actionLoading} style={secondaryButton}>
        <Upload size={18} />
        {t("backup_verify_restore")}
      </button>

      <button onClick={loadStatus} disabled={actionLoading} style={secondaryButton}>
        <RefreshCw size={18} />
        {t("backup_refresh")}
      </button>
    </div>
  );
};

const primaryButton = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "10px",
  padding: "12px",
  border: "none",
  borderRadius: "8px",
  background: "#2563eb",
  color: "white",
  cursor: "pointer",
  fontWeight: "600",
};

const secondaryButton = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "10px",
  padding: "12px",
  border: "1px solid var(--border-color)",
  borderRadius: "8px",
  background: "transparent",
  color: "var(--text-primary)",
  cursor: "pointer",
  fontWeight: "600",
};

export default BackupSettings;