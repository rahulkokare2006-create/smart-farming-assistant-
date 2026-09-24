import { useState } from 'react';
import type { DiseaseRiskData, SensorData, VisionResult, CropType, Language, RiskTier } from '../data/types';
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

interface TierVisualConfig {
  key: RiskTier;
  level: number;
  nameEn: string;
  nameMr: string;
  nameHi: string;
  nameKn: string;
  badgeBg: string;
  badgeText: string;
  cardBg: string;
  cardBorder: string;
  accentColor: string;
  icon: string;
  advisoryEn: string;
  advisoryMr: string;
  advisoryHi: string;
  advisoryKn: string;
}

const TIER_CONFIGS: Record<string, TierVisualConfig> = {
  LOW: {
    key: 'LOW',
    level: 1,
    nameEn: '🟢 LOW RISK (Normal & Safe)',
    nameMr: '🟢 निरामय (सुरक्षित परिस्थिती)',
    nameHi: '🟢 कम जोखिम (सामान्य व सुरक्षित)',
    nameKn: '🟢 ಕಡಿಮೆ ಅಪಾಯ (ಸುರಕ್ಷಿತ)',
    badgeBg: 'bg-emerald-600',
    badgeText: 'text-white',
    cardBg: 'bg-emerald-50/90',
    cardBorder: 'border-emerald-400',
    accentColor: '#16a34a',
    icon: '🟢',
    advisoryEn: 'Field conditions are safe. Low fungal growth risk. Continue normal monitoring.',
    advisoryMr: 'शेतातील हवामान निरोगी आहे. बुरशीचा धोका नाही. नियमित पाहणी सुरू ठेवा.',
    advisoryHi: 'खेत का वातावरण सुरक्षित है। बीमारी का खतरा नहीं है। सामान्य निगरानी रखें।',
    advisoryKn: 'ಹವಾಮಾನ ಸುರಕ್ಷಿತವಾಗಿದೆ. ರೋಗದ ಅಪಾಯವಿಲ್ಲ.',
  },
  MODERATE: {
    key: 'MODERATE',
    level: 2,
    nameEn: '🟡 MODERATE RISK (Watchful)',
    nameMr: '🟡 मध्यम धोका (सावध रहा)',
    nameHi: '🟡 मध्यम जोखिम (सतर्क रहें)',
    nameKn: '🟡 ಮಧ್ಯಮ ಅಪಾಯ (ಎಚ್ಚರಿಕೆ)',
    badgeBg: 'bg-amber-500',
    badgeText: 'text-white',
    cardBg: 'bg-amber-50/90',
    cardBorder: 'border-amber-400',
    accentColor: '#ca8a04',
    icon: '🟡',
    advisoryEn: 'Humidity level is rising. Fungal spores may start developing. Check leaves.',
    advisoryMr: 'हवेतील आद्रता वाढत आहे. पानांवर ओलावा तपासा.',
    advisoryHi: 'नमी बढ़ रही है। पत्तों पर ओस व नमी का ध्यान रखें।',
    advisoryKn: 'ತೇವಾಂಶ ಹೆಚ್ಚುತ್ತಿದೆ. ಎಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
  },
  BUILDING: {
    key: 'BUILDING',
    level: 3,
    nameEn: '🟠 HIGH RISK (Risk Building)',
    nameMr: '🟠 उच्च धोका (सावध - धोका वाढतोय)',
    nameHi: '🟠 उच्च जोखिम (बीमारी की संभावना)',
    nameKn: '🟠 ಹೆಚ್ಚಿನ ಅಪಾಯ (ಸಾಧ್ಯತೆ)',
    badgeBg: 'bg-orange-600',
    badgeText: 'text-white',
    cardBg: 'bg-orange-50/95',
    cardBorder: 'border-orange-500',
    accentColor: '#ea580c',
    icon: '🟠',
    advisoryEn: 'Environmental conditions favor rapid fungal spread! Prepare preventive bio-pesticide or Neem oil spray.',
    advisoryMr: 'बुरशी वाढीस पोषक हवामान! सेंद्रिय फवारणी किंवा निंबोळी तेल फवारणीची तयारी करा.',
    advisoryHi: 'बीमारी फैलने का खतरा! नीम के तेल या जैविक फफूंदनाशक का छिड़काव करें।',
    advisoryKn: 'ಶಿಲೀಂಧ್ರ ಹರಡುವ ಅಪಾಯವಿದೆ. ಜೈವಿಕ ಸಿಂಪರಣೆ ತಯಾರಿ ಮಾಡಿ.',
  },
  HIGH: {
    key: 'HIGH',
    level: 3,
    nameEn: '🟠 HIGH RISK (Risk Building)',
    nameMr: '🟠 उच्च धोका (सावध - धोका वाढतोय)',
    nameHi: '🟠 उच्च जोखिम (बीमारी की संभावना)',
    nameKn: '🟠 ಹೆಚ್ಚಿನ ಅಪಾಯ (ಸಾಧ್ಯತೆ)',
    badgeBg: 'bg-orange-600',
    badgeText: 'text-white',
    cardBg: 'bg-orange-50/95',
    cardBorder: 'border-orange-500',
    accentColor: '#ea580c',
    icon: '🟠',
    advisoryEn: 'Environmental conditions favor rapid fungal spread! Prepare preventive bio-pesticide or Neem oil spray.',
    advisoryMr: 'बुरशी वाढीस पोषक हवामान! सेंद्रिय फवारणी किंवा निंबोळी तेल फवारणीची तयारी करा.',
    advisoryHi: 'बीमारी फैलने का खतरा! नीम के तेल या जैविक फफूंदनाशक का छिड़काव करें।',
    advisoryKn: 'ಶಿಲೀಂಧ್ರ ಹರಡುವ ಅಪಾಯವಿದೆ. ಜೈವಿಕ ಸಿಂಪರಣೆ ತಯಾರಿ ಮಾಡಿ.',
  },
  CRITICAL: {
    key: 'CRITICAL',
    level: 4,
    nameEn: '🔴 CRITICAL SEVERE (Immediate Action)',
    nameMr: '🔴 अति धोकादायक (तातडीचा फवारणी इशारा)',
    nameHi: '🔴 अति गंभीर (तुरंत छिड़काव करें)',
    nameKn: '🔴 ಅತ್ಯಂತ ಅಪಾಯಕಾರಿ (ತಕ್ಷಣದ ಕ್ರಮ)',
    badgeBg: 'bg-red-600 animate-pulse',
    badgeText: 'text-white',
    cardBg: 'bg-red-50',
    cardBorder: 'border-red-500 ring-2 ring-red-400',
    accentColor: '#dc2626',
    icon: '🚨',
    advisoryEn: 'CRITICAL ALERT! Severe disease threat or active symptoms detected. Apply recommended fungicide immediately.',
    advisoryMr: 'अति धोकादायक! रोगाचा प्रादुर्भाव झाला आहे किंवा तीव्र हवामान आहे. तातडीने शिफारस केलेले बुरशीनाशक फवारा.',
    advisoryHi: 'गंभीर चेतावनी! तुरंत अनुशंसित फफूंदनाशक का छिड़काव करें।',
    advisoryKn: 'ಅಪಾಯಕಾರಿ ಎಚ್ಚರಿಕೆ! ತಕ್ಷಣವೇ ಶಿಲೀಂಧ್ರನಾಶಕ ಸಿಂಪಡಿಸಿ.',
  },
};

export default function RiskView({ risk, sensors, visionResult, visionConfidence, cropType = 'tomato', language = 'mr' }: Props) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.mr;
  const [dsvInfoOpen, setDsvInfoOpen] = useState(false);
  const [wetnessInfoOpen, setWetnessInfoOpen] = useState(false);

  const cropCfg = CROP_CONFIGS[cropType] || CROP_CONFIGS['tomato'];

  // Map risk tier directly to 4-tier visual color config
  const activeTierKey = (risk.tier === 'HIGH' && visionResult === 'symptoms') 
    ? 'CRITICAL' 
    : risk.tier || 'LOW';

  const tc = TIER_CONFIGS[activeTierKey] || TIER_CONFIGS['LOW'];

  const localizedTierName = language === 'mr' ? tc.nameMr : language === 'hi' ? tc.nameHi : language === 'kn' ? tc.nameKn : tc.nameEn;
  const localizedAdvisory = language === 'mr' ? tc.advisoryMr : language === 'hi' ? tc.advisoryHi : language === 'kn' ? tc.advisoryKn : tc.advisoryEn;

  // Temperature, Humidity, and Rain are taken live from Open-Meteo Internet API
  const liveTemp = (sensors.temperature !== undefined && sensors.temperature >= 0)
    ? sensors.temperature
    : (sensors.raw?.internetWeather?.apiTemp ?? 22.4);

  const liveHum = (sensors.humidity !== undefined && sensors.humidity >= 0)
    ? sensors.humidity
    : (sensors.raw?.internetWeather?.apiHumidity ?? 85);

  const isRaining = sensors.rain || Boolean(sensors.raw?.internetWeather?.isRaining);

  const soilUnavailable = sensors.soilMoisture < 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      {/* Top Header */}
      <div className="p-5 rounded-3xl bg-white border border-emerald-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <span>{cropCfg.icon}</span>
            <span>{t.riskViewTitle} ({cropCfg.name})</span>
          </h2>
          <p className="text-xs text-gray-600 mt-0.5 font-medium">
            {cropCfg.name} {cropCfg.diseaseName} (<em>{cropCfg.pathogen}</em>) — {t.riskViewSub}
          </p>
        </div>

        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono font-bold self-start sm:self-auto">
          DSV Threshold: 18
        </span>
      </div>

      {/* Main Risk Status Hero Banner (Direct Color Representation) */}
      <div className={`rounded-3xl p-6 shadow-md border-2 transition-all ${tc.cardBg} ${tc.cardBorder}`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-black/10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
              {t.currentRiskTierLabel}
            </span>
            <div className="flex items-center gap-2">
              <span className={`px-4 py-2 rounded-2xl font-black text-sm shadow-md flex items-center gap-2 ${tc.badgeBg} ${tc.badgeText}`}>
                <span>{tc.icon}</span>
                <span>{localizedTierName}</span>
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-xs text-gray-600 font-medium">{t.lastCalculatedLabel}</div>
            <div className="text-sm font-mono font-black text-gray-900">{formatTime(risk.timestamp)}</div>
            <div className="text-xs font-mono text-gray-500">{formatTimeAgo(risk.timestamp)}</div>
          </div>
        </div>

        {/* Farmer Advisory Box */}
        <div className="mt-4 p-4 rounded-2xl bg-white/90 border border-black/10 shadow-sm space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
            <span>💡</span>
            <span>FARMER ACTION ADVISORY</span>
          </div>
          <p className="text-xs font-bold text-gray-900 leading-relaxed">
            {localizedAdvisory}
          </p>
        </div>

        {/* Key Epidemiological Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          {[
            { label: t.wetnessHoursLabel, value: `${risk.wetnessHours.toFixed(1)} h`, infoKey: 'wetness' },
            { label: t.meanTempLabel, value: `${risk.meanTemp.toFixed(1)}°C` },
            { label: t.currentDsvLabel, value: String(risk.dsv), infoKey: 'dsv' },
            { label: t.accumulatedDsvLabel, value: String(risk.accumulatedDsv) },
          ].map(({ label, value, infoKey }) => (
            <div key={label} className="rounded-2xl p-3.5 bg-white border border-gray-200/90 shadow-sm">
              <div className="flex items-center justify-between gap-1 mb-1">
                <div className="text-[11px] font-bold text-gray-700 leading-tight">{label}</div>
                {infoKey && (
                  <button
                    onClick={() => infoKey === 'dsv' ? setDsvInfoOpen(!dsvInfoOpen) : setWetnessInfoOpen(!wetnessInfoOpen)}
                    className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] bg-gray-100 hover:bg-gray-200 text-gray-700 font-black border border-gray-300"
                    title="Learn more"
                  >
                    ?
                  </button>
                )}
              </div>
              <div className="font-mono font-black text-lg" style={{ color: tc.accentColor }}>
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* Info Explanations */}
        {dsvInfoOpen && (
          <div className="mt-3 rounded-2xl p-3 bg-white border border-emerald-300 text-xs text-gray-700 space-y-1 shadow-sm">
            <div className="font-bold text-emerald-950">Disease Severity Value (DSV)</div>
            <p>Calculated daily based on hours of leaf wetness and average temperature during wet periods.</p>
          </div>
        )}

        {wetnessInfoOpen && (
          <div className="mt-3 rounded-2xl p-3 bg-white border border-blue-300 text-xs text-gray-700 space-y-1 shadow-sm">
            <div className="font-bold text-blue-950">Wetness Risk Proxy</div>
            <p>Estimates continuous moisture film on leaves using humidity (&gt;80%) and ambient temperature.</p>
          </div>
        )}
      </div>

      {/* Sensor Context Cards (Live Weather API for Temp/Hum/Rain + Pi for Soil Moisture) */}
      <div className="rounded-3xl p-5 bg-white border border-gray-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-black uppercase tracking-wider text-gray-800">
            {t.currentSensorsLabel}
          </div>
          <span className="text-[10px] font-bold font-mono text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200">
            📡 Weather & Temp via Live Internet API
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Temperature - Live Open-Meteo API */}
          <div className="p-3 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-1">
            <div className="text-xs text-sky-900 font-semibold">{t.temperatureLabel}</div>
            <div className="font-mono text-sm font-black text-sky-950">
              {liveTemp.toFixed(1)}°C
            </div>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 inline-block border border-sky-200">
              📡 Live Internet API
            </span>
          </div>

          {/* Humidity - Live Open-Meteo API */}
          <div className="p-3 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-1">
            <div className="text-xs text-sky-900 font-semibold">{t.humidityLabel}</div>
            <div className="font-mono text-sm font-black text-sky-950">
              {liveHum}%
            </div>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 inline-block border border-sky-200">
              📡 Live Internet API
            </span>
          </div>

          {/* Soil Moisture - Physical Raspberry Pi Sensor */}
          <div className={`p-3 rounded-2xl border space-y-1 ${
            soilUnavailable ? 'bg-red-50 border-red-200' : 'bg-emerald-50/60 border-emerald-200'
          }`}>
            <div className="text-xs font-semibold text-gray-800">{t.soilMoistureLabel}</div>
            <div className="font-mono text-sm font-black text-gray-900">
              {soilUnavailable ? 'Offline' : `${sensors.soilMoisture}%`}
            </div>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md inline-block ${
              soilUnavailable
                ? 'bg-red-100 text-red-800 border border-red-200'
                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
            }`}>
              {soilUnavailable ? '🔴 Pi Sensor Off' : '🍓 Pi Soil Sensor'}
            </span>
          </div>

          {/* Rainfall - Live Open-Meteo API */}
          <div className="p-3 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-1">
            <div className="text-xs text-sky-900 font-semibold">{t.rainfallLabel}</div>
            <div className="font-mono text-sm font-black text-sky-950">
              {isRaining ? 'Active Rain' : 'None'}
            </div>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md inline-block ${
              isRaining ? 'bg-blue-100 text-blue-900 animate-pulse border border-blue-300' : 'bg-sky-100 text-sky-800 border border-sky-200'
            }`}>
              {isRaining ? '🌧️ Raining' : '☀️ Dry (API)'}
            </span>
          </div>
        </div>

        {soilUnavailable && (
          <div className="px-3.5 py-2 rounded-2xl text-xs bg-red-50 text-red-800 border border-red-200 font-bold flex items-center gap-2">
            <span>🚨</span>
            <span>Raspberry Pi Soil moisture sensor disconnected. Humidity, Temperature & Weather are seamlessly fetched live from Open-Meteo.</span>
          </div>
        )}
      </div>

      {/* Leaf Photo Scan Diagnostic Result */}
      {visionResult && (
        <div className="rounded-3xl p-5 bg-white border border-gray-200 shadow-sm space-y-2">
          <div className="text-xs font-black uppercase tracking-wider text-gray-700">
            {t.lastScanResultLabel}
          </div>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg font-black ${
              visionResult === 'symptoms' ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-emerald-100 text-emerald-700 border border-emerald-300'
            }`}>
              {visionResult === 'symptoms' ? '🚨' : '✅'}
            </div>
            <div>
              <div className="font-black text-sm text-gray-900">
                {visionResult === 'symptoms' ? t.diseaseDetected : t.noVisibleSymptomsText}
              </div>
              {visionConfidence && (
                <div className="text-xs font-mono text-gray-500">
                  Confidence: {visionConfidence} · Edge TFLite Classifier
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
