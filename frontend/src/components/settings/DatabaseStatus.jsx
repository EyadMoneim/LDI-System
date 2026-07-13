import React, { useState, useEffect } from "react";
import {
  Database,
  Server,
  HardDrive,
  Activity,
  CheckCircle,
  XCircle,
  RefreshCw
} from "lucide-react";
import { getDatabaseStatus, testDatabaseConnection } from "../../api/settings";
import { useTranslation } from "react-i18next";

const DatabaseStatus = () => {
  const { t } = useTranslation();
  const [dbStatus, setDbStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      setLoading(true);
      const res = await getDatabaseStatus();
      setDbStatus(res);
    } catch (err) {
      console.error("Failed to load db status", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      setTesting(true);
      const res = await testDatabaseConnection();
      setDbStatus(res);
      alert(t("db_test_success"));
    } catch (err) {
      console.error("Failed database test", err);
      alert(t("db_test_fail"));
    } finally {
      setTesting(false);
    }
  };

  if (loading || !dbStatus) {
    return <div style={{ padding: "20px", display: "flex", alignItems: "center", gap: "10px" }}><RefreshCw className="animate-spin" /> {t("db_loading_status")}</div>;
  }

  const isConnected = dbStatus.connectionStatus === "Connected";

  const info = [
    {
      icon: isConnected ? <CheckCircle size={20} color="#22c55e" /> : <XCircle size={20} color="#dc2626" />,
      label: t("db_conn_status"),
      value: dbStatus.connectionStatus,
    },
    {
      icon: <Database size={20} color="#2563eb" />,
      label: t("db_database"),
      value: dbStatus.databaseType,
    },
    {
      icon: <Server size={20} color="#9333ea" />,
      label: t("db_host"),
      value: dbStatus.host,
    },
    {
      icon: <Activity size={20} color="#ea580c" />,
      label: t("db_port"),
      value: dbStatus.port,
    },
    {
      icon: <HardDrive size={20} color="#0f766e" />,
      label: t("db_storage_info"),
      value: dbStatus.storageInfo,
    },
  ];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "18px",
      }}
    >
      {info.map((item, index) => (
        <div
          key={index}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px",
            border: "1px solid var(--border-color)",
            borderRadius: "8px",
            background: "var(--bg-primary)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            {item.icon}

            <span
              style={{
                fontWeight: "500",
                color: "var(--text-primary)"
              }}
            >
              {item.label}
            </span>
          </div>

          <strong style={{ color: "var(--text-primary)" }}>{item.value}</strong>
        </div>
      ))}

      <button
        onClick={handleTestConnection}
        disabled={testing}
        style={{
          marginTop: "10px",
          background: testing ? "#60a5fa" : "#2563eb",
          color: "white",
          border: "none",
          borderRadius: "8px",
          padding: "12px",
          cursor: testing ? "wait" : "pointer",
          fontWeight: "600",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "8px"
        }}
      >
        {testing && <RefreshCw size={16} className="animate-spin" />}
        {testing ? t("db_testing_conn") : t("db_test_conn_btn")}
      </button>
    </div>
  );
};

export default DatabaseStatus;