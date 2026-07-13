import React, { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, getMe } from '../api/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Load user on mount if token exists or if user doesn't have permissions (old localStorage format)
  useEffect(() => {
    const initAuth = async () => {
      if (token && (!user || !user.permissions)) {
        try {
          const res = await getMe();
          if (res.success) {
            setUser(res.data);
            localStorage.setItem('user', JSON.stringify(res.data));
          }
        } catch (err) {
          console.error("Failed to fetch user", err);
          logout();
        }
      }
      setLoading(false);
    };
    initAuth();

    // Listen for global auth errors from axios interceptor
    const handleAuthError = () => logout();
    window.addEventListener('auth-error', handleAuthError);
    return () => window.removeEventListener('auth-error', handleAuthError);
  }, [token]);

  const login = async (username, password) => {
    const res = await apiLogin(username, password);
    if (res.success) {
      const { accessToken, user: userData } = res.data;
      setToken(accessToken);
      setUser(userData);
      localStorage.setItem('token', accessToken);
      localStorage.setItem('user', JSON.stringify(userData));
      return true;
    }
    return false;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // Check if user has a specific dynamic permission
  const hasPermission = (permission) => {
    if (!user || !user.permissions) return false;
    if (user.role === 'DEVELOPER') return true;
    return user.permissions.includes(permission);
  };

  const hasRole = (roles) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  // DEVELOPER > ADMIN_PLUS_PLUS > ADMIN_PLUS > ADMIN > OC
  const hasMinRole = (requiredRole) => {
    if (!user) return false;
    const roleHierarchy = ['DEVELOPER', 'ADMIN_PLUS_PLUS', 'ADMIN_PLUS', 'ADMIN', 'OC'];
    const userRoleIndex = roleHierarchy.indexOf(user.role);
    const requiredRoleIndex = roleHierarchy.indexOf(requiredRole);
    
    // Lower index means higher privilege
    return userRoleIndex !== -1 && userRoleIndex <= requiredRoleIndex;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAuthenticated: !!token, hasRole, hasMinRole, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
