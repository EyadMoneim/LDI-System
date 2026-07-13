import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { searchParticipants } from '../../api/participants';
import { searchRooms } from '../../api/rooms';
import { getActivities } from '../../api/activities';
import { useDebounce } from '../../hooks/useDebounce';
import { Search, User, Calendar, X, LayoutDashboard, BedDouble } from 'lucide-react';

const CommandCenter = ({ isOpen, onClose, initialQuery = '' }) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ participants: [], rooms: [], activities: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery(initialQuery || '');
      if (!initialQuery) {
        setResults({ participants: [], rooms: [], activities: [] });
      }
    }
  }, [isOpen, initialQuery]);

  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery.trim()) {
        setResults({ participants: [], rooms: [], activities: [] });
        return;
      }
      setLoading(true);
      try {
        const [partRes, roomRes, actRes] = await Promise.all([
          searchParticipants(debouncedQuery).catch(() => ({ success: false })),
          searchRooms(debouncedQuery).catch(() => ({ success: false })),
          getActivities().catch(() => []) // Activities don't have search endpoint, so fetch all and filter
        ]);

        let participants = [];
        if (partRes?.success && partRes?.data?.content) {
          participants = partRes.data.content.slice(0, 3);
        }

        let rooms = [];
        if (roomRes?.success && roomRes?.data?.content) {
          rooms = roomRes.data.content.slice(0, 3);
        }

        let activities = [];
        let allActs = [];
        if (actRes?.success && actRes?.data) {
          allActs = Array.isArray(actRes.data) ? actRes.data : (actRes.data.content || []);
        } else if (Array.isArray(actRes)) {
          allActs = actRes;
        }

        if (allActs.length > 0) {
          const q = debouncedQuery.toLowerCase();
          activities = allActs.filter(a => a.name?.toLowerCase().includes(q) || a.description?.toLowerCase().includes(q)).slice(0, 3);
        }

        setResults({ participants, rooms, activities });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [debouncedQuery]);

  if (!isOpen) return null;

  const handleSelect = (path) => {
    navigate(path);
    onClose();
  };

  const quickLinks = [
    { label: t('command_center_link_home'), path: '/dashboard', icon: <LayoutDashboard size={16} />, keywords: ['home', 'stats', 'dashboard'] },
    { label: t('command_center_link_participants'), path: '/participants', icon: <User size={16} />, keywords: ['users', 'participants', 'people', 'attendees'] },
    { label: t('command_center_link_schedule'), path: '/activities', icon: <Calendar size={16} />, keywords: ['schedule', 'activities', 'events', 'calendar'] },
    { label: t('command_center_link_rooms'), path: '/rooms', icon: <BedDouble size={16} />, keywords: ['rooms', 'beds', 'accommodation', 'hotel'] },
    { label: t('command_center_link_restaurant'), path: '/restaurant', icon: <BedDouble size={16} />, keywords: ['food', 'meals', 'restaurant', 'lunch', 'dinner', 'breakfast'] },
    { label: t('command_center_link_reports'), path: '/reports', icon: <LayoutDashboard size={16} />, keywords: ['reports', 'analytics', 'charts', 'export'] },
    { label: t('command_center_link_settings'), path: '/settings', icon: <LayoutDashboard size={16} />, keywords: ['forms', 'settings', 'config', 'setup'] }
  ];

  // Derive module matches from query
  const moduleMatches = query.trim().length > 0
    ? quickLinks.filter(link =>
      link.label.toLowerCase().includes(query.toLowerCase()) ||
      link.keywords.some(k => k.includes(query.toLowerCase()))
    )
    : [];

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', justifyContent: 'center', paddingTop: '10vh'
    }} onClick={onClose}>
      <div
        style={{
          width: '100%', maxWidth: '600px', backgroundColor: 'var(--bg-panel)',
          borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '70vh'
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ position: 'relative', padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
          <Search size={20} style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("command_center_search_placeholder")}
            style={{
              width: '100%', padding: '0.75rem 0.75rem 0.75rem 3rem',
              backgroundColor: 'transparent', border: 'none', color: 'var(--text-primary)',
              fontSize: '1.125rem', outline: 'none'
            }}
          />
          <button
            onClick={onClose}
            style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '1rem', overflowY: 'auto', flex: 1 }}>
          {query.length === 0 ? (
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>{t("command_center_quick_links")}</div>
              {quickLinks.map(link => (
                <div
                  key={link.path}
                  onClick={() => { navigate(link.path); onClose(); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem',
                    borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <div style={{ color: 'var(--color-primary)' }}>{link.icon}</div>
                  <div style={{ fontWeight: '500' }}>{link.label}</div>
                </div>
              ))}
            </div>
          ) : (
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>{t("command_center_search_results")}</div>
              {loading ? (
                <div style={{ padding: '1rem', color: 'var(--text-muted)' }}>{t("command_center_searching")}</div>
              ) : (moduleMatches.length > 0 || results.participants.length > 0 || results.rooms.length > 0 || results.activities.length > 0) ? (
                <>
                  {/* Modules */}
                  {moduleMatches.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem', paddingLeft: '0.5rem' }}>{t("command_center_navigation")}</div>
                      {moduleMatches.map(link => (
                        <div
                          key={link.path}
                          onClick={() => handleSelect(link.path)}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem',
                            borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'background-color 0.2s',
                            border: '1px dashed var(--color-primary)'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ color: 'var(--color-primary)' }}>{link.icon}</div>
                            <div style={{ fontWeight: '500' }}>{t("command_center_navigate_to")} {link.label}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Participants */}
                  {results.participants.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem', paddingLeft: '0.5rem' }}>{t("command_center_link_participants")}</div>
                      {results.participants.map(p => (
                        <div
                          key={p.id}
                          onClick={() => handleSelect('/participants')}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem',
                            borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'background-color 0.2s'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                              <User size={16} />
                            </div>
                            <div>
                              <div style={{ fontWeight: '500' }}>{p.fullName}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.email} • {p.organization || p.university}</div>
                            </div>
                          </div>
                          <div style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 'var(--radius-sm)' }}>
                            {p.uniqueCode}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Rooms */}
                  {results.rooms.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem', paddingLeft: '0.5rem' }}>{t("command_center_link_rooms")}</div>
                      {results.rooms.map(r => (
                        <div
                          key={r.id}
                          onClick={() => handleSelect('/rooms')}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem',
                            borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'background-color 0.2s'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                              <BedDouble size={16} />
                            </div>
                            <div>
                              <div style={{ fontWeight: '500' }}>{r.roomNumber}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{r.genderType} • {r.roleType}</div>
                            </div>
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {r.currentOccupancy} / {r.capacity} {t("command_center_occupied")}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Activities */}
                  {results.activities.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem', paddingLeft: '0.5rem' }}>{t("command_center_activities")}</div>
                      {results.activities.map(a => (
                        <div
                          key={a.id}
                          onClick={() => handleSelect('/activities')}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem',
                            borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'background-color 0.2s'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                              <Calendar size={16} />
                            </div>
                            <div>
                              <div style={{ fontWeight: '500' }}>{a.name}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{a.activityType || 'SESSION'}</div>
                            </div>
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {new Date(a.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ padding: '1rem', color: 'var(--text-muted)' }}>{t("command_center_no_results")} "{query}"</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommandCenter;
