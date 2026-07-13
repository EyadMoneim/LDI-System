import React, { useState, useEffect, useRef } from 'react';
import { Bell, Calendar, Clock, X } from 'lucide-react';
import { getRecentNotifications, markNotificationsAsRead } from '../../api/notifications';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import api from '../../api/axios';
import { useTranslation } from 'react-i18next';

const NotificationsDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toastNotif, setToastNotif] = useState(null);
  const dropdownRef = useRef(null);
  const { t } = useTranslation();

  const playNotificationSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.warn("Audio feedback failed", e);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await getRecentNotifications();
      if (res) {
        setNotifications(res);
      }
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);

    const token = localStorage.getItem('token');
    if (!token) return () => clearInterval(interval);

    const client = new Client({
      webSocketFactory: () => new SockJS('/api/v1/ws-eventms'),
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        client.subscribe('/topic/notifications', (msg) => {
          if (msg.body) {
            const event = JSON.parse(msg.body);
            fetchNotifications(); // Refresh list
            
            // Show toast and play sound for new incoming notification
            setToastNotif({ title: event.title || 'Notification', message: event.message });
            playNotificationSound();
            
            setTimeout(() => setToastNotif(null), 5000);
          }
        });
      },
      onStompError: (frame) => console.error('STOMP Error:', frame)
    });
    client.activate();

    return () => {
      clearInterval(interval);
      client.deactivate();
    };
  }, []);

  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.isRead).length);
  }, [notifications]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const markAllAsRead = async () => {
    try {
      await markNotificationsAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{ color: 'var(--text-secondary)', position: 'relative', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: '-2px', right: '-2px', width: '8px', height: '8px',
            backgroundColor: 'var(--color-error)', borderRadius: '50%',
          }}></span>
        )}
      </button>

      {toastNotif && (
        <div className="glass-panel animate-fade-in" style={{
          position: 'fixed', top: '1rem', right: '1rem', width: '300px',
          padding: '1rem', zIndex: 100, borderLeft: '4px solid var(--color-primary)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <strong style={{ fontSize: '0.875rem' }}>{toastNotif.title}</strong>
            <button onClick={() => setToastNotif(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={14} />
            </button>
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{toastNotif.message}</div>
        </div>
      )}

      {isOpen && (
        <div className="glass-panel" style={{
          position: 'absolute', top: 'calc(100% + 10px)', right: '-10px', width: '320px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)', zIndex: 50, overflow: 'hidden',
          display: 'flex', flexDirection: 'column', maxHeight: '400px'
        }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', margin: 0 }}>{t("notifications")}</h3>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} style={{ fontSize: '0.75rem', color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer' }}>
                {t("notification_mark_all_read")}
              </button>
            )}
          </div>

          <div style={{ overflowY: 'auto', flex: 1, padding: '0.5rem' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                {t("notification_no_new")}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {notifications.map(n => (
                  <div key={n.id} onClick={() => {
                      if (!n.isRead) {
                        setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, isRead: true } : x));
                        setUnreadCount(c => Math.max(0, c - 1));
                      }
                    }}
                    style={{ 
                      padding: '0.75rem', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                      backgroundColor: n.isRead ? 'transparent' : 'rgba(255,255,255,0.03)',
                      borderLeft: n.isRead ? '2px solid transparent' : `2px solid ${n.type === 'ERROR' || n.type === 'WARNING' ? 'var(--color-error)' : 'var(--color-primary)'}`,
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = n.isRead ? 'transparent' : 'rgba(255,255,255,0.03)'}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <strong style={{ fontSize: '0.875rem', color: n.isRead ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                        {n.title}
                      </strong>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {n.message}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsDropdown;
