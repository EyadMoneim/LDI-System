import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { useTranslation } from 'react-i18next';
import { 
  LayoutDashboard, 
  Flag,
  Users, 
  QrCode, 
  BedDouble, 
  Calendar, 
  Utensils, 
  ClipboardList, 
  BarChart3, 
  Settings,
  Shield 
} from 'lucide-react';

const Sidebar = () => {
  const { hasPermission } = useAuth();
  const { t } = useTranslation();

  const navItems = [
    { path: '/dashboard', label: t('dashboard'), icon: <LayoutDashboard size={20} />, permission: 'DASHBOARD' },
    { path: '/events', label: t('events'), icon: <Flag size={20} />, permission: 'MANAGE_EVENTS' },
    { path: '/forms', label: t('sidebar_forms'), icon: <ClipboardList size={20} />, permission: 'MANAGE_FORMS' },
    { path: '/participants', label: t('participants'), icon: <Users size={20} />, permission: 'MANAGE_PARTICIPANTS' },
    { path: '/scanner', label: t('sidebar_scanner'), icon: <QrCode size={20} />, permission: 'SCAN_WRITE' },
    { path: '/qr-display', label: t('sidebar_qr_codes'), icon: <QrCode size={20} />, permission: 'MANAGE_QR' },
    { path: '/rooms', label: t('sidebar_rooms'), icon: <BedDouble size={20} />, permission: 'MANAGE_ROOMS' },
    { path: '/activities', label: t('sidebar_activities'), icon: <Calendar size={20} />, permission: 'MANAGE_ACTIVITIES' },
    { path: '/meals', label: t('sidebar_restaurant'), icon: <Utensils size={20} />, permission: 'MANAGE_MEALS' },
    { path: '/surveys', label: t('sidebar_surveys'), icon: <ClipboardList size={20} />, permission: 'MANAGE_SURVEYS' },
    { path: '/users', label: t('users'), icon: <Shield size={20} />, permission: 'MANAGE_USERS' },
    { path: '/reports', label: t('sidebar_reports'), icon: <BarChart3 size={20} />, permission: 'ANALYTICS_READ' },
    { path: '/settings', label: t('settings'), icon: <Settings size={20} />, permission: 'SYSTEM_SETTINGS' },
  ];

  return (
    <aside className="sidebar-wrapper" style={{
      width: '260px',
      backgroundColor: 'var(--bg-panel)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'all 0.3s ease'
    }}>
      <div className="sidebar-header" style={{
        padding: '1.5rem',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden'
        }}>
          <img
            src="https://rbjkis7zqx.ufs.sh/f/4UPD8CWlzrFkn1rutn0yCHQefDZsWd7xL3UrpS5whMTnkouz"
            alt="Logo"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block'
            }}
          />
        </div>
        <h1 style={{ fontSize: '1.25rem', fontWeight: '600', margin: 0 }} className="text-gradient">
          LDI-MS
        </h1>
      </div>

      <nav className="sidebar-nav" style={{ flex: 1, padding: '1rem 0', overflowY: 'auto' }}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {navItems.map((item) => {
            if (!hasPermission(item.permission)) return null;

            return (
              <li key={item.path} style={{ margin: '0.25rem 1rem' }}>
                <NavLink
                  to={item.path}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    color: isActive ? 'white' : 'var(--text-secondary)',
                    backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                    textDecoration: 'none',
                    fontWeight: isActive ? '500' : '400',
                    transition: 'all 0.2s ease',
                  })}
                >
                  {item.icon}
                  {item.label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
