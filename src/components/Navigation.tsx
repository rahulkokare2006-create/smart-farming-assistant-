import type { NavView, Language } from '../data/types';
import { TRANSLATIONS } from '../data/translations';

interface Props {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  farmerName: string;
  unreadAlerts: number;
  hubOnline: boolean;
  language?: Language;
  onOpenProfile?: () => void;
}

const MOBILE_NAV: NavView[] = ['overview', 'scan', 'risk', 'alerts', 'nodes'];

export default function Navigation({ currentView, onNavigate, farmerName, unreadAlerts, hubOnline, language = 'mr', onOpenProfile }: Props) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.mr;

  const NAV_ITEMS: { id: NavView; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview', label: t.navOverview,
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
    },
    {
      id: 'scan', label: t.navScan || 'Plant Scan',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
    },
    {
      id: 'risk', label: t.navRisk,
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2C7 6 4 10 4 14a8 8 0 0 0 16 0c0-4-3-8-8-12z"/><path d="M12 10v4M12 18h.01"/></svg>
    },
    {
      id: 'alerts', label: t.navAlerts,
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
    },
    {
      id: 'nodes', label: t.navNodes,
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="2"/><path d="M4.93 4.93a10 10 0 0 0 0 14.14M19.07 4.93a10 10 0 0 1 0 14.14M8.46 8.46a5 5 0 0 0 0 7.07M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
    },
    {
      id: 'analytics', label: t.navAnalytics,
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
    },
    {
      id: 'settings', label: t.navSettings,
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
    },
  ];

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col h-full w-56 flex-shrink-0 border-r"
        style={{ background: '#0e2018', borderColor: 'rgba(48,104,68,0.2)' }}>

        {/* Logo */}
        <div className="px-5 py-5 border-b" style={{ borderColor: 'rgba(48,104,68,0.15)' }}>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #265438 0%, #3a7a52 100%)' }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                <path d="M10 1.5C10 1.5 4 5 4 10.5a6 6 0 0 0 12 0c0-5.5-6-9-6-9z" fill="rgba(212,236,220,0.9)"/>
              </svg>
            </div>
            <div>
              <div className="font-display text-xs leading-none" style={{ color: '#c8dfd0' }}>Smart Farming</div>
              <div className="font-display text-xs leading-none italic" style={{ color: 'rgba(110,184,136,0.6)' }}>Assistant</div>
            </div>
          </div>
        </div>

        {/* Hub status */}
        <div className="px-5 py-3 border-b flex items-center gap-2" style={{ borderColor: 'rgba(48,104,68,0.12)' }}>
          <span className="live-dot" style={{ backgroundColor: hubOnline ? '#4a9060' : '#c04428' }} />
          <span className="text-xs" style={{ color: 'rgba(144,200,168,0.55)', fontFamily: 'var(--font-mono)' }}>
            {hubOnline ? 'Hub Online' : 'Hub Offline'}
          </span>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 text-left relative"
                style={{
                  color: active ? '#c8dfd0' : 'rgba(144,200,168,0.5)',
                  background: active ? 'rgba(48,104,68,0.22)' : 'transparent',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(48,104,68,0.1)'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ color: active ? '#6eb888' : 'rgba(110,184,136,0.45)' }}>{item.icon}</span>
                <span>{item.label}</span>
                {item.id === 'alerts' && unreadAlerts > 0 && (
                  <span className="ml-auto text-xs rounded-full px-1.5 py-0.5 font-semibold"
                    style={{ background: 'rgba(192,68,40,0.25)', color: '#e07858', fontFamily: 'var(--font-mono)' }}>
                    {unreadAlerts}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Farmer Profile Button */}
        <div
          onClick={onOpenProfile}
          className="px-5 py-4 border-t cursor-pointer hover:bg-emerald-900/30 transition-all"
          style={{ borderColor: 'rgba(48,104,68,0.15)' }}
          title="Click to view Farmer Profile & Logout"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ring-2 ring-emerald-500/40"
              style={{ background: 'rgba(48,104,68,0.5)', color: '#6eb888' }}>
              {farmerName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold truncate text-emerald-100">{farmerName}</div>
              <span className="text-[10px] text-emerald-400 font-mono">View Profile & Logout ➔</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 flex border-t"
        style={{
          background: 'rgba(10, 26, 16, 0.97)',
          backdropFilter: 'blur(16px)',
          borderColor: 'rgba(48,104,68,0.2)',
        }}>
        {MOBILE_NAV.map(id => {
          const item = NAV_ITEMS.find(n => n.id === id)!;
          const active = currentView === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className="flex-1 flex flex-col items-center justify-center py-3 gap-1 relative"
              style={{ color: active ? '#6eb888' : 'rgba(110,184,136,0.4)' }}
            >
              {item.icon}
              <span className="text-[10px] font-medium" style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.03em' }}>
                {item ? item.label : id}
              </span>
              {id === 'alerts' && unreadAlerts > 0 && (
                <span className="absolute top-2 right-1/4 w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold"
                  style={{ background: '#c04428', color: '#fff' }}>
                  {unreadAlerts}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
