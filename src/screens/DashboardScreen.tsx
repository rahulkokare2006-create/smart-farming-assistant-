import { useState, useEffect } from 'react';
import type { User, NavView, AlertData, FarmSettings, SensorData, DiseaseRiskData, IrrigationData } from '../data/types';
import {
  DEMO_NODES, DEMO_ALERTS, buildHistory,
  DEFAULT_SETTINGS,
} from '../data/demoData';
import { TRANSLATIONS } from '../data/translations';
import Navigation from '../components/Navigation';
import KisanAiChatbot from '../components/KisanAiChatbot';
import OverviewView from '../views/OverviewView';
import RiskView from '../views/RiskView';
import ScanView from '../views/ScanView';
import AlertsView from '../views/AlertsView';
import NodesView from '../views/NodesView';
import AnalyticsView from '../views/AnalyticsView';
import SettingsView from '../views/SettingsView';
import { usePi } from '../context/PiContext';


interface Props {
  user: User;
  onLogout: () => void;
  onReplayIntro?: () => void;
}

const VIEW_TITLES: Record<NavView, string> = {
  overview:  'Overview',
  risk:      'Disease Risk',
  scan:      'Plant Scan',
  alerts:    'Alerts',
  nodes:     'Field Nodes',
  analytics: 'Analytics',
  settings:  'Settings',
};

export default function DashboardScreen({ user, onLogout, onReplayIntro }: Props) {
  const [currentView, setCurrentView] = useState<NavView>('overview');
  const [mounted, setMounted] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [alerts, setAlerts] = useState<AlertData[]>(DEMO_ALERTS);
  const [settings, setSettings] = useState<FarmSettings>(() => {
    try {
      const saved = localStorage.getItem(`sfa_settings_${user.name}`);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_SETTINGS;
  });

  const history = buildHistory();

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(`sfa_settings_${user.name}`, JSON.stringify(settings));
    } catch {}
  }, [settings, user.name]);

  const { connectionStatus, piHost, latestSensors, lastSensorUpdate, lastChecked } = usePi();

  const isOnline = connectionStatus === 'connected';

  const currentSensors: SensorData = {
    temperature: latestSensors?.temperature !== undefined && latestSensors?.temperature !== null ? latestSensors.temperature : -99,
    humidity: latestSensors?.humidity !== undefined && latestSensors?.humidity !== null ? latestSensors.humidity : -99,
    soilMoisture: latestSensors?.soil_moisture !== undefined && latestSensors?.soil_moisture !== null ? latestSensors.soil_moisture : -1,
    rain: Boolean(latestSensors?.rain),
    wetnessRisk: latestSensors?.wetness_risk ?? 0,
    timestamp: lastSensorUpdate || lastChecked || new Date(),
    raw: latestSensors?.raw,
  };

  const currentRisk: DiseaseRiskData = {
    tier: (latestSensors?.accumulated_dsv && latestSensors.accumulated_dsv > 15) ? 'HIGH' : (latestSensors?.dsv && latestSensors.dsv > 2) ? 'BUILDING' : 'LOW',
    wetnessHours: 4.0,
    meanTemp: currentSensors.temperature > 0 ? currentSensors.temperature : 25,
    dsv: latestSensors?.dsv ?? 1,
    accumulatedDsv: latestSensors?.accumulated_dsv ?? 5,
    timestamp: lastSensorUpdate || new Date(),
  };

  const currentIrrigation: IrrigationData = {
    status: currentSensors.soilMoisture < 0 ? 'unavailable' : currentSensors.soilMoisture < 45 ? 'recommended' : 'sufficient',
    reason: currentSensors.soilMoisture < 0
      ? 'Soil moisture reading is unavailable from Raspberry Pi.'
      : currentSensors.soilMoisture < 45
      ? 'Soil moisture is below threshold. Irrigation recommended.'
      : 'Soil moisture is optimal.',
    hoursBelow: currentSensors.soilMoisture < 45 ? 4 : 0,
    soilThreshold: 45,
  };

  const unreadAlerts = alerts.filter(a => !a.read).length;
  const t = TRANSLATIONS[settings.language || 'mr'];

  function navigate(view: NavView) {
    setCurrentView(view);
  }

  function handleMarkRead(id: string) {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  }

  function handleMarkAllRead() {
    setAlerts(prev => prev.map(a => ({ ...a, read: true })));
  }

  function handleLogout() {
    localStorage.removeItem('sfa_session');
    onLogout();
  }

  const isDark = settings.theme === 'dark';

  const selectedLocationName = (() => {
    try {
      const raw = localStorage.getItem('sfa_selected_location');
      if (raw) return JSON.parse(raw)?.name;
    } catch {}
    return 'Belgaum';
  })();

  return (
    <div
      className={`flex h-full overflow-hidden ${isDark ? 'theme-dark' : 'theme-light'}`}
      style={{
        opacity: mounted ? 1 : 0,
        transition: 'opacity 0.5s ease-out, background-color 0.3s ease',
        background: isDark ? '#06120a' : '#f5f1e8',
        color: isDark ? '#e4f0e8' : '#1a2a1e',
      }}
    >
      <Navigation
        currentView={currentView}
        onNavigate={navigate}
        farmerName={user.name}
        unreadAlerts={unreadAlerts}
        hubOnline={isOnline}
        language={settings.language || 'mr'}
        onOpenProfile={() => setShowProfileModal(true)}
      />

      {/* Main content area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar (mobile + desktop) */}
        <header className="flex items-center justify-between px-6 py-3.5 border-b flex-shrink-0 transition-colors"
          style={{
            background: isDark ? '#0f172a' : '#ffffff',
            borderColor: isDark ? 'rgba(30, 41, 59, 0.9)' : 'rgba(226, 232, 240, 0.85)',
            boxShadow: isDark ? '0 1px 3px 0 rgba(0,0,0,0.3)' : '0 1px 3px 0 rgba(15, 23, 42, 0.04)',
          }}>
          <div className="flex items-center gap-3">
            {/* Mobile / Compact logo */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-xs"
                style={{ background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)' }}>
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                  <path d="M10 1.5C10 1.5 4 5 4 10.5a6 6 0 0 0 12 0c0-5.5-6-9-6-9z" fill="#ffffff"/>
                </svg>
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-extrabold tracking-tight" style={{ color: isDark ? '#f8fafc' : '#0f172a' }}>
                  {settings.farmName || 'Smart Farm'}
                </div>
                <div className="text-[11px] font-medium" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>
                  {settings.crop || 'Tomato'} · {selectedLocationName || 'Belgaum'}
                </div>
              </div>
            </div>
          </div>

          {/* AgriVision Signature Center Pill Navigation */}
          <div className="hidden md:flex items-center agri-pill-nav">
            {([
              { id: 'overview', label: t.navOverview },
              { id: 'scan', label: t.navScan || 'Plant Scan' },
              { id: 'risk', label: t.navRisk },
              { id: 'alerts', label: t.navAlerts, badge: unreadAlerts },
              { id: 'nodes', label: t.navNodes },
              { id: 'analytics', label: t.navAnalytics },
              { id: 'settings', label: t.navSettings },
            ] as const).map(item => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id as NavView)}
                  className={`agri-pill-btn flex items-center gap-1.5 cursor-pointer ${active ? 'agri-pill-btn-active' : ''}`}
                >
                  <span>{item.label}</span>
                  {item.badge && item.badge > 0 ? (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-bold">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            {/* Global Top-Bar Language Switcher */}
            <div className="flex items-center gap-0.5 p-0.5 rounded-full"
              style={{
                background: isDark ? 'rgba(30, 41, 59, 0.8)' : '#f1f5f9',
                border: isDark ? '1px solid rgba(51, 65, 85, 0.8)' : '1px solid rgba(226, 232, 240, 0.8)',
              }}>
              {(['mr', 'hi', 'kn', 'en'] as const).map(langKey => {
                const active = (settings.language || 'mr') === langKey;
                const label = langKey === 'mr' ? 'मर' : langKey === 'hi' ? 'हि' : langKey === 'kn' ? 'ಕ' : 'En';
                return (
                  <button
                    key={langKey}
                    onClick={() => setSettings({ ...settings, language: langKey })}
                    className="px-2 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer"
                    style={{
                      background: active ? (isDark ? '#059669' : '#ffffff') : 'transparent',
                      color: active ? (isDark ? '#ffffff' : '#0f172a') : isDark ? '#94a3b8' : '#64748b',
                      boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Quick Theme Toggle */}
            <button
              onClick={() => setSettings({ ...settings, theme: isDark ? 'light' : 'dark' })}
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all cursor-pointer"
              style={{
                background: isDark ? '#1e293b' : '#f1f5f9',
                color: isDark ? '#f8fafc' : '#0f172a',
                border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
              }}
              title="Toggle Light/Dark Theme"
            >
              <span>{isDark ? '🌙' : '☀️'}</span>
            </button>

            {/* Alerts bell */}
            <button onClick={() => navigate('alerts')}
              className="relative w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer"
              style={{
                background: isDark ? '#1e293b' : '#f1f5f9',
                border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
              }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={unreadAlerts > 0 ? '#ef4444' : (isDark ? '#94a3b8' : '#64748b')} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              {unreadAlerts > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold bg-rose-500 text-white">
                  {unreadAlerts}
                </span>
              )}
            </button>

            {/* AgriVision Pill Primary Action Button */}
            <button
              onClick={() => navigate('scan')}
              className="agri-btn-emerald hidden lg:inline-flex cursor-pointer"
              title="Instant AI Plant Health Scan"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
              <span>Scan Plant</span>
            </button>

            {/* Avatar - Opens Farmer Profile */}
            <button onClick={() => setShowProfileModal(true)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-transform active:scale-95 shadow-xs cursor-pointer border border-emerald-400/40"
              style={{ background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', color: '#ffffff' }}
              title="Click to view Farmer Profile & Logout">
              {user.name.charAt(0).toUpperCase()}
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto hide-scroll">
          <div className="px-6 py-6 pb-24 lg:pb-6 max-w-4xl mx-auto">
            {currentView === 'overview' && (
              <OverviewView
                sensors={currentSensors}
                risk={currentRisk}
                irrigation={currentIrrigation}
                farmerName={user.name}
                hubOnline={isOnline}
                onNavigate={navigate}
                settings={settings}
                onUpdateSettings={setSettings}
              />
            )}
            {currentView === 'risk' && (
              <RiskView
                risk={currentRisk}
                sensors={currentSensors}
                cropType={settings.cropType}
                language={settings.language || 'mr'}
              />
            )}
            {currentView === 'scan' && (
              <ScanView
                riskTier={currentRisk.tier}
                cropType={settings.cropType}
                language={settings.language || 'mr'}
                onNavigate={navigate}
              />
            )}
            {currentView === 'alerts' && (
              <AlertsView
                alerts={alerts}
                onMarkRead={handleMarkRead}
                onMarkAllRead={handleMarkAllRead}
                language={settings.language || 'mr'}
              />
            )}
            {currentView === 'nodes' && (
              <NodesView
                nodes={DEMO_NODES}
                language={settings.language || 'mr'}
              />
            )}
            {currentView === 'analytics' && (
              <AnalyticsView
                history={history}
                language={settings.language || 'mr'}
              />
            )}
            {currentView === 'settings' && (
              <SettingsView
                settings={settings}
                onUpdate={setSettings}
                onLogout={handleLogout}
                farmerName={user.name}
              />
            )}
          </div>
        </div>
      </main>

      {/* Farmer Profile & Logout Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-fade-in">
          <div
            className="w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border transition-all"
            style={{
              background: isDark ? '#0d2216' : '#ffffff',
              borderColor: isDark ? 'rgba(74,144,96,0.3)' : 'rgba(38,84,56,0.2)',
              color: isDark ? '#e4f0e8' : '#1a2a1e',
            }}
          >
            {/* Profile Header Banner */}
            <div
              className="p-6 relative text-white"
              style={{ background: 'linear-gradient(135deg, #1d402b 0%, #265438 50%, #3a7a52 100%)' }}
            >
              <button
                onClick={() => setShowProfileModal(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white text-base transition-all"
              >
                ✕
              </button>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/30 border-2 border-emerald-400/50 flex items-center justify-center text-2xl font-black text-white shadow-inner">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-bold font-display">{user.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs bg-emerald-400/20 text-emerald-200 px-2 py-0.5 rounded-md font-mono border border-emerald-400/30">
                      ✅ {settings.language === 'hi' ? 'सत्यापित किसान' : settings.language === 'kn' ? 'ಪರಿಶೀಲಿಸಿದ ರೈತ' : settings.language === 'mr' ? 'प्रमाणित शेतकरी' : 'Verified Farmer'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Details List */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl" style={{ background: isDark ? 'rgba(74,144,96,0.1)' : 'rgba(38,84,56,0.05)', border: isDark ? '1px solid rgba(74,144,96,0.2)' : '1px solid rgba(38,84,56,0.1)' }}>
                  <div className="text-emerald-500 font-mono text-[10px] uppercase tracking-wider font-semibold">📍 {settings.language === 'hi' ? 'स्थान' : settings.language === 'kn' ? 'ಸ್ಥಳ' : settings.language === 'mr' ? 'स्थान' : 'Location'}</div>
                  <div className="font-bold text-sm mt-0.5 truncate">{settings.farmName || 'Nashik, Maharashtra'}</div>
                </div>
                <div className="p-3 rounded-2xl" style={{ background: isDark ? 'rgba(74,144,96,0.1)' : 'rgba(38,84,56,0.05)', border: isDark ? '1px solid rgba(74,144,96,0.2)' : '1px solid rgba(38,84,56,0.1)' }}>
                  <div className="text-emerald-500 font-mono text-[10px] uppercase tracking-wider font-semibold">🌾 {settings.language === 'hi' ? 'मुख्य फसल' : settings.language === 'kn' ? 'ಮುಖ್ಯ ಬೆಳೆ' : settings.language === 'mr' ? 'मुख्य पीक' : 'Primary Crop'}</div>
                  <div className="font-bold text-sm mt-0.5 truncate">{settings.crop || 'Grape Farm'}</div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
                  <span className="text-slate-400 font-medium">⚡ RPi Hardware Hub:</span>
                  <span className="font-mono text-emerald-400 font-semibold">ESP32-S3 Probe #1 (Online)</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
                  <span className="text-slate-400 font-medium">🌐 Selected Language:</span>
                  <span className="font-semibold text-emerald-400 uppercase">
                    {settings.language === 'mr' ? 'मराठी (Marathi)' : settings.language === 'hi' ? 'हिंदी (Hindi)' : settings.language === 'kn' ? 'ಕನ್ನಡ (Kannada)' : 'English'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
                  <span className="text-slate-400 font-medium">📅 Account Active Since:</span>
                  <span className="font-mono text-slate-300">September 2024</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  onClick={() => {
                    setShowProfileModal(false);
                    navigate('settings');
                  }}
                  className="w-full py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-2"
                  style={{
                    background: isDark ? 'rgba(74,144,96,0.18)' : 'rgba(38,84,56,0.1)',
                    color: isDark ? '#6eb888' : '#265438',
                    border: isDark ? '1px solid rgba(74,144,96,0.3)' : '1px solid rgba(38,84,56,0.2)',
                  }}
                >
                  ⚙️ {settings.language === 'hi' ? 'फ़ार्म सेटिंग्स खोलें' : settings.language === 'kn' ? 'ಫಾರ್ಮ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು' : settings.language === 'mr' ? 'फार्म सेटिंग्ज उघडा' : 'Open Farm Settings'}
                </button>

                <button
                  onClick={() => {
                    setShowProfileModal(false);
                    handleLogout();
                  }}
                  className="w-full py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95"
                  style={{
                    background: 'linear-gradient(135deg, #c04428 0%, #a03018 100%)',
                    color: '#ffffff',
                  }}
                >
                  🚪 {settings.language === 'hi' ? 'अकाउंट से लॉग आउट करें' : settings.language === 'kn' ? 'ಖಾತೆಯಿಂದ ಲಾಗ್ ಔಟ್ ಮಾಡಿ' : settings.language === 'mr' ? 'खात्यातून लॉग आउट करा' : 'Logout Account'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Kisan AI Voice & Text Chatbot available on all views */}
      <KisanAiChatbot
        language={settings.language || 'mr'}
        sensors={currentSensors}
        risk={currentRisk}
        irrigation={currentIrrigation}
        hardwareFault={currentSensors.soilMoisture < 0}
      />
    </div>
  );
}
