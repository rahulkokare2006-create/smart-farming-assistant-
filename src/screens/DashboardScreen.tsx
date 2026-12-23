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
        <header className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{
            background: isDark ? '#091a10' : '#fff',
            borderColor: isDark ? 'rgba(74,144,96,0.2)' : 'rgba(0,0,0,0.07)',
            boxShadow: isDark ? '0 1px 8px rgba(0,0,0,0.3)' : '0 1px 4px rgba(0,0,0,0.04)',
          }}>
          <div className="flex items-center gap-3">
            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #265438 0%, #3a7a52 100%)' }}>
                <svg width="12" height="12" viewBox="0 0 20 20" fill="none">
                  <path d="M10 1.5C10 1.5 4 5 4 10.5a6 6 0 0 0 12 0c0-5.5-6-9-6-9z" fill="rgba(212,236,220,0.9)"/>
                </svg>
              </div>
            </div>
            <div>
              <div className="text-sm font-semibold" style={{ color: isDark ? '#e4f0e8' : '#1a2a1e' }}>
                {currentView === 'overview' ? t.navOverview : currentView === 'risk' ? t.navRisk : currentView === 'scan' ? t.navScan : currentView === 'alerts' ? t.navAlerts : currentView === 'nodes' ? t.navNodes : currentView === 'analytics' ? t.navAnalytics : t.navSettings}
              </div>
              <div className="hidden sm:block text-xs" style={{ color: isDark ? '#6a9277' : '#9aaa9e', fontFamily: 'var(--font-mono)' }}>
                {settings.farmName} · {settings.crop}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Global Top-Bar Language Switcher */}
            <div className="flex items-center gap-1 px-2 py-1 rounded-xl"
              style={{
                background: isDark ? 'rgba(74,144,96,0.15)' : 'rgba(0,0,0,0.04)',
                border: isDark ? '1px solid rgba(74,144,96,0.25)' : '1px solid rgba(0,0,0,0.08)',
              }}>
              <span className="text-xs opacity-70 pl-1">🌐</span>
              {(['mr', 'hi', 'kn', 'en'] as const).map(langKey => {
                const active = (settings.language || 'mr') === langKey;
                const label = langKey === 'mr' ? 'मराठी' : langKey === 'hi' ? 'हिंदी' : langKey === 'kn' ? 'ಕನ್ನಡ' : 'En';
                return (
                  <button
                    key={langKey}
                    onClick={() => setSettings({ ...settings, language: langKey })}
                    className="px-2 py-0.5 rounded-lg text-xs font-bold transition-all"
                    style={{
                      background: active ? '#265438' : 'transparent',
                      color: active ? '#ffffff' : isDark ? '#a0c4ac' : '#5a6a5e',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Raspberry Pi Connection Host Indicator */}
            <button
              onClick={() => navigate('settings')}
              className="hidden md:flex items-center gap-2 px-3 py-1 rounded-xl transition-all cursor-pointer hover:opacity-90"
              style={{
                background: isOnline ? 'rgba(74,144,96,0.12)' : 'rgba(192,68,40,0.12)',
                border: isOnline ? '1px solid rgba(74,144,96,0.3)' : '1px solid rgba(192,68,40,0.3)',
              }}
              title="Click to configure Raspberry Pi IP settings"
            >
              <div className="w-2 h-2 rounded-full" style={{ background: isOnline ? '#4a9060' : '#c04428' }} />
              <span className="text-xs font-mono font-semibold" style={{ color: isOnline ? (isDark ? '#6eb888' : '#306844') : '#c04428' }}>
                Pi: {piHost}
              </span>
            </button>

            {/* Quick Theme Toggle */}
            <button
              onClick={() => setSettings({ ...settings, theme: isDark ? 'light' : 'dark' })}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-150"
              style={{
                background: isDark ? 'rgba(74,144,96,0.18)' : 'rgba(0,0,0,0.05)',
                color: isDark ? '#6eb888' : '#306844',
                border: isDark ? '1px solid rgba(74,144,96,0.3)' : '1px solid rgba(0,0,0,0.08)',
              }}
              title="Toggle Light/Dark Theme"
            >
              <span>{isDark ? '🌙 Dark' : '☀️ Light'}</span>
            </button>

            {/* Connection status badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg"
              style={{
                background: isOnline ? 'rgba(74,144,96,0.07)' : 'rgba(192,68,40,0.07)',
                border: isOnline ? '1px solid rgba(74,144,96,0.15)' : '1px solid rgba(192,68,40,0.15)',
              }}>
              <span className="live-dot" style={{ backgroundColor: isOnline ? '#4a9060' : '#c04428', width: 6, height: 6 }} />
              <span className="text-xs font-mono font-semibold" style={{ color: isOnline ? (isDark ? '#6eb888' : '#4a7a50') : '#c04428' }}>
                {isOnline ? 'Pi Connected' : 'Pi Offline'}
              </span>
            </div>

            {/* Alerts bell */}
            <button onClick={() => navigate('alerts')}
              className="relative w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-150"
              style={{ background: unreadAlerts > 0 ? 'rgba(192,68,40,0.07)' : 'rgba(0,0,0,0.04)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={unreadAlerts > 0 ? '#c04428' : '#8a9a8e'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              {unreadAlerts > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold"
                  style={{ background: '#c04428', color: '#fff' }}>
                  {unreadAlerts}
                </span>
              )}
            </button>

            {/* Avatar - Opens Farmer Profile */}
            <button onClick={() => setShowProfileModal(true)}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-transform active:scale-95 shadow-sm"
              style={{ background: 'linear-gradient(135deg, #265438 0%, #3a7a52 100%)', color: '#ffffff' }}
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
