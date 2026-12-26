import { useState } from 'react';
import type { DiseaseRiskData, SensorData, VisionResult, CropType, Language } from '../data/types';
import { formatTime, formatTimeAgo, CROP_CONFIGS } from '../data/demoData';
import { TRANSLATIONS } from '../data/translations';

interface Props {
  risk: DiseaseRiskData;
  sensors: SensorData;
  visionResult?: VisionResult;
  visionConfidence?: 'high' | 'medium' | 'low';
  cropType?: CropType;
  language?: Language;
}

const DECISION_TABLE = [
  { env: 'LOW',      vision: 'No symptoms',  status: 'Normal',               priority: 'normal' as const },
  { env: 'BUILDING', vision: 'No symptoms',  status: 'Risk building',         priority: 'attention' as const },
  { env: 'HIGH',     vision: 'No symptoms',  status: 'High field risk',       priority: 'attention' as const },
  { env: 'LOW',      vision: 'Symptoms',     status: 'Inspect',               priority: 'attention' as const },
  { env: 'HIGH',     vision: 'Symptoms',     status: 'High priority',         priority: 'high' as const },
  { env: 'Any',      vision: 'Poor image',   status: 'Insufficient evidence', priority: 'neutral' as const },
  { env: 'Any',      vision: 'Unavailable',  status: 'Recommendation withheld', priority: 'neutral' as const },
];

const PRIORITY_COLORS = {
  high:      '#c04428',
  attention: '#c07830',
  normal:    '#4a9060',
  neutral:   '#8a9a8e',
};

export default function RiskView({ risk, sensors, visionResult, visionConfidence, cropType = 'tomato', language = 'mr' }: Props) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.mr;
  const [dsvInfoOpen, setDsvInfoOpen] = useState(false);
  const [wetnessInfoOpen, setWetnessInfoOpen] = useState(false);

  const cropCfg = CROP_CONFIGS[cropType] || CROP_CONFIGS['tomato'];

  const RISK_CONFIG = {
    LOW:      { color: '#4a9060', bg: 'rgba(74,144,96,0.07)',  border: 'rgba(74,144,96,0.2)',  badge: 'rgba(74,144,96,0.12)' },
    BUILDING: { color: '#c07830', bg: 'rgba(200,124,48,0.07)', border: 'rgba(200,124,48,0.2)', badge: 'rgba(200,124,48,0.12)' },
    HIGH:     { color: '#c04428', bg: 'rgba(192,68,40,0.07)',  border: 'rgba(192,68,40,0.2)',  badge: 'rgba(192,68,40,0.12)' },
  };
  const rc = RISK_CONFIG[risk.tier];

  const soilUnavailable = sensors.soilMoisture < 0;

  return (
    <div className="space-y-5 max-w-xl">
      <div>
        <h2 className="font-display text-2xl mb-1 text-gray-900">
          {cropCfg.icon} {t.riskViewTitle} ({cropCfg.name})
        </h2>
        <p className="text-sm text-gray-600">
          {cropCfg.name} {cropCfg.diseaseName} (<em>{cropCfg.pathogen}</em>) — {t.riskViewSub}
        </p>
      </div>

      {/* Risk status hero */}
      <div className="rounded-2xl p-6 shadow-sm" style={{ background: rc.bg, border: `1.5px solid ${rc.border}` }}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide mb-2 text-gray-600">
              {t.currentRiskTierLabel}
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-xl flex items-center gap-2"
                style={{ background: rc.badge, border: `1px solid ${rc.border}` }}>
                <span className="live-dot" style={{ backgroundColor: rc.color, width: 8, height: 8 }} />
                <span className="font-mono text-lg font-bold tracking-wider" style={{ color: rc.color }}>{risk.tier}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs mb-0.5 text-gray-500">{t.lastCalculatedLabel}</div>
            <div className="text-xs font-mono font-bold text-gray-700">{formatTime(risk.timestamp)}</div>
            <div className="text-xs font-mono mt-0.5 text-gray-400">{formatTimeAgo(risk.timestamp)}</div>
          </div>
        </div>

        {/* Key metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {[
            { label: t.wetnessHoursLabel, value: `${risk.wetnessHours.toFixed(1)} h`, info: true, infoKey: 'wetness' },
            { label: t.meanTempLabel, value: `${risk.meanTemp.toFixed(1)}°C` },
            { label: t.currentDsvLabel, value: String(risk.dsv), info: true, infoKey: 'dsv' },
            { label: t.accumulatedDsvLabel, value: String(risk.accumulatedDsv) },
          ].map(({ label, value, info, infoKey }) => (
            <div key={label} className="rounded-xl p-3 bg-white/80 border border-gray-200">
              <div className="flex items-center gap-1 mb-1">
                <div className="text-xs font-bold text-gray-700 leading-tight">{label}</div>
                {info && (
                  <button
                    onClick={() => infoKey === 'dsv' ? setDsvInfoOpen(!dsvInfoOpen) : setWetnessInfoOpen(!wetnessInfoOpen)}
                    className="w-3.5 h-3.5 rounded-full flex items-center justify-center flex-shrink-0 text-xs bg-gray-200 text-gray-600 font-bold"
                    title="Learn more">?</button>
                )}
              </div>
              <div className="font-mono font-bold text-base" style={{ color: rc.color }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Info panels */}
        {dsvInfoOpen && (
          <div className="rounded-xl p-3 mb-3 bg-white border border-gray-200">
            <div className="text-xs font-bold mb-1 text-emerald-900">Disease Severity Value (DSV)</div>
            <p className="text-xs leading-relaxed text-gray-600">
              Measure of weather conditions favoring Early Blight progression. Higher DSV indicates higher risk.
            </p>
          </div>
        )}

        {wetnessInfoOpen && (
          <div className="rounded-xl p-3 mb-3 bg-white border border-gray-200">
            <div className="text-xs font-bold mb-1 text-emerald-900">Wetness Risk Proxy</div>
            <p className="text-xs leading-relaxed text-gray-600">
              Estimates moisture film duration on leaves based on ambient humidity and temperature.
            </p>
          </div>
        )}

        <div className="text-xs leading-relaxed text-gray-500 font-medium">
          Risk transitions are stabilized to prevent rapid fluctuations.
        </div>
      </div>

      {/* Sensor context */}
      <div className="rounded-2xl p-5 bg-white border border-gray-200 shadow-sm">
        <div className="text-xs font-bold uppercase tracking-wide mb-3 text-gray-700">
          {t.currentSensorsLabel}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: t.temperatureLabel, value: `${sensors.temperature.toFixed(1)}°C` },
            { label: t.humidityLabel, value: `${sensors.humidity}%` },
            { label: t.soilMoistureLabel, value: soilUnavailable ? 'Unavailable' : `${sensors.soilMoisture}%` },
            { label: t.rainfallLabel, value: sensors.rain ? 'Detected' : 'None' },
          ].map(({ label, value }) => (
            <div key={label} className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
              <div className="text-xs mb-0.5 text-gray-500 font-medium">{label}</div>
              <div className="font-mono text-sm font-bold text-gray-900">{value}</div>
            </div>
          ))}
        </div>
        {soilUnavailable && (
          <div className="mt-3 px-3 py-2 rounded-xl text-xs bg-red-50 text-red-700 border border-red-200 font-bold">
            ⚠ Soil moisture sensor is offline.
          </div>
        )}
      </div>

      {/* Vision scan status */}
      {visionResult && (
        <div className="rounded-2xl p-5 bg-white border border-gray-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wide mb-3 text-gray-700">
            {t.lastScanResultLabel}
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-base font-bold"
              style={{ background: visionResult === 'symptoms' ? 'rgba(192,68,40,0.1)' : 'rgba(74,144,96,0.1)' }}>
              {visionResult === 'symptoms' ? '⚠' : '✓'}
            </div>
            <div>
              <div className="font-bold text-sm text-gray-900">
                {visionResult === 'symptoms' ? t.diseaseDetected : t.noVisibleSymptomsText}
              </div>
              {visionConfidence && (
                <div className="text-xs font-mono text-gray-500">
                  Confidence: {visionConfidence} · AI Model
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
