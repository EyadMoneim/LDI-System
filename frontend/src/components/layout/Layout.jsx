import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MaintenanceScreen from './MaintenanceScreen';
import { useAuth } from '../../auth/AuthContext';
import { getMaintenanceStatus } from '../../api/settings';

const Layout = () => {
  const { user } = useAuth();
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkMaintenance = async () => {
      try {
        const status = await getMaintenanceStatus();
        setIsMaintenance(status);
      } catch (err) {
        console.error("Failed to check maintenance status", err);
      } finally {
        setLoading(false);
      }
    };
    checkMaintenance();
  }, []);

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-main)', color: 'var(--text-primary)' }}>Loading...</div>;
  }

  // Maintenance check with Developer bypass
  if (isMaintenance && user?.role !== 'DEVELOPER') {
    return <MaintenanceScreen />;
  }

  return (
    <div className="layout-wrapper" style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <div className="main-content-wrapper" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Header />
        <main style={{ 
          flex: 1, 
          overflowY: 'auto', 
          padding: '2rem',
          backgroundColor: 'var(--bg-main)'
        }}>
          <div className="container animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
