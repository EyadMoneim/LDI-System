import React, { useState } from 'react';
import { createEvent, updateEvent } from '../../api/events';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const EventForm = ({ event = null, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const isEditing = !!event;
  const [formData, setFormData] = useState({
    name: event?.name || '',
    description: event?.description || '',
    startDate: event?.startDate || '',
    endDate: event?.endDate || '',
    status: event?.status || 'DRAFT'
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEditing) {
        await updateEvent(event.id, formData);
      } else {
        await createEvent(formData);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || t("event_save_failed"));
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
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>{isEditing ? t("event_edit") : t("event_create")}</h2>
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
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("event_name")}</label>
            <input
              type="text"
              name="name"
              required
              className="input-field"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("event_description")}</label>
            <textarea
              name="description"
              className="input-field"
              value={formData.description}
              onChange={handleChange}
              rows={3}
            />
          </div>

          <div className="page-actions">
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("event_start_date")}</label>
              <input
                type="datetime-local"
                name="startDate"
                required
                className="input-field"
                value={formData.startDate ? formData.startDate.substring(0, 16) : ''}
                onChange={handleChange}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("event_end_date")}</label>
              <input
                type="datetime-local"
                name="endDate"
                required
                className="input-field"
                value={formData.endDate ? formData.endDate.substring(0, 16) : ''}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("event_status_label")}</label>
            <select
              name="status"
              className="input-field"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="DRAFT">{t("status_draft")}</option>
              <option value="ACTIVE">{t("status_active")}</option>
              <option value="COMPLETED">{t("status_completed")}</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t("action_cancel")}
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? t("saving") : isEditing ? t("event_update") : t("event_create")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventForm;
