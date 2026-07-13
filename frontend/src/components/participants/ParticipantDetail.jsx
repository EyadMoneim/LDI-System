import React, { useState, useEffect } from 'react';
import { X, Mail, School, CreditCard, Clock, QrCode } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const ParticipantDetail = ({ participant, onClose }) => {
  const { t } = useTranslation();
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    let active = true;
    const fetchQrCode = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/v1/qr/${participant.uniqueCode}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!response.ok) throw new Error('Failed to fetch QR');
        const blob = await response.blob();
        if (active) {
          const url = URL.createObjectURL(blob);
          setQrUrl(url);
        }
      } catch (err) {
        console.error("Failed to load QR code image", err);
      }
    };

    fetchQrCode();

    return () => {
      active = false;
      if (qrUrl) {
        URL.revokeObjectURL(qrUrl);
      }
    };
  }, [participant.uniqueCode]);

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
        
        {/* Header */}
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.25rem' }}>{participant.fullName}</h2>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', fontWeight: '500' }}>
                {participant.participantRole}
              </span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {participant.gender}
              </span>
            </div>
          </div>
          <button onClick={onClose} style={{ color: 'var(--text-secondary)' }}><X size={20} /></button>
        </div>

        {/* Content */}
        <div className="responsive-grid" style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 200px', gap: '2rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
              <CreditCard size={18} />
              <span style={{ fontSize: '0.875rem' }}>{t("detail_national_id")} <span style={{ color: 'var(--text-primary)' }}>{participant.nationalId}</span></span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
              <Mail size={18} />
              <span style={{ fontSize: '0.875rem' }}>{t("detail_email")} <span style={{ color: 'var(--text-primary)' }}>{participant.email}</span></span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
              <School size={18} />
              <span style={{ fontSize: '0.875rem' }}>{t("detail_university")} <span style={{ color: 'var(--text-primary)' }}>{participant.university}</span></span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
              <Clock size={18} />
              <span style={{ fontSize: '0.875rem' }}>{t("detail_status")} 
                {participant.checkedIn ? (
                  <span style={{ color: 'var(--color-success)', marginLeft: '0.5rem' }}>{t("detail_checked_in_at")} {new Date(participant.checkedInAt).toLocaleString()}</span>
                ) : (
                  <span style={{ color: 'var(--color-warning)', marginLeft: '0.5rem' }}>{t("detail_pending_check_in")}</span>
                )}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', padding: '1rem', backgroundColor: 'rgba(15, 23, 42, 0.5)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <div style={{ width: '150px', height: '150px', backgroundColor: 'white', padding: '0.5rem', borderRadius: '8px' }}>
              {qrUrl ? (
                <img 
                  src={qrUrl} 
                  alt="QR Code" 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#ccc' }}>
                  <QrCode size={48} />
                </div>
              )}
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t("detail_unique_code")}</div>
              <div style={{ fontFamily: 'monospace', fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                {participant.uniqueCode}
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default ParticipantDetail;
