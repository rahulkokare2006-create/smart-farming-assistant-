import { useState } from 'react';
import type { FarmSettings, DemoScenario, CropType, CropPlot, Language } from '../data/types';
import { CROP_CONFIGS } from '../data/demoData';
import { TRANSLATIONS } from '../data/translations';
import { usePi } from '../context/PiContext';
import { normalizePiUrl } from '../config/api';
import PiConnectionDebugPanel from '../components/PiConnectionDebugPanel';

interface Props {
  settings: FarmSettings;
  onUpdate: (settings: FarmSettings) => void;
  onLogout: () => void;
  farmerName: string;
}


function getScenarios(t: typeof TRANSLATIONS.en): { id: DemoScenario; label: string; description: string }[] {
  return [
    { id: 'normal',        label: t.scenarioNormalTitle,        description: t.scenarioNormalDesc },
    { id: 'building',      label: t.scenarioBuildingTitle,      description: t.scenarioBuildingDesc },
    { id: 'high',          label: t.scenarioHighTitle,          description: t.scenarioHighDesc },
    { id: 'symptomsHigh',  label: t.scenarioSymptomsHighTitle,  description: t.scenarioSymptomsHighDesc },
    { id: 'sensorFailure', label: t.scenarioSensorFailureTitle, description: t.scenarioSensorFailureDesc },
    { id: 'poorImage',     label: t.scenarioPoorImageTitle,     description: t.scenarioPoorImageDesc },
  ];
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-sm">
      <div className="px-5 py-3.5 border-b border-gray-100 text-xs font-bold uppercase tracking-wider bg-gray-50 text-gray-700">
        <span>{title}</span>
      </div>
      <div className="px-5 py-4 space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-bold mb-1 text-gray-800">{label}</label>
      {hint && <p className="text-xs mb-1.5 text-gray-500">{hint}</p>}
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 10,
  border: '1px solid rgba(0,0,0,0.12)',
  fontSize: 14,
  color: '#1a2a1e',
  outline: 'none',
  background: '#fafaf8',
};

export default function SettingsView({ settings, onUpdate, onLogout, farmerName }: Props) {
  const currentLang: Language = settings.language || 'mr';
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.mr;

  const [showAddPlot, setShowAddPlot] = useState(false);
  const [newPlotName, setNewPlotName] = useState('');
  const [newPlotCrop, setNewPlotCrop] = useState<CropType>('tomato');
  const [savedToast, setSavedToast] = useState(false);

  const plots = settings.cropPlots || [];
  const selectedCrops = settings.selectedCropTypes || ['tomato', 'potato', 'grape', 'apple', 'maize'];
  const allCropKeys = Object.keys(CROP_CONFIGS) as CropType[];
  const isAllSelected = allCropKeys.every(c => selectedCrops.includes(c));

  function set<K extends keyof FarmSettings>(key: K, value: FarmSettings[K]) {
    onUpdate({ ...settings, [key]: value });
  }

  function handleLanguageSelect(lang: Language) {
    set('language', lang);
  }

  function handleSaveWithToast() {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  function syncPlotsWithCrops(selected: CropType[], currentPlots: CropPlot[]): CropPlot[] {
    const updated = [...currentPlots];
    selected.forEach(cType => {
      if (!updated.some(p => p.cropType === cType)) {
        const cfg = CROP_CONFIGS[cType];
        updated.push({
          id: `plot-${cType}`,
          name: `${cfg.name} Field Plot`,
          cropType: cType,
          diseaseModel: cfg.diseaseName,
          icon: cfg.icon,
          growthStage: cfg.stages[1] || 'Vegetative',
          createdDate: new Date().toISOString().split('T')[0],
          selected: true,
        });
      }
    });
    return updated.map(p => ({
      ...p,
      selected: selected.includes(p.cropType),
    }));
  }

  function handleToggleCropType(cType: CropType) {
    let next: CropType[];
    if (selectedCrops.includes(cType)) {
      if (selectedCrops.length === 1) {
        alert('At least one crop must remain selected for field monitoring.');
        return;
      }
      next = selectedCrops.filter(c => c !== cType);
    } else {
      next = [...selectedCrops, cType];
    }
    const primaryCrop = CROP_CONFIGS[next[0]];
    const updatedPlots = syncPlotsWithCrops(next, plots);
    onUpdate({
      ...settings,
      selectedCropTypes: next,
      cropType: next[0],
      crop: primaryCrop.name,
      cropPlots: updatedPlots,
    });
  }

  function handleSelectAllCrops() {
    let next: CropType[];
    if (isAllSelected) {
      next = ['tomato'];
    } else {
      next = allCropKeys;
    }
    const primaryCrop = CROP_CONFIGS[next[0]];
    const updatedPlots = syncPlotsWithCrops(next, plots);
    onUpdate({
      ...settings,
      selectedCropTypes: next,
      cropType: next[0],
      crop: primaryCrop.name,
      cropPlots: updatedPlots,
    });
  }

  function handleFactoryReset() {
    if (window.confirm('⚠️ Are you sure you want to perform a complete system reset? This will clear all stored crop logs, scans, and analytics, returning your dashboard to a fresh state.')) {
      localStorage.clear();
      sessionStorage.clear();
      window.location.reload();
    }
  }

  const {
    piBaseUrl,
    piHost,
    connectionStatus,
    lastChecked,
    lastSensorUpdate,
    lastScanResult,
    lastScanUpdate,
    lastError,
    lastApiCall,
    updatePiUrl,
    testConnection,
  } = usePi();

  const [piInput, setPiInput] = useState(normalizePiUrl(piBaseUrl));
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const isOnline = connectionStatus === 'connected';

  async function handleTestConnection() {
    setTestLoading(true);
    setTestResult(null);
    const normalized = normalizePiUrl(piInput);
    setPiInput(normalized);
    const res = await testConnection(normalized);
    if (res.success) {
      updatePiUrl(normalized);
    }
    setTestResult(res);
    setTestLoading(false);
  }

  function handleSavePiUrl() {
    const normalized = normalizePiUrl(piInput);
    setPiInput(normalized);
    updatePiUrl(normalized);
    handleSaveWithToast();
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-gray-900">{t.settingsTitle}</h2>
          <p className="text-xs text-gray-500 font-medium">Manage Raspberry Pi IP, field sensors, language, and crop plots</p>
        </div>
        <button
          onClick={handleSaveWithToast}
          className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
        >
          {t.saveSettingsBtn}
        </button>
      </div>

      {savedToast && (
        <div className="p-3 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold text-xs animate-bounce flex items-center gap-2">
          <span>{t.settingsSavedToast}</span>
        </div>
      )}

      {/* 🍓 Raspberry Pi Device Configuration */}
      <Section title="🍓 Raspberry Pi Field Gateway Connection">
        <div className="space-y-4">
          <Field
            label="Raspberry Pi LAN IP Address / Base URL"
            hint="Enter the local IP of the Raspberry Pi Flask server (e.g. 192.168.1.50 or http://192.168.1.50:5000)"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
              <input
                type="text"
                value={piInput}
                onChange={e => setPiInput(e.target.value)}
                placeholder="192.168.1.50 or http://192.168.1.50:5000"
                className="flex-1 p-2.5 rounded-xl border border-gray-300 font-mono text-sm outline-none focus:border-emerald-600 bg-gray-50"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testLoading}
                  className="px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-all disabled:opacity-50"
                >
                  {testLoading ? '⏳ Testing...' : '🔍 Test Connection'}
                </button>

                <button
                  type="button"
                  onClick={handleSavePiUrl}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm"
                >
                  💾 Save IP
                </button>
              </div>
            </div>
          </Field>

          {/* Connection Test Result Alert */}
          {testResult && (
            <div className={`p-3 rounded-xl text-xs font-bold border ${
              testResult.success
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-red-50 border-red-300 text-red-900'
            }`}>
              {testResult.message}
            </div>
          )}

          {/* Current Connection Status Badge */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
              <span className="font-bold text-gray-800">
                Status: {isOnline ? 'Connected' : 'Offline'}
              </span>
            </div>
            <div className="text-gray-500">
              Host: <span className="font-bold text-gray-900">{piHost}</span>
            </div>
          </div>
        </div>
      </Section>

      {/* 🛠️ Developer & Field Debug Panel */}
      <Section title="🛠️ Developer & Field Diagnostic Debug Panel">
        <PiConnectionDebugPanel />
      </Section>

      {/* 🌐 Language Switcher Section */}
      <Section title="🌐 Website Language / भाषा">
        <Field label={t.selectLanguage} hint="Choose your preferred language for the entire website">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <button
              onClick={() => handleLanguageSelect('mr')}
              className={`p-3 rounded-2xl border-2 font-bold text-xs transition-all ${
                currentLang === 'mr' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              🇮🇳 मराठी (Marathi)
            </button>
            <button
              onClick={() => handleLanguageSelect('hi')}
              className={`p-3 rounded-2xl border-2 font-bold text-xs transition-all ${
                currentLang === 'hi' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              🇮🇳 हिंदी (Hindi)
            </button>
            <button
              onClick={() => handleLanguageSelect('kn')}
              className={`p-3 rounded-2xl border-2 font-bold text-xs transition-all ${
                currentLang === 'kn' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              🇮🇳 ಕನ್ನಡ (Kannada)
            </button>
            <button
              onClick={() => handleLanguageSelect('en')}
              className={`p-3 rounded-2xl border-2 font-bold text-xs transition-all ${
                currentLang === 'en' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              🇬🇧 English
            </button>
          </div>
        </Field>
      </Section>

      {/* 🌾 Active Crop Selection */}
      <Section title={`🌾 ${t.cropSelectHeading}`}>
        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
          <span className="text-xs text-gray-500 font-medium">Selected Crops: {selectedCrops.length} of {allCropKeys.length}</span>
          <button
            onClick={handleSelectAllCrops}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
          >
            {isAllSelected ? 'Deselect All' : `✓ ${t.selectAllCrops}`}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {allCropKeys.map(cKey => {
            const cfg = CROP_CONFIGS[cKey];
            const isSelected = selectedCrops.includes(cKey);
            const isPrimary = settings.cropType === cKey;

            return (
              <div
                key={cKey}
                onClick={() => handleToggleCropType(cKey)}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  isPrimary
                    ? 'bg-emerald-50 border-emerald-600 shadow-sm'
                    : isSelected
                    ? 'bg-white border-emerald-300'
                    : 'bg-gray-50 border-gray-200 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{cfg.icon}</span>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleToggleCropType(cKey)}
                    className="w-4 h-4 accent-emerald-600 cursor-pointer"
                  />
                </div>
                <h4 className="text-sm font-bold text-gray-900 mt-2">{cfg.name}</h4>
                <p className="text-xs text-gray-500">Model: {cfg.diseaseName}</p>

                {isPrimary && (
                  <span className="inline-block mt-2 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold">
                    {t.primaryCrop}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      {/* 🧪 Simulation Scenarios */}
      <Section title={`🧪 ${t.scenarioHeading}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {getScenarios(t).map(sc => (
            <button
              key={sc.id}
              onClick={() => set('scenario', sc.id)}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                settings.scenario === sc.id
                  ? 'bg-amber-50 border-amber-500 shadow-sm'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">{sc.label}</span>
                {settings.scenario === sc.id && <span className="text-xs text-amber-600 font-bold">{t.activeLabel}</span>}
              </div>
              <p className="text-[11px] text-gray-500 mt-1">{sc.description}</p>
            </button>
          ))}
        </div>
      </Section>

      {/* 🧠 Computer Vision & Edge AI Architecture */}
      <Section title={t.edgeAiSectionTitle}>
        <div className="space-y-4">
          {/* OpenCV Technology Card */}
          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-bold flex items-center justify-center text-2xl shadow-md flex-shrink-0">
              🔍
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-emerald-950 uppercase tracking-wider">{t.openCvCardTitle}</h4>
                <span className="text-[10px] font-mono font-bold bg-emerald-600 text-white px-2.5 py-0.5 rounded-full">
                  {t.openCvPrepLayer}
                </span>
              </div>
              <div className="text-xs font-bold text-emerald-800 mt-0.5">{t.openCvCardSubtitle}</div>
              <p className="text-xs text-gray-700 mt-1 leading-relaxed italic">
                "{t.openCvCardDesc}"
              </p>
            </div>
          </div>

          {/* TensorFlow Lite Card */}
          <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-900 text-white font-bold flex items-center justify-center text-2xl shadow-md flex-shrink-0">
              🧠
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-blue-950 uppercase tracking-wider">TENSORFLOW LITE</h4>
                <span className="text-[10px] font-mono font-bold bg-blue-900 text-white px-2.5 py-0.5 rounded-full">
                  {t.tfLiteInferenceLayer}
                </span>
              </div>
              <div className="text-xs font-bold text-blue-800 mt-0.5">{t.tfLiteClassifier}</div>
              <p className="text-xs text-gray-700 mt-1 leading-relaxed">
                {t.tfLiteDesc}
              </p>
            </div>
          </div>

          {/* Pipeline flow */}
          <div className="p-3.5 rounded-xl bg-gray-900 text-white text-xs font-mono">
            <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-1">
              {t.pipelineFlowHeader}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap font-bold text-[11px]">
              <span className="text-gray-300">{t.pipelineCropCamera}</span>
              <span className="text-emerald-400">➔</span>
              <span className="text-emerald-300 font-black">🔍 OPENCV</span>
              <span className="text-emerald-400">➔</span>
              <span className="text-blue-300 font-black">🧠 TENSORFLOW LITE</span>
              <span className="text-emerald-400">➔</span>
              <span className="text-emerald-300">{t.pipelineDetection}</span>
              <span className="text-emerald-400">➔</span>
              <span className="text-amber-300">{t.pipelineAdvisory}</span>
            </div>
          </div>
        </div>
      </Section>

      {/* Danger Zone */}
      <Section title={t.systemActionsTitle}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-gray-900">{t.fullSystemResetTitle}</h4>
            <p className="text-xs text-gray-500">{t.fullSystemResetDesc}</p>
          </div>
          <button
            onClick={handleFactoryReset}
            className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold whitespace-nowrap"
          >
            {t.fullResetBtn}
          </button>
        </div>
      </Section>
    </div>
  );
}
