import React, { useState, useEffect } from 'react';
import { getScanHistory } from '../api/scanner';
import { getActivities } from '../api/activities';
import { Utensils, Search, UserCheck, Download, Users, User, Shield, Briefcase, HeartPulse, Bus, UtensilsCrossed, CheckCircle2, RotateCcw } from 'lucide-react';
import api from '../api/axios';
import { useTranslation } from 'react-i18next';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const MealListPage = () => {
  const [context, setContext] = useState(() => localStorage.getItem('activeMealContext') || 'LUNCH_DAY1');
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [meals, setMeals] = useState([]);
  const [totalParticipants, setTotalParticipants] = useState(0);
  const { t } = useTranslation();

  const [manualCounts, setManualCounts] = useState({ ocCount: 0, doctorCount: 0, workerCount: 0, driverCount: 0, externalCount: 0 });

  // Fetch dynamic meals
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const res = await getActivities();
        const data = Array.isArray(res) ? res : (res.data || []);
        setMeals(data.filter(a => a.activityType === 'MEAL'));
      } catch (err) {
        console.error("Failed to load meals", err);
      }
    };
    fetchActivities();

    // Listen for activity/meal changes from other roles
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
              if (event.eventType === 'ACTIVITY_ADDED' || event.eventType === 'ACTIVITY_UPDATED' || event.eventType === 'ACTIVITY_DELETED') {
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

  // Fetch total participants count
  useEffect(() => {
    const fetchTotalParticipants = async () => {
      try {
        const res = await api.get('/participants', { params: { page: 0, size: 1 } });
        if (res.totalElements != null) {
          setTotalParticipants(res.totalElements);
        }
      } catch (err) {
        console.error("Failed to fetch total participants", err);
      }
    };
    fetchTotalParticipants();
  }, []);

  const fetchScans = async () => {
    try {
      setLoading(prev => scans.length === 0 ? true : prev);
      const res = await getScanHistory(context);
      let newScans = [];
      if (Array.isArray(res)) {
        newScans = res;
      } else if (res?.success && Array.isArray(res.data)) {
        newScans = res.data;
      } else if (res?.data && Array.isArray(res.data.content)) {
        newScans = res.data.content;
      } else if (res?.content && Array.isArray(res.content)) {
        newScans = res.content;
      }
      setScans(newScans);
      
      try {
        const manualRes = await api.get(`/meals/manual/${context}`);
        if (manualRes.data) {
          const loaded = manualRes.data;
          setManualCounts({
            ocCount: loaded.ocCount || 0,
            doctorCount: loaded.doctorCount || 0,
            workerCount: loaded.workerCount || 0,
            driverCount: loaded.driverCount || 0,
            externalCount: loaded.externalCount || 0,
          });
        }
      } catch (manualErr) {
        // Keep existing manual counts on error
      }
    } catch (err) {
      console.error("Failed to fetch meal scans", err);
      // Do NOT clear scans on error — keep showing existing data
    } finally {
      setLoading(false);
    }
  };

  const updateManualCount = async (field, increment) => {
      const newValue = Math.max(0, manualCounts[field] + increment);
      const newCounts = { ...manualCounts, [field]: newValue };
      setManualCounts(newCounts);
      try {
          await api.post(`/meals/manual/${context}`, newCounts);
      } catch (err) {
          console.error("Failed to update manual count", err);
      }
  };

  const resetManualCounts = async () => {
    if (!window.confirm(t("meal_reset_confirm"))) return;
    const resetCounts = { ocCount: 0, doctorCount: 0, workerCount: 0, driverCount: 0, externalCount: 0 };
    setManualCounts(resetCounts);
    try {
      await api.post(`/meals/manual/${context}`, resetCounts);
    } catch (err) {
      console.error("Failed to reset manual counts", err);
    }
  };

  useEffect(() => {
    fetchScans();
    const interval = setInterval(fetchScans, 10000); // Live update every 10s
    return () => clearInterval(interval);
  }, [context]);

  // Sync with active scanner context from localStorage dynamically
  useEffect(() => {
    const handleStorageChange = () => {
      const active = localStorage.getItem('activeMealContext');
      if (active && active !== context) {
        setContext(active);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    const syncInterval = setInterval(handleStorageChange, 1000);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(syncInterval);
    };
  }, [context]);

  const handleExport = async () => {
    try {
      const data = await api.get(`/meals/export?context=${context}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `restaurant_${context}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export", err);
      alert(t("meal_export_failed"));
    }
  };

  const filteredScans = scans.filter(scan => {
    const q = search.toLowerCase();
    const matchesSearch = scan.participant?.fullName?.toLowerCase().includes(q) ||
                          String(scan.participant?.id || '').includes(q);
    return matchesSearch;
  });

  const totalManual = (manualCounts.ocCount || 0) + (manualCounts.doctorCount || 0) + (manualCounts.workerCount || 0) + (manualCounts.driverCount || 0) + (manualCounts.externalCount || 0);
  const totalMealsTaken = scans.length + totalManual;

  const getRoleIcon = (role) => {
    switch((role || '').toUpperCase()) {
      case 'STUDENT': return <User size={16} />;
      case 'SUPERVISOR': return <Shield size={16} />;
      case 'DRIVER': return <Bus size={16} />;
      case 'OC': return <Briefcase size={16} />;
      case 'WORKER': return <Briefcase size={16} />;
      case 'DOCTOR': return <HeartPulse size={16} />;
      default: return <User size={16} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Utensils size={28} style={{ color: 'var(--color-primary)' }} />
            {t("restaurant_module")}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {t("restaurant_manage_description")}
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button onClick={handleExport} className="btn btn-secondary" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Download size={18} /> {t("export_excel")}
          </button>

          <select 
            className="input-field" 
            value={context} 
            onChange={(e) => {
              setContext(e.target.value);
              localStorage.setItem('activeMealContext', e.target.value);
            }}
            style={{ width: '250px', backgroundColor: 'var(--bg-panel)', fontWeight: '600' }}
          >
            {meals.length === 0 ? (
              <>
                <option value="BREAKFAST_DAY1">{t("meal_breakfast_day1")}</option>
                <option value="LUNCH_DAY1">{t("meal_lunch_day1")}</option>
                <option value="DINNER_DAY1">{t("meal_dinner_day1")}</option>
              </>
            ) : (
              meals.map(m => (
                <option key={m.id} value={`MEAL_${m.id}`}>{m.name}</option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Users size={20} style={{ color: 'var(--text-secondary)' }} />
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: '500' }}>{t("total_participants")}</span>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>{totalParticipants}</div>
         </div>
          <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <UtensilsCrossed size={20} style={{ color: 'var(--text-secondary)' }} />
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: '500' }}>{t("total_meals_allowed")}</span>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#f59e0b' }}>{totalParticipants}</div>
         </div>
          <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <CheckCircle2 size={20} style={{ color: 'var(--text-secondary)' }} />
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: '500' }}>{t("total_meals_taken")}</span>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--color-success)' }}>{totalMealsTaken}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              {scans.length} {t("scanned_plus")} {totalManual} {t("manual")}
            </div>
          </div>
      </div>

      {/* Meal List Table */}
      <div className="glass-panel" style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
           <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => updateManualCount('ocCount', 1)}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}
              >
                <Briefcase size={18} /> {t("role_oc")} ({manualCounts.ocCount || 0})
              </button>
              <button
                onClick={() => updateManualCount('workerCount', 1)}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem', fontSize: '0.9rem', backgroundColor: '#f97316', borderColor: '#f97316' }}
              >
                <Briefcase size={18} /> {t("role_worker")} ({manualCounts.workerCount || 0})
              </button>
              <button
                onClick={() => updateManualCount('doctorCount', 1)}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem', fontSize: '0.9rem', backgroundColor: '#8b5cf6', borderColor: '#8b5cf6' }}
              >
                <HeartPulse size={18} /> {t("role_doctor")} ({manualCounts.doctorCount || 0})
              </button>
              <button
                onClick={() => updateManualCount('driverCount', 1)}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem', fontSize: '0.9rem', backgroundColor: '#0ea5e9', borderColor: '#0ea5e9' }}
              >
                <Bus size={18} /> {t("role_driver")} ({manualCounts.driverCount || 0})
              </button>
              <button
                onClick={() => updateManualCount('externalCount', 1)}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem', fontSize: '0.9rem', backgroundColor: '#22c55e', borderColor: '#22c55e' }}
              >
                <User size={18} /> {t("external_comers")} ({manualCounts.externalCount || 0})
              </button>
              <button
                onClick={resetManualCounts}
                className="btn btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}
              >
                {t("action_reset")}
              </button>
           </div>
           <div className="search-container" style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="input-field"
                placeholder={t("meal_search_placeholder")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '2.25rem' }}
              />
           </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          <table className="table-responsive" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                <th style={{ padding: '1rem 0', width: '60px' }}>{t("table_status")}</th>
                <th style={{ padding: '1rem' }}>{t("table_participant_name")}</th>
                <th style={{ padding: '1rem' }}>{t("table_id")}</th>
                <th style={{ padding: '1rem' }}>{t("table_role")}</th>
                <th style={{ padding: '1rem' }}>{t("table_scan_time")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredScans.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    {loading ? t("loading") : t("meal_no_found")}
                  </td>
                </tr>
              ) : (
                filteredScans.map((scan) => (
                  <tr key={scan.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem 0', textAlign: 'center' }}>
                       <UserCheck size={20} style={{ color: 'var(--color-success)' }} />
                    </td>
                    <td style={{ padding: '1rem', fontWeight: '500' }}>{scan.participant?.fullName || scan.participantName || t("unknown")}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{scan.participant?.assignedNumber || scan.participant?.id || t("not_available")}</td>
                    <td style={{ padding: '1rem' }}>
                       <span style={{ 
                         display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                         backgroundColor: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem' 
                       }}>
                          {getRoleIcon(scan.participant?.participantRole)}
                          {scan.participant?.participantRole || t("unknown")}
                       </span>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      {new Date(scan.scanTime).toLocaleTimeString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MealListPage;
