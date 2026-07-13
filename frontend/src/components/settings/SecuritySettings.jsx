import React, { useState, useEffect } from "react";
import { getSettings, updateSettings } from "../../api/settings";
import { useTranslation } from "react-i18next";

const SecuritySettings = () => {
  const { t } = useTranslation();
  const [settings, setSettings] = useState({
    strongPasswords: true,
    twoFactorAuth: false,
    passwordResetAllowed: true,
    loginLogs: true,
    accountLock: true,
    maintenanceMode: false,
    sessionTimeout: 30,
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
          strongPasswords: res.strongPasswords ?? true,
          twoFactorAuth: res.twoFactorAuth ?? false,
          passwordResetAllowed: res.passwordResetAllowed ?? true,
          loginLogs: res.loginLogs ?? true,
          accountLock: res.accountLock ?? true,
          maintenanceMode: res.maintenanceMode ?? false,
          sessionTimeout: res.sessionTimeout ?? 30,
        });
      }
    } catch (err) {
      console.error("Failed to load security settings", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key) => {
    setSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  const handleTimeoutChange = (e) => {
    setSettings({
      ...settings,
      sessionTimeout: parseInt(e.target.value, 10),
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateSettings(settings);
      alert(t("sec_save_success"));
    } catch (err) {
      console.error("Failed to save security settings", err);
      alert(t("sec_save_fail"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: "20px" }}>{t("sec_loading")}</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>

      <SettingSwitch
        label={t("sec_strong_passwords")}
        checked={settings.strongPasswords}
        onChange={() => handleToggle("strongPasswords")}
      />

      <SettingSwitch
        label={t("sec_2fa")}
        checked={settings.twoFactorAuth}
        onChange={() => {
           alert(t("sec_2fa_unsupported"));
        }}
      />

      <SettingSwitch
        label={t("sec_password_reset")}
        checked={settings.passwordResetAllowed}
        onChange={() => handleToggle("passwordResetAllowed")}
      />

      <SettingSwitch
        label={t("sec_login_history")}
        checked={settings.loginLogs}
        onChange={() => handleToggle("loginLogs")}
      />

      <SettingSwitch
        label={t("sec_lock_account")}
        checked={settings.accountLock}
        onChange={() => handleToggle("accountLock")}
      />

      <SettingSwitch
        label={t("maintenance_mode")}
        checked={settings.maintenanceMode}
        onChange={() => handleToggle("maintenanceMode")}
      />

      <div>
        <label
          style={{
            fontWeight: "600",
            display: "block",
            marginBottom: "8px",
          }}
        >
          {t("sec_session_timeout")}
        </label>

        <select
          value={settings.sessionTimeout}
          onChange={handleTimeoutChange}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "8px",
            border: "1px solid var(--border-color)",
            background: "var(--bg-main)",
            color: "var(--text-primary)",
          }}
        >
          <option value={15}>{t("sec_15_min")}</option>
          <option value={30}>{t("sec_30_min")}</option>
          <option value={60}>{t("sec_1_hour")}</option>
          <option value={120}>{t("sec_2_hours")}</option>
        </select>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          marginTop: "15px",
          background: saving ? "#60a5fa" : "#2563eb",
          color: "white",
          border: "none",
          padding: "12px",
          borderRadius: "8px",
          cursor: saving ? "not-allowed" : "pointer",
          fontWeight: "600",
        }}
      >
        {saving ? t("saving") : t("sec_save_btn")}
      </button>

    </div>
  );
};

const SettingSwitch = ({ label, checked, onChange }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <span style={{ color: "var(--text-primary)" }}>{label}</span>

    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      style={{
        width: "20px",
        height: "20px",
        cursor: "pointer",
      }}
    />
  </div>
);

export default SecuritySettings;