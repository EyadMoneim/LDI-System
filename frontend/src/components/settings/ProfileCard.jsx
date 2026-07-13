import React, { useEffect, useState } from "react";
import { Key, X, ChevronDown } from "lucide-react";
import { getRoles, changeRolePassword } from "../../api/settings";
import { useTranslation } from "react-i18next";

const ProfileCard = () => {
  const { t } = useTranslation();
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordData, setPasswordData] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      setLoading(true);
      const res = await getRoles();
      setRoles(res || []);
    } catch (err) {
      console.error("Failed to load roles", err);
    } finally {
      setLoading(false);
    }
  };

  const openPasswordModal = () => {
    setPasswordError("");
    setPasswordSuccess("");
    setPasswordData({ newPassword: "", confirmPassword: "" });
    setSelectedRole("");
    setIsPasswordModalOpen(true);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!selectedRole) {
      setPasswordError(t("profile_select_role_error"));
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError(t("profile_password_mismatch"));
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError(t("profile_password_short"));
      return;
    }

    try {
      await changeRolePassword(selectedRole, passwordData.newPassword);
      setPasswordSuccess(t("profile_password_success", { role: selectedRole }));
      setPasswordData({ newPassword: "", confirmPassword: "" });
      setTimeout(() => {
        setIsPasswordModalOpen(false);
        setPasswordSuccess("");
      }, 2500);
    } catch (err) {
      setPasswordError(err?.response?.data?.message || err.message || t("profile_password_fail"));
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    background: "var(--bg-primary)",
    color: "var(--text-primary)",
    marginTop: "5px",
    marginBottom: "15px",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  };

  const labelStyle = {
    fontWeight: "600",
    fontSize: "14px",
    color: "var(--text-secondary)",
    display: "block",
  };

  return (
    <div>
      <button
        onClick={openPasswordModal}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          width: "100%",
          padding: "14px 20px",
          border: "1px solid var(--border-color)",
          background: "var(--bg-primary)",
          borderRadius: "10px",
          cursor: "pointer",
          color: "var(--text-primary)",
          fontWeight: "600",
          fontSize: "15px",
          transition: "all 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "#2563eb";
          e.currentTarget.style.background = "#2563eb10";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "var(--border-color)";
          e.currentTarget.style.background = "var(--bg-primary)";
        }}
      >
        <Key size={20} style={{ color: "#2563eb" }} />
        {t("profile_change_role_password")}
      </button>

      {/* Password Modal */}
      {isPasswordModalOpen && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1000
        }}>
          <div style={{
            background: "var(--bg-panel)",
            padding: "30px",
            borderRadius: "12px",
            width: "420px",
            maxWidth: "90%",
            boxShadow: "0 8px 30px rgba(0,0,0,0.15)",
            position: "relative"
          }}>
            <button
              onClick={() => setIsPasswordModalOpen(false)}
              style={{
                position: "absolute",
                top: "15px",
                right: "15px",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "var(--text-secondary)"
              }}
            >
              <X size={20} />
            </button>
            <h3 style={{ marginTop: 0, marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
              <Key size={20} style={{ color: "#2563eb" }} />
              {t("profile_change_role_password")}
            </h3>

            {passwordError && <div style={{ color: "#dc2626", marginBottom: "15px", fontSize: "14px", padding: "10px", background: "#dc262610", borderRadius: "8px" }}>{passwordError}</div>}
            {passwordSuccess && <div style={{ color: "#16a34a", marginBottom: "15px", fontSize: "14px", padding: "10px", background: "#16a34a10", borderRadius: "8px" }}>{passwordSuccess}</div>}

            <form onSubmit={handleChangePassword}>
              <div style={{ marginBottom: "15px" }}>
                <label style={labelStyle}>{t("profile_select_role")}</label>
                <div style={{ position: "relative" }}>
                  <select
                    style={{
                      ...inputStyle,
                      appearance: "none",
                      paddingRight: "35px",
                      cursor: "pointer",
                    }}
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    required
                  >
                    <option value="">{t("profile_choose_role")}</option>
                    {roles.map((role) => (
                      <option key={role.name} value={role.name}>
                        {role.displayName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                    color: "var(--text-secondary)"
                  }} />
                </div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label style={labelStyle}>{t("profile_new_password")}</label>
                <input
                  type="password"
                  style={inputStyle}
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  placeholder={t("profile_new_password_placeholder")}
                  required
                />
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={labelStyle}>{t("profile_confirm_password")}</label>
                <input
                  type="password"
                  style={inputStyle}
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  placeholder={t("profile_confirm_password_placeholder")}
                  required
                />
              </div>
              <button
                type="submit"
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "none",
                  background: "#2563eb",
                  color: "white",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "15px",
                }}
              >
                {t("profile_change_password_btn")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileCard;