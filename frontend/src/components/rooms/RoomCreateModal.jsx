import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const RoomCreateModal = ({ onClose, onCreate }) => {
  const { t } = useTranslation();
  const [roomNumber, setRoomNumber] = useState('');
  const [genderType, setGenderType] = useState('MALE');
  const [roleType, setRoleType] = useState('STUDENT');
  const [capacity, setCapacity] = useState(4);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!roomNumber.trim()) return;
    onCreate({
      roomNumber: roomNumber.trim().toUpperCase(),
      genderType,
      roleType,
      capacity,
    });
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '520px', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>{t('room_create_title')}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <label style={{ display: 'block' }}>
              <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>{t('room_number_label')}</div>
              <input
                className="input-field"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="R-201"
              />
            </label>

            <label style={{ display: 'block' }}>
              <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>{t('room_gender_label')}</div>
              <select className="input-field" value={genderType} onChange={(e) => setGenderType(e.target.value)}>
                <option value="MALE">{t('male')}</option>
                <option value="FEMALE">{t('female')}</option>
              </select>
            </label>

            <label style={{ display: 'block' }}>
              <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>{t('room_role_label')}</div>
              <select className="input-field" value={roleType} onChange={(e) => setRoleType(e.target.value)}>
                <option value="STUDENT">{t('student')}</option>
                <option value="SUPERVISOR">{t('supervisor')}</option>
                <option value="DRIVER">{t('driver')}</option>
              </select>
            </label>

            <label style={{ display: 'block' }}>
              <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>{t('room_capacity_label')}</div>
              <input
                className="input-field"
                type="number"
                min="1"
                max="4"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
              />
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>{t('action_cancel')}</button>
            <button type="submit" className="btn btn-primary">{t('room_create_button')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomCreateModal;
