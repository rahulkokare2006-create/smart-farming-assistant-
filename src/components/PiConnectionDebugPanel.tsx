import React from 'react';
import { usePi } from '../context/PiContext';

export default function PiConnectionDebugPanel() {
  const {
    connectionStatus,
    piHost,
    piBaseUrl,
    lastChecked,
    lastSensorUpdate,
    lastScanResult,
    lastScanUpdate,
    lastError,
    lastApiCall,
  } = usePi();

  const isConnected = connectionStatus === 'connected';
  const isConnecting = connectionStatus === 'connecting';

  // Format time helper
  const formatTime = (date: Date | null | undefined) => {
    if (!date) return 'None yet';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const cleanHost = piBaseUrl.replace(/^https?:\/\//i, '');

  return (
    <div
      className="rounded-2xl p-4 sm:p-5 border shadow-sm transition-all"
      style={{
        background: 'var(--bg-card, #ffffff)',
        borderColor: isConnected
          ? 'rgba(22, 163, 74, 0.3)'
          : isConnecting
          ? 'rgba(217, 119, 6, 0.3)'
          : 'rgba(220, 38, 38, 0.3)',
      }}
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Raspberry Pi Gateway</div>
          <div className="text-base font-bold font-mono text-slate-800">{cleanHost || piHost}</div>
        </div>

        {/* Live Status Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono"
          style={{
            background: isConnected
              ? 'rgba(22, 163, 74, 0.12)'
              : isConnecting
              ? 'rgba(217, 119, 6, 0.12)'
              : 'rgba(220, 38, 38, 0.12)',
            color: isConnected ? '#15803d' : isConnecting ? '#b45309' : '#dc2626',
          }}
        >
          <span className={`w-2.5 h-2.5 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : isConnecting ? 'bg-amber-500 animate-ping' : 'bg-red-500'}`} />
          <span>{isConnected ? '● CONNECTED' : isConnecting ? 'CONNECTING...' : '🔴 DISCONNECTED'}</span>
        </div>
      </div>

      {/* Grid of Telemetry Details */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div>
          <span className="text-[10px] text-gray-400 block uppercase">Last Successful Req</span>
          <span className="font-semibold text-slate-700">{formatTime(lastChecked)}</span>
        </div>

        <div>
          <span className="text-[10px] text-gray-400 block uppercase">Last Sensor Update</span>
          <span className="font-semibold text-emerald-700">{formatTime(lastSensorUpdate)}</span>
        </div>

        <div>
          <span className="text-[10px] text-gray-400 block uppercase">Last Scan ID</span>
          <span className="font-semibold text-blue-700 truncate block">
            {lastScanResult?.scan_id ? lastScanResult.scan_id : 'None yet'}
          </span>
        </div>

        <div>
          <span className="text-[10px] text-gray-400 block uppercase">Last API Error</span>
          <span className={`font-semibold truncate block ${lastError ? 'text-red-600' : 'text-gray-400'}`}>
            {lastError ? lastError : 'None'}
          </span>
        </div>
      </div>

      {/* Last Request Log Banner */}
      {lastApiCall && (
        <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] font-mono text-gray-500">
          <div>
            <span>Req: </span>
            <span className="font-bold text-slate-700">{lastApiCall.method} {lastApiCall.endpoint}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={lastApiCall.status === 200 ? 'text-emerald-600 font-bold' : 'text-red-600 font-bold'}>
              HTTP {lastApiCall.status}
            </span>
            <span>({lastApiCall.durationMs}ms)</span>
          </div>
        </div>
      )}
    </div>
  );
}
