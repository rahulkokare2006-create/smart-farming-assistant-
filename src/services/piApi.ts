import { getPiBaseUrl } from '../config/api';

export interface HealthResponse {
  status: 'ok' | 'healthy' | string;
  device?: string;
  timestamp?: string;
}

export interface SensorDataResponse {
  timestamp?: string;
  temperature?: number | null;
  humidity?: number | null;
  soil_moisture?: number | null;
  rain?: boolean | null;
  wetness_risk?: number | null;
  dsv?: number | null;
  accumulated_dsv?: number | null;
  raw?: Record<string, any>;
}

export interface ScanResultResponse {
  scan_id: string;
  timestamp?: string;
  crop?: string;
  disease?: string;
  risk?: number | null;
  confidence?: number | null;
  temperature?: number | null;
  humidity?: number | null;
  soil_moisture?: number | null;
  rain?: boolean | null;
  recommendation?: string;
  organic_remedy?: string;
  severity?: 'HIGH' | 'LOW' | 'HEALTHY' | string;
  raw?: Record<string, any>;
}

export interface ApiCallRecord {
  endpoint: string;
  method: string;
  status: number | string;
  time: Date;
  durationMs: number;
}

export class PiApiError extends Error {
  statusCode?: number;
  isTimeout: boolean;

  constructor(message: string, statusCode?: number, isTimeout = false) {
    super(message);
    this.name = 'PiApiError';
    this.statusCode = statusCode;
    this.isTimeout = isTimeout;
  }
}

/**
 * Perform a fetch request with timeout support and error mapping.
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(id);
    return response;
  } catch (err: any) {
    clearTimeout(id);
    if (err.name === 'AbortError') {
      throw new PiApiError(
        'Raspberry Pi did not respond.',
        undefined,
        true
      );
    }
    throw new PiApiError(
      'Cannot reach Raspberry Pi. Check Wi-Fi.'
    );
  }
}

/**
 * Health check endpoint: GET /health
 */
export async function checkPiHealth(customBaseUrl?: string): Promise<HealthResponse> {
  const baseUrl = customBaseUrl || getPiBaseUrl();
  const url = `${baseUrl}/health`;

  const response = await fetchWithTimeout(url, { method: 'GET' }, 5000);

  if (!response.ok) {
    const errorMsg = response.status === 500
      ? 'Raspberry Pi processing error. Please try again.'
      : response.status === 404
      ? 'Health endpoint GET /health not found on Raspberry Pi (HTTP 404).'
      : `Health check failed with status ${response.status}`;

    throw new PiApiError(errorMsg, response.status);
  }

  const data = await response.json();
  return data as HealthResponse;
}

/**
 * Fetch latest sensor data: GET /latest
 */
export async function getLatestData(): Promise<SensorDataResponse> {
  const baseUrl = getPiBaseUrl();
  const url = `${baseUrl}/latest`;

  const response = await fetchWithTimeout(url, { method: 'GET' }, 8000);

  if (!response.ok) {
    const errorMsg = response.status === 500
      ? 'Raspberry Pi processing error. Please try again.'
      : `Failed to fetch latest sensor data (HTTP ${response.status})`;

    throw new PiApiError(errorMsg, response.status);
  }

  const data = await response.json();
  return data as SensorDataResponse;
}

/**
 * Upload crop photo for OpenCV & AI scanning: POST /scan
 */
export async function scanCropImage(imageFile: File | Blob): Promise<ScanResultResponse> {
  const baseUrl = getPiBaseUrl();
  const url = `${baseUrl}/scan`;

  const formData = new FormData();
  const fileName = imageFile instanceof File ? imageFile.name : 'crop_scan.jpg';
  formData.append('image', imageFile, fileName);

  const response = await fetchWithTimeout(
    url,
    {
      method: 'POST',
      body: formData,
    },
    30000
  );

  if (!response.ok) {
    let errorDetail = response.status === 500 
      ? 'Raspberry Pi processing error. Please try again.' 
      : `Scan failed (HTTP ${response.status})`;

    try {
      const errJson = await response.json();
      if (errJson.error || errJson.message) {
        errorDetail = errJson.error || errJson.message;
      }
    } catch {}
    throw new PiApiError(errorDetail, response.status);
  }

  const data = await response.json();
  return data as ScanResultResponse;
}

/**
 * Fetch detailed scan result by ID: GET /scan/{scan_id}
 */
export async function getScanResult(scanId: string): Promise<ScanResultResponse> {
  const baseUrl = getPiBaseUrl();
  const url = `${baseUrl}/scan/${encodeURIComponent(scanId)}`;

  const response = await fetchWithTimeout(url, { method: 'GET' }, 8000);

  if (!response.ok) {
    throw new PiApiError(
      `Failed to fetch scan result for ID ${scanId} (HTTP ${response.status})`,
      response.status
    );
  }

  const data = await response.json();
  return data as ScanResultResponse;
}
