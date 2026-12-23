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
          updateUserLocation(parsed.lat, parsed.lng, parsed.name);
          return;
        }
      }
    } catch {}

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
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* 🌐 Top Header: Live Automatic GPS Location & Language Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl bg-white shadow-sm border border-emerald-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-2xl relative">
            📍
            {gpsStatus === 'active' && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white animate-pulse" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
                {t.locationSelectTitle}
              </label>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                gpsStatus === 'active' 
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : gpsStatus === 'fetching'
                  ? 'bg-amber-500 text-white animate-bounce'
                  : 'bg-gray-200 text-gray-700'
              }`}>
                {gpsStatus === 'active' ? '📡 LIVE GPS ACTIVE' : gpsStatus === 'fetching' ? '⏳ FETCHING GPS...' : '📍 MANUAL DISTRICT'}
              </span>
              <button
                onClick={() => fetchLiveGpsLocation(false)}
                className="px-2 py-0.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[11px] font-bold text-emerald-700 border border-emerald-200"
                title="Refresh Live GPS on click"
              >
                🔄 Refresh GPS
              </button>
            </div>

            <div className="flex items-center gap-2 mt-1">
              <h3 className="text-sm font-black text-gray-900">{selectedLocation.name}</h3>
              <span className="text-xs font-mono text-gray-500">({selectedLocation.coords})</span>
            </div>

            {/* District Picker Fallback */}
            <select
              value={POPULAR_LOCATIONS.findIndex(l => l.name === selectedLocation.name)}
              onChange={e => handleLocationSelect(Number(e.target.value))}
              className="text-xs font-semibold text-gray-600 bg-transparent border-b border-gray-300 py-0.5 outline-none cursor-pointer mt-0.5"
            >
              <option value={-1}>Or Select District Manually...</option>
              {POPULAR_LOCATIONS.map((loc, idx) => (
                <option key={loc.name} value={idx}>
                  {loc.name} ({loc.coords})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 📸 1st FEATURE (TOP OF PAGE): INSTANT LEAF SCANNER & DISEASE DIAGNOSIS   */}
      {/* ========================================================================= */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-900 to-green-950 text-white shadow-xl border border-emerald-700 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/60 text-emerald-200 text-xs font-bold">
              <span>⚡ PAGE 1 MAIN FEATURE</span>
            </div>
            <h3 className="text-2xl font-black text-white leading-tight">
              {t.scanLeafHeader}
            </h3>
            <p className="text-sm text-emerald-100/90 leading-relaxed">
              {t.scanLeafSubtitle}
            </p>

            {/* Hidden File Input supporting multiple photos */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              multiple
              onChange={handleFileInputChange}
              className="hidden"
            />

            {/* Action Buttons: Photo Pick / Live Camera direct on Overview */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-emerald-950 font-black text-xs shadow-lg hover:bg-emerald-50 transition-all transform hover:scale-105 active:scale-95"
              >
                <span>📁</span>
                <span>Upload Photos (Multiple)</span>
              </button>

              <button
                onClick={openLiveCamera}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-lg transition-all transform hover:scale-105 active:scale-95 border border-emerald-400/40"
              >
                <span>📷</span>
                <span>Use Camera</span>
              </button>
            </div>

            {cameraError && (
              <p className="text-xs text-amber-300 font-semibold bg-black/40 p-2 rounded-xl border border-amber-400/30">
                ⚠️ {cameraError}
              </p>
            )}
          </div>

          {/* Image & Diagnosis Result Preview Box / Multi-Photo Gallery */}
          <div className="w-full md:w-80 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 relative space-y-3">
            {useCameraMode ? (
              <div className="space-y-2">
                <div className="relative rounded-xl overflow-hidden bg-black h-44 border border-emerald-400/40">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 bg-black/70 text-emerald-300 font-mono text-[10px] px-2 py-0.5 rounded-md border border-emerald-500/40">
                    Live Camera
                  </span>
                  <button
                    onClick={() => {
                      stopCamera();
                      setUseCameraMode(false);
                    }}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-600/90 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center shadow-md cursor-pointer"
                    title="Close Camera"
                  >
                    ✕
                  </button>
                  <button
                    onClick={capturePhotoFromCamera}
                    className="absolute bottom-2 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs shadow-lg flex items-center gap-1.5 transition-all transform active:scale-95 cursor-pointer"
                  >
                    <span>📸</span>
                    <span>Snap Photo #{scannedImages.length + 1}</span>
                  </button>
                </div>

                {/* ⚡ TRANSMIT PHOTO TO RASPBERRY PI BUTTON IN CAMERA MODE */}
                {scannedImages.length > 0 && (
                  <button
                    onClick={() => {
                      stopCamera();
                      setUseCameraMode(false);
                      handleStartScanning();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-green-400 text-emerald-950 font-black text-xs shadow-lg transition-all transform hover:scale-[1.02] active:scale-98 flex items-center justify-center gap-1.5 cursor-pointer animate-pulse"
                  >
                    <span>📡</span>
                    <span>Transmit Photo to Raspberry Pi ({scannedImages.length} Snapped)</span>
                  </button>
                )}
              </div>
            ) : scannedImages.length > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black text-emerald-300">
                    🖼️ Photos Captured ({scannedImages.length})
                  </span>
                  <button
                    onClick={() => setScannedImages([])}
                    className="text-gray-300 hover:text-white underline text-[11px]"
                  >
                    Clear All
                  </button>
                </div>

                {/* Thumbnails strip */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {scannedImages.map((img, idx) => (
                    <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-emerald-400 flex-shrink-0 bg-black">
                      <img src={img} alt={`Leaf ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        onClick={() => setScannedImages(prev => prev.filter((_, i) => i !== idx))}
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                {/* 📡 TRANSMIT PHOTO TO RASPBERRY PI FOR AI SCAN BUTTON */}
                <button
                  onClick={handleStartScanning}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-green-400 hover:from-emerald-300 hover:to-green-300 text-emerald-950 font-black text-xs shadow-md transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="text-base">📡</span>
                  <span>SEND PHOTO TO RASPBERRY PI FOR AI SCAN</span>
                </button>
              </div>
            ) : (
              <div className="h-36 flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-emerald-400/40 rounded-xl bg-emerald-950/40">
                <span className="text-3xl mb-1">🍃</span>
                <p className="text-xs font-semibold text-emerald-200">
                  Click Camera or Upload to snap photo, then send binary stream directly to Raspberry Pi for AI decision!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 🟩 GREEN: SMART SOIL MOISTURE & IRRIGATION PUMP */}
        <div className={`p-6 rounded-3xl border-2 transition-all ${
          sensors.soilMoisture < 0 
            ? 'bg-slate-50 border-slate-300 text-slate-900'
            : sensors.soilMoisture < 30 
            ? 'bg-amber-50 border-amber-300 text-amber-950' 
            : 'bg-emerald-50 border-emerald-300 text-emerald-950'
        }`}>
          <div className="flex items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <span className="text-3xl">💧</span>
              <div>
                <h3 className="text-lg font-black">{t.soilMoistureTitle}</h3>
                <span className="text-xs opacity-80">Raspberry Pi ADC / Soil Sensor</span>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-white font-mono font-black text-sm shadow-sm">
              {sensors.soilMoisture < 0 ? 'Sensor unavailable' : `${sensors.soilMoisture}% Moisture`}
            </span>
          </div>

          <p className="text-sm font-bold mt-1">
            {sensors.soilMoisture < 0
              ? 'Soil moisture sensor unavailable or disconnected from Raspberry Pi.'
              : sensors.soilMoisture < 30 ? t.soilDryAlert : t.soilOptimal}
          </p>

          {/* Live Pump Countdown Timer Box */}
          {pumpRunning ? (
            <div className="mt-4 p-4 rounded-2xl bg-blue-900 text-white shadow-inner space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-400 animate-ping" />
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                    {t.pumpRunningCountdown}
                  </span>
                </div>
                <span className="text-2xl font-black font-mono tracking-widest text-emerald-300">
                  ⏱️ {formatTimeLeft(pumpTimer)}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 rounded-full bg-blue-950 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-blue-400 transition-all duration-1000"
                  style={{ width: `${Math.min(100, Math.max(0, (pumpTimer / pumpInitialDuration) * 100))}%` }}
                />
              </div>

              {/* Countdown Actions */}
              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={handleAddExtra5Min}
                  className="px-3 py-1.5 rounded-xl bg-blue-800 hover:bg-blue-700 text-blue-100 text-xs font-bold border border-blue-600 transition-all"
                >
                  {t.add5Min}
                </button>
                <button
                  onClick={handleStopPumpNow}
                  className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black shadow-md transition-all"
                >
                  {t.stopPumpNow}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  {t.selectPumpTimerDuration}
                </span>
                <button
                  onClick={() => handleListenAudio(sensors.soilMoisture < 30 ? t.soilDryAlert : t.soilOptimal)}
                  className="px-2.5 py-1 rounded-xl bg-white text-gray-800 font-bold text-xs shadow-sm hover:bg-gray-100"
                >
                  🔊 {t.listenAudio}
                </button>
              </div>

              {/* Timer Presets */}
              <div className="grid grid-cols-4 gap-2">
                {[5, 10, 15, 30].map(mins => (
                  <button
                    key={mins}
                    onClick={() => {
                      setCustomMinutes(mins);
                    }}
                    className={`py-2 px-1 rounded-xl font-black text-xs shadow-sm transition-all text-center border ${
                      customMinutes === mins
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-400'
                        : 'bg-white hover:bg-emerald-600 hover:text-white text-emerald-950 border-emerald-300'
                    }`}
                  >
                    ⏱️ {mins} {t.minShort}
                  </button>
                ))}
              </div>

              {/* Custom Minutes Input & Timer Button */}
              <div className="p-3.5 rounded-2xl bg-white/90 border-2 border-emerald-400 shadow-sm space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                    <span>✏️</span>
                    <span>{t.customEditTimer}</span>
                  </label>
                  <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200">
                    1 - 180 {t.minShort}
                  </span>
                </div>
                
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="flex items-center border-2 border-emerald-400 rounded-xl overflow-hidden bg-white shadow-inner flex-1">
                    <button
                      type="button"
                      onClick={() => setCustomMinutes(prev => Math.max(1, (Number(prev) || 1) - 1))}
                      className="px-3 py-2 bg-emerald-100 hover:bg-emerald-200 font-black text-base text-emerald-900 border-r border-emerald-300 transition-colors active:bg-emerald-300 select-none"
                      title={t.decrease1Min}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={customMinutes}
                      onChange={e => setCustomMinutes(Math.max(1, Math.min(180, Number(e.target.value) || 1)))}
                      className="w-full text-center font-mono font-black text-base text-emerald-950 outline-none bg-transparent py-1"
                      placeholder={t.minShort}
                    />
                    <button
                      type="button"
                      onClick={() => setCustomMinutes(prev => Math.min(180, (Number(prev) || 1) + 1))}
                      className="px-3 py-2 bg-emerald-100 hover:bg-emerald-200 font-black text-base text-emerald-900 border-l border-emerald-300 transition-colors active:bg-emerald-300 select-none"
                      title={t.increase1Min}
                    >
                      +
                    </button>
                    <span className="pr-3 text-xs font-black text-emerald-800 font-mono">{t.minShort}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setCustomMinutes(prev => Math.min(180, (Number(prev) || 1) + 5))}
                      className="px-2 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-300 whitespace-nowrap"
                    >
                      +5M
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomMinutes(prev => Math.min(180, (Number(prev) || 1) + 10))}
                      className="px-2 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-300 whitespace-nowrap"
                    >
                      +10M
                    </button>
                  </div>
                </div>
              </div>

              {/* Turn Pump On Button */}
              <button
                onClick={() => handleStartPumpTimer(Number(customMinutes) || 10)}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-700 hover:to-green-800 text-white font-black text-sm shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 transform active:scale-98"
              >
                <span className="text-lg">🚰</span>
                <span>{t.turnPumpOnTimerTemplate.replace('{mins}', String(customMinutes))}</span>
              </button>
            </div>
          )}
        </div>

        {/* 🔵 BLUE: ACCURATE LOCATION-BASED WEATHER & INTERNET RAIN PREDICTION */}
        <div className="p-6 rounded-3xl bg-sky-50 border-2 border-sky-300 text-sky-950">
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
              <>
                {/* Minimal Header */}
                <div className="flex items-center justify-between pb-2 border-b border-sky-200/80">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🌦️</span>
                    <h3 className="text-base font-black">{t.weatherTitle}</h3>
                  </div>
                  <span className="text-xs font-bold text-sky-800 bg-white px-3 py-1 rounded-full border border-sky-200 shadow-xs flex items-center gap-1">
                    <span>📍</span>
                    <span>{locName}</span>
                  </span>
                </div>

                {/* Single Clean Temp, Humidity & Condition Card (No Duplication!) */}
                <div className="mt-3 bg-white p-4 rounded-2xl border border-sky-200/90 shadow-xs flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-black font-mono tracking-tight text-sky-950">
                      {displayTemp}°C <span className="text-base font-semibold text-sky-700">· {displayHum}% Humidity</span>
                    </div>
                    <p className="text-xs font-semibold text-sky-700 mt-0.5">
                      {isRaining ? '🌧️ Rain Currently Active' : '☀️ Dry Weather / Fair Conditions'}
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-sky-100 text-sky-900 font-bold text-xs border border-sky-300/60 shadow-xs flex items-center gap-1.5">
                    <span>{conditionEmoji}</span>
                    <span>{conditionText}</span>
                  </span>
                </div>

                {/* Rain Prediction & Audio Row */}
                <div className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="text-xs font-semibold text-sky-900 flex-1 bg-white/70 p-3 rounded-2xl border border-sky-200/80">
                    <span className="font-bold text-blue-800">🌧️ Rain Risk (24h): {rainProb}% Chance</span>
                    <span className="block text-[11px] text-sky-700 font-medium mt-0.5">{rainWindow}</span>
                  </div>

                  <button
                    onClick={() => handleListenAudio(spokenWeatherText)}
                    className="px-4 py-3 rounded-2xl bg-white hover:bg-sky-100 text-sky-900 font-black text-xs shadow-xs border border-sky-200 transition-all flex items-center justify-center gap-2 whitespace-nowrap active:scale-95"
                    title="Listen to location weather voice advisory"
                  >
                    <span>🔊</span>
                    <span>{t.listenAudio}</span>
                  </button>
                </div>
              </>
            );
          })()}
        </div>

        {/* 🟧 ORANGE: HARDWARE & SENSOR HEALTH ALERT */}
        <div className={`p-6 rounded-3xl border-2 md:col-span-2 ${
          hardwareFault
            ? 'bg-orange-50 border-orange-400 text-orange-950'
            : 'bg-slate-50 border-slate-300 text-slate-900'
        }`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{hardwareFault ? '🚨' : '⚙️'}</span>
              <div>
                <h3 className="text-lg font-black">{t.hardwareTitle}</h3>
                <p className="text-sm font-bold mt-0.5">
                  {hardwareFault ? t.hardwareFault : t.hardwareOk}
                </p>
                {hardwareFault && (
                  <p className="text-xs text-orange-800 mt-1">{t.hardwareFaultDesc}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => setHardwareFault(!hardwareFault)}
                className="px-4 py-2.5 rounded-xl bg-white border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100"
              >
                {hardwareFault ? t.resetHardwareOk : t.simulateFault}
              </button>
              <button
                onClick={() => handleListenAudio(hardwareFault ? t.hardwareFault : t.hardwareOk)}
                className="p-2.5 rounded-xl bg-white text-gray-800 font-bold text-xs shadow-sm"
              >
                🔊 {t.listenAudio}
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 📜 LEAF SCAN STORED HISTORY (6-MONTH AUTO-PURGE)                          */}
      {/* ========================================================================= */}
      <div className="p-6 rounded-3xl bg-white shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-black text-gray-900">{t.scanHistoryTitle}</h3>
            <p className="text-xs text-gray-500 font-medium">{t.autoDeleteNotice}</p>
          </div>
          {scanHistory.length > 0 && (
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs self-start sm:self-auto">
              {formatNum(scanHistory.length, currentLang)} {t.scansSaved}
            </span>
          )}
        </div>

        {scanHistory.length === 0 ? (
          <div className="py-8 text-center text-gray-400">
            <span className="text-4xl block mb-2">📜</span>
            <p className="text-xs font-semibold text-gray-500">{t.noScanHistoryText}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
            {scanHistory.map(rec => (
              <div key={rec.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 flex flex-col justify-between space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {rec.imageUrl ? (
                      <img src={rec.imageUrl} alt={t.scanThumbnailAlt} className="w-12 h-12 rounded-xl object-cover border border-gray-200" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-xl">🍃</div>
                    )}
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">{rec.cropName}</h4>
                      <p className="text-xs text-gray-500 font-mono">
                        {formatNum(new Date(rec.timestamp).toLocaleDateString(), currentLang)} · {formatNum(new Date(rec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), currentLang)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteScan(rec.id)}
                    className="text-xs font-bold text-red-600 hover:text-red-800 p-1"
                    title={t.deleteRecordBtn}
                  >
                    🗑️ {t.deleteRecordBtn}
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-white border border-gray-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase text-white ${
                      rec.severity === 'HEALTHY' ? 'bg-emerald-600' : 'bg-red-500'
                    }`}>
                      {rec.diseaseName}
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">{formatNum(rec.confidence, currentLang)}% {t.confLabel}</span>
                  </div>
                  <p className="text-xs text-gray-700 font-medium leading-relaxed pt-1">{rec.remedy}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 🌾 3rd FEATURE: MULTI-CROP MONITORED PLOTS (100% SYNC ON CLICK)           */}
      {/* ========================================================================= */}
      <div className="p-6 rounded-3xl bg-white shadow-sm border border-gray-200">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-black text-gray-900">{t.activeCropsTitle}</h3>
            <p className="text-xs text-gray-500">{t.tapCropToSetPrimary}</p>
          </div>
          <button
            onClick={() => onNavigate('settings')}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold"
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
                className={`p-5 rounded-2xl border-2 cursor-pointer transition-all transform hover:scale-[1.02] ${
                  isPrimary
                    ? 'bg-emerald-50 border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{plot.icon}</span>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black ${
                    isPrimary ? 'bg-emerald-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {isPrimary ? t.primaryCrop : t.monitoredLive}
                  </span>
                </div>

                <h4 className="text-base font-bold text-gray-900 mt-3">{plot.name}</h4>
                <p className="text-xs text-gray-500 font-medium mt-0.5">{t.diseaseModelLabel} {plot.diseaseModel}</p>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-800">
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
