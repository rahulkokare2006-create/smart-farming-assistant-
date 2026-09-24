import { useState } from 'react';
import type { HistoryPoint, Language } from '../data/types';
import { DEMO_WEEKLY_REPORTS, DEMO_MONTHLY_REPORTS } from '../data/demoData';
import { TRANSLATIONS } from '../data/translations';
import { formatNum } from '../utils/numberLocalizer';
import { usePi } from '../context/PiContext';


interface Props {
  history: HistoryPoint[];
  language?: Language;
}

type Metric = 'dsv' | 'temperature' | 'humidity' | 'soilMoisture';
type AnalyticsTab = 'charts' | 'weekly' | 'monthly';

const RISK_COLORS: Record<string, string> = {
  LOW:      '#4a9060',
  MODERATE: '#ca8a04',
  BUILDING: '#c07830',
  HIGH:     '#ea580c',
  CRITICAL: '#dc2626',
};

function LineChart({ data, metric, METRIC_CONFIG }: { data: HistoryPoint[]; metric: Metric; METRIC_CONFIG: any }) {
  const cfg = METRIC_CONFIG[metric];
  const values = data.map(d => d[metric] as number);
  const W = 520, H = 180;
  const PAD = { top: 20, right: 16, bottom: 36, left: 44 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const min = 0;
  const max = cfg.max;
  const scaleX = (i: number) => PAD.left + (i / Math.max(1, data.length - 1)) * plotW;
  const scaleY = (v: number) => PAD.top + plotH - ((v - min) / (max - min)) * plotH;

  const pts = values.map((v, i) => [scaleX(i), scaleY(v)] as [number, number]);

  function smoothPath(points: [number, number][]): string {
    if (points.length < 2) return '';
    let d = `M ${points[0][0]} ${points[0][1]}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      const t = 0.4;
      const cp1x = p1[0] + (p2[0] - p0[0]) * t;
      const cp1y = p1[1] + (p2[1] - p0[1]) * t;
      const cp2x = p2[0] - (p3[0] - p1[0]) * t;
      const cp2y = p2[1] - (p3[1] - p1[1]) * t;
      d += ` C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }

  const linePath = smoothPath(pts);
  const areaPath = `${linePath} L ${pts[pts.length - 1][0]} ${PAD.top + plotH} L ${pts[0][0]} ${PAD.top + plotH} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(t => ({
    value: Math.round(min + t * (max - min)),
    y: scaleY(min + t * (max - min)),
  }));

  const riskBands = metric === 'dsv' ? [
    { y1: scaleY(4), y2: scaleY(max), color: 'rgba(192,68,40,0.06)', label: 'HIGH' },
    { y1: scaleY(2), y2: scaleY(4), color: 'rgba(200,124,48,0.05)', label: 'BUILDING' },
    { y1: scaleY(0), y2: scaleY(2), color: 'rgba(74,144,96,0.04)', label: 'LOW' },
  ] : [];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxHeight: H, overflow: 'visible' }} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`grad-${metric}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={cfg.color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={cfg.color} stopOpacity="0" />
        </linearGradient>
        <clipPath id={`clip-${metric}`}>
          <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} />
        </clipPath>
      </defs>

      {riskBands.map(band => (
        <rect key={band.label} x={PAD.left} y={band.y1} width={plotW} height={band.y2 - band.y1} fill={band.color} clipPath={`url(#clip-${metric})`} />
      ))}

      {yTicks.map(tick => (
        <g key={tick.value}>
          <line x1={PAD.left} y1={tick.y} x2={PAD.left + plotW} y2={tick.y} stroke="rgba(0,0,0,0.06)" strokeWidth="1" strokeDasharray="4 4" />
          <text x={PAD.left - 6} y={tick.y + 4} textAnchor="end" fontSize="10" fill="#b0c0b4" fontFamily="var(--font-mono)">
            {tick.value}
          </text>
        </g>
      ))}

      <path d={areaPath} fill={`url(#grad-${metric})`} clipPath={`url(#clip-${metric})`} />
      <path d={linePath} fill="none" stroke={cfg.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" clipPath={`url(#clip-${metric})`} className="svg-line-draw" />

      {pts.map(([x, y], i) => {
        const risk = data[i].risk;
        const dotColor = metric === 'dsv' ? RISK_COLORS[risk] : cfg.color;
        return <circle key={i} cx={x} cy={y} r="4" fill="#fff" stroke={dotColor} strokeWidth="2" />;
      })}

      {data.map((d, i) => (
        <text key={i} x={scaleX(i)} y={H - 6} textAnchor="middle" fontSize="10" fill="#b0c0b4" fontFamily="var(--font-mono)">
          {d.date}
        </text>
      ))}
    </svg>
  );
}

export default function AnalyticsView({ history, language = 'mr' }: Props) {
  const currentLang = language;
  const t = TRANSLATIONS[language] || TRANSLATIONS.mr;
  const { connectionStatus, piHost } = usePi();
  const isOnline = connectionStatus === 'connected';

  const [tab, setTab] = useState<AnalyticsTab>('charts');
  const [metric, setMetric] = useState<Metric>('dsv');

  const METRIC_CONFIG: Record<Metric, { label: string; unit: string; color: string; fill: string; max: number }> = {
    dsv:          { label: t.currentDsvLabel, unit: '',   color: '#c04428', fill: 'rgba(192,68,40,0.08)',  max: 6 },
    temperature:  { label: t.temperatureLabel, unit: '°C', color: '#306844', fill: 'rgba(48,104,68,0.08)',   max: 40 },
    humidity:     { label: t.humidityLabel,    unit: '%',  color: '#2a6098', fill: 'rgba(42,96,152,0.08)',   max: 100 },
    soilMoisture: { label: t.soilMoistureLabel, unit: '%',  color: '#8a6030', fill: 'rgba(138,96,48,0.08)',   max: 100 },
  };

  const cfg = METRIC_CONFIG[metric];

  const lastDsv = history[history.length - 1]?.dsv ?? 0;
  const peakDsv = Math.max(...history.map(h => h.dsv));
  const avgTemp = (history.reduce((s, h) => s + h.temperature, 0) / history.length).toFixed(1);
  const lowSoilDays = history.filter(h => h.soilMoisture < 45).length;

  function handleExportCsv() {
    const csvHeader = 'Date,Temperature_C,Humidity_Pct,SoilMoisture_Pct,DSV,RiskTier\n';
    const rows = history.map(h => `${h.date},${h.temperature},${h.humidity},${h.soilMoisture},${h.dsv},${h.risk}`).join('\n');
    const blob = new Blob([csvHeader + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RaspberryPi_Farm_Telemetry_Report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Real Connection Status Banner */}
      <div className={`p-4 rounded-2xl border text-xs font-mono font-bold flex items-center justify-between ${
        isOnline
          ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
          : 'bg-red-50 border-red-300 text-red-950'
      }`}>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
          <span>
            {isOnline
              ? `🟢 Raspberry Pi Telemetry Active (${piHost})`
              : '🔴 Raspberry Pi Offline — Connect gateway to record live telemetry trends'}
          </span>
        </div>
      </div>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-display text-2xl mb-1" style={{ color: 'var(--text-main, #1a2a1e)' }}>
            {t.analyticsHeader}
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-sub, #6a7a6e)' }}>
            {t.analyticsSub}
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border"
          style={{ background: 'rgba(74,144,96,0.08)', borderColor: 'rgba(74,144,96,0.25)', color: '#2d5a3d' }}
        >
          {t.exportCsvBtn}
        </button>
      </div>

      {/* Main Mode Tabs */}
      <div className="flex gap-2 p-1 rounded-xl border" style={{ background: 'var(--bg-card, #fff)', borderColor: 'rgba(0,0,0,0.06)' }}>
        {[
          { id: 'charts', label: t.tabLive7Day },
          { id: 'weekly', label: t.tabWeekly },
          { id: 'monthly', label: t.tabMonthly },
        ].map(tb => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id as AnalyticsTab)}
            className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-150"
            style={{
              background: tab === tb.id ? '#306844' : 'transparent',
              color: tab === tb.id ? '#ffffff' : '#6a7a6e',
            }}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {/* Mode 1: 7-Day Live Trends */}
      {tab === 'charts' && (
        <div className="space-y-5">
          {/* Summary stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: t.currentDsvStat, value: String(lastDsv), detail: 'daily', color: lastDsv >= 4 ? '#c04428' : lastDsv >= 2 ? '#c07830' : '#4a9060' },
              { label: t.peakDsvStat, value: String(peakDsv), detail: 'maximum', color: '#5a6a5e' },
              { label: t.avgTempStat, value: `${avgTemp}°C`, detail: '7-day mean', color: '#5a6a5e' },
              { label: t.lowSoilDaysStat, value: `${lowSoilDays}d`, detail: 'below 45%', color: lowSoilDays >= 3 ? '#c07830' : '#4a9060' },
            ].map(({ label, value, detail, color }) => (
              <div key={label} className="rounded-xl p-4 border" style={{ background: 'var(--bg-card, #fff)', borderColor: 'rgba(0,0,0,0.06)' }}>
                <div className="text-xs mb-1" style={{ color: '#9aaa9e' }}>{label}</div>
                <div className="font-mono text-xl font-semibold leading-none mb-0.5" style={{ color }}>{value}</div>
                <div className="text-xs" style={{ color: '#c0cec4' }}>{detail}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl p-5 border" style={{ background: 'var(--bg-card, #fff)', borderColor: 'rgba(0,0,0,0.06)' }}>
            <div className="flex items-center justify-between mb-5 gap-4 flex-wrap">
              <div className="font-semibold" style={{ color: 'var(--text-main, #1a2a1e)' }}>
                {cfg.label} Trend
              </div>
              <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(0,0,0,0.04)' }}>
                {(Object.keys(METRIC_CONFIG) as Metric[]).map(m => (
                  <button
                    key={m}
                    onClick={() => setMetric(m)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{
                      background: metric === m ? '#fff' : 'transparent',
                      color: metric === m ? '#1a2a1e' : '#8a9a8e',
                      boxShadow: metric === m ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                    }}
                  >
                    {METRIC_CONFIG[m].label}
                  </button>
                ))}
              </div>
            </div>

            <LineChart data={history} metric={metric} METRIC_CONFIG={METRIC_CONFIG} />
          </div>
        </div>
      )}

      {/* Mode 2: Weekly Reports */}
      {tab === 'weekly' && (
        <div className="space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#8a9a8e', letterSpacing: '0.1em' }}>
            {t.tabWeekly} (Raspberry Pi Data Log)
          </div>

          <div className="space-y-3">
            {DEMO_WEEKLY_REPORTS.map(w => (
              <div key={w.weekLabel} className="rounded-2xl p-4 border" style={{ background: 'var(--bg-card, #fff)', borderColor: 'rgba(0,0,0,0.06)' }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="font-bold text-sm" style={{ color: 'var(--text-main, #1a2a1e)' }}>{w.weekLabel}</div>
                  <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold"
                    style={{
                      background: w.healthGrade === 'A+' || w.healthGrade === 'A' ? 'rgba(74,144,96,0.12)' : 'rgba(200,124,48,0.12)',
                      color: w.healthGrade === 'A+' || w.healthGrade === 'A' ? '#306844' : '#c07830',
                    }}>
                    Grade: {w.healthGrade}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-gray-400 block">{t.avgTempHum}</span>
                    <span className="font-semibold">{formatNum(w.avgTemp, currentLang)}°C · {formatNum(w.avgHumidity, currentLang)}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block">{t.totalRainfallLabel}</span>
                    <span className="font-semibold text-blue-600">{formatNum(w.totalRainfallMm, currentLang)} mm</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block">{t.wetnessHoursStatLabel}</span>
                    <span className="font-semibold text-amber-600">{formatNum(w.wetnessHoursTotal, currentLang)}h</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block">{t.irrigationCyclesLabel}</span>
                    <span className="font-semibold">{formatNum(w.irrigationCyclesRun, currentLang)} runs</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mode 3: Monthly Crop Health Reports */}
      {tab === 'monthly' && (
        <div className="space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#8a9a8e', letterSpacing: '0.1em' }}>
            {t.tabMonthly}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {DEMO_MONTHLY_REPORTS.map(m => (
              <div key={m.monthLabel} className="rounded-2xl p-5 border flex flex-col justify-between" style={{ background: 'var(--bg-card, #fff)', borderColor: 'rgba(0,0,0,0.06)' }}>
                <div>
                  <div className="text-xs font-bold text-emerald-800 uppercase tracking-wide mb-2">{m.monthLabel}</div>
                  <div className="text-2xl font-bold font-mono text-slate-800 mb-1">{formatNum(m.yieldEstimateKg.toLocaleString(), currentLang)} kg</div>
                  <div className="text-xs text-gray-500 mb-4">{t.estimatedHarvestYield}</div>
                </div>

                <div className="space-y-1.5 pt-3 border-t text-xs font-mono" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t.healthyScansLabel}</span>
                    <span className="font-bold text-emerald-600">{formatNum(m.healthyScanPercent, currentLang)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t.totalScansLabel}</span>
                    <span>{formatNum(m.scansPerformed, currentLang)} photos</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t.rainfallLabelShort}</span>
                    <span className="text-blue-600">{formatNum(m.totalRainfallMm, currentLang)} mm</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
