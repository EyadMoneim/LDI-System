import React, { useState, useEffect } from 'react';
import { getRooms, searchRooms, createRoom } from '../api/rooms';
import { useDebounce } from '../hooks/useDebounce';
import { BedDouble, Search, Users, Activity, Trash2, Plus } from 'lucide-react';
import RoomDetail from '../components/rooms/RoomDetail';
import RoomHeatmap from '../components/rooms/RoomHeatmap';
import RoomReassignModal from '../components/rooms/RoomReassignModal';
import RoomCreateModal from '../components/rooms/RoomCreateModal';
import { reassignRoom } from '../api/rooms';
import { useTranslation } from 'react-i18next';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const RoomListPage = () => {
  const { t } = useTranslation();
  const [rooms, setRooms] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);

  const [selectedRoomId, setSelectedRoomId] = useState(null);

  const [movingParticipant, setMovingParticipant] = useState(null);
  const [sourceRoom, setSourceRoom] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchRooms = async (query = '') => {
    setLoading(true);
    try {
      const res = query
        ? await searchRooms(query, 0, 100)
        : await getRooms(0, 100);

      if (res.success) {
        setRooms(res.data);
        setTotalElements(res.totalElements);
      }
    } catch (error) {
      console.error("Failed to fetch rooms", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms(debouncedSearch);

    // Setup WebSocket for Real-time updates
    const token = localStorage.getItem('token');
    if (!token) return;

    const client = new Client({
      webSocketFactory: () => new SockJS('/api/v1/ws-eventms'),
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        client.subscribe('/topic/dashboard', (message) => {
          if (message.body) {
            const event = JSON.parse(message.body);
            // Refresh on room changes OR scan events (scans trigger room allocations)
            if (event.eventType === 'ROOM_UPDATE' || event.eventType === 'SCAN') {
              fetchRooms(debouncedSearch);
            }
          }
        });
      }
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, [debouncedSearch]);

  const openDetail = (id) => {
    setSelectedRoomId(id);
  };

  const handleMoveInitiate = (participant, currentRoom) => {
    setMovingParticipant(participant);
    setSourceRoom(currentRoom);
  };

  const handleMoveConfirm = async (targetRoomId, overrideCapacity) => {
    try {
      const res = await reassignRoom(movingParticipant.participantId, targetRoomId, overrideCapacity);
      if (res.success) {
        setMovingParticipant(null);
        setSourceRoom(null);
        fetchRooms(debouncedSearch);
        // Force RoomDetail to refresh if it's open, or just close it:
        setSelectedRoomId(null);
      }
    } catch (err) {
      alert(t("room_move_failed") + (err.response?.data?.message || err.message));
    }
  };

  const handleCreateRoom = async (roomData) => {
    try {
      const res = await createRoom(roomData);
      if (res.success) {
        setIsCreateModalOpen(false);
        fetchRooms(debouncedSearch);
      }
    } catch (err) {
      alert(t("room_create_failed") + (err.response?.data?.message || err.message));
    }
  };

  // Calculate high level stats
  const totalOccupants = rooms.reduce((acc, r) => acc + r.currentOccupancy, 0);
  const totalCapacity = rooms.reduce((acc, r) => acc + r.capacity, 0);
  const occupancyRate = totalCapacity > 0 ? Math.round((totalOccupants / totalCapacity) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t("room_allocation")}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {t("room_allocation_description")}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'var(--color-primary-light)', borderRadius: 'var(--radius-lg)', color: 'var(--color-primary)' }}>
            <BedDouble size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t("total_rooms")}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{totalElements}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'var(--color-success-bg)', borderRadius: 'var(--radius-lg)', color: 'var(--color-success)' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t("total_occupants")}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{totalOccupants} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ {totalCapacity}</span></div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'var(--color-warning-bg)', borderRadius: 'var(--radius-lg)', color: 'var(--color-warning)' }}>
            <Activity size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t("occupancy_rate")}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{occupancyRate}%</div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div className="search-container" style={{ position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="input-field"
                  placeholder={t("room_search_placeholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <button type="button" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={() => setIsCreateModalOpen(true)}>
                  <Plus size={16} /> {t('room_create_button')}
                </button>
                <button
                  onClick={async () => {
                    let roomNum = window.prompt(t("room_delete_prompt"));
                    if (!roomNum) return;

                    roomNum = roomNum.trim();
                    if (/^\d+$/.test(roomNum)) {
                      roomNum = 'R-' + roomNum.padStart(4, '0');
                    }

                    const roomToDelete = rooms.find(r => r.roomNumber.toLowerCase() === roomNum.toLowerCase());
                    if (!roomToDelete) {
                      alert(t("room_delete_not_found", { roomNum: roomNum }));
                      return;
                    }

                    if (window.confirm(t("room_delete_confirm_msg", { roomNumber: roomToDelete.roomNumber }))) {
                      try {
                        const { deleteRoom } = await import('../api/rooms');
                        await deleteRoom(roomToDelete.id);
                        fetchRooms(debouncedSearch);
                      } catch (err) {
                        alert(t("room_delete_failed") + (err.response?.data?.message || err.message));
                      }
                    }
                  }}
                  className="btn btn-secondary"
                  style={{ color: 'var(--color-error)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <Trash2 size={16} /> {t("room_delete_button")}
                </button>
              </div>
            </div>

            {/* Heatmap Toggle or Legend can go here */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', fontSize: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '2px', backgroundColor: 'var(--color-success)' }}></span> {t("room_empty_partial")}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '2px', backgroundColor: 'var(--color-error)' }}></span> {t("room_full")}
              </div>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{t("loading")}</div>
          ) : (
            <RoomHeatmap rooms={rooms} onRoomClick={openDetail} />
          )}

        </div>
      </div>

      {selectedRoomId && (
        <RoomDetail
          roomId={selectedRoomId}
          onClose={() => setSelectedRoomId(null)}
          onMove={handleMoveInitiate}
          onDelete={() => fetchRooms(debouncedSearch)}
        />
      )}

      {isCreateModalOpen && (
        <RoomCreateModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreate={handleCreateRoom}
        />
      )}

      {movingParticipant && (
        <RoomReassignModal
          participant={{ ...movingParticipant, id: movingParticipant.participantId }}
          currentRoom={sourceRoom}
          onClose={() => { setMovingParticipant(null); setSourceRoom(null); }}
          onConfirm={handleMoveConfirm}
        />
      )}
    </div>
  );
};

export default RoomListPage;
