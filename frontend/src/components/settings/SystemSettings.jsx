import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getSettings, updateSettings } from "../../api/settings";

import {
  Save,
  Globe,
  Building2,
  Calendar,
  Clock,
  MonitorSmartphone,
} from "lucide-react";

const SystemSettings = () => {
  const { t, i18n } = useTranslation();
  const [settings, setSettings] = useState({
    systemName: "Leadership Development Institute",
    organization: "LDI",
    language: "English",
    timezone: "Africa/Cairo",
    dateFormat: "DD/MM/YYYY",
    maintenanceMode: false,
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await getSettings();
      if (res) {
        setSettings({
          systemName: res.systemName || "",
          organization: res.organization || "",
          language: res.language || "English",
          timezone: res.timezone || "Africa/Cairo",
          dateFormat: res.dateFormat || "DD/MM/YYYY",
          maintenanceMode: res.maintenanceMode || false,
        });
      }
    } catch (err) {
      console.error("Failed to load system settings", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field === "language") {
      if (value === "English") {
        i18n.changeLanguage("en");
      } else if (value === "Arabic") {
        i18n.changeLanguage("ar");
      }
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateSettings(settings);
      alert(t("system_settings_saved_success"));
    } catch (err) {
      console.error("Failed to save settings", err);
      alert(t("system_settings_save_failed"));
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid var(--border-color)",
    background: "var(--bg-main)",
    color: "var(--text-primary)",
    marginTop: "6px",
  };

  if (loading) {
    return <div style={{ padding: "20px" }}>{t("system_settings_loading")}</div>;
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "20px",
      }}
    >
      {/* System Name */}
      <div>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: "600",
            color: "var(--text-primary)"
          }}
        >
          <Building2 size={18} />
          {t("system_name")}
        </label>

        <input
          style={inputStyle}
          value={settings.systemName}
          onChange={(e) =>
            handleChange("systemName", e.target.value)
          }
        />
      </div>

      {/* Organization */}
      <div>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: "600",
            color: "var(--text-primary)"
          }}
        >
          <MonitorSmartphone size={18} />
          {t("organization")}
        </label>

        <input
          style={inputStyle}
          value={settings.organization}
          onChange={(e) =>
            handleChange("organization", e.target.value)
          }
        />
      </div>

      {/* Language */}
      <div>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: "600",
            color: "var(--text-primary)"
          }}
        >
          <Globe size={18} />
          {t("language")}
        </label>

        <select
          style={inputStyle}
          value={settings.language}
          onChange={(e) =>
            handleChange("language", e.target.value)
          }
        >
          <option>English</option>
          <option>Arabic</option>
        </select>
      </div>

      {/* Time Zone */}
      <div>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: "600",
            color: "var(--text-primary)"
          }}
        >
          <Clock size={18} />
          {t("timezone")}
        </label>

        <select
          style={inputStyle}
          value={settings.timezone}
          onChange={(e) =>
            handleChange("timezone", e.target.value)
          }
        >
          <option>Africa/Cairo</option>
          <option>UTC</option>
          <option>Europe/London</option>
          <option>America/New_York</option>
        </select>
      </div>

      {/* Date Format */}
      <div>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: "600",
            color: "var(--text-primary)"
          }}
        >
          <Calendar size={18} />
          {t("date_format")}
        </label>

        <select
          style={inputStyle}
          value={settings.dateFormat}
          onChange={(e) =>
            handleChange("dateFormat", e.target.value)
          }
        >
          <option>DD/MM/YYYY</option>
          <option>MM/DD/YYYY</option>
          <option>YYYY-MM-DD</option>
        </select>
      </div>

      {/* Maintenance */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          border: "1px solid var(--border-color)",
          borderRadius: "10px",
          padding: "15px",
        }}
      >
        <div>
          <strong style={{ color: "var(--text-primary)" }}>{t("maintenance_mode")}</strong>

          <p
            style={{
              marginTop: "5px",
              color: "gray",
              fontSize: "13px",
            }}
          >
            {t("maintenance_description")}
          </p>
        </div>

        <input
          type="checkbox"
          checked={settings.maintenanceMode}
          onChange={(e) =>
            handleChange("maintenanceMode", e.target.checked)
          }
          style={{
            width: "20px",
            height: "20px",
            cursor: "pointer"
          }}
        />
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "10px",
          padding: "12px",
          border: "none",
          borderRadius: "8px",
          background: saving ? "#60a5fa" : "#2563eb",
          color: "white",
          fontWeight: "600",
          cursor: saving ? "not-allowed" : "pointer",
        }}
      >
        <Save size={18} />
        {saving ? t("saving") : t("save_system_settings")}
      </button>
    </div>
  );
};

export default SystemSettings;