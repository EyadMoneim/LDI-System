import React, { useState } from 'react';
import { createUser, updateUser } from '../../api/users';
import { getRoles } from '../../api/settings';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const UserForm = ({ user = null, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const isEditing = !!user;
  const [formData, setFormData] = useState({
    username: user?.username || '',
    fullName: user?.fullName || '',
    email: user?.email || '',
    password: '',
    role: user?.role || 'ADMIN',
    active: user?.active !== undefined ? user.active : true
  });
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      const res = await getRoles();
      // getRoles returns the data array from the API envelope (axios interceptor strips response.data, then settings.js strips .data again)
      if (Array.isArray(res)) {
        setRoles(res);
      } else if (res?.data && Array.isArray(res.data)) {
        setRoles(res.data);
      } else {
        // Fallback to default roles so form is always usable
        setRoles([
          { name: 'DEVELOPER', displayName: 'Developer' },
          { name: 'ADMIN_PLUS_PLUS', displayName: 'Admin++' },
          { name: 'ADMIN_PLUS', displayName: 'Admin+' },
          { name: 'ADMIN', displayName: 'Admin' },
          { name: 'OC', displayName: 'OC' },
        ]);
      }
    } catch (err) {
      console.error("Failed to load roles", err);
      // Fallback so the dropdown always has options
      setRoles([
        { name: 'DEVELOPER', displayName: 'Developer' },
        { name: 'ADMIN_PLUS_PLUS', displayName: 'Admin++' },
        { name: 'ADMIN_PLUS', displayName: 'Admin+' },
        { name: 'ADMIN', displayName: 'Admin' },
        { name: 'OC', displayName: 'OC' },
      ]);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = { ...formData };
      if (isEditing && !payload.password) {
        delete payload.password;
      }
      if (isEditing) {
        await updateUser(user.id, payload);
      } else {
        await createUser(payload);
      }
      onSuccess();
    } catch (err) {
      // The axios interceptor already unwraps errors, so err is the API error envelope
      const msg = err?.message || err?.response?.data?.message || t("user_save_failed");
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 50, padding: '1rem'
    }}>
      <div className="glass-panel" style={{
        width: '100%', maxWidth: '500px', padding: '2rem',
        maxHeight: '90vh', overflowY: 'auto'
      }}>
        <div className="page-header" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>{isEditing ? t("user_edit") : t("user_create")}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <X size={24} />
          </button>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-error)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("user_username")}</label>
            <input type="text" name="username" required className="input-field" value={formData.username} onChange={handleChange} disabled={false} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("user_fullname")}</label>
            <input type="text" name="fullName" required className="input-field" value={formData.fullName} onChange={handleChange} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("user_email")}</label>
            <input type="email" name="email" required className="input-field" value={formData.email} onChange={handleChange} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
              {isEditing ? t("user_new_password") : t("user_password")}
            </label>
            <input type="password" name="password" className="input-field" value={formData.password} onChange={handleChange} required={!isEditing} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("user_role_label")}</label>
            <select name="role" className="input-field" value={formData.role} onChange={handleChange}>
              {roles.map(r => <option key={r.name} value={r.name}>{r.displayName}</option>)}
            </select>
          </div>

          {isEditing && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input type="checkbox" name="active" id="active" checked={formData.active} onChange={handleChange} />
              <label htmlFor="active" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t("user_active_label")}</label>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>{t("action_cancel")}</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? t("saving") : isEditing ? t("user_update") : t("user_create")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
