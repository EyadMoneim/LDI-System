import React from 'react';
import { useTranslation } from 'react-i18next';

const RoomHeatmap = ({ rooms, onRoomClick }) => {
  const { t } = useTranslation();
  if (!rooms || rooms.length === 0) {
    return <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>{t("room_heatmap_no_rooms")}</div>;
  }

  // Sort by room number
  const sortedRooms = [...rooms].sort((a, b) => a.roomNumber.localeCompare(b.roomNumber));

  const getBackgroundColor = (current, max) => {
    if (current === 0) return 'rgba(15, 23, 42, 0.8)'; // Empty (dark)
    if (current === max) return 'rgba(239, 68, 68, 0.2)'; // Full (red tint)
    return 'rgba(16, 185, 129, 0.2)'; // Partial (green tint)
  };

  const getBorderColor = (current, max) => {
    if (current === 0) return 'var(--border-color)';
    if (current === max) return 'var(--color-error)';
    return 'var(--color-success)';
  };

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', 
      gap: '1rem' 
    }}>
      {sortedRooms.map(room => (
        <div 
          key={room.id}
          onClick={() => onRoomClick(room.id)}
          style={{
            backgroundColor: getBackgroundColor(room.currentOccupancy, room.capacity),
            border: `1px solid ${getBorderColor(room.currentOccupancy, room.capacity)}`,
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <div style={{ fontWeight: '600', fontSize: '1.125rem' }}>{room.roomNumber}</div>
          
          {/* Capacity Blocks Visualization */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {Array.from({ length: room.capacity }).map((_, i) => (
              <div 
                key={i}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '2px',
                  backgroundColor: i < room.currentOccupancy 
                    ? (room.currentOccupancy === room.capacity ? 'var(--color-error)' : 'var(--color-success)') 
                    : 'var(--bg-panel-hover)',
                  opacity: i < room.currentOccupancy ? 1 : 0.5
                }}
              />
            ))}
          </div>

          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {room.genderType.charAt(0)} • {room.roleType.substring(0, 3)}
          </div>
        </div>
      ))}
    </div>
  );
};

export default RoomHeatmap;
