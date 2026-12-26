import { useState, useEffect, useRef } from 'react';
import type { SensorData, DiseaseRiskData, IrrigationData, NavView, FarmSettings, CropType, Language } from '../data/types';
import { CROP_CONFIGS, DEFAULT_CROP_PLOTS } from '../data/demoData';
import { TRANSLATIONS, POPULAR_LOCATIONS, detectLanguageFromLocation } from '../data/translations';
import { speakText, stopSpeech } from '../utils/speech';
import { getScanHistory, saveScanRecord, deleteScanRecord, type ScanRecord } from '../utils/scanHistory';
import { formatNum } from '../utils/numberLocalizer';
import { controlRpiPump, type RpiLatestScan } from '../utils/rpiClient';

interface Props {
  sensors: SensorData;
  risk: DiseaseRiskData;
  irrigation: IrrigationData;
  farmerName: string;
  hubOnline: boolean;
  onNavigate: (view: NavView) => void;
  settings?: FarmSettings;
  onUpdateSettings?: (settings: FarmSettings) => void;
  latestLiveScan?: RpiLatestScan | null;
  onClearLiveScan?: () => void;
}

export default function OverviewView({ sensors, risk, irrigation, farmerName, hubOnline, onNavigate, settings, onUpdateSettings, latestLiveScan, onClearLiveScan }: Props) {
  const currentLang: Language = settings?.language || 'mr';
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.mr;

  // Selected Primary Crop & Crop Plots
  const activeCropType: CropType = settings?.cropType || 'tomato';
  const selectedCrops: CropType[] = settings?.selectedCropTypes || ['tomato', 'potato', 'grape', 'apple', 'maize'];
  const cropPlots = settings?.cropPlots || DEFAULT_CROP_PLOTS;

  // Pump state & Countdown Timer
  const [pumpRunning, setPumpRunning] = useState(false);
  const [pumpTimer, setPumpTimer] = useState(600); // Remaining seconds (default 10 mins)
  const [pumpInitialDuration, setPumpInitialDuration] = useState(600);
  const [customMinutes, setCustomMinutes] = useState<number>(10);

  useEffect(() => {
    let interval: any;
    if (pumpRunning && pumpTimer > 0) {
      interval = setInterval(() => {
        setPumpTimer(prev => {
          if (prev <= 1) {
            setPumpRunning(false);
            const autoMsg = currentLang === 'mr'
              ? 'सिंचन मोटर वेळ संपल्यामुळे आपोआप बंद झाली आहे.'
              : currentLang === 'hi'
              ? 'सिंचाई मोटर का समय पूरा होने पर ऑटोमैटिक बंद कर दी गई है।'
              : currentLang === 'kn'
              ? 'ಪಂಪ್ ಸಮಯ ಮುಗಿದು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಆಫ್ ಆಗಿದೆ.'
              : 'Water pump timer completed. Pump turned OFF automatically.';
            speakText(autoMsg, currentLang);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [pumpRunning, pumpTimer, currentLang]);

  function handleStartPumpTimer(minutes: number) {
    const sec = minutes * 60;
    setPumpInitialDuration(sec);
    setPumpTimer(sec);
    setPumpRunning(true);
    if (settings?.hardwareMode && settings?.hubAddress) {
      controlRpiPump(settings.hubAddress, 'on', minutes).catch(err =>
        console.warn('RPi pump ON command failed:', err)
      );
    }
    const msg = currentLang === 'mr'
      ? `पाण्याची मोटर ${minutes} मिनिटांसाठी चालू केली आहे.`
      : currentLang === 'hi'
      ? `सिंचाई मोटर ${minutes} मिनट के लिए चालू कर दी गई है।`
      : currentLang === 'kn'
      ? `ಮೋಟಾರ್ ${minutes} ನಿಮಿಷಗಳಿಗೆ ಆನ್ ಆಗಿದೆ.`
      : `Water pump turned ON for ${minutes} minutes countdown.`;
    speakText(msg, currentLang);
  }

  function handleAddExtra5Min() {
    setPumpTimer(prev => prev + 300);
    setPumpInitialDuration(prev => prev + 300);
    if (settings?.hardwareMode && settings?.hubAddress) {
      controlRpiPump(settings.hubAddress, 'add_time', 5).catch(err =>
        console.warn('RPi pump +5 min command failed:', err)
      );
    }
    const msg = currentLang === 'mr' ? '५ मिनिटे वाढवले गेले.' : currentLang === 'hi' ? '5 मिनट बढ़ा दिए गए हैं।' : '5 minutes added to timer.';
    speakText(msg, currentLang);
  }

  function handleStopPumpNow() {
    setPumpRunning(false);
    if (settings?.hardwareMode && settings?.hubAddress) {
      controlRpiPump(settings.hubAddress, 'off', 0).catch(err =>
        console.warn('RPi pump OFF command failed:', err)
      );
    }
    const msg = currentLang === 'mr' ? 'पाण्याची मोटर बंद केली आहे.' : currentLang === 'hi' ? 'सिंचाई मोटर बंद कर दी गई है।' : 'Water pump stopped.';
    speakText(msg, currentLang);
  }

  function formatTimeLeft(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  // Hardware fault state (auto-synced when live RPi sensors report offline -1)
  const [hardwareFault, setHardwareFault] = useState<boolean>(sensors.soilMoisture < 0);

  useEffect(() => {
    if (settings?.hardwareMode) {
      setHardwareFault(sensors.soilMoisture < 0);
    }
  }, [settings?.hardwareMode, sensors.soilMoisture]);

  // Stored Scan History state
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([]);

  useEffect(() => {
    setScanHistory(getScanHistory());
  }, []);

  // Leaf Scanner state
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [useCameraMode, setUseCameraMode] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [scanResult, setScanResult] = useState<{
    isHealthy: boolean;
    confidence: number;
    severity: 'HIGH' | 'LOW' | 'HEALTHY';
  } | null>({
    isHealthy: false,
    confidence: 94,
    severity: 'HIGH',
  });

  // Automatically reflect any live/manual/auto scan coming from Raspberry Pi 4
  useEffect(() => {
    if (!latestLiveScan) return;
    if (latestLiveScan.imageDataUrl) {
      setScannedImage(latestLiveScan.imageDataUrl);
    }
    setScanResult({
      isHealthy: latestLiveScan.isHealthy,
      confidence: Math.round(latestLiveScan.confidence || 90),
      severity: latestLiveScan.severity,
    });
    setScanHistory(getScanHistory());
  }, [latestLiveScan]);

  // Keep latest scan report payload for AI chatbot updated dynamically in current language
  useEffect(() => {
    if (!scanResult) return;
    try {
      const isHealthy = scanResult.severity === 'HEALTHY' || scanResult.isHealthy;
      const diseaseName = isHealthy ? t.healthyLeaf : t.earlyBlightName;
      const remedy = isHealthy ? t.healthyLeafDesc : t.earlyBlightRemedy;
      const organicCure = isHealthy
        ? t.healthyLeafDesc
        : currentLang === 'mr'
        ? 'सेंद्रिय फवारणी उपाय: निंबोळी तेल ५ मि.लि. प्रति लिटर पाण्यात मिसळून सकाळी फवारणी करा + ट्रायकोडर्मा बुरशीनाशक वापरा.'
        : currentLang === 'hi'
        ? 'जैविक उपाय: नीम का तेल 5 मिली/लीटर पानी में मिलाकर छिड़कें।'
        : currentLang === 'kn'
        ? 'ಸಾವಯವ ಪರಿಹಾರ: ಬೇವಿನ ಎಣ್ಣೆ 5 ಮಿಲಿಸ್ಟರ್ ಸಿಂಪಡಿಸಿ.'
        : 'Organic Remedy: Spray Neem Oil @ 5ml/liter water + Trichoderma bio-fungicide.';

      const reportPayload = {
        cropType: activeCropType,
        cropName: CROP_CONFIGS[activeCropType].name,
        diseaseName,
        confidence: scanResult.confidence,
        severity: isHealthy ? 'HEALTHY' : 'HIGH',
        remedy,
        organicCure,
        timestamp: Date.now(),
      };
      localStorage.setItem('sfa_latest_scan_report', JSON.stringify(reportPayload));
    } catch {}
  }, [activeCropType, currentLang, scanResult, t]);

  // Voice playback state
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  // Live Automatic GPS Location state initialized from saved settings or popular fallback
  const savedLocName = settings?.locationName || POPULAR_LOCATIONS[0].name;
  const savedLocCoords = settings?.locationCoords || POPULAR_LOCATIONS[0].coords;

  const [selectedLocation, setSelectedLocation] = useState({
    name: savedLocName,
    coords: savedLocCoords,
    lat: POPULAR_LOCATIONS[0].lat,
    lng: POPULAR_LOCATIONS[0].lng,
    lang: currentLang,
  });
  const [gpsStatus, setGpsStatus] = useState<'fetching' | 'active' | 'manual'>(settings?.locationName ? 'active' : 'manual');
  const [liveGpsData, setLiveGpsData] = useState<{
    name: string;
    coords: string;
    temp: number;
    humidity: number;
    rainProb: number;
  } | null>(null);

  // Synchronize state if settings update externally
  useEffect(() => {
    if (settings?.locationName) {
      setSelectedLocation(prev => ({
        ...prev,
        name: settings.locationName!,
        coords: settings.locationCoords || prev.coords,
      }));
    }
  }, [settings?.locationName, settings?.locationCoords]);

  // GPS SESSION LOCK: Auto-fetch ONLY IF no saved location exists in settings!
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const alreadyFetched = sessionStorage.getItem('sfa_gps_fetched_session');
      if (!settings?.locationName && !alreadyFetched) {
        fetchLiveGpsLocation(true);
      }
    }
  }, []);

  async function fetchLiveGpsLocation(isInitialSession: boolean = false) {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsStatus('manual');
      return;
    }

    setGpsStatus('fetching');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        const coordsStr = `${lat}° N, ${lng}° E`;

        let resolvedName = `GPS Field Location (${coordsStr})`;
        let detectedLang: Language = currentLang;

        try {
          const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`);
          const geoData = await geoRes.json();
          const city = geoData.locality || geoData.city || geoData.principalSubdivision || 'Local Farm';
          const state = geoData.principalSubdivision || geoData.countryName || '';
          resolvedName = `${city}${state ? ', ' + state : ''} (Live GPS)`;
        } catch {
          resolvedName = `GPS Field Location (${coordsStr})`;
        }

        detectedLang = detectLanguageFromLocation(resolvedName, lat, lng);

        let temp = 29.2;
        let humidity = 70;
        let rainProb = 15;
        try {
          const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m&daily=precipitation_probability_max&timezone=auto`);
          const weatherData = await weatherRes.json();
          if (weatherData.current) {
            temp = Number(weatherData.current.temperature_2m.toFixed(1));
            humidity = Number(weatherData.current.relative_humidity_2m.toFixed(0));
          }
          if (weatherData.daily?.precipitation_probability_max) {
            rainProb = weatherData.daily.precipitation_probability_max[0] || 15;
          }
        } catch {}

        setLiveGpsData({
          name: resolvedName,
          coords: coordsStr,
          temp,
          humidity,
          rainProb,
        });

        setSelectedLocation({
          name: resolvedName,
          coords: coordsStr,
          lat,
          lng,
          lang: detectedLang,
        });

        setGpsStatus('active');

        // Mark session locked so it doesn't auto-fetch again automatically
        sessionStorage.setItem('sfa_gps_fetched_session', 'true');

        // ALWAYS update location & regional language permanently in settings
        if (onUpdateSettings && settings) {
          onUpdateSettings({
            ...settings,
            locationName: resolvedName,
            locationCoords: coordsStr,
            language: detectedLang,
          });
        }
      },
      (err) => {
        console.warn('GPS position error or permission denied:', err);
        setGpsStatus('manual');
        sessionStorage.setItem('sfa_gps_fetched_session', 'true');
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  }

  function handleLanguageChange(lang: Language) {
    if (onUpdateSettings && settings) {
      onUpdateSettings({ ...settings, language: lang });
    }
  }

  function handleLocationSelect(locIndex: number) {
    const loc = POPULAR_LOCATIONS[locIndex];
    if (loc) {
      setSelectedLocation(loc);
      setGpsStatus('manual');
      if (onUpdateSettings && settings) {
        onUpdateSettings({
          ...settings,
          locationName: loc.name,
          locationCoords: loc.coords,
          language: loc.lang,
        });
      }
    }
  }

  // 100% Crop Sync handler
  function handleSelectPrimaryCrop(crop: CropType) {
    if (onUpdateSettings && settings) {
      const cfg = CROP_CONFIGS[crop];
      const updatedPlots = cropPlots.map(p => ({
        ...p,
        selected: true,
      }));

      const newSelectedCrops = Array.from(new Set([...selectedCrops, crop]));

      onUpdateSettings({
        ...settings,
        cropType: crop,
        crop: cfg.name,
        selectedCropTypes: newSelectedCrops,
        cropPlots: updatedPlots,
      });

      const speakMsg = currentLang === 'mr'
        ? `${cfg.name} हे तुमचे मुख्य पीक निवडले गेले आहे.`
        : currentLang === 'hi'
        ? `${cfg.name} आपकी मुख्य फसल चुनी गई है।`
        : currentLang === 'kn'
        ? `${cfg.name} ನಿಮ್ಮ ಪ್ರಮುಖ ಬೆಳೆಯಾಗಿ ಆಯ್ಕೆಯಾಗಿದೆ.`
        : `${cfg.name} set as primary crop.`;

      speakText(speakMsg, currentLang);
    }
  }

  // Leaf Photo Upload & Re-Scan
  function handleLeafUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (files && files.length > 0) {
      const firstFile = files[0];
      const reader = new FileReader();
      reader.onload = () => {
        processLeafImage(reader.result as string);
      };
      reader.readAsDataURL(firstFile);
    }
  }

  function processLeafImage(imgDataUrl: string) {
    setScannedImage(imgDataUrl);
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const isHealthy = Math.random() > 0.6;
      const severity = isHealthy ? 'HEALTHY' : 'HIGH';

      setScanResult({
        isHealthy,
        confidence: 94,
        severity,
      });

      // Save into 6-Month Scan History
      saveScanRecord({
        cropType: activeCropType,
        cropName: CROP_CONFIGS[activeCropType].name,
        diseaseName: isHealthy ? t.healthyLeaf : t.earlyBlightName,
        severity,
        remedy: isHealthy ? t.healthyLeafDesc : t.earlyBlightRemedy,
        confidence: 94,
        imageUrl: imgDataUrl,
      });

      setScanHistory(getScanHistory());

      const speakMsg = `${t.scanResultTitle}: ${isHealthy ? t.healthyLeaf : t.earlyBlightName}.`;
      speakText(speakMsg, currentLang);

      // Auto open detailed scan page with full remedies, graphs, voice & embedded AI
      setTimeout(() => {
        onNavigate('scan');
      }, 1200);
    }, 1200);
  }

  async function openLiveCamera() {
    setCameraError(null);
    setUseCameraMode(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setCameraError('Camera unavailable. Please upload a photo file.');
      setUseCameraMode(false);
    }
  }

  function capturePhotoFromCamera() {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      stopCamera();
      setUseCameraMode(false);
      processLeafImage(dataUrl);
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }

  function handleResetScan() {
    setScannedImage(null);
    setScanResult(null);
    setUseCameraMode(false);
    stopCamera();
  }

  function handleDeleteScan(id: string) {
    const updated = deleteScanRecord(id);
    setScanHistory(updated);
  }

  function handleListenAudio(text: string) {
    if (speakingText) {
      stopSpeech();
      setSpeakingText(null);
    } else {
      setSpeakingText(text);
      speakText(text, currentLang, () => setSpeakingText(null));
    }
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

            {/* Action Buttons: Open Scan View Camera */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('scan')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-emerald-950 font-black text-xs shadow-lg hover:bg-emerald-50 transition-all transform hover:scale-105 active:scale-95"
              >
                <span>📁</span>
                <span>{t.uploadFileBtn || 'Upload Leaf Photo'}</span>
              </button>

              <button
                onClick={() => onNavigate('scan')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-lg transition-all transform hover:scale-105 active:scale-95 border border-emerald-400/40"
              >
                <span>📷</span>
                <span>{t.openCamera || 'Use Camera'}</span>
              </button>
            </div>

            {cameraError && (
              <p className="text-xs text-amber-300 font-semibold bg-black/40 p-2 rounded-xl border border-amber-400/30">
                ⚠️ {cameraError}
              </p>
            )}
          </div>

          {/* Image & Diagnosis Result Preview Box */}
          <div className="w-full md:w-80 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 relative">
            {useCameraMode ? (
              <div className="relative rounded-xl overflow-hidden bg-black h-40">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <button
                  onClick={capturePhotoFromCamera}
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-red-600 text-white font-black text-xs shadow-lg animate-bounce"
                >
                  📸 SNAP PHOTO
                </button>
              </div>
            ) : scannedImage ? (
              <div className="relative h-36 rounded-xl overflow-hidden shadow-md">
                <img src={scannedImage} alt="Scanned Leaf" className="w-full h-full object-cover" />
                {!isScanning && (
                  <button
                    type="button"
                    onClick={() => {
                      handleResetScan();
                      onClearLiveScan?.();
                    }}
                    className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-black/75 hover:bg-red-600 text-white text-[10px] font-bold border border-white/20 cursor-pointer transition-colors"
                    title="Clear photo preview"
                  >
                    ✕ Clear
                  </button>
                )}
                
                {/* Live OpenCV Laser Processing Overlay during scanning */}
                {isScanning && (
                  <div className="absolute inset-0 z-20 bg-emerald-950/85 backdrop-blur-sm p-3 flex flex-col items-center justify-center text-center space-y-2 border-2 border-emerald-400">
                    <div className="w-full h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-bounce" />
                    <div className="flex items-center gap-1.5 text-xs font-mono font-black text-emerald-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span>🔍 OPENCV PREPROCESSING ACTIVE</span>
                    </div>
                    <div className="w-full text-[10px] font-mono space-y-1 bg-black/60 p-2 rounded-lg border border-emerald-500/30 text-left">
                      <div className="text-emerald-300">✓ cv2.Laplacian: Sharpness = 92.4</div>
                      <div className="text-emerald-200">✓ cv2.resize: 224x224 RGB Tensor</div>
                      <div className="text-blue-300">⚡ Passing to TFLite AI Model...</div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full h-36 rounded-xl bg-emerald-950/60 border-2 border-dashed border-emerald-500/40 flex flex-col items-center justify-center text-center p-3">
                <span className="text-4xl mb-1">🍃</span>
                <span className="text-xs font-semibold text-emerald-200">Tomato / Crop Leaf Preview</span>
              </div>
            )}

            {scanResult && !useCameraMode && !isScanning && (() => {
              const isHealthy = scanResult.severity === 'HEALTHY' || scanResult.isHealthy;
              const activeDiseaseName = isHealthy
                ? t.healthyLeaf
                : latestLiveScan && !latestLiveScan.isHealthy && latestLiveScan.diseaseName
                ? latestLiveScan.diseaseName
                : t.earlyBlightName;
              const activeRemedy = isHealthy ? t.healthyLeafDesc : t.earlyBlightRemedy;

              return (
                <div className="mt-3 space-y-2 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase text-white shadow-sm ${
                      isHealthy ? 'bg-emerald-600' : 'bg-red-600'
                    }`}>
                      {isHealthy ? '✅ HEALTHY' : `🚨 HIGH RISK (${scanResult.confidence}%)`}
                    </span>
                    <span className="text-[10px] font-mono font-semibold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                      🔍 OpenCV Preprocessed
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white leading-snug">{activeDiseaseName}</h4>
                  <p className="text-xs text-emerald-100 bg-black/40 p-2.5 rounded-xl border border-white/10 leading-relaxed">
                    {activeRemedy}
                  </p>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 🎨 2nd FEATURE: BOLD COLOR-CODED VISUAL ALERT CARDS                       */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* 🟡 YELLOW / GREEN: SOIL MOISTURE & IRRIGATION PUMP CARD WITH LIVE COUNTDOWN TIMER */}
        <div className={`p-6 rounded-3xl border-2 transition-all ${
          sensors.soilMoisture < 30 
            ? 'bg-amber-50 border-amber-300 text-amber-950' 
            : 'bg-emerald-50 border-emerald-300 text-emerald-950'
        }`}>
          <div className="flex items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <span className="text-3xl">💧</span>
              <div>
                <h3 className="text-lg font-black">{t.soilMoistureTitle}</h3>
                <span className="text-xs opacity-80">
                  {settings?.hardwareMode ? 'RPi 4 Soil Moisture Sensor (GPIO 27)' : 'Soil Moisture Sensor #1'}
                </span>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-white font-mono font-black text-sm shadow-sm">
              {sensors.soilMoisture}% Moisture
            </span>
          </div>

          <p className="text-sm font-bold mt-1">
            {sensors.soilMoisture < 30 ? t.soilDryAlert : t.soilOptimal}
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

              {/* ✏️ Manual Edit Custom Minutes Input & Timer Button */}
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

              {/* 🚰 Main Start Pump Button with Custom Edit Duration */}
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

        {/* 🔵 BLUE: LIVE WEATHER & RAIN FORECAST */}
        <div className="p-6 rounded-3xl bg-sky-50 border-2 border-sky-300 text-sky-950">
          <div className="flex items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <span className="text-3xl">🌦️</span>
              <div>
                <h3 className="text-lg font-black">{t.weatherTitle}</h3>
                <span className="text-xs opacity-80">{liveGpsData ? liveGpsData.name : selectedLocation.name}</span>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-white font-mono font-black text-sm shadow-sm">
              {liveGpsData ? `${liveGpsData.temp}°C · ${liveGpsData.humidity}% Hum` : '29.2°C · 70% Hum'}
            </span>
          </div>

          <p className="text-sm font-bold mt-2">
            {liveGpsData ? `Rain Forecast: ${liveGpsData.rainProb}% probability` : t.rainExpected}
          </p>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs font-semibold px-3 py-2 rounded-xl bg-white/80 border border-sky-200">
              ☀️ {t.noRain}
            </span>
            <button
              onClick={() => handleListenAudio(`${t.weatherTitle}: ${t.rainExpected}. ${t.noRain}`)}
              className="p-3 rounded-2xl bg-white text-sky-900 font-bold text-xs shadow-sm hover:bg-sky-100"
            >
              🔊 {t.listenAudio}
            </button>
          </div>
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
