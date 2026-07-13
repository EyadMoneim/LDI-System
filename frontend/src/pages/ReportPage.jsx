import React, { useState, useEffect } from 'react';
import { getDashboardMetrics } from '../api/dashboard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, Users, BedDouble, Utensils, Printer, FileSpreadsheet } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const ReportPage = () => {
  const { t } = useTranslation();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        const res = await getDashboardMetrics();
        if (res.success) {
          setMetrics(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch reports metrics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{t('report_loading')}</div>;
  }

  if (!metrics) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-error)' }}>{t('report_load_fail')}</div>;
  }

  // Attendance Chart Data
  const attendanceData = [
    { name: t('report_checked_in_chart'), value: metrics.checkedInParticipants, color: 'var(--color-success)' },
    { name: t('report_pending_chart'), value: Math.max(0, metrics.totalParticipants - metrics.checkedInParticipants), color: 'var(--text-muted)' }
  ];

  // Accommodation Chart Data
  const accommodationData = [
    { name: t('report_occupied'), count: metrics.totalOccupancy, color: 'var(--color-success)' },
    { name: t('report_available_slots'), count: Math.max(0, metrics.totalCapacity - metrics.totalOccupancy), color: 'var(--color-primary)' }
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = async () => {
    try {
      const data = await api.get('/scan/export/report', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'event_report.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export report", err);
      alert(t('report_export_fail'));
    }
  };

  return (
    <div className="reports-print-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div className="page-header no-print">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <BarChart3 size={28} style={{ color: 'var(--color-primary)' }} />
            {t('report_title')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {t('report_subtitle')}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-primary" onClick={handleExportExcel} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileSpreadsheet size={16} /> {t('report_export_excel')}
          </button>
          <button className="btn btn-secondary" onClick={handlePrint} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Printer size={16} /> {t('report_print')}
          </button>
        </div>
      </div>

      {/* Print only header */}
      <div className="print-only" style={{ display: 'none', marginBottom: '2rem', borderBottom: '2px solid #ccc', paddingBottom: '1rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#000' }}>LDI-MS Event Management Report</h1>
        <p style={{ fontSize: '0.875rem', color: '#555' }}>Generated on: {new Date().toLocaleString()}</p>
      </div>

      {/* Summary KPI grid */}
      <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--border-color)' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', color: 'var(--color-primary)' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('report_total_registered')}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{metrics.totalParticipants}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--border-color)' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-success-bg)', borderRadius: 'var(--radius-md)', color: 'var(--color-success)' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('report_checked_in')}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{metrics.checkedInParticipants}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--border-color)' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-success-bg)', borderRadius: 'var(--radius-md)', color: 'var(--color-success)' }}>
            <BedDouble size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('report_occupied_capacity')}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{metrics.totalOccupancy} / {metrics.totalCapacity}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--border-color)' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-warning-bg)', borderRadius: 'var(--radius-md)', color: 'var(--color-warning)' }}>
            <Utensils size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('report_meals_served')}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{metrics.mealsServedToday}</div>
          </div>
        </div>
      </div>

      {/* Visual Analytics section */}
      <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        
        {/* Attendance breakdown chart */}
        <div className="glass-panel" style={{ padding: '1.5rem', minHeight: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1.5rem' }}>{t('report_attendance_rate')}</h3>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={attendanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {attendanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-color)', color: 'white' }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Room capacity monitoring chart */}
        <div className="glass-panel" style={{ padding: '1.5rem', minHeight: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1.5rem' }}>{t('report_accommodation')}</h3>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={accommodationData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                <YAxis stroke="var(--text-secondary)" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-color)', color: 'white' }}
                />
                <Bar dataKey="count" fill="var(--color-primary)" radius={[4, 4, 0, 0]}>
                  {accommodationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* CSS Styles injection for Print Layout compatibility */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
          .glass-panel {
            border: 1px solid #ccc !important;
            background: transparent !important;
            box-shadow: none !important;
            color: black !important;
          }
          aside {
            display: none !important;
          }
          header {
            display: none !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
          }
          .reports-print-container {
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ReportPage;
