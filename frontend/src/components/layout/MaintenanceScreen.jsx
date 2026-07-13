import React from 'react';
import { useTranslation } from 'react-i18next';
import { Wrench } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';

const MaintenanceScreen = () => {
  const { t } = useTranslation();
  const { logout } = useAuth();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-main)',
      color: 'var(--text-primary)',
      padding: '2rem'
    }}>
      <div style={{
        textAlign: 'center',
        maxWidth: '500px',
        padding: '3rem',
        background: 'var(--bg-panel)',
        borderRadius: '16px',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-lg)'
      }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'rgba(234, 179, 8, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem',
          color: '#eab308'
        }}>
          <Wrench size={40} />
        </div>
        
        <h1 style={{
          fontSize: '1.875rem',
          fontWeight: '700',
          marginBottom: '1rem',
          color: 'var(--text-primary)'
        }}>
          {t("maintenance_screen_title")}
        </h1>
        
        <p style={{
          fontSize: '1.125rem',
          color: 'var(--text-secondary)',
          lineHeight: '1.6',
          marginBottom: '2rem'
        }}>
          {t("maintenance_screen_message")}
        </p>

        <button 
          onClick={logout}
          className="btn btn-primary"
          style={{ padding: '0.75rem 1.5rem' }}
        >
          {t("maintenance_back_to_login")}
        </button>
      </div>
    </div>
  );
};

export default MaintenanceScreen;
