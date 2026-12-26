import type { CropType, DiseaseRiskData, IrrigationData, NodeData, SensorData, VisionResult } from '../data/types';

export interface RpiLatestScan {
  id: string;
  timestamp: string;
  cropType: CropType;
  isHealthy: boolean;
  isBlurry: boolean;
  leafDetected?: boolean;
  visionResult: VisionResult;
  diseaseName: string;
  confidence: number;
  severity: 'HIGH' | 'LOW' | 'HEALTHY';
  sharpnessScore: number;
  imageDataUrl?: string | null;
  combinedMessage?: string;
  source?: string;
  logs?: string[];
}

export interface RpiStatusResponse {
  connected: boolean;
  sensors: SensorData;
  nodes: NodeData[];
  risk: DiseaseRiskData;
  irrigation: IrrigationData;
  pumpRunning: boolean;
  pumpRemainingSeconds: number;
  piCameraAvailable: boolean;
  autoScanEnabled?: boolean;
  autoScanIntervalSec?: number;
  latestScan?: RpiLatestScan | null;
}

export interface RpiScanResponse {
  ok: boolean;
  isHealthy: boolean;
  isBlurry: boolean;
  visionResult: VisionResult;
  diseaseName: string;
  confidence: number;
  severity: 'HIGH' | 'LOW' | 'HEALTHY';
  sharpnessScore: number;
  imageDataUrl?: string;
  logs: string[];
}

export interface RpiHealthResponse {
  ok: boolean;
  device: string;
  piCamera: boolean;
  soilSensorMode?: string;
  soilMoisture: number;
  temperature: number;
  humidity: number;
  pumpRunning: boolean;
  autoScanEnabled?: boolean;
}

/**
 * Normalizes a user-entered Raspberry Pi host (e.g. "192.168.1.100", "raspberrypi.local",
 * or "http://192.168.1.100:8000") into a base HTTP URL pointing to port 8000 by default.
 */
export function normalizeHubUrl(hubAddress?: string): string {
  // If the website is being served directly from the Raspberry Pi on port 8000, use same origin by default
  if (
    typeof window !== 'undefined' &&
    window.location.port === '8000' &&
    (!hubAddress || hubAddress.trim() === '192.168.1.100')
  ) {
    return window.location.origin;
  }
  let raw = (hubAddress || '192.168.1.100').trim().replace(/\/+$/, '');
  if (!raw.startsWith('http://') && !raw.startsWith('https://')) {
    raw = `http://${raw}`;
  }
  try {
    const parsed = new URL(raw);
    if (!parsed.port) {
      parsed.port = '8000';
    }
    return parsed.origin;
  } catch {
    return 'http://192.168.1.100:8000';
  }
}

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 4000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function testRpiConnection(hubAddress: string): Promise<RpiHealthResponse> {
  const baseUrl = normalizeHubUrl(hubAddress);
  const res = await fetchWithTimeout(`${baseUrl}/api/health`, { method: 'GET' }, 3500);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return await res.json();
}

export async function fetchRpiStatus(hubAddress: string): Promise<RpiStatusResponse> {
  const baseUrl = normalizeHubUrl(hubAddress);
  const res = await fetchWithTimeout(`${baseUrl}/api/status`, { method: 'GET' }, 3500);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();

  const parseDate = (v: unknown) => (v ? new Date(String(v)) : new Date());

  return {
    connected: true,
    sensors: {
      temperature: Number(data.sensors?.temperature ?? -99),
      humidity: Number(data.sensors?.humidity ?? -99),
      soilMoisture: Number(data.sensors?.soilMoisture ?? -1),
      rain: Boolean(data.sensors?.rain ?? false),
      wetnessRisk: Number(data.sensors?.wetnessRisk ?? 0),
      timestamp: parseDate(data.sensors?.timestamp),
      weatherApi: data.sensors?.weatherApi,
      rainForecast: data.sensors?.rainForecast,
    },
    nodes: Array.isArray(data.nodes)
      ? data.nodes.map((n: any) => ({
          ...n,
          lastSeen: parseDate(n.lastSeen),
        }))
      : [],
    risk: {
      tier: data.risk?.tier || 'LOW',
      wetnessHours: Number(data.risk?.wetnessHours ?? 0),
      meanTemp: Number(data.risk?.meanTemp ?? 26),
      dsv: Number(data.risk?.dsv ?? 0),
      accumulatedDsv: Number(data.risk?.accumulatedDsv ?? 0),
      timestamp: parseDate(data.risk?.timestamp),
    },
    irrigation: {
      status: data.irrigation?.status || 'sufficient',
      reason: String(data.irrigation?.reason || ''),
      hoursBelow: Number(data.irrigation?.hoursBelow ?? 0),
      soilThreshold: Number(data.irrigation?.soilThreshold ?? 35),
    },
    pumpRunning: Boolean(data.pumpRunning),
    pumpRemainingSeconds: Number(data.pumpRemainingSeconds ?? 0),
    piCameraAvailable: Boolean(data.piCameraAvailable ?? true),
    autoScanEnabled: Boolean(data.autoScanEnabled ?? false),
    autoScanIntervalSec: Number(data.autoScanIntervalSec ?? 30),
    latestScan: data.latestScan || null,
  };
}

export async function toggleRpiAutoScan(
  hubAddress: string,
  enabled: boolean,
  intervalSec = 30
): Promise<{ ok: boolean; autoScanEnabled: boolean; autoScanIntervalSec: number }> {
  const baseUrl = normalizeHubUrl(hubAddress);
  const res = await fetchWithTimeout(
    `${baseUrl}/api/auto-scan`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled, intervalSec }),
    },
    4000
  );
  if (!res.ok) {
    throw new Error(`Auto-Scan API HTTP ${res.status}`);
  }
  return await res.json();
}

export async function controlRpiPump(
  hubAddress: string,
  action: 'on' | 'off' | 'add_time',
  durationMinutes = 10
): Promise<{ ok: boolean; pumpRunning: boolean; pumpRemainingSeconds: number }> {
  const baseUrl = normalizeHubUrl(hubAddress);
  const res = await fetchWithTimeout(
    `${baseUrl}/api/pump`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, durationMinutes }),
    },
    4000
  );
  if (!res.ok) {
    throw new Error(`Pump API HTTP ${res.status}`);
  }
  return await res.json();
}

export async function captureFromPiCamera(hubAddress: string, cropType: CropType): Promise<RpiScanResponse> {
  const baseUrl = normalizeHubUrl(hubAddress);
  const res = await fetchWithTimeout(
    `${baseUrl}/api/camera/capture`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cropType }),
    },
    12000
  );
  if (!res.ok) {
    throw new Error(`Pi Camera API HTTP ${res.status}`);
  }
  return await res.json();
}

export async function analyzeLeafOnRpi(
  hubAddress: string,
  cropType: CropType,
  imageDataUrls: string[]
): Promise<RpiScanResponse> {
  const baseUrl = normalizeHubUrl(hubAddress);
  const res = await fetchWithTimeout(
    `${baseUrl}/api/scan`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cropType, images: imageDataUrls }),
    },
    15000
  );
  if (!res.ok) {
    throw new Error(`RPi Scan API HTTP ${res.status}`);
  }
  return await res.json();
}
