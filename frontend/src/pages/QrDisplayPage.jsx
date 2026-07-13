import React, { useState, useEffect, useRef } from 'react';
import { QrCode, Download, Printer, Search, Filter } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../api/axios';
import { useTranslation } from 'react-i18next';

const QrDisplayPage = () => {
  const { t } = useTranslation();
  const [participants, setParticipants] = useState([]);
  const [filteredParticipants, setFilteredParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const printRef = useRef();

  // Generate IDs 1 to 250
  const badges = Array.from({ length: 250 }, (_, i) => {
    const id = i + 1;
    const qrString = `LDI-QR-${id.toString().padStart(3, '0')}`;
    return { id, qrString };
  });

  useEffect(() => {
    fetchAllParticipants();
  }, []);

  useEffect(() => {
    let filtered = [...participants];
    
    if (roleFilter !== 'ALL') {
      filtered = filtered.filter(p => p.participantRole === roleFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.fullName?.toLowerCase().includes(q) ||
        p.uniqueCode?.toLowerCase().includes(q) ||
        String(p.assignedNumber).includes(q)
      );
    }

    setFilteredParticipants(filtered);
  }, [participants, searchQuery, roleFilter]);

  const fetchAllParticipants = async () => {
    setLoading(true);
    try {
      const res = await api.get('/participants', { params: { page: 0, size: 10000 } });
      if (res.data) {
        const sorted = res.data.sort((a, b) => (a.assignedNumber || 9999) - (b.assignedNumber || 9999));
        setParticipants(sorted);
      }
    } catch (err) {
      console.error('Failed to fetch participants', err);
    } finally {
      setLoading(false);
    }
  };

  const generateQrDataUrl = (text) => {
    return `${api.defaults.baseURL}/public/forms/qr/${encodeURIComponent(text)}`;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    const cards = filteredParticipants.map(p => `
      <div style="display:inline-block;width:200px;margin:10px;padding:15px;border:1px solid #ddd;border-radius:8px;text-align:center;page-break-inside:avoid;">
        <img src="${generateQrDataUrl(p.uniqueCode)}" width="150" height="150" style="margin-bottom:8px;" />
        <div style="font-weight:bold;font-size:14px;">${p.fullName}</div>
        <div style="font-size:12px;color:#666;">#${p.assignedNumber || '—'} | ${p.participantRole}</div>
        <div style="font-size:10px;color:#999;margin-top:4px;">${p.uniqueCode}</div>
      </div>
    `).join('');

    printWindow.document.write(`
      <html>
        <head><title>QR Codes - LDI Event</title></head>
        <body style="font-family:Arial,sans-serif;">
          <h2 style="text-align:center;">LDI Event - Participant QR Codes</h2>
          <div style="text-align:center;">${cards}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  };

  const handleDownloadSingle = async (participant) => {
    try {
      const response = await fetch(generateQrDataUrl(participant.uniqueCode));
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `qr_${participant.assignedNumber || participant.uniqueCode}.png`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download QR', err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div className="no-print page-header">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t('qr_title')}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {t('qr_subtitle')} {filteredParticipants.length}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button onClick={() => window.print()} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Printer size={18} /> {t('qr_print_page')}
          </button>
          <button onClick={handlePrint} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Printer size={18} /> {t('qr_print_participants')} ({filteredParticipants.length})
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel no-print" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="search-container" style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input-field"
            placeholder={t('qr_search_placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
        <select
          className="input-field"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{ width: '180px' }}
        >
          <option value="ALL">{t('qr_all_roles')}</option>
          <option value="STUDENT">{t('qr_students')}</option>
          <option value="SUPERVISOR">{t('qr_supervisors')}</option>
          <option value="DRIVER">{t('qr_drivers')}</option>
          <option value="OC">{t('pub_reg_oc')}</option>
          <option value="WORKER">{t('qr_workers')}</option>
          <option value="DOCTOR">{t('qr_doctors')}</option>
        </select>
      </div>

      {/* QR Grid */}
      {loading ? (
        <div className="no-print" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{t('qr_loading')}</div>
      ) : (
        <div ref={printRef} className="print-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '1rem'
        }}>
          {filteredParticipants.map(p => (
            <div key={p.id} className="glass-panel print-card" style={{
              padding: '1.25rem',
              textAlign: 'center',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              cursor: 'default',
              pageBreakInside: 'avoid'
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <img
                src={generateQrDataUrl(p.uniqueCode)}
                alt={`QR for ${p.fullName}`}
                style={{ width: '160px', height: '160px', margin: '0 auto 0.75rem auto', display: 'block', borderRadius: '8px', backgroundColor: 'white', padding: '8px' }}
              />
              <div style={{ fontWeight: '600', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{p.fullName}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                <span style={{ padding: '0.15rem 0.5rem', borderRadius: '9999px', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', fontWeight: '500', fontSize: '0.7rem' }}>
                  {p.participantRole}
                </span>
                {p.assignedNumber && (
                  <span style={{ marginLeft: '0.5rem', fontFamily: 'monospace', fontWeight: 'bold' }}>#{p.assignedNumber}</span>
                )}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace', marginBottom: '0.5rem' }}>{p.uniqueCode}</div>
              <button
                onClick={() => handleDownloadSingle(p)}
                className="btn btn-secondary no-print"
                style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.5rem' }}
              >
                <Download size={14} /> {t('qr_download')}
              </button>
            </div>
          ))}

          {filteredParticipants.length === 0 && (
            <div className="no-print" style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              {t('qr_no_match')}
            </div>
          )}
        </div>
      )}

      {/* Pre-generated Badges Section */}
      <div style={{ marginTop: '3rem', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }}>
        <h2 className="no-print" style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>{t('qr_blank_badges')}</h2>
        <div className="print-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '2rem',
          justifyItems: 'center'
        }}>
          {badges.map(b => {
            const isTaken = participants.some(p => p.assignedNumber === b.id || p.uniqueCode === b.qrString);
            return (
              <div key={b.id} className="glass-panel print-card" style={{ 
                display: 'flex', flexDirection: 'column', alignItems: 'center', 
                padding: '1rem', border: '1px solid var(--border-color)', 
                borderRadius: 'var(--radius-md)', background: isTaken ? 'rgba(239, 68, 68, 0.1)' : '#fff', color: isTaken ? '#ef4444' : '#000',
                pageBreakInside: 'avoid', opacity: isTaken ? 0.6 : 1
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>ID: {b.id}</h3>
                  <span style={{ 
                    padding: '0.25rem 0.5rem', 
                    borderRadius: '4px', 
                    fontSize: '0.75rem', 
                    fontWeight: 'bold',
                    backgroundColor: isTaken ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                    color: isTaken ? '#ef4444' : '#10b981',
                    border: `1px solid ${isTaken ? '#ef4444' : '#10b981'}`
                  }}>
                    {isTaken ? t('qr_taken') : t('qr_available')}
                  </span>
                </div>
                <QRCodeSVG value={b.qrString} size={150} level="H" />
                <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: isTaken ? '#ef4444' : '#666' }}>
                  {isTaken ? t('qr_already_assigned') : b.qrString}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body, html { background: white !important; color: black !important; }
          .glass-panel { border: none !important; box-shadow: none !important; }
          .print-grid {
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 1rem !important;
            display: grid !important;
          }
          .print-card {
            border: 1px solid #ccc !important;
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
};

export default QrDisplayPage;
