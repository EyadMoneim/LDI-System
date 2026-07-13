import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export const IndexRedirector = () => {
  const { hasPermission, user } = useAuth();

  // Also check localStorage directly as a fallback for the race condition
  // right after login where React state hasn't committed yet
  let permissions = user?.permissions || [];
  if (permissions.length === 0) {
    try {
      const saved = localStorage.getItem('user');
      if (saved) {
        const parsed = JSON.parse(saved);
        permissions = parsed?.permissions || [];
      }
    } catch (e) { /* ignore */ }
  }

  const checkPerm = (perm) => {
    return hasPermission(perm) || permissions.includes(perm);
  };

  // The order of priority for auto-redirection
  const navigationItems = [
    { path: '/dashboard', permission: 'DASHBOARD' },
    { path: '/events', permission: 'MANAGE_EVENTS' },
    { path: '/forms', permission: 'MANAGE_FORMS' },
    { path: '/participants', permission: 'MANAGE_PARTICIPANTS' },
    { path: '/scanner', permission: 'SCAN_WRITE' },
    { path: '/qr-display', permission: 'MANAGE_QR' },
    { path: '/rooms', permission: 'MANAGE_ROOMS' },
    { path: '/activities', permission: 'MANAGE_ACTIVITIES' },
    { path: '/meals', permission: 'MANAGE_MEALS' },
    { path: '/surveys', permission: 'MANAGE_SURVEYS' },
    { path: '/users', permission: 'MANAGE_USERS' },
    { path: '/reports', permission: 'ANALYTICS_READ' },
    { path: '/settings', permission: 'SYSTEM_SETTINGS' },
  ];

  for (const item of navigationItems) {
    if (checkPerm(item.permission)) {
      return <Navigate to={item.path} replace />;
    }
  }

  // Fallback — show dashboard rather than an error page
  return <Navigate to="/dashboard" replace />;
};

