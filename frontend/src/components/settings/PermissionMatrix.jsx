import React, { useState, useEffect } from "react";
import { getPermissions, updatePermissions, getRoles } from "../../api/settings";
import { useTranslation } from "react-i18next";

// Need to use t inside component, so we map dynamically there

const PermissionMatrix = () => {
  const { t } = useTranslation();
  const [permissionsData, setPermissionsData] = useState([]);
  const [allRoles, setAllRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const availablePermissions = [
    { key: "DASHBOARD", label: t("perm_label_dashboard") },
    { key: "MANAGE_EVENTS", label: t("perm_label_events") },
    { key: "MANAGE_FORMS", label: t("perm_label_forms") },
    { key: "MANAGE_PARTICIPANTS", label: t("perm_label_participants") },
    { key: "MANAGE_QR", label: t("perm_label_qr") },
    { key: "MANAGE_ROOMS", label: t("perm_label_rooms") },
    { key: "MANAGE_ACTIVITIES", label: t("perm_label_activities") },
    { key: "MANAGE_MEALS", label: t("perm_label_meals") },
    { key: "MANAGE_SURVEYS", label: t("perm_label_surveys") },
    { key: "MANAGE_USERS", label: t("perm_label_users") },
    { key: "SYSTEM_SETTINGS", label: t("perm_label_settings") },
    { key: "SCAN_WRITE", label: t("perm_label_scanner") },
    { key: "ANALYTICS_READ", label: t("perm_label_reports") },
  ];

  useEffect(() => {
    loadPermissions();
  }, []);

  const loadPermissions = async () => {
    try {
      setLoading(true);
      // Fetch dynamic roles to get display names and the correct columns
      const rolesRes = await getRoles();
      setAllRoles(rolesRes || []);
      
      const res = await getPermissions();
      const roles = res.roles || [];
      setPermissionsData(roles);
    } catch (err) {
      console.error("Failed to load permissions", err);
      alert(t("perm_load_fail"));
    } finally {
      setLoading(false);
    }
  };

  const togglePermission = (roleName, permKey) => {
    // Prevent removing basic rights from developer
    if (roleName === "DEVELOPER" && permKey === "SYSTEM_SETTINGS") {
      alert(t("perm_dev_retain_sys"));
      return;
    }

    setPermissionsData((prev) => {
      return prev.map((role) => {
        if (role.roleName === roleName) {
          const hasPerm = role.permissions.includes(permKey);
          return {
            ...role,
            permissions: hasPerm
              ? role.permissions.filter((p) => p !== permKey)
              : [...role.permissions, permKey],
          };
        }
        return role;
      });
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await updatePermissions({ roles: permissionsData });
      alert(t("perm_save_success"));
    } catch (err) {
      console.error("Failed to save permissions", err);
      alert(t("perm_save_fail"));
    } finally {
      setSaving(false);
    }
  };

  // Helper to check if a role has a permission in our local state
  const hasPermission = (roleName, permKey) => {
    const role = permissionsData.find((r) => r.roleName === roleName);
    return role ? role.permissions.includes(permKey) : false;
  };

  if (loading) {
    return <div style={{ padding: "20px", textAlign: "center" }}>{t("perm_loading")}</div>;
  }

  // Use all roles fetched from DB
  const displayRoles = allRoles;

  return (
    <div>
      <div
        style={{
          overflowX: "auto",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "900px",
          }}
        >
          <thead>
            <tr>
              <th style={th}>{t("perm_col_permission")}</th>

              {displayRoles.map((role) => (
                <th key={role.name} style={th}>
                  {role.displayName}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {availablePermissions.map((perm) => (
              <tr
                key={perm.key}
                style={{
                  borderBottom: "1px solid var(--border-color)",
                }}
              >
                <td style={td}>
                  <strong>{perm.label}</strong>
                </td>

                {displayRoles.map((role) => (
                  <td
                    key={role.name}
                    style={{
                      ...td,
                      textAlign: "center",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={hasPermission(role.name, perm.key)}
                      onChange={() => togglePermission(role.name, perm.key)}
                      disabled={role.name === "DEVELOPER" && perm.key === "SYSTEM_SETTINGS"}
                      style={{
                        width: "18px",
                        height: "18px",
                        cursor: role.name === "DEVELOPER" && perm.key === "SYSTEM_SETTINGS" ? "not-allowed" : "pointer",
                      }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: "20px",
        }}
      >
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            background: saving ? "#60a5fa" : "#2563eb",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "8px",
            cursor: saving ? "not-allowed" : "pointer",
            fontWeight: "600",
        }}
        >
          {saving ? t("saving") : t("perm_save_btn")}
        </button>
      </div>
    </div>
  );
};

const th = {
  background: "var(--bg-secondary)",
  padding: "15px",
  borderBottom: "2px solid var(--border-color)",
  textAlign: "center",
  fontWeight: "600",
};

const td = {
  padding: "15px",
};

export default PermissionMatrix;