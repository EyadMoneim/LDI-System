import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { useTranslation } from 'react-i18next';
import { Search, LogOut } from 'lucide-react';
import CommandCenter from './CommandCenter';
import NotificationsDropdown from './NotificationsDropdown';

const Header = () => {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const [commandCenterOpen, setCommandCenterOpen] = useState(false);
  const [initialQuery, setInitialQuery] = useState('');
  const [headerQuery, setHeaderQuery] = useState('');
  const headerInputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setInitialQuery('');
        setCommandCenterOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleHeaderInputChange = (e) => {
    const val = e.target.value;
    setHeaderQuery(val);
    setInitialQuery(val);
    if (!commandCenterOpen) {
      setCommandCenterOpen(true);
    }
  };

  const handleClose = () => {
    setCommandCenterOpen(false);
    setHeaderQuery('');
    setInitialQuery('');
    headerInputRef.current?.blur();
  };

  return (
    <header className="header-wrapper" style={{
      height: '64px',
      backgroundColor: 'var(--bg-panel)',
      borderBottom: '1px solid var(--border-color)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 2rem',
    }}>
      <div className="header-search" style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '300px' }}>
        <div style={{ position: 'relative', width: '100%' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            ref={headerInputRef}
            type="text" 
            placeholder={t('header_search_placeholder')} 
            className="input-field"
            style={{ paddingLeft: '2.5rem', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--bg-main)', cursor: 'text' }}
            value={headerQuery}
            onChange={handleHeaderInputChange}
            onFocus={() => { if (!commandCenterOpen) { setInitialQuery(headerQuery); setCommandCenterOpen(true); } }}
          />
        </div>
      </div>

      <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <NotificationsDropdown />

        <div className="header-profile" style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '1px solid var(--border-color)', paddingLeft: '1.5rem' }}>
          <div className="header-profile-text" style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-primary)' }}>
              {user?.fullName || 'User'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)' }}>
              {user?.roleDisplayName || user?.role || 'Role'}
            </div>
          </div>
          
          <button 
            onClick={logout}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'var(--bg-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
              transition: 'all 0.2s'
            }}
            title={t('header_logout')}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
      <CommandCenter isOpen={commandCenterOpen} onClose={handleClose} initialQuery={initialQuery} />
    </header>
  );
};

export default Header;
