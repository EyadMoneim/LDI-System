import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { getUsers } from "../../api/users";
import { updateUserRole, getRoles } from "../../api/settings";
import { useTranslation } from "react-i18next";

const roleDisplayNames = {
  DEVELOPER: "Developer",
  ADMIN_PLUS_PLUS: "Super Admin",
  ADMIN_PLUS: "Admin",
  ADMIN: "Supervisor",
  OC: "Scanner",
};

const UserRoleAssignment = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Track modified users to only send updates for changed ones
  const [modifiedUsers, setModifiedUsers] = useState({});

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const rolesRes = await getRoles();
      setRoles(rolesRes || []);

      const res = await getUsers(0, 1000); // Fetch all users (adjust if pagination is needed here)
      const userList = res.content || res || [];
      setUsers(userList);
      setModifiedUsers({});
    } catch (err) {
      console.error("Failed to load users", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (id, newRole) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id ? { ...user, tempRole: newRole } : user
      )
    );
    
    setModifiedUsers(prev => ({
      ...prev,
      [id]: newRole
    }));
  };

  const handleSave = async () => {
    const userIdsToUpdate = Object.keys(modifiedUsers);
    if (userIdsToUpdate.length === 0) {
      alert(t("ura_no_changes"));
      return;
    }

    try {
      setSaving(true);
      
      // Update all modified users sequentially
      for (const userId of userIdsToUpdate) {
        const newRole = modifiedUsers[userId];
        await updateUserRole(Number(userId), newRole);
      }
      
      alert(t("ura_success_msg", { count: userIdsToUpdate.length }));
      await loadUsers(); // Refresh to clean state
    } catch (err) {
      console.error("Failed to update user roles", err);
      alert(t("ura_fail_msg"));
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      {/* Search */}
      <div
        style={{
          marginBottom: "20px",
          position: "relative",
          maxWidth: "350px",
        }}
      >
        <Search
          size={18}
          style={{
            position: "absolute",
            left: "12px",
            top: "11px",
            color: "#888",
          }}
        />

        <input
          type="text"
          placeholder={t("ura_search_placeholder")}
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

      {/* Table */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
        }}
      >
        <thead>
          <tr style={{ background: "var(--bg-secondary)" }}>
            <th style={th}>{t("ura_col_name")}</th>
            <th style={th}>{t("ura_col_email")}</th>
            <th style={th}>{t("ura_col_current_role")}</th>
            <th style={th}>{t("ura_col_assign_role")}</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
             <tr>
               <td colSpan="4" style={{ padding: "20px", textAlign: "center" }}>{t("ura_loading")}</td>
             </tr>
          ) : filteredUsers.length === 0 ? (
             <tr>
               <td colSpan="4" style={{ padding: "20px", textAlign: "center" }}>{t("ura_no_users")}</td>
             </tr>
          ) : (
            filteredUsers.map((user) => (
              <tr
                key={user.id}
                style={{
                  borderBottom: "1px solid var(--border-color)",
                  background: modifiedUsers[user.id] ? "var(--bg-secondary)" : "transparent"
                }}
              >
                <td style={td}>
                  <strong>{user.fullName || user.username}</strong>
                </td>

                <td style={td}>{user.email}</td>

                <td style={td}>
                  <span
                    style={{
                      background: "#2563eb20",
                      color: "#2563eb",
                      padding: "5px 12px",
                      borderRadius: "20px",
                      fontWeight: "600",
                      fontSize: "13px",
                    }}
                  >
                    {roleDisplayNames[user.role] || user.role}
                  </span>
                </td>

                <td style={td}>
                    <select
                      value={modifiedUsers[user.id] || user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        border: "1px solid var(--border-color)",
                        background: "var(--bg-primary)",
                        color: "var(--text-primary)",
                        cursor: "pointer",
                      }}
                    >
                      {roles.map(r => (
                        <option key={r.name} value={r.name}>{r.displayName}</option>
                      ))}
                    </select>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: "20px",
          alignItems: "center",
          gap: "15px"
        }}
      >
        {Object.keys(modifiedUsers).length > 0 && (
          <span style={{ color: "#ea580c", fontSize: "14px", fontWeight: "600" }}>
            {t("ura_unsaved_changes", { count: Object.keys(modifiedUsers).length })}
          </span>
        )}
        <button
          onClick={handleSave}
          disabled={saving || Object.keys(modifiedUsers).length === 0}
          style={{
            background: saving || Object.keys(modifiedUsers).length === 0 ? "#86efac" : "#16a34a",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "8px",
            cursor: saving || Object.keys(modifiedUsers).length === 0 ? "not-allowed" : "pointer",
            fontWeight: "600",
          }}
        >
          {saving ? t("saving") : t("ura_save_btn")}
        </button>
      </div>

    </div>
  );
};

const th = {
  textAlign: "left",
  padding: "15px",
  borderBottom: "2px solid var(--border-color)",
};

const td = {
  padding: "15px",
};

export default UserRoleAssignment;