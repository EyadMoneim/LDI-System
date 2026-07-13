import React, { useState, useEffect } from 'react';
import { getRoomDetails, deleteRoom } from '../../api/rooms';
import { X, Users, BedDouble, Clock, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const RoomDetail = ({ roomId, onClose, onMove, onDelete }) => {
  const { t } = useTranslation();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const res = await getRoomDetails(roomId);
        if (res.success) {
          setRoom(res.data);
        }
      } catch (err) {
        setError(t("room_load_failed"));
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [roomId]);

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
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{t("room_loading_data")}</div>
        ) : error ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-error)' }}>{error}</div>
        ) : room && (
          <>
            {/* Header */}
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <BedDouble size={20} className="text-gradient" /> {room.roomNumber}
                </h2>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', fontWeight: '500' }}>
                    {room.roleType}
                  </span>
                  <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
                    {room.genderType}
                  </span>
                  <span style={{ fontSize: '0.875rem', color: room.currentOccupancy === room.capacity ? 'var(--color-error)' : 'var(--color-success)' }}>
                    {room.currentOccupancy} / {room.capacity} {t("room_occupied")}
                  </span>
                </div>
              </div>
              <button onClick={onClose} style={{ color: 'var(--text-secondary)' }}><X size={20} /></button>
            </div>

            {/* Occupants List */}
            <div style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '500', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={16} /> {t("room_current_occupants")}
              </h3>
              
              {room.occupants && room.occupants.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {room.occupants.map((occ, idx) => (
                    <div key={idx} style={{ 
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                      padding: '1rem', backgroundColor: 'rgba(15, 23, 42, 0.4)', 
                      border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' 
                    }}>
                      <div>
                        <div style={{ fontWeight: '500' }}>{occ.fullName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{occ.university} • {occ.uniqueCode}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <Clock size={12} /> {t("room_assigned_at")} {new Date(occ.assignedAt).toLocaleDateString()}
                        </div>
                        {onMove && (
                          <button onClick={() => onMove(occ, room)} className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>
                            {t("action_move")}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                  {t("room_empty_msg")}
                </div>
              )}
            </div>
            
            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
               <button onClick={async () => {
                 if (window.confirm(t("room_delete_confirm_msg_detail", { roomNumber: room.roomNumber }))) {
                   try {
                     await deleteRoom(room.id);
                     if (onDelete) onDelete();
                     onClose();
                   } catch (err) {
                     alert(t("room_delete_failed") + (err.response?.data?.message || err.message));
                   }
                 }
               }} className="btn btn-secondary" style={{ color: 'var(--color-error)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                 <Trash2 size={16} /> {t("room_delete_button")}
               </button>
               <button onClick={onClose} className="btn btn-secondary">{t("action_close")}</button>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default RoomDetail;
