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
      <aside className="hidden lg:flex flex-col h-full w-60 flex-shrink-0 border-r transition-colors"
        style={{
          background: 'var(--bg-card)',
          borderColor: 'var(--border-card)',
        }}>

        {/* Logo */}
        <div className="px-6 py-5 border-b" style={{ borderColor: 'var(--border-card)' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-xs"
              style={{ background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)' }}>
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path d="M10 1.5C10 1.5 4 5 4 10.5a6 6 0 0 0 12 0c0-5.5-6-9-6-9z" fill="#ffffff"/>
              </svg>
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">Croply</div>
              <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1">Smart Farming AI</div>
            </div>
          </div>
        </div>

        {/* Hub status */}
        <div className="px-6 py-2.5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-card)' }}>
          <div className="flex items-center gap-2">
            <span className="live-dot" style={{ backgroundColor: hubOnline ? '#10b981' : '#ef4444' }} />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {hubOnline ? 'Raspberry Pi Online' : 'Pi Standby / Offline'}
            </span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            v2.4
          </span>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-150 text-left relative cursor-pointer ${
                  active
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-800/60 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span className={active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
                {item.id === 'alerts' && unreadAlerts > 0 && (
                  <span className="ml-auto text-[10px] rounded-full px-2 py-0.5 font-bold bg-rose-500 text-white shadow-xs">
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
          className="p-3 m-3 rounded-2xl border cursor-pointer hover:shadow-xs transition-all"
          style={{
            background: 'var(--bg-card-subtle)',
            borderColor: 'var(--border-card)',
          }}
          title="Click to view Farmer Profile & Logout"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0 text-white shadow-xs"
              style={{ background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)' }}>
              {farmerName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold truncate text-slate-800 dark:text-slate-200">{farmerName}</div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                Profile & Logout ➔
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 flex border-t transition-colors shadow-lg"
        style={{
          background: 'var(--bg-card)',
          borderColor: 'var(--border-card)',
        }}>
        {MOBILE_NAV.map(id => {
          const item = NAV_ITEMS.find(n => n.id === id)!;
          const active = currentView === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className="flex-1 flex flex-col items-center justify-center py-2.5 gap-1 relative cursor-pointer"
              style={{ color: active ? '#059669' : '#94a3b8' }}
            >
              {item.icon}
              <span className="text-[10px] font-semibold tracking-tight">
                {item ? item.label : id}
              </span>
              {id === 'alerts' && unreadAlerts > 0 && (
                <span className="absolute top-1.5 right-1/4 w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold bg-rose-500 text-white">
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
