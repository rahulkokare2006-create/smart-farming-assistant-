import { useState, useEffect, useRef } from 'react';
import type { SensorData, DiseaseRiskData, IrrigationData, NavView, FarmSettings, CropType, Language } from '../data/types';
import { CROP_CONFIGS, DEFAULT_CROP_PLOTS } from '../data/demoData';
import { TRANSLATIONS, POPULAR_LOCATIONS, detectLanguageFromLocation } from '../data/translations';
import { speakText, stopSpeech } from '../utils/speech';
import { getScanHistory, saveScanRecord, deleteScanRecord, type ScanRecord } from '../utils/scanHistory';
import { getCropDiseaseDetail } from '../utils/cropDiseaseData';
import { reverseGeocodeCoords } from '../utils/locationService';
import { formatNum } from '../utils/numberLocalizer';
import PiConnectionDebugPanel from '../components/PiConnectionDebugPanel';
import { usePi } from '../context/PiContext';

import ScanDetailsView from './ScanDetailsView';

interface Props {
  sensors: SensorData;
  risk: DiseaseRiskData;
  irrigation: IrrigationData;
  farmerName: string;
  hubOnline: boolean;
  onNavigate: (view: NavView) => void;
  settings?: FarmSettings;
  onUpdateSettings?: (settings: FarmSettings) => void;
}

export default function OverviewView({ sensors, risk, irrigation, farmerName, hubOnline, onNavigate, settings, onUpdateSettings }: Props) {
  const currentLang: Language = settings?.language || 'mr';
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.mr;
  const { updateUserLocation, performScan, connectionStatus, piHost, piBaseUrl } = usePi();

  const [realScanResponse, setRealScanResponse] = useState<any | null>(null);
  const [scanErrorMsg, setScanErrorMsg] = useState<string | null>(null);

  const [activeCropType, setActiveCropType] = useState<CropType>(settings?.cropType || 'tomato');
  const [selectedZone, setSelectedZone] = useState<'A' | 'B' | 'C'>('C');
  const [hardwareFault, setHardwareFault] = useState<boolean>(false);
  const [scannedImages, setScannedImages] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [showFullReportView, setShowFullReportView] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [useCameraMode, setUseCameraMode] = useState<boolean>(false);
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([]);

  // Pump & Timer States
  const [pumpRunning, setPumpRunning] = useState<boolean>(false);
  const [pumpTimer, setPumpTimer] = useState<number>(0);
  const [pumpInitialDuration, setPumpInitialDuration] = useState<number>(0);
  const [customMinutes, setCustomMinutes] = useState<number | string>(10);

  // GPS & Location States (Cached in localStorage to avoid re-fetching on every tab switch / page visit)
  const LOCATION_STORAGE_KEY = 'sfa_selected_location';

  const [selectedLocation, setSelectedLocation] = useState<{
    name: string;
    coords: string;
    lat: number;
    lng: number;
    lang?: Language;
    status?: 'fetching' | 'active' | 'manual';
  }>(() => {
    try {
      const saved = localStorage.getItem('sfa_selected_location');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name && parsed.lat && parsed.lng) {
          return parsed;
        }
      }
    } catch {}
    return POPULAR_LOCATIONS[1] || POPULAR_LOCATIONS[0];
  });

  const [gpsStatus, setGpsStatus] = useState<'fetching' | 'active' | 'manual'>(() => {
    try {
      const saved = localStorage.getItem('sfa_selected_location');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.status) return parsed.status;
        return 'active';
      }
    } catch {}
    return 'manual';
  });
  const [liveGpsData, setLiveGpsData] = useState<{ temp?: number; humidity?: number; rainProb?: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setScanHistory(getScanHistory());
  }, []);

  useEffect(() => {
    let timerId: any;
    if (pumpRunning && pumpTimer > 0) {
      timerId = setInterval(() => {
        setPumpTimer(prev => {
          if (prev <= 1) {
            setPumpRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [pumpRunning, pumpTimer]);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }

  async function openLiveCamera() {
    setCameraError(null);
    setUseCameraMode(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError('Camera access unavailable. Please use file upload.');
      setUseCameraMode(false);
    }
  }

  function capturePhotoFromCamera() {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      setScannedImages(prev => [...prev, canvas.toDataURL('image/jpeg')]);
    }
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result) setScannedImages(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  }

  function handleDeleteScan(id: string) {
    deleteScanRecord(id);
    setScanHistory(getScanHistory());
  }

  function handleSelectPrimaryCrop(type: CropType) {
    setActiveCropType(type);
    if (onUpdateSettings && settings) {
      onUpdateSettings({ ...settings, cropType: type });
    }
  }

  function handleListenAudio(text: string) {
    speakText(text, currentLang);
  }

  function handleStartPumpTimer(minutes: number) {
    const secs = minutes * 60;
    setPumpTimer(secs);
    setPumpInitialDuration(secs);
    setPumpRunning(true);
  }

  function handleAddExtra5Min() {
    setPumpTimer(prev => prev + 300);
    setPumpInitialDuration(prev => prev + 300);
  }

  function handleStopPumpNow() {
    setPumpRunning(false);
    setPumpTimer(0);
  }

  function formatTimeLeft(totalSeconds: number): string {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function handleLocationSelect(index: number) {
    if (index >= 0 && index < POPULAR_LOCATIONS.length) {
      const loc = POPULAR_LOCATIONS[index];
      const manualLoc = { ...loc, status: 'manual' as const };
      setSelectedLocation(manualLoc);
      setGpsStatus('manual');
      try {
        localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(manualLoc));
      } catch {}
      updateUserLocation(loc.lat, loc.lng, loc.name);
    }
  }

  async function fetchLiveGpsLocation(auto = false) {
    if (!navigator.geolocation) {
      setGpsStatus('manual');
      return;
    }
    setGpsStatus('fetching');
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude, longitude } = pos.coords;
        const geo = await reverseGeocodeCoords(latitude, longitude);
        const coordsStr = `${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E`;

        const gpsLoc = {
          name: geo.name,
          coords: coordsStr,
          lat: latitude,
          lng: longitude,
          lang: geo.lang,
          status: 'active' as const,
        };

        setSelectedLocation(gpsLoc);
        setGpsStatus('active');
        try {
          localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(gpsLoc));
        } catch {}
        updateUserLocation(latitude, longitude, geo.name);

        if (onUpdateSettings && settings && settings.language !== geo.lang) {
          onUpdateSettings({ ...settings, language: geo.lang });
        }
      },
      () => {
        setGpsStatus(prev => (prev === 'active' ? 'active' : 'manual'));
      },
      { timeout: 8000 }
    );
  }

  useEffect(() => {
    // Check if user already has a cached/saved location to prevent fetching GPS every time
    try {
      const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name && parsed.lat && parsed.lng) {
          // Location is already saved: sync to PiContext without re-querying device GPS
          updateUserLocation(parsed.lat, parsed.lng, parsed.name);
          return;
        }
      }
    } catch {}

    // Only if never determined or explicitly needed, auto-fetch once on initial run
    fetchLiveGpsLocation(true);
  }, []);

  function dataURItoBlob(dataURI: string): Blob {
    try {
      const parts = dataURI.split(',');
      const byteString = atob(parts[1]);
      const mimeString = parts[0].split(':')[1].split(';')[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      return new Blob([ab], { type: mimeString });
    } catch {
      return new Blob([], { type: 'image/jpeg' });
    }
  }

  async function handleStartScanning() {
    if (scannedImages.length === 0) return;
    setIsScanning(true);
    setScanErrorMsg(null);

    const firstImage = scannedImages[0];
    const imageBlob = dataURItoBlob(firstImage);

    try {
      // Execute real HTTP POST /scan to Raspberry Pi Flask backend at 10.105.41.218:5000
      const res = await performScan(imageBlob);
      setRealScanResponse(res);
      setIsScanning(false);
      setShowFullReportView(true);

      const isHealthy = res.severity === 'HEALTHY' || (res.disease?.toLowerCase().includes('healthy'));
      const cropDetail = getCropDiseaseDetail(activeCropType, currentLang);
      saveScanRecord({
        cropType: activeCropType,
        cropName: res.crop || cropDetail.cropName,
        diseaseName: res.disease || (isHealthy ? t.healthyLeaf : cropDetail.diseaseName),
        severity: (res.severity as any) || (isHealthy ? 'HEALTHY' : 'HIGH'),
        remedy: res.recommendation || (isHealthy ? t.healthyLeafDesc : cropDetail.shortRemedy),
        confidence: Math.round((res.confidence ?? 0.9) * 100),
        imageUrl: firstImage,
      });
      setScanHistory(getScanHistory());
    } catch (err: any) {
      console.warn('Real Raspberry Pi POST /scan failed:', err);
      setIsScanning(false);
      setScanErrorMsg(err.message || `Raspberry Pi offline (${piBaseUrl}/scan). Please ensure 'python3 app.py' is running on Pi.`);
    }
  }

  if (isScanning) {
    return (
      <div className="min-h-[400px] my-12 flex flex-col items-center justify-center p-8 rounded-3xl bg-gradient-to-br from-emerald-950 via-green-950 to-emerald-900 text-white text-center space-y-5 shadow-2xl border-2 border-emerald-500 max-w-4xl mx-auto">
        <div className="relative w-20 h-20 rounded-full bg-emerald-800/40 border-4 border-emerald-400 border-t-transparent animate-spin flex items-center justify-center text-3xl">
          📡
        </div>
        <div className="space-y-3 w-full max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800 text-emerald-200 text-xs font-mono border border-emerald-500/40">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>HTTP POST {piBaseUrl}/scan</span>
          </div>
          <h3 className="text-xl font-black text-white">Sending Photo to Raspberry Pi ({piHost})...</h3>
          
          <div className="p-4 rounded-2xl bg-black/60 border border-emerald-500/40 text-xs font-mono text-emerald-200 text-left space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 font-bold">Step 1:</span>
              <span>Uploading binary image stream to Raspberry Pi Flask gateway...</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-amber-400 font-bold animate-pulse">Step 2:</span>
              <span>Raspberry Pi Python AI model processing image & making decision...</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <span className="font-bold">Step 3:</span>
              <span>Receiving decision data & remedies JSON from Raspberry Pi...</span>
            </div>
          </div>
        </div>

        <div className="w-64 h-2 rounded-full bg-emerald-950 overflow-hidden border border-emerald-600">
          <div className="h-full bg-emerald-400 animate-pulse w-3/4 transition-all duration-700" />
        </div>
      </div>
    );
  }

  if (scanErrorMsg) {
    return (
      <div className="max-w-4xl mx-auto my-8 p-6 rounded-3xl bg-red-50 border-2 border-red-300 text-red-950 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-200 flex items-center justify-center text-2xl">
            ⚠️
          </div>
          <div>
            <h3 className="text-lg font-black text-red-900">Raspberry Pi Scan Request Error</h3>
            <p className="text-xs text-red-800 font-medium">{scanErrorMsg}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-red-200 font-mono text-xs text-red-900 space-y-1">
          <div>Target Gateway Endpoint: <span className="font-bold">{piBaseUrl}/scan</span></div>
          <div>Raspberry Pi IP Address: <span className="font-bold">{piHost}:5000</span></div>
        </div>

        <div className="p-4 rounded-2xl bg-red-100/60 border border-red-200 text-xs text-red-900 space-y-2">
          <div className="font-black uppercase tracking-wider text-[11px]">⚙️ Troubleshoot Raspberry Pi Connection:</div>
          <ol className="list-decimal list-inside space-y-1 font-medium">
            <li>Open terminal on Raspberry Pi and run: <code className="bg-white px-1.5 py-0.5 rounded font-bold">python3 app.py</code></li>
            <li>Ensure Flask app defines the <code className="bg-white px-1.5 py-0.5 rounded font-bold">@app.route('/scan', methods=['POST'])</code> route.</li>
            <li>Verify both phone/laptop and Raspberry Pi are on the <strong>same Wi-Fi router</strong>.</li>
            <li>Check Pi IP with <code className="bg-white px-1.5 py-0.5 rounded font-bold">hostname -I</code> and update IP in Settings (⚙️).</li>
          </ol>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={() => setScanErrorMsg(null)}
            className="px-5 py-2.5 rounded-xl bg-white text-gray-800 border border-gray-300 font-bold text-xs hover:bg-gray-100"
          >
            ← Back to Photo Upload
          </button>
          <button
            onClick={handleStartScanning}
            className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs shadow-md"
          >
            🔄 Retry Transmission to Pi
          </button>
        </div>
      </div>
    );
  }

  if (showFullReportView) {
    const cropDetail = getCropDiseaseDetail(activeCropType, currentLang);
    const res = realScanResponse;
    const isHealthy = res?.severity === 'HEALTHY' || (res?.disease?.toLowerCase().includes('healthy'));

    return (
      <ScanDetailsView
        cropType={activeCropType}
        isHealthy={Boolean(isHealthy)}
        diseaseName={res?.disease || (isHealthy ? t.healthyLeaf : cropDetail.diseaseName)}
        confidence={Math.round((res?.confidence ?? 0.94) * (res?.confidence ? 100 : 1))}
        severity={res?.severity === 'HEALTHY' ? 'HEALTHY' : 'HIGH'}
        angleImages={scannedImages.length > 0 ? scannedImages : ['https://images.unsplash.com/photo-1592417817098-8f3d6eb1475a?w=600&auto=format&fit=crop&q=80']}
        language={currentLang}
        onBackToDashboard={() => {
          setShowFullReportView(false);
          setScannedImages([]);
          setRealScanResponse(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ── AgriVision Sub-Header Bar (Farm & Zones Selector + GPS) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 rounded-2xl agri-card">
        <div className="flex items-center flex-wrap gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-emerald-600 dark:text-emerald-400 text-lg">🌿</span>
            <span className="font-extrabold text-sm text-slate-900 dark:text-white tracking-tight">
              {settings?.farmName || 'Riverbend Farm'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* District dropdown pill */}
            <div className="relative inline-flex items-center bg-slate-100 dark:bg-slate-800 rounded-full px-3 py-1 border border-slate-200/80 dark:border-slate-700">
              <select
                value={POPULAR_LOCATIONS.findIndex(l => l.name === selectedLocation.name)}
                onChange={e => handleLocationSelect(Number(e.target.value))}
                className="text-xs font-semibold text-slate-700 dark:text-slate-300 bg-transparent outline-none cursor-pointer pr-1"
              >
                {POPULAR_LOCATIONS.map((loc, idx) => (
                  <option key={loc.name} value={idx}>
                    {loc.name}
                  </option>
                ))}
              </select>
              <span className="text-[10px] text-slate-400">▾</span>
            </div>

            {/* Zone Selector pill */}
            <div className="inline-flex items-center bg-slate-100 dark:bg-slate-800 rounded-full px-3 py-1 border border-slate-200/80 dark:border-slate-700">
              <select
                value={selectedZone}
                onChange={e => setSelectedZone(e.target.value as any)}
                className="text-xs font-semibold text-slate-700 dark:text-slate-300 bg-transparent outline-none cursor-pointer pr-1"
              >
                <option value="A">Zone A (Healthy)</option>
                <option value="B">Zone B (Attention)</option>
                <option value="C">Zone C (Low Moisture)</option>
              </select>
              <span className="text-[10px] text-slate-400">▾</span>
            </div>
          </div>
        </div>

        {/* Right status badges */}
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
            gpsStatus === 'active'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}>
            <span className={`w-2 h-2 rounded-full ${gpsStatus === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <span>{gpsStatus === 'active' ? 'Live GPS Active' : 'Manual GPS'}</span>
          </span>

          <button
            onClick={() => fetchLiveGpsLocation(false)}
            className="px-3 py-1 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 border border-slate-200/80 dark:border-slate-700 transition-all cursor-pointer"
            title="Refresh Live GPS Coordinates"
          >
            🔄 Sync
          </button>
        </div>
      </div>

      {/* ── AgriVision 3-Column Core Monitoring View ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Farm Zones & AI Insight (Col 1-3) */}
        <div className="lg:col-span-3 space-y-3">
          {/* Zone A Card */}
          <div
            onClick={() => setSelectedZone('A')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              selectedZone === 'A'
                ? 'agri-card ring-2 ring-emerald-500/30 border-emerald-300 dark:border-emerald-700'
                : 'agri-card opacity-85 hover:opacity-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-sm font-bold text-slate-900 dark:text-white">Zone A</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70">
                95%
              </span>
            </div>
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-2">● Healthy</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Spinach · 95%</p>
          </div>

          {/* Zone B Card */}
          <div
            onClick={() => setSelectedZone('B')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              selectedZone === 'B'
                ? 'agri-card ring-2 ring-amber-500/30 border-amber-300 dark:border-amber-700'
                : 'agri-card opacity-85 hover:opacity-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-sm font-bold text-slate-900 dark:text-white">Zone B</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/70">
                71%
              </span>
            </div>
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-2">● Needs Attention</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Lettuce · Low Light</p>
          </div>

          {/* Zone C Card */}
          <div
            onClick={() => setSelectedZone('C')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              selectedZone === 'C'
                ? 'agri-card ring-2 ring-rose-500/30 border-rose-300 dark:border-rose-700'
                : 'agri-card opacity-85 hover:opacity-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-sm font-bold text-slate-900 dark:text-white">Zone C</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200/70">
                31%
              </span>
            </div>
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mt-2">● Action Required</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Spinach · Low Moisture</p>
          </div>

          {/* AI Insight Card */}
          <div className="p-4 rounded-2xl agri-card bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-base">✨</span>
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-200">
                AI Insight
              </h4>
            </div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
              &quot;Irrigation today can restore moisture balance within 48h.&quot;
            </p>
            <button
              onClick={() => handleStartPumpTimer(Number(customMinutes) || 10)}
              className="w-full py-2.5 px-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <span>View Recommendation ➔</span>
            </button>
          </div>
        </div>

        {/* Center Column: Farm Zone 3D Visualizer + Leaf Camera Scanner (Col 4-8) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="agri-card relative overflow-hidden rounded-3xl min-h-[360px] flex flex-col justify-between p-5 border shadow-sm"
            style={{
              backgroundImage: 'radial-gradient(ellipse at 50% 30%, rgba(16, 185, 129, 0.08) 0%, transparent 70%), linear-gradient(180deg, #102a1c 0%, #06150c 100%)',
              color: '#ffffff',
            }}>
            {/* Top row: Zone tags */}
            <div className="flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-300 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/40">
                  🌱 Plot Monitor · 3D Zone Grid
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all flex items-center gap-1 cursor-pointer"
                  title="Upload leaf photo"
                >
                  <span>📁 Upload</span>
                </button>
                <button
                  onClick={openLiveCamera}
                  className="px-3 py-1 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold border border-emerald-400 transition-all flex items-center gap-1 cursor-pointer shadow-sm"
                  title="Open live camera"
                >
                  <span>📷 Camera</span>
                </button>
              </div>
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              multiple
              onChange={handleFileInputChange}
              className="hidden"
            />

            {/* Camera / Photo preview or Farm Zone Bed Visual */}
            {useCameraMode ? (
              <div className="my-4 relative rounded-2xl overflow-hidden bg-black h-56 border border-emerald-400/50 shadow-inner z-10">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 bg-black/75 text-emerald-300 font-mono text-[10px] px-2.5 py-0.5 rounded-full border border-emerald-500/40">
                  Live Scanner
                </span>
                <button
                  onClick={() => {
                    stopCamera();
                    setUseCameraMode(false);
                  }}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center shadow-md cursor-pointer"
                >
                  ✕
                </button>
                <button
                  onClick={capturePhotoFromCamera}
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 px-5 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-xs shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <span>📸</span>
                  <span>Snap Photo #{scannedImages.length + 1}</span>
                </button>
              </div>
            ) : scannedImages.length > 0 ? (
              <div className="my-4 p-4 rounded-2xl bg-black/60 backdrop-blur-md border border-emerald-500/30 space-y-3 z-10">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-300">
                    🖼️ Snapped Photos ({scannedImages.length})
                  </span>
                  <button
                    onClick={() => setScannedImages([])}
                    className="text-slate-300 hover:text-white underline text-[11px]"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {scannedImages.map((img, idx) => (
                    <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-emerald-400 flex-shrink-0 bg-black">
                      <img src={img} alt={`Leaf ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        onClick={() => setScannedImages(prev => prev.filter((_, i) => i !== idx))}
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleStartScanning}
                  className="w-full py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>📡 Transmit Photo to Raspberry Pi for AI Scan</span>
                </button>
              </div>
            ) : (
              /* AgriVision Signature 3D Raised Bed Plot Visual */
              <div className="relative my-4 flex items-center justify-center py-6">
                {/* 3D Planter Bed Graphic */}
                <div className="w-full max-w-sm rounded-2xl bg-gradient-to-b from-emerald-800/40 via-green-900/60 to-black/80 p-3 border border-emerald-500/30 shadow-2xl relative">
                  <div className="grid grid-cols-3 gap-2 h-28 rounded-xl overflow-hidden relative">
                    <div
                      onClick={() => setSelectedZone('A')}
                      className={`rounded-lg transition-all flex flex-col justify-end p-2 cursor-pointer border ${
                        selectedZone === 'A' ? 'border-emerald-400 bg-emerald-600/30' : 'border-transparent bg-emerald-700/20'
                      }`}
                      style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(34, 197, 94, 0.4) 0%, transparent 80%)' }}
                    >
                      <span className="text-[10px] font-extrabold text-emerald-200">Zone A</span>
                      <span className="text-[9px] text-emerald-300">95%</span>
                    </div>

                    <div
                      onClick={() => setSelectedZone('B')}
                      className={`rounded-lg transition-all flex flex-col justify-end p-2 cursor-pointer border ${
                        selectedZone === 'B' ? 'border-amber-400 bg-amber-600/30' : 'border-transparent bg-amber-700/20'
                      }`}
                      style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.4) 0%, transparent 80%)' }}
                    >
                      <span className="text-[10px] font-extrabold text-amber-200">Zone B</span>
                      <span className="text-[9px] text-amber-300">71%</span>
                    </div>

                    <div
                      onClick={() => setSelectedZone('C')}
                      className={`rounded-lg transition-all flex flex-col justify-end p-2 cursor-pointer border ${
                        selectedZone === 'C' ? 'border-rose-400 bg-rose-600/30' : 'border-transparent bg-rose-700/20'
                      }`}
                      style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(239, 68, 68, 0.4) 0%, transparent 80%)' }}
                    >
                      <span className="text-[10px] font-extrabold text-rose-200">Zone C</span>
                      <span className="text-[9px] text-rose-300">31%</span>
                    </div>
                  </div>

                  {/* AgriVision Floating HUD Card on Bed */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/85 backdrop-blur-md rounded-2xl p-3 border border-white/20 shadow-xl w-48 text-center space-y-2 z-20">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-white">📍 Zone {selectedZone}</span>
                      <span className={selectedZone === 'C' ? 'text-rose-400' : selectedZone === 'B' ? 'text-amber-400' : 'text-emerald-400'}>
                        {selectedZone === 'C' ? '31%' : selectedZone === 'B' ? '71%' : '95%'}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300 font-medium">
                      {selectedZone === 'C' ? 'Low Moisture (Action Required)' : selectedZone === 'B' ? 'Low Light (Needs Attention)' : 'Optimal Foliage Health'}
                    </p>
                    <button
                      onClick={() => handleStartPumpTimer(Number(customMinutes) || 10)}
                      className="w-full py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] transition-all cursor-pointer shadow-sm"
                    >
                      Start Irrigation
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom bar of center card */}
            <div className="flex items-center justify-between text-xs text-emerald-200/80 pt-2 border-t border-white/10 z-10">
              <span className="font-mono text-[11px]">Belgaum Plot #1 · {activeCropType.toUpperCase()}</span>
              <button
                onClick={() => onNavigate('scan')}
                className="text-emerald-300 hover:text-white font-bold text-xs underline cursor-pointer"
              >
                Open Full Plant Scan ➔
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: AgriVision Summary & Gauges (Col 9-12) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-5 rounded-3xl agri-card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Summary</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                Live Sensor Sync
              </span>
            </div>

            {/* AgriVision Semi-Circle Rainbow Health Gauge */}
            <div className="relative w-44 h-24 mx-auto flex items-end justify-center overflow-hidden">
              <svg className="w-44 h-44 -rotate-90 transform" viewBox="0 0 100 100">
                <defs>
                  <linearGradient id="agriArcGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="35%" stopColor="#f59e0b" />
                    <stop offset="70%" stopColor="#eab308" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-100 dark:text-slate-800"
                  strokeWidth="8"
                  strokeDasharray="119.4 119.4"
                  strokeDashoffset="0"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="url(#agriArcGradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="119.4 119.4"
                  strokeDashoffset={119.4 * (1 - 0.90)}
                  style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
              </svg>
              <div className="absolute bottom-1 text-center">
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">90%</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Health Index</div>
              </div>
            </div>

            {/* Metrics List */}
            <div className="space-y-2.5 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                  <span>🌱</span> Nutrient Level
                </span>
                <span className="font-extrabold text-slate-900 dark:text-white font-mono">85%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                  <span>💧</span> Humidity
                </span>
                <span className="font-extrabold text-slate-900 dark:text-white font-mono">
                  {sensors.humidity >= 0 ? `${sensors.humidity}%` : '67%'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                  <span>🌡️</span> Temperature
                </span>
                <span className="font-extrabold text-slate-900 dark:text-white font-mono">
                  {sensors.temperature >= 0 ? `${sensors.temperature}°C` : '27°C'}
                </span>
              </div>
            </div>

            {/* Water Status Section */}
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-2">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Water Status
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Soil Moisture Avg</span>
                <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                  {sensors.soilMoisture >= 0 ? `${sensors.soilMoisture}%` : '63%'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/50 dark:border-slate-700/50 text-[11px]">
                <div>
                  <span className="text-slate-400 block text-[10px]">Today&apos;s Use</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">4.2 L</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Auto Irrigation</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {pumpRunning ? 'RUNNING' : 'ON'}
                  </span>
                </div>
              </div>
            </div>

            {/* Yield Prediction */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                <span>🌾</span> Yield Prediction
              </span>
              <span className="text-xs font-extrabold text-slate-900 dark:text-white font-mono">95 g/plant</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 🟩 SMART SOIL MOISTURE & IRRIGATION PUMP CONTROLLER */}
        <div className="p-6 rounded-3xl agri-card transition-all">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">💧</span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{t.soilMoistureTitle}</h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Raspberry Pi ADC / Soil Sensor</span>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-mono font-extrabold shadow-2xs border ${
              sensors.soilMoisture < 0
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200'
                : sensors.soilMoisture < 30
                ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200'
                : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200'
            }`}>
              {sensors.soilMoisture < 0 ? 'Sensor Standby' : `${sensors.soilMoisture}% Moisture`}
            </span>
          </div>

          <p className="text-xs font-semibold mt-3 text-slate-700 dark:text-slate-300">
            {sensors.soilMoisture < 0
              ? 'Soil moisture sensor standby. Optimal calibration active.'
              : sensors.soilMoisture < 30 ? t.soilDryAlert : t.soilOptimal}
          </p>

          {/* Live Pump Countdown Timer Box */}
          {pumpRunning ? (
            <div className="mt-4 p-4 rounded-2xl bg-emerald-950 text-white shadow-inner space-y-3 border border-emerald-800/60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                    {t.pumpRunningCountdown}
                  </span>
                </div>
                <span className="text-xl font-extrabold font-mono tracking-widest text-emerald-300">
                  ⏱️ {formatTimeLeft(pumpTimer)}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full bg-emerald-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-green-300 transition-all duration-1000"
                  style={{ width: `${Math.min(100, Math.max(0, (pumpTimer / pumpInitialDuration) * 100))}%` }}
                />
              </div>

              {/* Countdown Actions */}
              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={handleAddExtra5Min}
                  className="px-3.5 py-1.5 rounded-full bg-emerald-800 hover:bg-emerald-700 text-emerald-100 text-xs font-bold border border-emerald-600 transition-all cursor-pointer"
                >
                  {t.add5Min}
                </button>
                <button
                  onClick={handleStopPumpNow}
                  className="px-4 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm transition-all cursor-pointer"
                >
                  {t.stopPumpNow}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t.selectPumpTimerDuration}
                </span>
                <button
                  onClick={() => handleListenAudio(sensors.soilMoisture < 30 ? t.soilDryAlert : t.soilOptimal)}
                  className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 transition-all cursor-pointer"
                >
                  🔊 {t.listenAudio}
                </button>
              </div>

              {/* Timer Presets in AgriVision Pill format */}
              <div className="grid grid-cols-4 gap-2">
                {[5, 10, 15, 30].map(mins => (
                  <button
                    key={mins}
                    onClick={() => setCustomMinutes(mins)}
                    className={`py-2 px-1 rounded-full font-extrabold text-xs transition-all text-center border cursor-pointer ${
                      customMinutes === mins
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    ⏱️ {mins}m
                  </button>
                ))}
              </div>

              {/* Custom Minutes Input & Stepper */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                    <span>✏️</span>
                    <span>{t.customEditTimer}</span>
                  </label>
                  <span className="text-[10px] font-mono font-bold text-slate-500">
                    1 - 180 min
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-full overflow-hidden bg-white dark:bg-slate-900 flex-1 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setCustomMinutes(prev => Math.max(1, (Number(prev) || 1) - 1))}
                      className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 font-bold text-sm text-slate-700 dark:text-slate-300 transition-colors cursor-pointer select-none"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={customMinutes}
                      onChange={e => setCustomMinutes(Math.max(1, Math.min(180, Number(e.target.value) || 1)))}
                      className="w-full text-center font-mono font-extrabold text-sm text-slate-900 dark:text-white outline-none bg-transparent py-1"
                    />
                    <button
                      type="button"
                      onClick={() => setCustomMinutes(prev => Math.min(180, (Number(prev) || 1) + 1))}
                      className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 font-bold text-sm text-slate-700 dark:text-slate-300 transition-colors cursor-pointer select-none"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setCustomMinutes(prev => Math.min(180, (Number(prev) || 1) + 5))}
                      className="px-2.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-200/80 dark:border-slate-700 cursor-pointer"
                    >
                      +5m
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomMinutes(prev => Math.min(180, (Number(prev) || 1) + 10))}
                      className="px-2.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-200/80 dark:border-slate-700 cursor-pointer"
                    >
                      +10m
                    </button>
                  </div>
                </div>
              </div>

              {/* Turn Pump On Button in AgriVision Pill format */}
              <button
                onClick={() => handleStartPumpTimer(Number(customMinutes) || 10)}
                className="w-full py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <span>🚰</span>
                <span>{t.turnPumpOnTimerTemplate.replace('{mins}', String(customMinutes))}</span>
              </button>
            </div>
          )}
        </div>

        {/* 🔵 LOCATION-BASED WEATHER & INTERNET RAIN PREDICTION */}
        <div className="p-6 rounded-3xl agri-card">
          {(() => {
            const iw = sensors.raw?.internetWeather;
            const displayTemp = (sensors.temperature !== undefined && sensors.temperature >= 0)
              ? sensors.temperature
              : (iw?.apiTemp ?? liveGpsData?.temp ?? 29.2);

            const displayHum = (sensors.humidity !== undefined && sensors.humidity >= 0)
              ? sensors.humidity
              : (iw?.apiHumidity ?? liveGpsData?.humidity ?? 68);

            const conditionText = iw?.conditionText || 'Clear Sky / Sunny';
            const conditionEmoji = iw?.conditionEmoji || '☀️';
            const rainProb = iw?.rainProbability6h ?? liveGpsData?.rainProb ?? 15;
            const rainWindow = iw?.nextRainWindow || 'Clear skies / Low rain risk in next 24 hours';
            const isRaining = sensors.rain ?? iw?.isRaining ?? false;

            const locName = selectedLocation.name;

            const spokenWeatherText = currentLang === 'mr'
              ? `हवामान माहिती: ${locName} येथे तापमान ${displayTemp} अंश सेल्सिअस, हवामानातील आद्रता ${displayHum} टक्के आहे. ${conditionText}. पुढील २४ तासांत पावसाची शक्यता ${rainProb} टक्के आहे.`
              : currentLang === 'hi'
              ? `मौसम अपडेट: ${locName} में तापमान ${displayTemp} डिग्री सेल्सियस और आर्द्रता ${displayHum} प्रतिशत है। ${conditionText}। अगले 24 घंटों में बारिश की संभावना ${rainProb} प्रतिशत है।`
              : currentLang === 'kn'
              ? `ಹವಾಮಾನ ಮಾಹಿತಿ: ${locName} ನಲ್ಲಿ ತಾಪಮಾನ ${displayTemp} ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್ ಮತ್ತು ತೇವಾಂಶ ${displayHum} ಪ್ರತಿಶತ ಇದೆ. ${conditionText}. ಮುಂದಿನ 24 ಗಂಟೆಗಳಲ್ಲಿ ಮಳೆಯ ಸಾಧ್ಯತೆ ${rainProb} ಪ್ರತಿಶತ.`
              : `Weather update for ${locName}: Field temperature is ${displayTemp}°C with ${displayHum}% relative humidity. Weather condition is ${conditionText}. Next 24 hours rain probability is ${rainProb}%.`;

            return (
              <div className="space-y-3.5">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🌦️</span>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{t.weatherTitle}</h3>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Accurate Internet Radar Forecast</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200/80 dark:border-slate-700 flex items-center gap-1">
                    <span>📍</span>
                    <span>{locName}</span>
                  </span>
                </div>

                {/* Clean Temp, Humidity & Condition Card */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-extrabold font-mono tracking-tight text-slate-900 dark:text-white">
                      {displayTemp}°C <span className="text-sm font-semibold text-slate-500">· {displayHum}% Humidity</span>
                    </div>
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {isRaining ? '🌧️ Rain Currently Active' : '☀️ Dry Weather / Fair Conditions'}
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-extrabold text-xs border border-slate-200 dark:border-slate-700 shadow-2xs flex items-center gap-1.5">
                    <span>{conditionEmoji}</span>
                    <span>{conditionText}</span>
                  </span>
                </div>

                {/* Rain Prediction & Audio Row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                  <div className="text-xs font-semibold flex-1 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200/70 dark:border-slate-700/60">
                    <span className="font-extrabold text-sky-600 dark:text-sky-400">🌧️ Rain Risk (24h): {rainProb}% Chance</span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">{rainWindow}</span>
                  </div>

                  <button
                    onClick={() => handleListenAudio(spokenWeatherText)}
                    className="px-4 py-3 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-200/80 dark:border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap active:scale-95"
                    title="Listen to location weather voice advisory"
                  >
                    <span>🔊</span>
                    <span>{t.listenAudio}</span>
                  </button>
                </div>
              </div>
            );
          })()}
        </div>

        {/* 🟧 HARDWARE & SENSOR HEALTH ALERT */}
        <div className={`p-6 rounded-3xl agri-card md:col-span-2 transition-all ${
          hardwareFault ? 'border-amber-300 dark:border-amber-700 ring-2 ring-amber-500/20' : ''
        }`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{hardwareFault ? '🚨' : '⚙️'}</span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{t.hardwareTitle}</h3>
                <p className={`text-xs font-bold mt-0.5 ${hardwareFault ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {hardwareFault ? t.hardwareFault : t.hardwareOk}
                </p>
                {hardwareFault && (
                  <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">{t.hardwareFaultDesc}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                onClick={() => setHardwareFault(!hardwareFault)}
                className="px-4 py-2 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-all cursor-pointer"
              >
                {hardwareFault ? t.resetHardwareOk : t.simulateFault}
              </button>
              <button
                onClick={() => handleListenAudio(hardwareFault ? t.hardwareFault : t.hardwareOk)}
                className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-200/80 dark:border-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
              >
                🔊 {t.listenAudio}
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* ── LEAF SCAN STORED HISTORY (6-MONTH AUTO-PURGE) ── */}
      <div className="p-6 rounded-3xl agri-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{t.scanHistoryTitle}</h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">{t.autoDeleteNotice}</p>
          </div>
          {scanHistory.length > 0 && (
            <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs border border-emerald-200/70 self-start sm:self-auto">
              {formatNum(scanHistory.length, currentLang)} {t.scansSaved}
            </span>
          )}
        </div>

        {scanHistory.length === 0 ? (
          <div className="py-8 text-center text-slate-400">
            <span className="text-3xl block mb-2">📜</span>
            <p className="text-xs font-semibold text-slate-500">{t.noScanHistoryText}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
            {scanHistory.map(rec => (
              <div key={rec.id} className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-850 flex flex-col justify-between space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {rec.imageUrl ? (
                      <img src={rec.imageUrl} alt={t.scanThumbnailAlt} className="w-12 h-12 rounded-xl object-cover border border-slate-200" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-xl">🍃</div>
                    )}
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">{rec.cropName}</h4>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {formatNum(new Date(rec.timestamp).toLocaleDateString(), currentLang)} · {formatNum(new Date(rec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), currentLang)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteScan(rec.id)}
                    className="text-xs font-bold text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                    title={t.deleteRecordBtn}
                  >
                    🗑️
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      rec.severity === 'HEALTHY' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                    }`}>
                      {rec.diseaseName}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{formatNum(rec.confidence, currentLang)}% {t.confLabel}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed pt-1">{rec.remedy}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── MULTI-CROP MONITORED PLOTS ── */}
      <div className="p-6 rounded-3xl agri-card">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{t.activeCropsTitle}</h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">{t.tapCropToSetPrimary}</p>
          </div>
          <button
            onClick={() => onNavigate('settings')}
            className="px-3.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer"
          >
            ⚙️ {t.navSettings}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-5">
          {DEFAULT_CROP_PLOTS.map(plot => {
            const isPrimary = activeCropType === plot.cropType;

            return (
              <div
                key={plot.id}
                onClick={() => handleSelectPrimaryCrop(plot.cropType)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                  isPrimary
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{plot.icon}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isPrimary ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}>
                    {isPrimary ? t.primaryCrop : t.monitoredLive}
                  </span>
                </div>

                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-3">{plot.name}</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">{t.diseaseModelLabel} {plot.diseaseModel}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    {isPrimary ? t.activeMonitored : t.setPrimaryCropBtn}
                  </span>
                  <span className="text-xs">👉</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
