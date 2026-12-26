import type { CropType } from '../data/types';

export interface ScanRecord {
  id: string;
  timestamp: string; // ISO date string
  cropType: CropType;
  cropName: string;
  diseaseName: string;
  severity: 'HIGH' | 'LOW' | 'HEALTHY';
  remedy: string;
  confidence: number;
  imageUrl?: string;
}

const HISTORY_KEY = 'sfa_leaf_scan_history';
const SIX_MONTHS_MS = 180 * 24 * 60 * 60 * 1000; // 180 days in milliseconds

export function getScanHistory(): ScanRecord[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];

    const records: ScanRecord[] = JSON.parse(raw);
    const now = Date.now();

    // 6-Month Auto-Purge Filter: keep only records younger than 180 days
    const validRecords = records.filter(r => {
      const recordTime = new Date(r.timestamp).getTime();
      return (now - recordTime) < SIX_MONTHS_MS;
    });

    // If records were purged, update localStorage
    if (validRecords.length !== records.length) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(validRecords));
    }

    return validRecords;
  } catch (err) {
    console.warn('Error reading scan history:', err);
    return [];
  }
}

export function saveScanRecord(record: Omit<ScanRecord, 'id' | 'timestamp'>): ScanRecord {
  const newRecord: ScanRecord = {
    ...record,
    id: `scan-${Date.now()}`,
    timestamp: new Date().toISOString(),
  };

  try {
    const history = getScanHistory();
    // Keep newest 20 records and only keep heavy image thumbnails on the newest 5
    const updated = [newRecord, ...history].slice(0, 20).map((item, idx) =>
      idx < 5 ? item : { ...item, imageUrl: undefined }
    );
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {
      // If still over quota, strip thumbnails from all items and save metadata cleanly
      const compact = updated.map(item => ({ ...item, imageUrl: undefined }));
      localStorage.setItem(HISTORY_KEY, JSON.stringify(compact));
    }
  } catch (err) {
    console.warn('Error saving scan record:', err);
  }

  return newRecord;
}

export function deleteScanRecord(id: string): ScanRecord[] {
  try {
    const history = getScanHistory();
    const updated = history.filter(r => r.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('Error deleting scan record:', err);
    return [];
  }
}

export function clearAllScanHistory(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(HISTORY_KEY);
  }
}
