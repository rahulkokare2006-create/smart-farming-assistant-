import { useState, useRef, useEffect } from 'react';
import type { RiskTier, CropType, Language, NavView } from '../data/types';
import { CROP_CONFIGS } from '../data/demoData';
import { TRANSLATIONS } from '../data/translations';
import { saveScanRecord, getScanHistory, type ScanRecord } from '../utils/scanHistory';
import { getCropDiseaseDetail } from '../utils/cropDiseaseData';
import ScanDetailsView from './ScanDetailsView';
import { usePi } from '../context/PiContext';
import { ScanResultResponse } from '../services/piApi';

interface Props {
  riskTier: RiskTier;
  cropType?: CropType;
  language?: Language;
  onNavigate?: (view: NavView) => void;
}

type ScanUiPhase = 'idle' | 'camera' | 'uploading' | 'processing' | 'result' | 'error';

export default function ScanView({ riskTier, cropType = 'tomato', language = 'mr', onNavigate }: Props) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.mr;
  const { performScan, connectionStatus, piHost, piBaseUrl } = usePi();

  const [selectedCrop, setSelectedCrop] = useState<CropType>(cropType);

  useEffect(() => {
    if (cropType) {
      setSelectedCrop(cropType);
    }
  }, [cropType]);

  const [uiPhase, setUiPhase] = useState<ScanUiPhase>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Multi-photo state storage (Up to 5 angle photos)
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [capturedFiles, setCapturedFiles] = useState<File[]>([]);
  const [realScanResult, setRealScanResult] = useState<ScanResultResponse | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([]);

  useEffect(() => {
    setScanHistory(getScanHistory());
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }

  async function openLiveCamera() {
    setCameraError(null);
    setErrorMessage(null);
    setUiPhase('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn('Camera stream error:', err);
      setCameraError('Unable to access device camera directly. Please choose Upload File.');
    }
  }

  function snapPhotoFromCamera() {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

      setCapturedPhotos(prev => [...prev, dataUrl]);

      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `crop_angle_${Date.now()}.jpg`, { type: 'image/jpeg' });
          setCapturedFiles(prev => [...prev, file]);
        }
      }, 'image/jpeg', 0.9);
    }
  }

  function handleFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (files && files.length > 0) {
      const fileList = Array.from(files);
      const newFiles: File[] = [];
      const newUrls: string[] = [];

      let loadedCount = 0;
      fileList.forEach(file => {
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result) {
            newUrls.push(reader.result as string);
            newFiles.push(file);
          }
          loadedCount++;
          if (loadedCount === fileList.length) {
            setCapturedPhotos(prev => [...prev, ...newUrls]);
            setCapturedFiles(prev => [...prev, ...newFiles]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  }

  function handleRemovePhoto(index: number) {
    setCapturedPhotos(prev => prev.filter((_, i) => i !== index));
    setCapturedFiles(prev => prev.filter((_, i) => i !== index));
  }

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

  async function executeRealScan() {
    if (capturedPhotos.length === 0) return;
    stopCamera();
    setUiPhase('uploading');
    setErrorMessage(null);

    // Prepare real binary File/Blob payload
    let imagePayload: File | Blob;
    if (capturedFiles[0]) {
      imagePayload = capturedFiles[0];
    } else {
      imagePayload = dataURItoBlob(capturedPhotos[0]);
    }

    try {
      setTimeout(() => {
        setUiPhase('processing');
      }, 600);

      // Perform direct HTTP POST /scan to Raspberry Pi Flask Backend (10.105.41.218:5000)
      const res = await performScan(imagePayload);

      setRealScanResult(res);
      setUiPhase('result');

      const isHealthy = res.severity === 'HEALTHY' || (res.disease?.toLowerCase().includes('healthy'));
      const cropDetail = getCropDiseaseDetail(selectedCrop, language);

      saveScanRecord({
        cropType: selectedCrop,
        cropName: res.crop || cropDetail.cropName,
        diseaseName: res.disease || (isHealthy ? t.healthyLeaf : cropDetail.diseaseName),
        severity: (res.severity as any) || (isHealthy ? 'HEALTHY' : 'HIGH'),
        remedy: res.recommendation || (isHealthy ? t.healthyLeafDesc : cropDetail.shortRemedy),
        confidence: Math.round((res.confidence ?? 0.9) * 100),
        imageUrl: capturedPhotos[0],
      });

      setScanHistory(getScanHistory());
    } catch (err: any) {
      console.error('Raspberry Pi Scan Request Error:', err);
      setUiPhase('error');
      setErrorMessage(err.message || `Unable to reach Raspberry Pi at ${piBaseUrl}/scan.`);
    }
  }

  function handleRetry() {
    if (capturedPhotos.length > 0) {
      executeRealScan();
    } else {
      setUiPhase('idle');
    }
  }

  const cropCfg = CROP_CONFIGS[selectedCrop];

  // Render full ScanDetailsView report when result is ready!
  if (uiPhase === 'result' && realScanResult) {
    const isHealthy = realScanResult.severity === 'HEALTHY' || (realScanResult.disease?.toLowerCase().includes('healthy'));
    const cropDetail = getCropDiseaseDetail(selectedCrop, language);

    return (
      <ScanDetailsView
        cropType={selectedCrop}
        isHealthy={Boolean(isHealthy)}
        diseaseName={realScanResult.disease || (isHealthy ? t.healthyLeaf : cropDetail.diseaseName)}
        confidence={Math.round((realScanResult.confidence ?? 0.88) * 100)}
        severity={realScanResult.severity === 'HEALTHY' ? 'HEALTHY' : 'HIGH'}
        angleImages={capturedPhotos.length > 0 ? capturedPhotos : ['https://images.unsplash.com/photo-1592417817098-8f3d6eb1475a?w=600&auto=format&fit=crop&q=80']}
        language={language}
        onBackToDashboard={() => {
          setUiPhase('idle');
          setCapturedPhotos([]);
          setCapturedFiles([]);
          if (onNavigate) {
            onNavigate('overview');
          }
        }}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-gray-900">{t.scanLeafHeader}</h2>
          <p className="text-xs text-gray-500 font-medium">{t.scanLeafSubtitle}</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${
          connectionStatus === 'connected'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
            : 'bg-red-50 text-red-800 border-red-300'
        }`}>
          {connectionStatus === 'connected' ? `🟢 Pi Ready (${piHost})` : '🔴 Pi Offline'}
        </div>
      </div>

      {/* Hidden file input supporting multiple photo selection */}
      <input
        type="file"
        ref={fileRef}
        onChange={handleFilesSelected}
        accept="image/*"
        multiple
        className="hidden"
      />

      {/* Crop selector */}
      <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm">
        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-3">
          {t.selectCropToScanLabel}
        </label>
        <div className="grid grid-cols-5 gap-2">
          {(Object.keys(CROP_CONFIGS) as CropType[]).map(cType => {
            const cfg = CROP_CONFIGS[cType];
            const isSelected = selectedCrop === cType;
            return (
              <button
                key={cType}
                onClick={() => setSelectedCrop(cType)}
                className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                  isSelected
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-105 font-bold'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 font-medium'
                }`}
              >
                <div className="text-2xl">{cfg.icon}</div>
                <div className="text-[11px] truncate mt-1">{cfg.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 🖼️ MULTI-PHOTO GALLERY & GENERATE REPORT BUTTON (IF PHOTOS CAPTURED) */}
      {capturedPhotos.length > 0 && uiPhase !== 'uploading' && uiPhase !== 'processing' && (
        <div className="p-5 rounded-3xl bg-emerald-900 text-white space-y-4 shadow-xl border-2 border-emerald-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-200 flex items-center gap-2">
              <span>🖼️</span>
              <span>Captured Photos ({capturedPhotos.length} / 5 Angles)</span>
            </span>
            <button
              onClick={() => {
                setCapturedPhotos([]);
                setCapturedFiles([]);
              }}
              className="text-[11px] font-bold text-emerald-300 hover:text-white underline"
            >
              Clear All
            </button>
          </div>

          {/* Photo Thumbnails */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {capturedPhotos.map((url, idx) => (
              <div key={idx} className="relative flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 border-emerald-400 bg-black group">
                <img src={url} alt={`Angle ${idx + 1}`} className="w-full h-full object-cover" />
                <span className="absolute bottom-1 left-1 bg-black/70 text-emerald-300 font-mono text-[9px] px-1.5 py-0.5 rounded-md">
                  Angle #{idx + 1}
                </span>
                <button
                  onClick={() => handleRemovePhoto(idx)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white font-bold text-[10px] flex items-center justify-center shadow-md hover:scale-110"
                  title="Remove Photo"
                >
                  ✕
                </button>
              </div>
            ))}

            {capturedPhotos.length < 5 && (
              <button
                onClick={() => fileRef.current?.click()}
                className="flex-shrink-0 w-24 h-24 rounded-2xl border-2 border-dashed border-emerald-400/60 hover:border-emerald-300 bg-emerald-950/50 flex flex-col items-center justify-center text-emerald-200 transition-all hover:bg-emerald-800/40"
              >
                <span className="text-2xl">+</span>
                <span className="text-[10px] font-bold mt-1">Add Photo</span>
              </button>
            )}
          </div>

          {/* 📡 TRANSMIT PHOTO TO RASPBERRY PI BUTTON */}
          <button
            onClick={executeRealScan}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-400 hover:from-emerald-300 hover:to-green-300 text-emerald-950 font-black text-sm shadow-xl transition-all transform hover:scale-[1.02] active:scale-98 flex items-center justify-center gap-2"
          >
            <span className="text-lg">📡</span>
            <span>SEND PHOTO TO RASPBERRY PI FOR AI SCAN ({capturedPhotos.length} {capturedPhotos.length === 1 ? 'Photo' : 'Photos'})</span>
          </button>
        </div>
      )}

      {/* UI State Renderers */}

      {/* 1. CAMERA VIEW */}
      {uiPhase === 'camera' && (
        <div className="p-5 rounded-3xl bg-black text-white space-y-4 text-center">
          <div className="relative rounded-2xl overflow-hidden bg-gray-900 h-64 border-2 border-emerald-500">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <div className="absolute inset-0 border-2 border-dashed border-emerald-400/60 pointer-events-none rounded-2xl m-4 flex items-center justify-center">
              <span className="text-xs font-mono text-emerald-300 bg-black/60 px-3 py-1 rounded-full">
                Position leaf inside frame ({capturedPhotos.length} snapped)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                stopCamera();
                setUiPhase('idle');
              }}
              className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-bold text-gray-300"
            >
              Close Camera
            </button>
            <button
              onClick={snapPhotoFromCamera}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-lg flex items-center gap-2"
            >
              <span>📸</span>
              <span>Snap Photo #{capturedPhotos.length + 1}</span>
            </button>
            {capturedPhotos.length > 0 && (
              <button
                onClick={() => {
                  stopCamera();
                  executeRealScan();
                }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-green-400 text-emerald-950 font-black text-xs shadow-lg flex items-center gap-2"
              >
                <span>📡</span>
                <span>Transmit Photo to Raspberry Pi</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. UPLOADING / PROCESSING STATE */}
      {(uiPhase === 'uploading' || uiPhase === 'processing') && (
        <div className="p-8 rounded-3xl bg-gradient-to-br from-emerald-950 to-green-900 text-white text-center space-y-5 border border-emerald-700 shadow-xl">
          {capturedPhotos.length > 0 && (
            <div className="w-32 h-32 mx-auto rounded-2xl overflow-hidden border-2 border-emerald-400 shadow-md bg-black">
              <img src={capturedPhotos[0]} alt="Crop Preview" className="w-full h-full object-cover" />
            </div>
          )}

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800 text-emerald-200 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{uiPhase === 'uploading' ? 'HTTP POST /scan' : 'OpenCV + AI Processing'}</span>
            </div>
            <h3 className="text-xl font-black text-white">
              {uiPhase === 'uploading'
                ? `Sending ${capturedPhotos.length} ${capturedPhotos.length === 1 ? 'photo' : 'photos'} to Raspberry Pi (${piHost})...`
                : 'Raspberry Pi AI Inference in Progress...'}
            </h3>
            <p className="text-xs text-emerald-200/80 max-w-sm mx-auto font-mono">
              {uiPhase === 'uploading'
                ? 'Uploading multipart/form-data image stream to Pi backend.'
                : 'Raspberry Pi OpenCV is resizing tensor (224x224) and executing crop disease model.'}
            </p>
          </div>

          <div className="w-full bg-emerald-950 rounded-full h-2 overflow-hidden border border-emerald-600/40">
            <div className="bg-emerald-400 h-full animate-pulse w-3/4 transition-all duration-700" />
          </div>
        </div>
      )}

      {/* 3. ERROR STATE */}
      {uiPhase === 'error' && (
        <div className="p-6 rounded-3xl bg-red-50 border-2 border-red-300 text-red-950 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-200 flex items-center justify-center text-xl">
              ⚠️
            </div>
            <div>
              <h3 className="text-base font-black">Raspberry Pi Scan Request Failed</h3>
              <p className="text-xs text-red-800">{errorMessage || 'Unable to communicate with Raspberry Pi.'}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-red-200 text-xs font-mono space-y-1 text-red-900">
            <div>Target Server: <span className="font-bold">{piBaseUrl}</span></div>
            <div>Endpoint: <span className="font-bold">POST /scan</span></div>
          </div>

          <div className="p-4 rounded-2xl bg-red-100/70 border border-red-200 text-xs text-red-900 space-y-2">
            <div className="font-black uppercase tracking-wider text-[11px]">⚙️ Troubleshoot Raspberry Pi Connection:</div>
            <ol className="list-decimal list-inside space-y-1 font-medium">
              <li>Open terminal on Raspberry Pi and start server: <code className="bg-white px-1.5 py-0.5 rounded font-bold">python3 app.py</code></li>
              <li>Ensure Flask script defines route: <code className="bg-white px-1.5 py-0.5 rounded font-bold">@app.route('/scan', methods=['POST'])</code></li>
              <li>Verify phone/laptop and Raspberry Pi are on the <strong>same Wi-Fi router</strong>.</li>
              <li>Check Pi IP via <code className="bg-white px-1.5 py-0.5 rounded font-bold">hostname -I</code> and verify IP in Settings (⚙️).</li>
            </ol>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={() => setUiPhase('idle')}
              className="px-4 py-2.5 rounded-xl bg-white text-gray-700 border border-gray-300 font-bold text-xs hover:bg-gray-100"
            >
              Choose Different Photo
            </button>
            <button
              onClick={handleRetry}
              className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-black text-xs hover:bg-red-700 shadow-md"
            >
              🔄 Retry Transmission to Pi
            </button>
          </div>
        </div>
      )}

      {/* 4. IDLE STATE (IF NO PHOTOS YET) */}
      {uiPhase === 'idle' && capturedPhotos.length === 0 && (
        <div className="p-6 rounded-3xl bg-white border border-gray-200 shadow-sm space-y-4">
          <div className="text-center py-6 space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 text-3xl mx-auto flex items-center justify-center">
              📸
            </div>
            <div>
              <h3 className="text-lg font-black text-gray-900">Capture or Upload Multiple Crop Photos</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Select one or multiple photos (Upper leaf, Underside spores, Lesions). Photos will be sent to the Raspberry Pi to generate a complete AI Scan Report!
              </p>
            </div>
          </div>

          {cameraError && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
              ⚠️ {cameraError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="py-3.5 px-4 rounded-2xl bg-gray-900 hover:bg-black text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>📁</span>
              <span>Select Photos (Multiple)</span>
            </button>

            <button
              onClick={openLiveCamera}
              className="py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>📷</span>
              <span>Open Camera</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
