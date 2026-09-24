import type { NodeData, NodeStatus, Language } from '../data/types';
import { formatTimeAgo } from '../data/demoData';
import { TRANSLATIONS } from '../data/translations';
import { usePi } from '../context/PiContext';

interface Props {
  nodes: NodeData[];
  language?: Language;
}

function StatusDot({ status }: { status: NodeStatus }) {
  return (
    <span className="live-dot" style={{
      backgroundColor: status === 'online' ? '#4a9060' : '#c04428',
      width: 7, height: 7,
      animation: status === 'online' ? 'liveBlip 2s ease-in-out infinite' : 'none',
    }} />
  );
}

function SensorRow({ label, status, onlineText, offlineText }: { label: string; status?: NodeStatus; onlineText: string; offlineText: string }) {
  if (!status) return null;
  return (
    <div className="flex items-center justify-between py-2 border-b last:border-0"
      style={{ borderColor: 'rgba(0,0,0,0.05)' }}>
      <span className="text-sm" style={{ color: '#5a6a5e' }}>{label}</span>
      <div className="flex items-center gap-1.5">
        <StatusDot status={status} />
        <span className="text-xs font-mono" style={{ color: status === 'online' ? '#4a9060' : '#c04428' }}>
          {status === 'online' ? onlineText : offlineText}
        </span>
      </div>
    </div>
  );
}

const BATTERY_COLOR = { good: '#4a9060', low: '#c07830', critical: '#c04428' };

export default function NodesView({ nodes, language = 'mr' }: Props) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.mr;
  const { connectionStatus, piHost } = usePi();
  const isOnline = connectionStatus === 'connected';

  const hub: NodeData = {
    id: 'node-rpi-01',
    name: `Raspberry Pi Gateway (${piHost})`,
    type: 'raspberry-pi',
    status: isOnline ? 'online' : 'offline',
    sensors: {
      temperature: isOnline ? 'online' : 'offline',
      humidity: isOnline ? 'online' : 'offline',
      soilMoisture: isOnline ? 'online' : 'offline',
      rain: isOnline ? 'online' : 'offline',
    },
    lastSeen: new Date(),
  };

  const fieldNodes = nodes.filter(n => n.type === 'esp32').map(n => ({
    ...n,
    status: isOnline ? n.status : ('offline' as NodeStatus),
    sensors: n.sensors ? {
      temperature: isOnline ? n.sensors.temperature : ('offline' as NodeStatus),
      humidity: isOnline ? n.sensors.humidity : ('offline' as NodeStatus),
      soilMoisture: isOnline ? n.sensors.soilMoisture : ('offline' as NodeStatus),
      rain: isOnline ? n.sensors.rain : ('offline' as NodeStatus),
    } : undefined
  }));



  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="font-display text-2xl mb-1" style={{ color: '#1a2a1e' }}>{t.nodesHeader}</h2>
        <p className="text-sm" style={{ color: '#6a7a6e' }}>
          {t.nodesSub}
        </p>
      </div>

      {/* Architecture diagram */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(48,104,68,0.05)', border: '1px solid rgba(48,104,68,0.14)' }}>
        <div className="text-xs font-semibold uppercase tracking-wide mb-4" style={{ color: '#8a9a8e', letterSpacing: '0.1em' }}>
          {t.localArchTitle}
        </div>
        <div className="flex items-center justify-center gap-2 flex-wrap text-xs" style={{ color: '#6a7a6e', fontFamily: 'var(--font-mono)' }}>
          {fieldNodes.map((n) => (
            <span key={n.id} className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-lg" style={{ background: 'rgba(74,144,96,0.1)', border: '1px solid rgba(74,144,96,0.2)', color: '#4a7050' }}>
                {n.name} (ESP32)
              </span>
              <span style={{ color: '#c0d0c4' }}>→</span>
            </span>
          ))}
          <span className="px-2 py-1 rounded-lg" style={{ background: 'rgba(48,104,68,0.15)', border: '1px solid rgba(48,104,68,0.3)', color: '#2d5a3d' }}>
            {t.fieldHubTitle}
          </span>
          <span style={{ color: '#c0d0c4' }}>→</span>
          <span className="px-2 py-1 rounded-lg" style={{ background: 'rgba(42,80,120,0.08)', border: '1px solid rgba(42,80,120,0.18)', color: '#2a5080' }}>
            Dashboard
          </span>
        </div>

        {/* OpenCV Computer Vision & Edge AI Preprocessing Pipeline Diagram */}
        <div className="mt-4 pt-4 border-t border-emerald-900/10">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-2 flex items-center justify-between">
            <span>📷 AI VISUAL PIPELINE ARCHITECTURE</span>
            <span className="text-[10px] text-gray-500 font-mono">Camera → OpenCV → TFLite</span>
          </div>
          <div className="flex items-center justify-center gap-2 flex-wrap text-[11px] font-mono font-bold">
            <span className="px-2.5 py-1 rounded-lg bg-gray-100 border border-gray-300 text-gray-800">
              📷 CROP CAMERA
            </span>
            <span className="text-emerald-600">➔</span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-400/40">
              🔍 OPENCV (Quality & 224x224 Resize)
            </span>
            <span className="text-emerald-600">➔</span>
            <span className="px-2.5 py-1 rounded-lg bg-blue-900 text-white">
              🧠 TENSORFLOW LITE (Inference)
            </span>
            <span className="text-emerald-600">➔</span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-950">
              💡 ADVISORY ENGINE
            </span>
          </div>
        </div>

        <p className="text-xs mt-3 text-center" style={{ color: '#8a9a8e' }}>
          {t.noInternetRequired}
        </p>
      </div>

      {/* Hub card */}
      {hub && (
        <div className="rounded-2xl overflow-hidden border"
          style={{ borderColor: hub.status === 'online' ? 'rgba(74,144,96,0.2)' : 'rgba(192,68,40,0.2)', background: '#fff' }}>
          <div className="px-5 py-4 border-b flex items-center justify-between"
            style={{ borderColor: 'rgba(0,0,0,0.07)', background: hub.status === 'online' ? 'rgba(74,144,96,0.04)' : 'rgba(192,68,40,0.04)' }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(48,104,68,0.1)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#306844" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/>
                  <path d="M6 6h.01M6 18h.01"/>
                </svg>
              </div>
              <div>
                <div className="font-semibold text-sm" style={{ color: '#1a2a1e' }}>{t.fieldHubTitle}</div>
                <div className="text-xs" style={{ color: '#8a9a8e', fontFamily: 'var(--font-mono)' }}>Raspberry Pi 4</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusDot status={hub.status} />
              <span className="text-xs font-semibold" style={{ color: hub.status === 'online' ? '#4a9060' : '#c04428', fontFamily: 'var(--font-mono)' }}>
                {hub.status === 'online' ? t.onlineStatus : t.offlineStatus}
              </span>
            </div>
          </div>

          <div className="px-5 py-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="text-xs mb-0.5" style={{ color: '#8a9a8e' }}>Role</div>
              <div className="font-medium" style={{ color: '#2d4a35' }}>Risk Engine + Vision AI</div>
            </div>
            <div>
              <div className="text-xs mb-0.5" style={{ color: '#8a9a8e' }}>{t.lastCalculatedLabel}</div>
              <div className="font-mono text-sm" style={{ color: '#4a5a4e' }}>
                {hub.lastSeen ? formatTimeAgo(hub.lastSeen) : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs mb-0.5" style={{ color: '#8a9a8e' }}>Connection</div>
              <div className="font-medium" style={{ color: '#2d4a35' }}>Local Wi-Fi</div>
            </div>
            <div>
              <div className="text-xs mb-0.5" style={{ color: '#8a9a8e' }}>Internet</div>
              <div className="font-medium" style={{ color: '#4a6050' }}>{t.noInternetRequired}</div>
            </div>
          </div>
        </div>
      )}

      {/* ESP32 nodes */}
      <div className="grid sm:grid-cols-2 gap-4">
        {fieldNodes.map(node => (
          <div key={node.id} className="rounded-2xl overflow-hidden border"
            style={{ borderColor: node.status === 'online' ? 'rgba(0,0,0,0.07)' : 'rgba(192,68,40,0.2)', background: '#fff' }}>
            <div className="px-5 py-4 border-b flex items-center justify-between"
              style={{ borderColor: 'rgba(0,0,0,0.06)', background: 'rgba(0,0,0,0.02)' }}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(48,104,68,0.09)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#306844" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="2"/>
                    <path d="M4.93 4.93a10 10 0 0 0 0 14.14M19.07 4.93a10 10 0 0 1 0 14.14M8.46 8.46a5 5 0 0 0 0 7.07M15.54 8.46a5 5 0 0 1 0 7.07"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-sm" style={{ color: '#1a2a1e' }}>{node.name}</div>
                  <div className="text-xs" style={{ color: '#8a9a8e', fontFamily: 'var(--font-mono)' }}>ESP32</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <StatusDot status={node.status} />
                <span className="text-xs font-semibold font-mono" style={{ color: node.status === 'online' ? '#4a9060' : '#c04428' }}>
                  {node.status === 'online' ? t.onlineStatus : t.offlineStatus}
                </span>
              </div>
            </div>

            <div className="px-5 py-3">
              {node.sensors && (
                <div className="mb-3">
                  <SensorRow label={t.temperatureLabel} status={node.sensors.temperature} onlineText={t.onlineStatus} offlineText={t.offlineStatus} />
                  <SensorRow label={t.humidityLabel} status={node.sensors.humidity} onlineText={t.onlineStatus} offlineText={t.offlineStatus} />
                  <SensorRow label={t.soilMoistureLabel} status={node.sensors.soilMoisture} onlineText={t.onlineStatus} offlineText={t.offlineStatus} />
                  <SensorRow label={t.rainfallLabel} status={node.sensors.rain} onlineText={t.onlineStatus} offlineText={t.offlineStatus} />
                </div>
              )}

              <div className="flex items-center justify-between">
                {node.battery && (
                  <div className="flex items-center gap-1.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={BATTERY_COLOR[node.battery]} strokeWidth="2" strokeLinecap="round">
                      <rect x="2" y="7" width="18" height="11" rx="2"/><path d="M22 11v3"/><path d="M6 11h6" strokeWidth="2.5"/>
                    </svg>
                    <span className="text-xs font-mono capitalize" style={{ color: BATTERY_COLOR[node.battery] }}>
                      {t.batteryLabel} {node.battery}
                    </span>
                  </div>
                )}
                {node.lastSeen && (
                  <span className="text-xs font-mono" style={{ color: '#b0c0b4' }}>
                    {formatTimeAgo(node.lastSeen)}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Offline notice */}
      <div className="rounded-xl p-4" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}>
        <p className="text-xs leading-relaxed" style={{ color: '#8a9a8e' }}>
          <strong style={{ color: '#6a7a6e' }}>{t.sensorFailurePolicyTitle}</strong> {t.sensorFailurePolicyDesc}
        </p>
      </div>
    </div>
  );
}
