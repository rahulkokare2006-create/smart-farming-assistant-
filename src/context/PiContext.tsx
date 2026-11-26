import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  getPiBaseUrl,
  setPiBaseUrl,
  getPiHost,
  DEFAULT_PI_IP,
} from '../config/api';
import {
  checkPiHealth,
  getLatestData,
  scanCropImage,
  HealthResponse,
  SensorDataResponse,
  ScanResultResponse,
  ApiCallRecord,
  PiApiError,
} from '../services/piApi';
import { fetchLiveInternetRainData, type LiveWeatherData } from '../services/weatherApi';

export type ConnectionStatus = 'connected' | 'disconnected' | 'connecting';
export type ScanUiState = 'IDLE' | 'IMAGE_SELECTED' | 'UPLOADING' | 'PROCESSING' | 'SUCCESS' | 'ERROR';

interface PiContextValue {
  connectionStatus: ConnectionStatus;
  piBaseUrl: string;
  piHost: string;
  lastChecked: Date | null;
  latestSensors: SensorDataResponse | null;
  lastSensorUpdate: Date | null;
  healthInfo: HealthResponse | null;
  lastScanResult: ScanResultResponse | null;
  lastScanUpdate: Date | null;
  scanState: ScanUiState;
  scanError: string | null;
  lastError: string | null;
  lastApiCall: ApiCallRecord | null;
  userLocation: { lat: number; lng: number; name: string };
  
  // Actions
  updatePiUrl: (urlOrIp: string) => void;
  testConnection: (customUrl?: string) => Promise<{ success: boolean; message: string }>;
  refreshSensors: () => Promise<void>;
  performScan: (imageFile: File | Blob) => Promise<ScanResultResponse>;
  resetScanState: () => void;
  updateUserLocation: (lat: number, lng: number, name: string) => void;
}

const PiContext = createContext<PiContextValue | null>(null);

export const PiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [piBaseUrlState, setPiBaseUrlState] = useState<string>(getPiBaseUrl());
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [healthInfo, setHealthInfo] = useState<HealthResponse | null>(null);
  const [latestSensors, setLatestSensors] = useState<SensorDataResponse | null>(null);
  const [lastSensorUpdate, setLastSensorUpdate] = useState<Date | null>(null);
  
  const [lastScanResult, setLastScanResult] = useState<ScanResultResponse | null>(null);
  const [lastScanUpdate, setLastScanUpdate] = useState<Date | null>(null);
  const [scanState, setScanState] = useState<ScanUiState>('IDLE');
  const [scanError, setScanError] = useState<string | null>(null);
  
  const [lastError, setLastError] = useState<string | null>(null);
  const [lastApiCall, setLastApiCall] = useState<ApiCallRecord | null>(null);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; name: string }>(() => {
    try {
      const saved = localStorage.getItem('sfa_selected_location');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.lat && parsed?.lng) {
          return { lat: parsed.lat, lng: parsed.lng, name: parsed.name || 'Belagavi, Karnataka' };
        }
      }
    } catch {}
    return {
      lat: 15.8560,
      lng: 74.5777,
      name: 'Belagavi, Karnataka',
    };
  });
  const userLocationRef = useRef(userLocation);
  userLocationRef.current = userLocation;

  const updateUserLocation = useCallback((lat: number, lng: number, name: string) => {
    setUserLocation({ lat, lng, name });
  }, []);

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const recordApiCall = (endpoint: string, method: string, status: number | string, startTime: number) => {
    const durationMs = Date.now() - startTime;
    setLastApiCall({
      endpoint,
      method,
      status,
      time: new Date(),
      durationMs,
    });
  };

  /**
   * Health Check & Sensor Polling Cycle
   */
  const pollHealthAndSensors = useCallback(async () => {
    const startTime = Date.now();
    try {
      // 1. Health check
      const health = await checkPiHealth();
      recordApiCall('/health', 'GET', 200, startTime);

      if (!isMounted.current) return;

      setHealthInfo(health);
      setConnectionStatus('connected');
      setLastChecked(new Date());
      setLastError(null);

      // 2. Sensor check & Internet Weather / Rain Prediction API
      const sensorStartTime = Date.now();
      try {
        const sensors = await getLatestData();
        recordApiCall('/latest', 'GET', 200, sensorStartTime);

        // Fetch real-time Internet Rain & Weather prediction from Open-Meteo API for user's exact location
        const loc = userLocationRef.current;
        const internetWeather = await fetchLiveInternetRainData(loc.lat, loc.lng, loc.name);

        if (isMounted.current) {
          // If Raspberry Pi has no physical rain sensor (returns null/undefined), populate from live Internet Weather API
          const mergedSensors: SensorDataResponse = {
            ...sensors,
            rain: sensors.rain ?? internetWeather.isRaining,
            raw: {
              ...(sensors.raw || {}),
              internetWeather,
              rainProbability6h: internetWeather.rainProbability6h,
              nextRainWindow: internetWeather.nextRainWindow,
            }
          };

          setLatestSensors(mergedSensors);
          setLastSensorUpdate(new Date());
        }
      } catch (err: any) {
        recordApiCall('/latest', 'GET', err.statusCode || 'ERR', sensorStartTime);
        console.warn('Sensor data fetch failed:', err);
      }
    } catch (err: any) {
      recordApiCall('/health', 'GET', err.statusCode || 'OFFLINE', startTime);
      if (isMounted.current) {
        setConnectionStatus('disconnected');
        setLastChecked(new Date());
        setLastError(err.message || 'Raspberry Pi is offline. Check Wi-Fi connection.');
      }
    }
  }, []);

  // Initial check & 6-second polling interval
  useEffect(() => {
    pollHealthAndSensors();
    const timer = setInterval(() => {
      pollHealthAndSensors();
    }, 6000);

    return () => clearInterval(timer);
  }, [pollHealthAndSensors, piBaseUrlState]);

  /**
   * Update Pi Base URL
   */
  const updatePiUrl = (urlOrIp: string) => {
    const newUrl = setPiBaseUrl(urlOrIp);
    setPiBaseUrlState(newUrl);
    setConnectionStatus('connecting');
    setLastError(null);
  };

  /**
   * Test explicit connection (e.g. from Settings panel)
   */
  const testConnection = async (customUrl?: string): Promise<{ success: boolean; message: string }> => {
    const targetUrl = customUrl || piBaseUrlState;
    const startTime = Date.now();
    try {
      const res = await checkPiHealth(targetUrl);
      recordApiCall('/health (test)', 'GET', 200, startTime);
      setConnectionStatus('connected');
      setLastChecked(new Date());
      setHealthInfo(res);
      setLastError(null);
      return {
        success: true,
        message: `✓ Raspberry Pi reachable at ${getPiHost(targetUrl)} (Device: ${res.device || 'Raspberry Pi'})`,
      };
    } catch (err: any) {
      recordApiCall('/health (test)', 'GET', err.statusCode || 'ERR', startTime);
      setConnectionStatus('disconnected');
      setLastError(err.message);
      return {
        success: false,
        message: `✕ Raspberry Pi unreachable: ${err.message}`,
      };
    }
  };

  /**
   * Force refresh sensors
   */
  const refreshSensors = async () => {
    const startTime = Date.now();
    try {
      const data = await getLatestData();
      recordApiCall('/latest (manual)', 'GET', 200, startTime);
      setLatestSensors(data);
      setLastSensorUpdate(new Date());
    } catch (err: any) {
      recordApiCall('/latest (manual)', 'GET', err.statusCode || 'ERR', startTime);
      throw err;
    }
  };

  /**
   * Execute real Crop Image Scan via POST /scan
   */
  const performScan = async (imageFile: File | Blob): Promise<ScanResultResponse> => {
    setScanState('UPLOADING');
    setScanError(null);
    const startTime = Date.now();

    try {
      // Small state shift so user sees "UPLOADING" -> "PROCESSING"
      setTimeout(() => {
        if (isMounted.current) setScanState('PROCESSING');
      }, 700);

      const result = await scanCropImage(imageFile);
      recordApiCall('/scan', 'POST', 200, startTime);

      if (isMounted.current) {
        setLastScanResult(result);
        setLastScanUpdate(new Date());
        setScanState('SUCCESS');
        setScanError(null);

        // If scan result contains updated sensor reading, sync it
        if (result.temperature !== undefined || result.humidity !== undefined || result.soil_moisture !== undefined) {
          setLatestSensors(prev => ({
            ...prev,
            timestamp: result.timestamp || new Date().toISOString(),
            temperature: result.temperature ?? prev?.temperature,
            humidity: result.humidity ?? prev?.humidity,
            soil_moisture: result.soil_moisture ?? prev?.soil_moisture,
            rain: result.rain ?? prev?.rain,
          }));
          setLastSensorUpdate(new Date());
        }
      }
      return result;
    } catch (err: any) {
      recordApiCall('/scan', 'POST', err.statusCode || 'ERR', startTime);
      const errMsg = err.message || 'Scan request failed. Please try again.';
      if (isMounted.current) {
        setScanState('ERROR');
        setScanError(errMsg);
      }
      throw err;
    }
  };

  const resetScanState = () => {
    setScanState('IDLE');
    setScanError(null);
  };

  return (
    <PiContext.Provider
      value={{
        connectionStatus,
        piBaseUrl: piBaseUrlState,
        piHost: getPiHost(piBaseUrlState),
        lastChecked,
        latestSensors,
        lastSensorUpdate,
        healthInfo,
        lastScanResult,
        lastScanUpdate,
        scanState,
        scanError,
        lastError,
        lastApiCall,
        userLocation,
        updatePiUrl,
        testConnection,
        refreshSensors,
        performScan,
        resetScanState,
        updateUserLocation,
      }}
    >
      {children}
    </PiContext.Provider>
  );
};

export function usePi(): PiContextValue {
  const ctx = useContext(PiContext);
  if (!ctx) {
    throw new Error('usePi must be used within a PiProvider');
  }
  return ctx;
}
