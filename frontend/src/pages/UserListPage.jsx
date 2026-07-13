import React, { useState, useEffect } from 'react';
import { getUsers, deleteUser } from '../api/users';
import { Search, Plus, Trash2, Edit, Shield } from 'lucide-react';
import UserForm from '../components/users/UserForm';
import { useTranslation } from 'react-i18next';

const roleColors = {
  DEVELOPER: { bg: 'rgba(168, 85, 247, 0.15)', color: '#a855f7' },
  ADMIN_PLUS_PLUS: { bg: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' },
  ADMIN_PLUS: { bg: 'rgba(34, 197, 94, 0.15)', color: '#22c55e' },
  ADMIN: { bg: 'rgba(234, 179, 8, 0.15)', color: '#eab308' },
  OC: { bg: 'rgba(156, 163, 175, 0.15)', color: '#9ca3af' },
};

const UserListPage = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

 const fetchUsers = async () => {
  setLoading(true);

  try {
    const res = await getUsers();

    console.log("USERS RAW RESPONSE:", res);

    let list = [];

    if (res?.success && res?.data) {
      if (Array.isArray(res.data)) {
        list = res.data;
      } else {
        list = res.data.content || [];
      }
    } else if (Array.isArray(res)) {
      list = res;
    } else if (res?.content) {
      list = res.content;
    }

    setUsers(list);

  } catch (error) {
    console.error("Failed to fetch users", error);
    setUsers([]);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSuccess = () => {
    setShowForm(false);
    setSelectedUser(null);
    fetchUsers();
  };

  const handleDelete = async (id) => {
    if (window.confirm(t("user_delete_confirm"))) {
      try {
        await deleteUser(id);
        fetchUsers();
      } catch (error) {
        console.error("Failed to delete", error);
      }
    }
  };

  const openEdit = (user) => {
    setSelectedUser(user);
    setShowForm(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t("user_management")}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {t("user_manage_description")}
          </p>
        </div>
        
        <button className="btn btn-primary" onClick={() => { setSelectedUser(null); setShowForm(true); }}>
          <Plus size={18} /> {t("user_add")}
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{t("loading")}</div>
        ) : (
          <div><table className="table-responsive" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_user")}</th>
                  <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_role")}</th>
                  <th style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{t("table_status")}</th>
                  <th style={{ padding: '1rem 0.5rem', fontWeight: '500', textAlign: 'right' }}>{t("table_actions")}</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => {
                  const rc = roleColors[u.role] || roleColors.OC;
                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color-light)' }}>
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <div style={{ fontWeight: '500' }}>{u.fullName || u.username}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{u.email}</div>
                      </td>
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '9999px',
                          fontSize: '0.75rem',
                          backgroundColor: rc.bg,
                          color: rc.color,
                          fontWeight: '500',
                          display: 'inline-flex', alignItems: 'center', gap: '0.25rem'
                        }}>
                          <Shield size={12} />
                          {u.role?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 0.5rem' }}>
                        {u.active ? (
                          <span style={{ color: 'var(--color-success)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-success)' }}></span>
                            {t("user_active")}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-error)' }}></span>
                            {t("user_deactivated")}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button onClick={() => openEdit(u)} className="btn btn-secondary" style={{ padding: '0.5rem' }} title={t("action_edit")}>
                            <Edit size={16} />
                          </button>
                          <button onClick={() => handleDelete(u.id)} className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--color-error)' }} title={t("action_delete")}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {users.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      {t("user_no_found")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <UserForm 
          user={selectedUser}
          onClose={() => { setShowForm(false); setSelectedUser(null); }} 
          onSuccess={handleSuccess} 
        />
      )}
    </div>
  );
};

export default UserListPage;
