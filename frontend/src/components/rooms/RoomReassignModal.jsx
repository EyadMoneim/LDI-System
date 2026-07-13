import React, { useState, useEffect } from 'react';
import { X, Search } from 'lucide-react';
import { searchRooms } from '../../api/rooms';
import { useTranslation } from 'react-i18next';

const RoomReassignModal = ({ participant, currentRoom, onClose, onConfirm }) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [overrideCapacity, setOverrideCapacity] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await searchRooms(query, 0, 10);
        if (res.success && Array.isArray(res.data)) {
          // Filter out current room
          setRooms(res.data.filter(r => r.id !== currentRoom?.id));
        }
      } catch (err) {
        console.error('Failed to search rooms', err);
      }
    };
    const debounce = setTimeout(fetchRooms, 300);
    return () => clearTimeout(debounce);
  }, [query, currentRoom]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedRoomId) return;
    onConfirm(Number(selectedRoomId), overrideCapacity);
  };

  const selectedRoom = rooms.find(r => r.id.toString() === selectedRoomId);
  const isOverCapacity = selectedRoom ? selectedRoom.currentOccupancy >= selectedRoom.capacity : false;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>{t("room_move_participant")}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={20} /></button>
        </div>

        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ fontWeight: '500' }}>{participant?.fullName} ({participant?.uniqueCode})</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            {t("room_current")} {currentRoom ? currentRoom.roomNumber : t("none")}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>{t("room_search_target_label")}</label>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="input-field"
                placeholder={t("room_search_target_placeholder")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>

          {rooms.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>{t("room_select_label")}</label>
              <select 
                className="input-field" 
                value={selectedRoomId || ''} 
                onChange={(e) => setSelectedRoomId(e.target.value)}
                required
              >
                <option value="">{t("room_choose")}</option>
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.roomNumber} ({r.genderType}, {r.roleType}) - {r.currentOccupancy}/{r.capacity}
                  </option>
                ))}
              </select>
            </div>
          )}

          {isOverCapacity && (
            <div style={{ marginBottom: '1rem', padding: '0.75rem', backgroundColor: 'rgba(234, 179, 8, 0.1)', color: 'var(--color-warning)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' }}>
              <strong>{t("warning")}</strong> {t("room_full_capacity_warning")}
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', cursor: 'pointer', color: 'var(--text-primary)' }}>
                <input 
                  type="checkbox" 
                  checked={overrideCapacity} 
                  onChange={(e) => setOverrideCapacity(e.target.checked)} 
                />
                {t("room_override_capacity")}
              </label>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>{t("action_cancel")}</button>
            <button type="submit" className="btn btn-primary" disabled={!selectedRoomId || (isOverCapacity && !overrideCapacity)}>
              {t("room_reassign_button")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomReassignModal;
