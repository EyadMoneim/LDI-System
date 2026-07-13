import React, { useState, useEffect } from 'react';
import { getDashboardMetrics, getRecentScans } from '../api/dashboard';
import { Users, BedDouble, Utensils, ClipboardList, Activity, Wifi, ShieldAlert } from 'lucide-react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useTranslation } from 'react-i18next';

const DashboardPage = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liveFeed, setLiveFeed] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        const res = await getDashboardMetrics();
        if (res.success) {
          setMetrics(res.data);
        }
      } catch (err) {
        console.error("Failed to load metrics", err);
      } finally {
        setLoading(false);
      }
    };
    
    const fetchRecentScans = async () => {
      try {
        const res = await getRecentScans();
        if (res.success) {
          setLiveFeed(res.data || []);
        }
      } catch (err) {
        console.error("Failed to load recent scans", err);
      }
    };
    
    fetchMetrics();
    fetchRecentScans();

    // Setup WebSocket
    const token = localStorage.getItem('token');
    if (!token) return;

    const client = new Client({
      // The API proxy points /api/v1 to localhost:8080.
      webSocketFactory: () => new SockJS('/api/v1/ws-eventms'),
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      debug: (str) => {
        // console.log(str);
      },
      onConnect: () => {
        setWsConnected(true);
        client.subscribe('/topic/dashboard', (message) => {
          if (message.body) {
            const event = JSON.parse(message.body);
            
            // Prepend to live feed (keep last 20)
            setLiveFeed(prev => [event, ...prev].slice(0, 20));

            // Optimistically update aggregate metrics based on the incoming event
            setMetrics(prev => {
              if (!prev) return prev;
              const newMetrics = { ...prev };
              
              if (event.eventType === 'SCAN' && event.success) {
                if (event.context === 'MAIN_GATE' && !event.message.includes('already')) {
                  newMetrics.checkedInParticipants += 1;
                } else if (event.context.startsWith('LUNCH') || event.context.startsWith('DINNER') || event.context.startsWith('BREAKFAST')) {
                  newMetrics.mealsServedToday += 1;
                }
              }
              
              if (event.eventType === 'ROOM_UPDATE') {
                  // Tricky to incrementally update occupancy rate cleanly, so just re-fetch aggregate metrics in background
                  fetchMetrics();
              }
              
              return newMetrics;
            });
          }
        });
      },
      onWebSocketClose: () => setWsConnected(false),
      onDisconnect: () => setWsConnected(false),
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, []);

  if (loading && !metrics) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{t("dashboard_loading")}</div>;
  }

  if (!metrics) {
  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      {t("dashboard_failed")}
    </div>
  );
}

  const checkInRate = metrics.totalParticipants > 0 
    ? Math.round((metrics.checkedInParticipants / metrics.totalParticipants) * 100) 
    : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t("dashboard_overview")}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             {wsConnected ? (
               <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-success)', fontSize: '0.875rem' }}>
                 <Wifi size={14} /> {t("dashboard_live_active")}
               </span>
             ) : (
               <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-error)', fontSize: '0.875rem' }}>
                 <ShieldAlert size={14} /> {t("dashboard_live_disconnected")}
               </span>
             )}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        
        {/* Participants Card */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>{t("dashboard_event_attendance")}</div>
            <div style={{ padding: '0.5rem', backgroundColor: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', color: 'var(--color-primary)' }}>
              <Users size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            {metrics.checkedInParticipants} <span style={{fontSize:'1.25rem', color:'var(--text-muted)'}}>/ {metrics.totalParticipants}</span>
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-panel)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${checkInRate}%`, height: '100%', backgroundColor: 'var(--color-primary)' }}></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>{checkInRate}% {t("dashboard_checked_in")}</span>
            <span>{metrics.totalParticipants - metrics.checkedInParticipants} {t("dashboard_pending")}</span>
          </div>
        </div>

        {/* Rooms Card */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>{t("dashboard_accommodation")}</div>
            <div style={{ padding: '0.5rem', backgroundColor: 'var(--color-success-bg)', borderRadius: 'var(--radius-md)', color: 'var(--color-success)' }}>
              <BedDouble size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            {metrics.totalOccupancy} <span style={{fontSize:'1.25rem', color:'var(--text-muted)'}}>/ {metrics.totalCapacity}</span>
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-panel)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${metrics.occupancyRate}%`, height: '100%', backgroundColor: 'var(--color-success)' }}></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>{metrics.occupancyRate}% {t("dashboard_full")}</span>
            <span>{metrics.totalRooms} {t("dashboard_total_rooms")}</span>
          </div>
        </div>

      </div>

      {/* Attendance Breakdown by Role */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '500', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          {t("dashboard_attendance_breakdown")}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          {/* Students */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ fontWeight: '500' }}>{t("role_students")}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{metrics.checkedInStudents || 0} / {metrics.totalStudents || 0}</span>
            </div>
            <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-panel)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${metrics.totalStudents > 0 ? Math.round((metrics.checkedInStudents / metrics.totalStudents) * 100) : 0}%`, 
                height: '100%', 
                backgroundColor: 'var(--color-primary)' 
              }}></div>
            </div>
          </div>
          
          {/* Supervisors */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ fontWeight: '500' }}>{t("role_supervisors")}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{metrics.checkedInSupervisors || 0} / {metrics.totalSupervisors || 0}</span>
            </div>
            <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-panel)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${metrics.totalSupervisors > 0 ? Math.round((metrics.checkedInSupervisors / metrics.totalSupervisors) * 100) : 0}%`, 
                height: '100%', 
                backgroundColor: 'var(--color-success)' 
              }}></div>
            </div>
          </div>

          {/* Doctors */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ fontWeight: '500' }}>{t("role_doctors")}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{metrics.checkedInDoctors || 0} / {metrics.totalDoctors || 0}</span>
            </div>
            <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-panel)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${metrics.totalDoctors > 0 ? Math.round((metrics.checkedInDoctors / metrics.totalDoctors) * 100) : 0}%`, 
                height: '100%', 
                backgroundColor: 'var(--color-primary-light)' 
              }}></div>
            </div>
          </div>

          {/* Drivers */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ fontWeight: '500' }}>{t("role_drivers")}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{metrics.checkedInDrivers || 0} / {metrics.totalDrivers || 0}</span>
            </div>
            <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-panel)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${metrics.totalDrivers > 0 ? Math.round((metrics.checkedInDrivers / metrics.totalDrivers) * 100) : 0}%`, 
                height: '100%', 
                backgroundColor: 'var(--color-warning)' 
              }}></div>
            </div>
          </div>

          {/* Workers */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ fontWeight: '500' }}>{t("role_workers")}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{metrics.checkedInWorkers || 0} / {metrics.totalWorkers || 0}</span>
            </div>
            <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-panel)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${metrics.totalWorkers > 0 ? Math.round((metrics.checkedInWorkers / metrics.totalWorkers) * 100) : 0}%`, 
                height: '100%', 
                backgroundColor: '#f97316' 
              }}></div>
            </div>
          </div>

          {/* OC */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ fontWeight: '500' }}>{t("role_ocs")}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{metrics.checkedInOcs || 0} / {metrics.totalOcs || 0}</span>
            </div>
            <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-panel)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${metrics.totalOcs > 0 ? Math.round((metrics.checkedInOcs / metrics.totalOcs) * 100) : 0}%`, 
                height: '100%', 
                backgroundColor: '#9ca3af' 
              }}></div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Charts Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        
        {/* Gender Chart */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '500', marginBottom: '1rem', textAlign: 'center' }}>{t("dashboard_gender_distribution")}</h3>
          <div style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: t("gender_male"), value: metrics.maleParticipants || 0, color: '#3b82f6' },
                    { name: t("gender_female"), value: metrics.femaleParticipants || 0, color: '#ec4899' }
                  ]}
                  cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value"
                >
                  {
                    [{ color: '#3b82f6' }, { color: '#ec4899' }].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))
                  }
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', fontSize: '0.875rem' }}>
             <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>{t("gender_male")}: {metrics.maleParticipants || 0}</span>
             <span style={{ color: '#ec4899', fontWeight: 'bold' }}>{t("gender_female")}: {metrics.femaleParticipants || 0}</span>
          </div>
        </div>

        {/* Check-ins Chart */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '500', marginBottom: '1rem', textAlign: 'center' }}>{t("dashboard_checkin_status")}</h3>
          <div style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: t("status_checked_in"), value: metrics.checkedInParticipants || 0, color: '#10b981' },
                    { name: t("status_pending"), value: (metrics.totalParticipants - metrics.checkedInParticipants) || 0, color: '#6b7280' }
                  ]}
                  cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value"
                >
                  {
                    [{ color: '#10b981' }, { color: '#6b7280' }].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))
                  }
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* University Chart */}
        <div className="glass-panel" style={{ padding: '1.5rem', gridColumn: '1 / -1' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '500', marginBottom: '1rem' }}>{t("dashboard_university_participants")}</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={Object.entries(metrics.universityStats || {}).map(([name, count]) => ({ name, count })).sort((a,b)=>b.count-a.count)}>
                <XAxis dataKey="name" tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff'}} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Activity Attendance Chart */}
        <div className="glass-panel" style={{ padding: '1.5rem', gridColumn: '1 / -1' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '500', marginBottom: '1rem' }}>{t("dashboard_activity_attendance")}</h3>
          <div style={{ height: '300px' }}>
            {Object.keys(metrics.activityStats || {}).length === 0 ? (
               <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                 {t("dashboard_no_activity_data")}
               </div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={Object.entries(metrics.activityStats || {}).map(([name, count]) => ({ name, count })).sort((a,b)=>b.count-a.count)}>
                <XAxis dataKey="name" tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff'}} />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            )}
          </div>
        </div>
        
      </div>
      
      {/* Secondary Row */}
      <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
         <div className="glass-panel" style={{ padding: '1.5rem', minHeight: '300px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '500' }}>{t("dashboard_live_feed")}</h3>
              <button onClick={() => setLiveFeed([])} className="btn btn-secondary btn-sm" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>
                {t("dashboard_clear_history")}
              </button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingRight: '0.5rem' }}>
               {liveFeed.length === 0 ? (
                 <div style={{ margin: 'auto', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Activity size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                    {t("dashboard_waiting_events")}
                 </div>
               ) : (
                 liveFeed.map((event, idx) => (
                   <div key={idx} style={{ 
                     display: 'flex', gap: '1rem', padding: '0.75rem', 
                     backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)',
                     borderLeft: `3px solid ${event.success ? 'var(--color-success)' : 'var(--color-error)'}`
                   }}>
                     <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                       {new Date(event.timestamp).toLocaleTimeString()}
                     </div>
                     <div>
                       <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                         {event.eventType === 'ROOM_UPDATE' ? event.message : `${event.participantName} (${event.participantCode})`}
                       </div>
                       {event.eventType === 'SCAN' && (
                         <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                           {t("dashboard_context")} {event.context} - {event.message}
                         </div>
                       )}
                     </div>
                   </div>
                 ))
               )}
            </div>
         </div>
         <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '500' }}>{t("dashboard_quick_actions")}</h3>
            <button className="btn btn-primary" style={{ justifyContent: 'flex-start' }} onClick={() => window.location.href='/scanner'}>
              {t("dashboard_action_scanner")}
            </button>
            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => window.location.href='/participants'}>
              {t("dashboard_action_participants")}
            </button>
            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => window.location.href='/rooms'}>
              {t("dashboard_action_heatmap")}
            </button>
         </div>
      </div>
    </div>
  );
};

export default DashboardPage;
