import React, { useState } from 'react';
import { registerParticipant, updateParticipant } from '../../api/participants';
import { X } from 'lucide-react';
import api from '../../api/axios';
import { useTranslation } from 'react-i18next';

const ParticipantForm = ({ participant, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    gender: 'MALE',
    nationalId: '',
    email: '',
    mobileNumber: '',
    university: '',
    participantRole: 'STUDENT'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [universities, setUniversities] = useState([]);
  const { t } = useTranslation();
  const isEdit = Boolean(participant?.id);

  React.useEffect(() => {
    const fetchUniversities = async () => {
      try {
        const res = await api.get('/public/forms/universities');
        if (res && res.data) {
          setUniversities(Array.isArray(res.data) ? res.data : []);
        } else if (Array.isArray(res)) {
          setUniversities(res);
        }
      } catch (err) {
        console.error('Failed to load universities', err);
      }
    };
    fetchUniversities();
  }, []);

  React.useEffect(() => {
    if (participant) {
      setFormData({
        fullName: participant.fullName || '',
        gender: participant.gender || 'MALE',
        nationalId: participant.nationalId || '',
        email: participant.email || '',
        mobileNumber: participant.mobileNumber || '',
        university: participant.university || '',
        participantRole: participant.participantRole || 'STUDENT'
      });
      setError('');
    } else {
      setFormData({
        fullName: '',
        gender: 'MALE',
        nationalId: '',
        email: '',
        mobileNumber: '',
        university: '',
        participantRole: 'STUDENT'
      });
    }
  }, [participant]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = isEdit
        ? await updateParticipant(participant.id, formData)
        : await registerParticipant(formData);
      if (res.success) {
        onSuccess();
      }
    } catch (err) {
      setError(err?.message || t(isEdit ? "participant_update_failed" : "participant_register_failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50
    }}>
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
        <div className="page-header" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>{isEdit ? t("participant_edit") : t("participant_add")}</h2>
          <button onClick={onClose} style={{ color: 'var(--text-secondary)' }}><X size={20} /></button>
        </div>

        {error && (
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-error-bg)', color: 'var(--color-error)', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("participant_full_name")}</label>
            <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="input-field" required />
          </div>
          
          <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("participant_national_id")}</label>
              <input type="text" name="nationalId" value={formData.nationalId} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("participant_gender")}</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="input-field">
                <option value="MALE">{t("gender_male")}</option>
                <option value="FEMALE">{t("gender_female")}</option>
              </select>
            </div>
          </div>

          <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("participant_email")}</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("participant_mobile")}</label>
              <input type="text" name="mobileNumber" value={formData.mobileNumber} onChange={handleChange} className="input-field" required />
            </div>
          </div>

          <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("participant_university_label")}</label>
              <select name="university" value={formData.university} onChange={handleChange} className="input-field" required>
                <option value="" disabled>{t("participant_select_university")}</option>
                {universities.map(uni => (
                  <option key={uni.id} value={uni.name}>{uni.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t("participant_role_label")}</label>
              <select name="participantRole" value={formData.participantRole} onChange={handleChange} className="input-field">
                <option value="STUDENT">{t("role_student")}</option>
                <option value="SUPERVISOR">{t("role_supervisor")}</option>
                <option value="DRIVER">{t("role_driver")}</option>
                <option value="OC">{t("role_oc")}</option>
                <option value="WORKER">{t("role_worker")}</option>
                <option value="DOCTOR">{t("role_doctor")}</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">{t("action_cancel")}</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? t("saving") : isEdit ? t("action_save") : t("action_register")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ParticipantForm;
