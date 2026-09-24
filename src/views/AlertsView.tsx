import { useState } from 'react';
import type { AlertData, Language } from '../data/types';
import { formatTimeAgo } from '../data/demoData';
import { TRANSLATIONS } from '../data/translations';

interface Props {
  alerts: AlertData[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  language?: Language;
}

const ALERT_MESSAGE_TRANSLATIONS: Record<string, Record<Language, string>> = {
  '1': {
    mr: 'रोगाचा धोका जास्त आहे (HIGH RISK). अल्टरनेरिया रोगासाठी हवामान अतिशय पोषक आहे. पिकाची नियमित पाहणी करा व फवारणीचे नियोजन करा.',
    hi: 'बीमारी का खतरा अधिक है (HIGH RISK)। अल्टरनेरिया (Early Blight) के लिए मौसम अनुकूल है। फसल का निरीक्षण बढ़ाएं।',
    kn: 'ರೋಗದ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ (HIGH RISK). ಅರ್ಲಿ ಬ್ಲೈಟ್ ಬೆಳೆಯಲು ವಾತಾವರಣವು ಸೂಕ್ತವಾಗಿದೆ. ಬೆಳೆ ಪರಿಶೀಲನೆ ಹೆಚ್ಚಿಸಿ.',
    en: 'Disease risk is HIGH. Conditions are favorable for Early Blight development. Increase monitoring frequency and inspect your crop.',
  },
  '2': {
    mr: 'सिंचनाची शिफारस केली आहे. जमिनीतील ओलावा गेल्या ६ तासांपासून ठरवलेल्या पातळीपेक्षा कमी आहे.',
    hi: 'सिंचाई की सलाह दी जाती है। मिट्टी की नमी पिछले 6 घंटे से निर्धारित स्तर से नीचे है।',
    kn: 'ನೀರು ಹಾಯಿಸಲು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ. ಮಣ್ಣಿನ ತೇವಾಂಶ 6 ಗಂಟೆಗಳಿಂದ ನಿಗದಿತ ಮಟ್ಟಕ್ಕಿಂತ ಕಡಿಮೆಯಾಗಿದೆ.',
    en: 'Irrigation recommended. Soil moisture has been below the configured threshold for 6 hours.',
  },
  '3': {
    mr: 'रोगाचा धोका वाढत आहे. साचलेला DSV १८ वर पोहोचला आहे. शेतातील परिस्थितीवर बारकाईने लक्ष ठेवा.',
    hi: 'बीमारी का खतरा बढ़ रहा है। संचित DSV 18 तक पहुंच गया है। खेत की स्थिति पर ध्यान दें।',
    kn: 'ರೋಗದ ಅಪಾಯ ಹೆಚ್ಚುತ್ತಿದೆ. ಒಟ್ಟು DSV 18 ಕ್ಕೆ ತಲುಪಿದೆ. ಜಮೀನಿನ ಸ್ಥಿತಿಯನ್ನು ಹತ್ತಿರದಿಂದ ಗಮನಿಸಿ.',
    en: 'Disease risk is building. Accumulated DSV has reached 18. Monitor field conditions closely.',
  },
  '4': {
    mr: 'मुख्य शेत हब (Raspberry Pi 4) कनेक्ट झाले आहे. सर्व सेंसर सुरळीत डेटा पाठवत आहेत. डेमो मोड सुरू आहे.',
    hi: 'फील्ड हब (Raspberry Pi 4) कनेक्ट हो गया है। सभी सेंसर सामान्य रूप से रिपोर्ट कर रहे हैं। डेमो मोड चालू है।',
    kn: 'ಫೀಲ್ಡ್ ಹಬ್ (Raspberry Pi 4) ಸಂಪರ್ಕಗೊಂಡಿದೆ. ಎಲ್ಲಾ ಸೆನ್ಸಾರ್‌ಗಳು ಸರಿಯಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿವೆ. ಡೆಮೊ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ.',
    en: 'Field hub connected. All sensors reporting normally. Demo mode active.',
  },
};

export default function AlertsView({ alerts, onMarkRead, onMarkAllRead, language = 'mr' }: Props) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.mr;
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const unread = alerts.filter(a => !a.read).length;
  const filtered = filter === 'unread' ? alerts.filter(a => !a.read) : alerts;

  const PRIORITY_CONFIG = {
    high:      { label: t.priorityHigh,      color: '#c04428', bg: 'rgba(192,68,40,0.07)', border: 'rgba(192,68,40,0.18)', dot: '#c04428', desc: t.highPriorityDesc },
    attention: { label: t.priorityAttention, color: '#c07830', bg: 'rgba(200,124,48,0.07)', border: 'rgba(200,124,48,0.18)', dot: '#c07830', desc: t.attentionDesc },
    info:      { label: t.priorityInfo,      color: '#4a7070', bg: 'rgba(74,112,112,0.06)', border: 'rgba(74,112,112,0.15)', dot: '#6a9898', desc: t.infoDesc },
  };

  return (
    <div className="space-y-5 max-w-xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl mb-0.5" style={{ color: '#1a2a1e' }}>{t.alertsHeader}</h2>
          <p className="text-sm" style={{ color: '#6a7a6e' }}>
            {unread > 0 ? `${unread} ${t.unreadAlertsNotice}` : t.allAlertsReviewed}
          </p>
        </div>
        {unread > 0 && (
          <button onClick={onMarkAllRead}
            className="text-xs font-medium px-3 py-1.5 rounded-lg transition-opacity"
            style={{ color: '#4a9060', border: '1px solid rgba(74,144,96,0.22)', background: 'rgba(74,144,96,0.06)' }}>
            {t.markAllReadBtn}
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(0,0,0,0.04)', width: 'fit-content' }}>
        {(['all', 'unread'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150"
            style={{
              background: filter === f ? '#fff' : 'transparent',
              color: filter === f ? '#1a2a1e' : '#8a9a8e',
              boxShadow: filter === f ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}>
            {f === 'all' ? t.filterAll : t.filterUnread} {f === 'unread' && unread > 0 && `(${unread})`}
          </button>
        ))}
      </div>

      {/* Alert list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-2xl p-8 text-center" style={{ border: '1px dashed rgba(0,0,0,0.1)' }}>
            <div className="text-3xl mb-2">✓</div>
            <div className="text-sm font-medium" style={{ color: '#5a6a5e' }}>{t.noAlertsToShow}</div>
          </div>
        )}

        {filtered.map(alert => {
          const pc = PRIORITY_CONFIG[alert.priority];
          const displayMsg = ALERT_MESSAGE_TRANSLATIONS[alert.id]?.[language] || alert.message;
          return (
            <div key={alert.id}
              className="rounded-2xl px-5 py-4 transition-all duration-200"
              style={{
                background: alert.read ? '#fff' : pc.bg,
                border: `1px solid ${alert.read ? 'rgba(0,0,0,0.07)' : pc.border}`,
                opacity: alert.read ? 0.7 : 1,
              }}>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">
                  {!alert.read ? (
                    <span className="live-dot" style={{ backgroundColor: pc.dot, width: 8, height: 8 }} />
                  ) : (
                    <div className="w-2 h-2 rounded-full" style={{ background: 'rgba(0,0,0,0.12)' }} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: pc.color, letterSpacing: '0.08em' }}>
                      {pc.label}
                    </span>
                    <span className="text-xs" style={{ color: '#b0c0b4', fontFamily: 'var(--font-mono)' }}>
                      {formatTimeAgo(alert.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed font-medium" style={{ color: alert.read ? '#8a9a8e' : '#3a4a3e' }}>
                    {displayMsg}
                  </p>
                  {!alert.read && (
                    <button onClick={() => onMarkRead(alert.id)}
                      className="mt-2 text-xs transition-opacity"
                      style={{ color: '#8a9a8e', opacity: 0.7 }}>
                      {t.markAsReadBtn}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="pt-2 border-t" style={{ borderColor: 'rgba(0,0,0,0.07)' }}>
        <div className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: '#b0c0b4', letterSpacing: '0.1em' }}>{t.priorityLevelsTitle}</div>
        <div className="space-y-1.5">
          {Object.entries(PRIORITY_CONFIG).map(([, cfg]) => (
            <div key={cfg.label} className="flex items-center gap-2 text-xs" style={{ color: '#8a9a8e' }}>
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cfg.dot }} />
              <strong style={{ color: cfg.color }}>{cfg.label}</strong>
              <span>—</span>
              <span>{cfg.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
