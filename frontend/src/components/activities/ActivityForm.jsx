import React, { useState } from 'react';
import { createActivity, updateActivity } from '../../api/activities';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const ActivityForm = ({ activity = null, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const isEditing = !!activity;
  
  // Format dates for input type="datetime-local" (YYYY-MM-DDTHH:mm)
  const formatForInput = (dateStr) => {
    if (!dateStr) return '';
    // Backend returns LocalDateTime like "2026-07-05T14:00:00" - just slice to get datetime-local format
    return dateStr.slice(0, 16);
  };

  const [formData, setFormData] = useState({
    name: activity?.name || '',
    description: activity?.description || '',
    activityType: activity?.activityType || 'SESSION',
    startTime: formatForInput(activity?.startTime),
    endTime: formatForInput(activity?.endTime),
    active: activity?.active !== false,
  });
  
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Append :00 for seconds if missing (datetime-local usually provides YYYY-MM-DDThh:mm)
      // Spring Boot LocalDateTime expects seconds by default
      const formatForApi = (dt) => dt && dt.length === 16 ? `${dt}:00` : dt;
      
      const payload = { 
        ...formData,
        // Send the local datetime string directly - backend uses LocalDateTime (no timezone)
        startTime: formatForApi(formData.startTime),
        endTime: formatForApi(formData.endTime)
      };
      
      if (isEditing) {
        await updateActivity(activity.id, payload);
      } else {
        await createActivity(payload);
      }
      onSuccess();
    } catch (err) {
      console.error("Activity save error:", err);
      const formatError = (error) => {
        if (!error) return t("activity_save_failed");
        if (typeof error === 'string') return error;
        if (Array.isArray(error)) return error.join(', ');
        if (error.success === false && error.message) return error.message;
        if (error.data && typeof error.data === 'object') {
          const values = Object.values(error.data).flatMap(value => {
            if (typeof value === 'string') return [value];
            if (Array.isArray(value)) return value;
            return [];
          });
          if (values.length) return values.join(', ');
        }
        return error.message || error.error || t("activity_save_failed");
      };
      setError(formatError(err));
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
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>{isEditing ? t("activity_edit") : t("activity_create")}</h2>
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
          <div className="page-actions">
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("activity_name")}</label>
              <input type="text" name="name" required className="input-field" value={formData.name} onChange={handleChange} />
            </div>
            <div style={{ width: '180px' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("activity_type")}</label>
              <select name="activityType" className="input-field" value={formData.activityType} onChange={handleChange}>
                <option value="SESSION">{t("type_session")}</option>
                <option value="MEAL">{t("type_meal")}</option>
                <option value="WORKSHOP">{t("type_workshop")}</option>
                <option value="OTHER">{t("type_other")}</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("activity_description")}</label>
            <textarea name="description" className="input-field" value={formData.description} onChange={handleChange} rows={3}></textarea>
          </div>

          <div className="page-actions">
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("activity_start_time")}</label>
              <input type="datetime-local" name="startTime" required className="input-field" value={formData.startTime} onChange={handleChange} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("activity_end_time")}</label>
              <input type="datetime-local" name="endTime" required className="input-field" value={formData.endTime} onChange={handleChange} />
            </div>
          </div>

          {isEditing && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
              <input type="checkbox" name="active" id="active" checked={formData.active} onChange={handleChange} />
              <label htmlFor="active" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t("activity_active_label")}</label>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>{t("action_cancel")}</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? t("saving") : isEditing ? t("activity_update") : t("activity_create")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ActivityForm;
