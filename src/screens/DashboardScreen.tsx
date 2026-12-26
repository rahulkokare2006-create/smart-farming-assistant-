import { useState, useEffect, useRef } from 'react';
import type { User, NavView, AlertData, FarmSettings } from '../data/types';
import {
  DEMO_SCENARIOS, DEMO_NODES, DEMO_ALERTS, buildHistory,
  DEFAULT_SETTINGS,
} from '../data/demoData';
import { TRANSLATIONS } from '../data/translations';
import { fetchRpiStatus, toggleRpiAutoScan, type RpiLatestScan, type RpiStatusResponse } from '../utils/rpiClient';
import { saveScanRecord } from '../utils/scanHistory';
import { getCropDiseaseDetail } from '../utils/cropDiseaseData';
import Navigation from '../components/Navigation';
import KisanAiChatbot from '../components/KisanAiChatbot';
import OverviewView from '../views/OverviewView';
import RiskView from '../views/RiskView';
import ScanView from '../views/ScanView';
import AlertsView from '../views/AlertsView';
import NodesView from '../views/NodesView';
import AnalyticsView from '../views/AnalyticsView';
import SettingsView from '../views/SettingsView';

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

  const scenario = DEMO_SCENARIOS[settings.scenario];
  const [liveRpiStatus, setLiveRpiStatus] = useState<RpiStatusResponse | null>(null);
  const [rpiOnline, setRpiOnline] = useState(false);
  const [latestLiveScan, setLatestLiveScan] = useState<RpiLatestScan | null>(null);
  const [scanBanner, setScanBanner] = useState<RpiLatestScan | null>(null);
  const [openLiveReportTrigger, setOpenLiveReportTrigger] = useState(0);
  const lastProcessedScanIdRef = useRef<string>(
    typeof window !== 'undefined' ? localStorage.getItem('sfa_last_rpi_scan_id') || '' : ''
  );

  useEffect(() => {
    if (!settings.hardwareMode) {
      setLiveRpiStatus(null);
      setRpiOnline(false);
      return;
    }

    let cancelled = false;
    const poll = async () => {
      try {
        const res = await fetchRpiStatus(settings.hubAddress);
        if (!cancelled) {
          setLiveRpiStatus(res);
          setRpiOnline(true);

          // Ensure periodic 30s auto-capture stays OFF so camera only captures on click or manual Pi run
          if (res.autoScanEnabled) {
            toggleRpiAutoScan(settings.hubAddress, false, 30).catch(() => {});
          }

          if (res.latestScan && res.latestScan.id && res.latestScan.id !== lastProcessedScanIdRef.current) {
            lastProcessedScanIdRef.current = res.latestScan.id;
            try {
              localStorage.setItem('sfa_last_rpi_scan_id', res.latestScan.id);
            } catch {}

            const src = res.latestScan.source || '';
            if (src === 'manual-rpi' || src === 'field-node-demo') {
              setLatestLiveScan(res.latestScan);
              setScanBanner(res.latestScan);

              const cropDetail = getCropDiseaseDetail(res.latestScan.cropType || settings.cropType, settings.language || 'mr');
              const curT = TRANSLATIONS[settings.language || 'mr'] || TRANSLATIONS.mr;
              saveScanRecord({
                cropType: res.latestScan.cropType || settings.cropType,
                cropName: cropDetail.cropName,
                diseaseName: res.latestScan.isBlurry
                  ? res.latestScan.diseaseName
                  : res.latestScan.isHealthy
                  ? curT.healthyLeaf
                  : res.latestScan.diseaseName || cropDetail.diseaseName,
                severity: res.latestScan.severity,
                remedy: res.latestScan.combinedMessage || (res.latestScan.isHealthy ? curT.healthyLeafDesc : cropDetail.shortRemedy),
                confidence: Math.round(res.latestScan.confidence || 90),
                imageUrl: res.latestScan.imageDataUrl || undefined,
              });
            }
          }
        }
      } catch {
        if (!cancelled) {
          setRpiOnline(false);
        }
      }
    };

    poll();
    const interval = setInterval(poll, 3000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [settings.hardwareMode, settings.hubAddress, settings.cropType, settings.language]);

  async function handleToggleAutoScan(enabled: boolean, intervalSec = 30) {
    try {
      await toggleRpiAutoScan(settings.hubAddress, enabled, intervalSec);
      const refreshed = await fetchRpiStatus(settings.hubAddress);
      setLiveRpiStatus(refreshed);
    } catch (err) {
      console.warn('Auto-scan toggle failed:', err);
    }
  }

  const activeSensors = settings.hardwareMode && liveRpiStatus ? liveRpiStatus.sensors : scenario.sensors;
  const activeRisk = settings.hardwareMode && liveRpiStatus ? liveRpiStatus.risk : scenario.risk;
  const activeIrrigation = settings.hardwareMode && liveRpiStatus ? liveRpiStatus.irrigation : scenario.irrigation;
  const activeNodes = settings.hardwareMode && liveRpiStatus && liveRpiStatus.nodes.length > 0 ? liveRpiStatus.nodes : DEMO_NODES;
  const hubIsOnline = settings.hardwareMode ? rpiOnline : true;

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
        hubOnline={hubIsOnline}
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

            {/* Quick Demo Scenario Selector */}
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-xl"
              style={{ background: 'rgba(200,168,64,0.08)', border: '1px solid rgba(200,168,64,0.2)' }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#c4a840' }} />
              <span className="text-[11px] font-mono font-medium" style={{ color: '#9a7820' }}>{t.demoScenarioLabel}</span>
              <select
                value={settings.scenario}
                onChange={e => setSettings({ ...settings, scenario: e.target.value as any })}
                className="text-[11px] font-medium outline-none bg-transparent cursor-pointer font-bold"
                style={{ color: '#5a4810', fontFamily: 'var(--font-mono)' }}
              >
                <option value="normal">
                  1. {settings.language === 'hi' ? 'सामान्य' : settings.language === 'kn' ? 'ಸಾಮಾನ್ಯ' : settings.language === 'mr' ? 'सामान्य परिस्थिती' : 'Normal'}
                </option>
                <option value="building">
                  2. {settings.language === 'hi' ? 'खतरा बढ़ रहा है' : settings.language === 'kn' ? 'ಅಪಾಯ ಹೆಚ್ಚುತ್ತಿದೆ' : settings.language === 'mr' ? 'धोका वाढत आहे' : 'Risk Building'}
                </option>
                <option value="high">
                  3. {settings.language === 'hi' ? 'उच्च बीमारी खतरा' : settings.language === 'kn' ? 'ಹೆಚ್ಚಿನ ಅಪಾಯ' : settings.language === 'mr' ? 'उच्च रोगाचा धोका' : 'High Risk'}
                </option>
                <option value="symptomsHigh">
                  4. {settings.language === 'hi' ? 'लक्षण + उच्च खतरा' : settings.language === 'kn' ? 'ಲಕ್ಷಣಗಳು + ಹೆಚ್ಚಿನ ಅಪಾಯ' : settings.language === 'mr' ? 'लक्षणे + उच्च धोका' : 'Symptoms + High Risk'}
                </option>
                <option value="sensorFailure">
                  5. {settings.language === 'hi' ? 'सेंसर खराबी' : settings.language === 'kn' ? 'ಸೆನ್ಸಾರ್ ದೋಷ' : settings.language === 'mr' ? 'सेंसर दोष' : 'Sensor Failure'}
                </option>
                <option value="poorImage">
                  6. {settings.language === 'hi' ? 'खराब फोटो' : settings.language === 'kn' ? 'ಮಸುಕಾದ ಫೋಟೋ' : settings.language === 'mr' ? 'अस्पष्ट फोटो' : 'Poor Image'}
                </option>
              </select>
            </div>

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

            {/* Replay Intro Button */}
            {onReplayIntro && (
              <button
                onClick={onReplayIntro}
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all duration-150"
                style={{
                  background: isDark ? 'rgba(74,144,96,0.12)' : 'rgba(74,144,96,0.08)',
                  color: isDark ? '#6eb888' : '#265438',
                  border: isDark ? '1px solid rgba(74,144,96,0.25)' : '1px solid rgba(74,144,96,0.2)',
                }}
                title="Replay Seed-to-Fruit Animation & Intro"
              >
                🌱 Replay Intro
              </button>
            )}

            {/* Connection status */}
            <button
              onClick={() => navigate('settings')}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg cursor-pointer transition-all"
              style={{
                background: settings.hardwareMode
                  ? rpiOnline
                    ? 'rgba(16,185,129,0.12)'
                    : 'rgba(239,68,68,0.12)'
                  : 'rgba(74,144,96,0.07)',
                border: settings.hardwareMode
                  ? rpiOnline
                    ? '1px solid rgba(16,185,129,0.35)'
                    : '1px solid rgba(239,68,68,0.35)'
                  : '1px solid rgba(74,144,96,0.15)',
              }}
              title="Click to configure Raspberry Pi 4 connection"
            >
              <span
                className="live-dot"
                style={{
                  backgroundColor: settings.hardwareMode ? (rpiOnline ? '#10b981' : '#ef4444') : '#4a9060',
                  width: 6,
                  height: 6,
                }}
              />
              <span
                className="text-xs font-mono font-bold"
                style={{
                  color: settings.hardwareMode
                    ? rpiOnline
                      ? '#10b981'
                      : '#ef4444'
                    : isDark
                    ? '#6eb888'
                    : '#4a7a50',
                }}
              >
                {settings.hardwareMode
                  ? rpiOnline
                    ? 'RPi 4 Live'
                    : 'RPi 4 Offline'
                  : t.localOnlineLabel}
              </span>
            </button>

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
            {scanBanner && (
              <div className="mb-5 p-4 rounded-2xl bg-emerald-950 text-white border-2 border-emerald-400 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fade-in">
                <div className="flex items-center gap-3">
                  {scanBanner.imageDataUrl ? (
                    <img src={scanBanner.imageDataUrl} alt="Live RPi Scan" className="w-12 h-12 rounded-xl object-cover border border-emerald-400 flex-shrink-0" />
                  ) : (
                    <span className="text-2xl">🍓</span>
                  )}
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
                      📡 New Raspberry Pi 4 Scan Received ({scanBanner.source || 'live'})
                    </div>
                    <div className="text-sm font-black">
                      {scanBanner.diseaseName} · {Math.round(scanBanner.confidence)}% Conf
                    </div>
                    {scanBanner.combinedMessage && (
                      <div className="text-xs text-emerald-100/90 mt-0.5">{scanBanner.combinedMessage}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => {
                      setLatestLiveScan(scanBanner);
                      setOpenLiveReportTrigger(prev => prev + 1);
                      setScanBanner(null);
                      navigate('scan');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-xs cursor-pointer"
                  >
                    📊 Open Report
                  </button>
                  <button
                    onClick={() => setScanBanner(null)}
                    className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
            {currentView === 'overview' && (
              <OverviewView
                sensors={activeSensors}
                risk={activeRisk}
                irrigation={activeIrrigation}
                farmerName={user.name}
                hubOnline={hubIsOnline}
                onNavigate={navigate}
                settings={settings}
                onUpdateSettings={setSettings}
                latestLiveScan={latestLiveScan}
                onClearLiveScan={() => setLatestLiveScan(null)}
              />
            )}
            {currentView === 'risk' && (
              <RiskView
                risk={activeRisk}
                sensors={activeSensors}
                visionResult={scenario.visionResult}
                visionConfidence={scenario.visionConfidence}
                cropType={settings.cropType}
                language={settings.language || 'mr'}
              />
            )}
            {currentView === 'scan' && (
              <ScanView
                riskTier={activeRisk.tier}
                defaultVisionResult={scenario.visionResult}
                cropType={settings.cropType}
                language={settings.language || 'mr'}
                onNavigate={navigate}
                hardwareMode={settings.hardwareMode}
                hubAddress={settings.hubAddress}
                latestLiveScan={latestLiveScan}
                openLiveReportTrigger={openLiveReportTrigger}
                autoScanEnabled={liveRpiStatus?.autoScanEnabled}
                autoScanIntervalSec={liveRpiStatus?.autoScanIntervalSec}
                onToggleAutoScan={handleToggleAutoScan}
                onScanCompleted={scan => setLatestLiveScan(scan)}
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
                nodes={activeNodes}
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
        sensors={activeSensors}
        risk={activeRisk}
        irrigation={activeIrrigation}
        hardwareFault={activeSensors.soilMoisture < 0}
      />
    </div>
  );
}
