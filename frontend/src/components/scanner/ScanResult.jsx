import React, { useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, XCircle, BedDouble, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const ScanResult = ({ result, onClose }) => {
  const { t } = useTranslation();
  // Auto-close success results after 3 seconds for fast throughput
  useEffect(() => {
    if (result.success && result.status !== 'ALREADY_CHECKED_IN') {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [result, onClose]);

  const isSuccess = result.success;
  const isDuplicate = result.status === 'ALREADY_CHECKED_IN';
  
  let bgColor = isSuccess ? 'var(--color-success-bg)' : 'var(--color-error-bg)';
  let borderColor = isSuccess ? 'var(--color-success)' : 'var(--color-error)';
  let textColor = isSuccess ? 'var(--color-success)' : 'var(--color-error)';
  let Icon = isSuccess ? CheckCircle : XCircle;

  if (isDuplicate) {
    bgColor = 'var(--color-warning-bg)';
    borderColor = 'var(--color-warning)';
    textColor = 'var(--color-warning)';
    Icon = AlertTriangle;
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.8)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100
    }}>
      <div 
        className="glass-panel animate-fade-in" 
        style={{ 
          width: '100%', 
          maxWidth: '500px', 
          border: `2px solid ${borderColor}`,
          boxShadow: `0 0 30px ${bgColor}` 
        }}
      >
        <div style={{ padding: '2rem', textAlign: 'center', borderBottom: `1px solid ${borderColor}` }}>
          <Icon size={64} style={{ color: textColor, margin: '0 auto 1rem auto' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: textColor, marginBottom: '0.5rem' }}>
            {result.message}
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>{t('scan_result_status')} {result.status}</p>
        </div>

        {result.participant && (
          <div style={{ padding: '1.5rem', backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ padding: '1rem', backgroundColor: 'var(--bg-panel)', borderRadius: '50%', color: 'var(--text-secondary)' }}>
                <User size={24} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{result.participant.fullName}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  {t('scan_result_code')} {result.participant.uniqueCode}
                </div>
              </div>
            </div>

            {/* Participant Details Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem' }}>
              <div><strong>{t('scan_result_gender')}</strong> {result.participant.gender}</div>
              <div><strong>{t('scan_result_role')}</strong> {result.participant.participantRole}</div>
              <div><strong>{t('scan_result_national_id')}</strong> {result.participant.nationalId || 'N/A'}</div>
              <div><strong>{t('scan_result_university')}</strong> {result.participant.university}</div>
              <div style={{ gridColumn: 'span 2' }}><strong>{t('scan_result_email')}</strong> {result.participant.email}</div>
            </div>

            {result.assignedRoom && (
              <div style={{ 
                padding: '1.5rem', 
                backgroundColor: 'var(--color-primary-light)', 
                border: '1px solid var(--color-primary)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <BedDouble size={32} style={{ color: 'var(--color-primary)' }} />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {t('scan_result_assigned_room')}
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                    {result.assignedRoom.roomNumber}
                  </div>
                </div>
              </div>
            )}

            {result.mealType && (
              <div style={{ 
                padding: '1rem 1.5rem', 
                backgroundColor: 'var(--color-warning-bg)', 
                border: '1px solid var(--color-warning)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                textAlign: 'left',
                marginTop: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--color-warning)' }}>
                    {result.mealType.replace('_DAY1', ' (Day 1)').replace('_DAY2', ' (Day 2)').replace('BREAKFAST', 'Breakfast').replace('LUNCH', 'Lunch').replace('DINNER', 'Dinner')}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <span>{t('scan_result_meals_served')} <strong>{result.mealsServed}</strong></span>
                  <span>{t('scan_result_meals_left')} <strong>{result.mealsLeft}</strong></span>
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'center' }}>
          <button 
            onClick={onClose} 
            className="btn" 
            style={{ 
              width: '100%', 
              backgroundColor: borderColor, 
              color: isDuplicate ? '#000' : '#fff',
              fontSize: '1.125rem',
              padding: '1rem'
            }}
          >
            {t('scan_result_continue')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScanResult;
