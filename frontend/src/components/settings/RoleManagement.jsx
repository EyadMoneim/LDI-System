import React, { useState, useEffect } from "react";
import {
  Shield,
  Pencil,
  Trash2,
  Plus,
  Search,
  Info,
  X
} from "lucide-react";
import { getRoles, createRole, updateRole, deleteRole } from "../../api/settings";
import { useTranslation } from "react-i18next";

const RoleManagement = () => {
  const { t } = useTranslation();
  const [roles, setRoles] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    displayName: "",
    color: "#2563eb",
  });
  const [modalSaving, setModalSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      setLoading(true);
      const res = await getRoles();
      setRoles(res || []);
    } catch (error) {
      console.error("Failed to load roles", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingRole(null);
    setFormData({ name: "", displayName: "", color: "#2563eb" });
    setModalError("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (role) => {
    setEditingRole(role);
    setFormData({
      name: role.name,
      displayName: role.displayName,
      color: role.color,
    });
    setModalError("");
    setIsModalOpen(true);
  };

  const handleDeleteRole = async (role) => {
    if (role.isSystem) {
      alert(t("role_sys_delete_fail"));
      return;
    }
    
    if (role.usersCount > 0) {
      alert(t("role_delete_assigned_fail"));
      return;
    }

    if (window.confirm(t("role_delete_confirm", { displayName: role.displayName }))) {
      try {
        await deleteRole(role.name);
        setRoles(roles.filter(r => r.name !== role.name));
      } catch (err) {
        alert(err.message || t("role_delete_failed"));
      }
    }
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    setModalError("");
    setModalSaving(true);

    try {
      if (editingRole) {
        await updateRole(editingRole.name, formData);
      } else {
        await createRole(formData);
      }
      await loadRoles();
      setIsModalOpen(false);
    } catch (err) {
      setModalError(err.message || t("role_error_occurred"));
    } finally {
      setModalSaving(false);
    }
  };

  const filteredRoles = roles.filter(role => 
    role.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    role.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px",
          alignItems: "center",
        }}
      >
        <div style={{ position: "relative", width: "300px" }}>
          <Search size={18} style={{ position: "absolute", left: "12px", top: "12px", color: "gray" }} />
          <input
            placeholder={t("role_search_placeholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 10px 10px 40px",
              borderRadius: "8px",
              border: "1px solid var(--border-color)",
              background: "var(--bg-primary)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        <button
          onClick={handleOpenCreateModal}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "#2563eb",
            color: "white",
            border: "none",
            padding: "10px 18px",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          <Plus size={18} />
          {t("role_create_btn")}
        </button>
      </div>

      <div style={{
        padding: "12px 15px",
        background: "#eff6ff",
        color: "#1e3a8a",
        borderRadius: "8px",
        marginBottom: "20px",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        fontSize: "14px"
      }}>
        <Info size={18} />
        {t("role_info_message")}
      </div>

      {/* Table */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "var(--bg-secondary)" }}>
            <th style={th}>{t("table_role")}</th>
            <th style={th}>{t("role_internal_name")}</th>
            <th style={th}>{t("table_users")}</th>
            <th style={th}>{t("table_permissions")}</th>
            <th style={th}>{t("table_status")}</th>
            <th style={th}>{t("table_actions")}</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="6" style={{ padding: "20px", textAlign: "center" }}>{t("role_loading")}</td></tr>
          ) : filteredRoles.length === 0 ? (
            <tr><td colSpan="6" style={{ padding: "20px", textAlign: "center" }}>{t("role_no_found")}</td></tr>
          ) : (
            filteredRoles.map((role) => (
              <tr key={role.name} style={{ borderBottom: "1px solid var(--border-color)" }}>
                <td style={td}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div
                      style={{
                        width: "35px", height: "35px", borderRadius: "50%",
                        background: role.color, display: "flex", justifyContent: "center",
                        alignItems: "center", color: "white",
                      }}
                    >
                      <Shield size={18} />
                    </div>
                    <strong>{role.displayName}</strong>
                  </div>
                </td>
                <td style={td}><code style={{ background: "var(--bg-secondary)", padding: "2px 6px", borderRadius: "4px" }}>{role.name}</code></td>
                <td style={td}>{role.usersCount}</td>
                <td style={td}>{role.permissionsCount}</td>
                <td style={td}>
                  {role.isSystem ? (
                    <span style={{ background: "#dcfce7", color: "#15803d", padding: "5px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: "600" }}>{t("role_status_system")}</span>
                  ) : (
                    <span style={{ background: "#fef3c7", color: "#b45309", padding: "5px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: "600" }}>{t("role_status_custom")}</span>
                  )}
                </td>
                <td style={td}>
                  <div style={{ display: "flex", gap: "10px" }}>
                    {!role.isSystem && (
                      <>
                        <button style={iconButton} onClick={() => handleOpenEditModal(role)} title={t("action_edit")}>
                          <Pencil size={18} />
                        </button>
                        <button style={{ ...iconButton, color: "#dc2626" }} onClick={() => handleDeleteRole(role)} title={t("action_delete")}>
                          <Trash2 size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Modal */}
      {isModalOpen && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center",
          alignItems: "center", zIndex: 1000
        }}>
          <div style={{
            background: "var(--bg-panel)", padding: "30px", borderRadius: "12px",
            width: "400px", maxWidth: "90%", position: "relative"
          }}>
            <button 
              onClick={() => setIsModalOpen(false)}
              style={{ position: "absolute", top: "15px", right: "15px", background: "transparent", border: "none", cursor: "pointer", color: "var(--text-secondary)" }}
            >
              <X size={20} />
            </button>
            <h3 style={{ marginTop: 0, marginBottom: "20px" }}>{editingRole ? t("role_edit_title") : t("role_create_title")}</h3>
            
            {modalError && <div style={{ color: "#dc2626", marginBottom: "15px", fontSize: "14px" }}>{modalError}</div>}

            <form onSubmit={handleSaveModal}>
              {!editingRole && (
                <div style={{ marginBottom: "15px" }}>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>{t("role_internal_name_label")}</label>
                  <input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value.toUpperCase().replace(/\s+/g, '_')})}
                    placeholder={t("role_internal_name_placeholder")}
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-primary)", color: "var(--text-primary)" }}
                  />
                </div>
              )}

              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>{t("role_display_name_label")}</label>
                <input
                  required
                  value={formData.displayName}
                  onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                  placeholder={t("role_display_name_placeholder")}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-primary)", color: "var(--text-primary)" }}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>{t("role_color_label")}</label>
                <input
                  type="color"
                  required
                  value={formData.color}
                  onChange={(e) => setFormData({...formData, color: e.target.value})}
                  style={{ width: "100%", height: "40px", padding: "2px", borderRadius: "8px", border: "1px solid var(--border-color)", cursor: "pointer" }}
                />
              </div>

              <button
                type="submit"
                disabled={modalSaving}
                style={{
                  width: "100%", padding: "12px", border: "none", background: "#2563eb",
                  color: "white", borderRadius: "8px", cursor: modalSaving ? "not-allowed" : "pointer", fontWeight: "600",
                }}
              >
                {modalSaving ? t("saving") : t("role_save_btn")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const th = { textAlign: "left", padding: "15px", fontWeight: "600", borderBottom: "2px solid var(--border-color)" };
const td = { padding: "15px" };
const iconButton = { border: "none", background: "transparent", cursor: "pointer", color: "#2563eb" };

export default RoleManagement;