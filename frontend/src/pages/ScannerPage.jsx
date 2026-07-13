import React, { useState, useEffect, useRef } from 'react';
import { processScan, getScanStats } from '../api/scanner';
import { getActivities } from '../api/activities';
import { Camera, QrCode, Loader, Maximize, Minimize } from 'lucide-react';
import ScanResult from '../components/scanner/ScanResult';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useTranslation } from 'react-i18next';

const ScannerPage = () => {
  const { t } = useTranslation();
  const [scanContext, setScanContext] = useState('MAIN_GATE');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [manualInput, setManualInput] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({ scannedCount: 0, totalParticipants: 0 });
  const [scannerActive, setScannerActive] = useState(false);
  
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const scannerRef = useRef(null);

  const getContextName = () => {
    if (scanContext === 'MAIN_GATE') return '🚪 MAIN GATE';
    if (scanContext.startsWith('MEAL_') || scanContext.startsWith('ACTIVITY_')) {
      const id = scanContext.split('_')[1];
      const activity = activities.find(a => String(a.id) === String(id));
      return activity ? activity.name : scanContext;
    }
    return scanContext;
  };

  const playSound = (success) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (success) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {
      console.warn("Audio feedback failed", e);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Fetch Activities
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const res = await getActivities();
        let loadedActivities = [];
        
        if (res?.success && res?.data) {
          if (Array.isArray(res.data)) {
            loadedActivities = res.data;
          } else {
            loadedActivities = res.data.content || [];
          }
        } else if (Array.isArray(res)) {
          loadedActivities = res;
        } else if (res?.content) {
          loadedActivities = res.content;
        }
        
        setActivities(loadedActivities);
        
        // Sync scanContext with available options to fix desync
        const currentCtx = localStorage.getItem('activeMealContext') || 'MAIN_GATE';
        if (currentCtx !== 'MAIN_GATE') {
           const idPart = currentCtx.split('_')[1];
           const exists = loadedActivities.some(a => String(a.id) === String(idPart));
           if (!exists) {
             setScanContext('MAIN_GATE');
             localStorage.setItem('activeMealContext', 'MAIN_GATE');
           } else {
             setScanContext(currentCtx);
           }
        } else {
           setScanContext('MAIN_GATE');
        }

      } catch (err) {
        console.error("Failed to load activities", err);
      }
    };
    fetchActivities();

    // Listen for activity changes to refresh the dropdown
    const token = localStorage.getItem('token');
    let activityClient = null;
    if (token) {
      activityClient = new Client({
        webSocketFactory: () => new SockJS('/api/v1/ws-eventms'),
        connectHeaders: { Authorization: `Bearer ${token}` },
        onConnect: () => {
          activityClient.subscribe('/topic/notifications', (msg) => {
            if (msg.body) {
              const event = JSON.parse(msg.body);
              if (event.eventType === 'ACTIVITY_ADDED' || event.eventType === 'ACTIVITY_UPDATED' || event.eventType === 'ACTIVITY_DELETED') {
                fetchActivities();
              }
            }
          });
        }
      });
      activityClient.activate();
    }

    return () => {
      if (activityClient) activityClient.deactivate();
    };
  }, []);

  // Fetch Stats when context changes
  const fetchStats = async () => {
    try {
      const res = await getScanStats(scanContext);
      if (res) {
        setStats({
          scannedCount: res.scannedCount || 0,
          totalParticipants: res.totalParticipants || 0
        });
      }
    } catch (err) {
      console.error("Failed to fetch scan stats", err);
    }
  };

  useEffect(() => {
    fetchStats();
    
    // Fallback polling
    const interval = setInterval(fetchStats, 10000);
    
    // Setup WebSocket for Live Stats
    let client = null;
    const token = localStorage.getItem('token');
    if (token) {
      client = new Client({
        webSocketFactory: () => new SockJS('/api/v1/ws-eventms'),
        connectHeaders: { Authorization: `Bearer ${token}` },
        onConnect: () => {
          client.subscribe('/topic/dashboard', (message) => {
            if (message.body) {
              const event = JSON.parse(message.body);
              if (event.eventType === 'SCAN' && event.context === scanContext) {
                // Re-fetch stats instantly when scan happens for this context
                fetchStats();
              }
            }
          });
        }
      });
      client.activate();
    }

    return () => {
      clearInterval(interval);
      if (client) client.deactivate();
    };
  }, [scanContext]);

  // Keep focus on hidden input for physical USB scanners
  useEffect(() => {
    if (!result && inputRef.current && !scannerActive) {
      inputRef.current.focus();
    }
  }, [result, scannerActive]);

  // Webcam QR Scanner Integration
  useEffect(() => {
    if (!scannerActive) return;
    
    // Prevent multiple instances
    if (scannerRef.current) return;

    const html5QrcodeScanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );
    
    scannerRef.current = html5QrcodeScanner;

    html5QrcodeScanner.render((decodedText, decodedResult) => {
      if (!loading) {
        // Pause scanning to process
        html5QrcodeScanner.pause(true);
        handleScan(decodedText).then(() => {
          // Resume after scan closes
          // The resume will be handled when result is closed, but we can't easily hook into that here 
          // without making the scannerRef accessible to the close handler.
        });
      }
    }, (error) => {
      // ignore empty scan errors
    });

    return () => {
      html5QrcodeScanner.clear().catch(err => console.error("Failed to clear scanner", err));
      scannerRef.current = null;
    };
  }, [scannerActive, loading]);

  const handleScan = async (code) => {
    if (!code || loading) return;
    
    setLoading(true);
    try {
      const res = await processScan(code, scanContext);
      setResult(res.data);
      playSound(res.data.success);
      setManualInput('');
      fetchStats(); // Update stats immediately after scan
    } catch (err) {
      setResult({
        success: false,
        message: err?.response?.data?.message || err?.message || t('scanner_network_error'),
        status: 'ERROR'
      });
      playSound(false);
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualInput.trim()) {
      handleScan(manualInput.trim());
    }
  };

  const closeResult = () => {
    setResult(null);
    if (scannerRef.current) {
      try {
        scannerRef.current.resume();
      } catch (e) {}
    }
    setTimeout(() => {
      if (inputRef.current && !scannerActive) {
        inputRef.current.focus();
      }
    }, 100);
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '1.5rem', backgroundColor: isFullscreen ? 'var(--bg-default)' : 'transparent', padding: isFullscreen ? '2rem' : '0' }}>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>{t('scanner_title')}</h1>
           <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
             <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>
               {t('scanner_subtitle')}
             </p>
             <div style={{ backgroundColor: scanContext === 'MAIN_GATE' ? 'rgba(16,185,129,0.15)' : 'var(--color-primary-light)', color: scanContext === 'MAIN_GATE' ? 'var(--color-success)' : 'var(--color-primary)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.875rem', fontWeight: '600' }}>
               {t('scanner_active_label')} {getContextName()}
             </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <select 
            className="input-field" 
            value={scanContext} 
            onChange={(e) => {
              const newCtx = e.target.value;
              setScanContext(newCtx);
              localStorage.setItem('activeMealContext', newCtx);
            }}
            style={{ width: '250px', backgroundColor: 'var(--bg-panel)', fontWeight: '600' }}
          >
            <optgroup label={t('scanner_general')}>
              <option value="MAIN_GATE">{t('scanner_main_gate')}</option>
            </optgroup>
            {activities.filter(a => a.activityType === 'MEAL').length > 0 && (
              <optgroup label={t('scanner_meals')}>
                {activities.filter(a => a.activityType === 'MEAL').map(act => (
                  <option key={act.id} value={`MEAL_${act.id}`}>
                    {act.name}
                  </option>
                ))}
              </optgroup>
            )}
            {activities.filter(a => a.activityType !== 'MEAL').length > 0 && (
              <optgroup label={t('scanner_activities')}>
                {activities.filter(a => a.activityType !== 'MEAL').map(act => (
                  <option key={act.id} value={`ACTIVITY_${act.id}`}>
                    {act.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          <button onClick={toggleFullscreen} className="btn btn-secondary" title="Toggle Fullscreen">
            {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
          </button>
        </div>
      </div>



      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', overflow: 'hidden' }}>
          
          <div style={{ padding: '1.5rem', textAlign: 'center', borderBottom: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
            
            {!scannerActive ? (
              <div style={{ 
                width: '100%', minHeight: '250px', 
                margin: '0 auto', 
                border: '2px dashed var(--color-primary)', 
                borderRadius: 'var(--radius-lg)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                color: 'var(--color-primary-light)',
                position: 'relative'
              }}>
                {loading ? (
                  <Loader size={48} className="animate-spin" style={{ color: 'var(--color-primary)' }} />
                ) : (
                  <>
                    <Camera size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{t('scanner_usb_active')}</span>
                    <button onClick={() => setScannerActive(true)} className="btn btn-primary btn-sm">
                      {t('scanner_enable_webcam')}
                    </button>
                  </>
                )}
                
                {/* Animated scan line */}
                <div style={{
                  position: 'absolute',
                  top: '0', left: '0', right: '0',
                  height: '2px',
                  backgroundColor: 'var(--color-primary)',
                  boxShadow: '0 0 8px var(--color-primary)',
                  animation: 'scan 2s linear infinite',
                }} />
              </div>
            ) : (
              <div id="qr-reader" style={{ width: '100%', minHeight: '250px' }}></div>
            )}
            
            <style>{`
              @keyframes scan {
                0% { top: 0; opacity: 0; }
                10% { opacity: 1; }
                90% { opacity: 1; }
                100% { top: 100%; opacity: 0; }
              }
              .animate-spin { animation: spin 1s linear infinite; }
              @keyframes spin { 100% { transform: rotate(360deg); } }
              
              /* Restyle html5-qrcode elements slightly to fit our dark theme */
              #qr-reader { border: none !important; border-radius: 12px; overflow: hidden; }
              #qr-reader img { display: none !important; }
              #qr-reader button { 
                 background: var(--color-primary); border: none; color: white; 
                 padding: 8px 16px; border-radius: 6px; cursor: pointer; margin: 10px;
              }
              #qr-reader select { background: var(--bg-panel); color: white; border: 1px solid var(--border-color); padding: 5px; border-radius: 4px; }
            `}</style>
          </div>

          <div style={{ padding: '1.5rem' }}>
            <form onSubmit={handleManualSubmit} className="page-actions">
              <div style={{ position: 'relative', flex: 1 }}>
                <QrCode size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  ref={inputRef}
                  type="text"
                  className="input-field"
                  placeholder={t('scanner_placeholder')}
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  style={{ paddingLeft: '2.5rem' }}
                  disabled={loading}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading || !manualInput.trim()}>
                {t('scanner_process_btn')}
              </button>
            </form>
          </div>
        </div>
      </div>

      {result && <ScanResult result={result} onClose={closeResult} />}
    </div>
  );
};

export default ScannerPage;

