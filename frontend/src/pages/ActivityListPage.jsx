import React, { useState, useEffect } from 'react';
import { getActivities, deleteActivity } from '../api/activities';
import { getScanHistory } from '../api/scanner';
import { Plus, Trash2, Edit, Eye, Calendar, Clock, CheckCircle, PlayCircle, Search, X } from 'lucide-react';
import ActivityForm from '../components/activities/ActivityForm';
import { useTranslation } from 'react-i18next';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const ActivityListPage = () => {
  const { t } = useTranslation();
  
  const statusConfig = {
    SCHEDULED: { color: 'var(--text-muted)', icon: <Clock size={16} />, label: t("activity_status_scheduled") },
    IN_PROGRESS: { color: 'var(--color-primary)', icon: <PlayCircle size={16} />, label: t("activity_status_in_progress") },
    COMPLETED: { color: 'var(--color-success)', icon: <CheckCircle size={16} />, label: t("activity_status_completed") }
  };

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [historyActivity, setHistoryActivity] = useState(null);
  const [historyScans, setHistoryScans] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');

 const fetchActivities = async () => {
  setLoading(true);

  try {
    const res = await getActivities();

    console.log("Activities API Response:", res);

    let list = [];

    if (res?.success && res?.data) {
      if (Array.isArray(res.data)) {
        list = res.data;
      } else {
        list = res.data.content || [];
      }
    } else if (Array.isArray(res)) {
      list = res;
    } else if (res?.content) {
      list = res.content;
    }

    const sorted = list.sort(
      (a, b) => new Date(a.startTime) - new Date(b.startTime)
    );

    setActivities(sorted);

  } catch (error) {
    console.error("Failed to fetch activities", error);
  } finally {
    setLoading(false);
  }
};
  useEffect(() => {
    fetchActivities();

    // Listen for activity changes from other roles
    const token = localStorage.getItem('token');
    let wsClient = null;
    if (token) {
      wsClient = new Client({
        webSocketFactory: () => new SockJS('/api/v1/ws-eventms'),
        connectHeaders: { Authorization: `Bearer ${token}` },
        onConnect: () => {
          wsClient.subscribe('/topic/notifications', (msg) => {
            if (msg.body) {
              const event = JSON.parse(msg.body);
              if (event.eventType === 'ACTIVITY_ADDED' || event.eventType === 'ACTIVITY_UPDATED' || event.eventType === 'ACTIVITY_DELETED' || event.eventType === 'ACTIVITY_START') {
                fetchActivities();
              }
            }
          });
        }
      });
      wsClient.activate();
    }

    return () => {
      if (wsClient) wsClient.deactivate();
    };
  }, []);

  const handleSuccess = () => {
    setShowForm(false);
    setSelectedActivity(null);
    fetchActivities();
  };

  const handleDelete = async (id) => {
    if (window.confirm(t("activity_delete_confirm"))) {
      try {
        await deleteActivity(id);
        fetchActivities();
      } catch (error) {
        console.error("Failed to delete", error);
      }
    }
  };

  const openEdit = (activity) => {
    setSelectedActivity(activity);
    setShowForm(true);
  };

  const openHistory = async (activity) => {
    setHistoryActivity(activity);
    setHistoryLoading(true);
    setShowHistory(true);

    try {
      const prefix = activity.activityType === 'MEAL' ? 'MEAL_' : 'ACTIVITY_';
      const res = await getScanHistory(`${prefix}${activity.id}`);
      let scans = [];

      if (Array.isArray(res)) {
        scans = res;
      } else if (res?.success && Array.isArray(res.data)) {
        scans = res.data;
      } else if (res?.data && Array.isArray(res.data.content)) {
        scans = res.data.content;
      } else if (res?.content && Array.isArray(res.content)) {
        scans = res.content;
      }

      setHistoryScans(scans);
    } catch (error) {
      console.error('Failed to fetch activity scan history', error);
      setHistoryScans([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const closeHistory = () => {
    setShowHistory(false);
    setHistoryActivity(null);
    setHistoryScans([]);
  };

  const parseLocalDate = (dateString) => {
    if (!dateString) return new Date();
    const parts = dateString.split(/[-T:]/);
    if (parts.length >= 5) {
      return new Date(
        parseInt(parts[0], 10),
        parseInt(parts[1], 10) - 1,
        parseInt(parts[2], 10),
        parseInt(parts[3], 10),
        parseInt(parts[4], 10)
      );
    }
    return new Date(dateString);
  };

  const formatTime = (dateString) => {
    return parseLocalDate(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const formatDate = (dateString) => {
    return parseLocalDate(dateString).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t("activity_management")}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {t("activity_manage_description")}
          </p>
        </div>
        
        <button className="btn btn-primary" onClick={() => { setSelectedActivity(null); setShowForm(true); }}>
          <Plus size={18} /> {t("activity_add")}
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        {/* Search & Filter */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div className="search-container" style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" className="input-field" placeholder={t("activity_search_placeholder")} 
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} 
              style={{ paddingLeft: '2.5rem' }} 
            />
          </div>
          <select className="input-field" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ width: '160px' }}>
            <option value="ALL">{t("type_all")}</option>
            <option value="SESSION">{t("type_session")}</option>
            <option value="MEAL">{t("type_meal")}</option>
            <option value="WORKSHOP">{t("type_workshop")}</option>
            <option value="OTHER">{t("type_other")}</option>
          </select>
        </div>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{t("loading")}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {activities.length === 0 ? (
               <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                 {t("activity_no_found")}
               </div>
            ) : (
              activities
                .filter(a => typeFilter === 'ALL' || a.activityType === typeFilter)
                .filter(a => {
                  if (!searchQuery.trim()) return true;
                  const q = searchQuery.toLowerCase();
                  return a.name?.toLowerCase().includes(q) || a.description?.toLowerCase().includes(q);
                })
                .map(activity => {
                const status = statusConfig[activity.status] || statusConfig.SCHEDULED;
                return (
                  <div key={activity.id} style={{ 
                    display: 'flex', 
                    alignItems: 'stretch',
                    backgroundColor: 'rgba(15, 23, 42, 0.4)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden'
                  }}>
                    {/* Time indicator column */}
                    <div style={{ 
                      padding: '1.5rem', 
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      borderRight: '1px solid var(--border-color)',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      minWidth: '120px'
                    }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                        {formatDate(activity.startTime)}
                      </div>
                      <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>
                        {formatTime(activity.startTime)}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        {t("time_to")} {formatTime(activity.endTime)}
                      </div>
                    </div>
                    
                    {/* Main content */}
                    <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>{activity.name}</h3>
                            {activity.activityType && (
                              <span style={{ padding: '0.15rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '500', backgroundColor: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6', marginRight: '0.5rem' }}>
                                {t(`type_${activity.activityType.toLowerCase()}`)}
                              </span>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: status.color, fontSize: '0.875rem', fontWeight: '500' }}>
                            {status.icon} {status.label}
                          </div>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem', whiteSpace: 'pre-line' }}>
                          {activity.description}
                        </p>
                      </div>
                      
                      <div className="page-header">
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                          {t("activity_id_qr_context", { id: activity.id })}
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button onClick={() => openHistory(activity)} className="btn btn-secondary" style={{ padding: '0.5rem' }} title={t("action_view_scans")}>
                            <Eye size={16} />
                          </button>
                          <button onClick={() => openEdit(activity)} className="btn btn-secondary" style={{ padding: '0.5rem' }} title={t("action_edit")}>
                            <Edit size={16} />
                          </button>
                          <button onClick={() => handleDelete(activity.id)} className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--color-error)' }} title={t("action_delete")}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>

      {showForm && (
        <ActivityForm 
          activity={selectedActivity}
          onClose={() => { setShowForm(false); setSelectedActivity(null); }} 
          onSuccess={handleSuccess} 
        />
      )}

      {showHistory && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 50,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="glass-panel" style={{
            width: '100%', maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem'
          }}>
            <div className="page-header" style={{ marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                  {t('activity_scan_history_title', { name: historyActivity?.name || t('activity_scan_history') })}
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  {t('activity_scan_history_description')}
                </p>
              </div>
              <button onClick={closeHistory} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={24} />
              </button>
            </div>

            {historyLoading ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                {t('loading')}
              </div>
            ) : historyScans.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                {t('activity_scan_history_no_scans')}
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table-responsive" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      <th style={{ padding: '1rem' }}>{t('table_participant_name')}</th>
                      <th style={{ padding: '1rem' }}>{t('table_id')}</th>
                      <th style={{ padding: '1rem' }}>{t('table_role')}</th>
                      <th style={{ padding: '1rem' }}>{t('table_scan_time')}</th>
                      <th style={{ padding: '1rem' }}>{t('table_status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyScans.map((scan) => (
                      <tr key={scan.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '1rem', fontWeight: '500' }}>
                          {scan.participant?.fullName || scan.scannedCode || t('unknown')}
                        </td>
                        <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                          {scan.participant?.assignedNumber || scan.participant?.id || scan.scannedCode || t('not_available')}
                        </td>
                        <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                          {scan.participant?.participantRole || t('unknown')}
                        </td>
                        <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                          {scan.scanTime ? new Date(scan.scanTime).toLocaleString() : t('not_available')}
                        </td>
                        <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                          {scan.success ? t('status_success') : t('status_failed')}<br />
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{scan.message || '-'}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityListPage;
