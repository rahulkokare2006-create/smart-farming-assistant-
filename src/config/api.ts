// Central API Configuration for Raspberry Pi Backend

const STORAGE_KEY = 'sfa_pi_base_url';
export const DEFAULT_PI_IP = '10.105.41.218';
export const DEFAULT_PI_PORT = '5001';
export const DEFAULT_PI_BASE_URL = `http://${DEFAULT_PI_IP}:${DEFAULT_PI_PORT}`;

/**
 * Normalizes input string (IP or full URL) into valid http(s) URL without trailing slash.
 */
export function normalizePiUrl(input: string): string {
  let cleaned = input.trim();
  if (!cleaned) {
    cleaned = DEFAULT_PI_BASE_URL;
  }
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    // If user provided just IP address like 192.168.1.50 or 192.168.1.50:5000
    if (cleaned.includes(':')) {
      cleaned = `http://${cleaned}`;
    } else {
      cleaned = `http://${cleaned}:${DEFAULT_PI_PORT}`;
    }
  }
  return cleaned.replace(/\/+$/, '');
}

/**
 * Retrieve current Raspberry Pi API Base URL from localStorage or default.
 */
export function getPiBaseUrl(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      if (saved.includes('192.168.1.50') || saved.includes('192.168.40.222') || saved.includes(':5001')) {
        localStorage.setItem(STORAGE_KEY, DEFAULT_PI_BASE_URL);
        return DEFAULT_PI_BASE_URL;
      }
      return normalizePiUrl(saved);
    }
  } catch (err) {
    console.warn('Failed to read Pi base URL from localStorage', err);
  }
  return DEFAULT_PI_BASE_URL;
}

/**
 * Update and store configured Raspberry Pi API Base URL.
 */
export function setPiBaseUrl(urlOrIp: string): string {
  const normalized = normalizePiUrl(urlOrIp);
  try {
    localStorage.setItem(STORAGE_KEY, normalized);
  } catch (err) {
    console.warn('Failed to save Pi base URL to localStorage', err);
  }
  return normalized;
}

/**
 * Extract display hostname/IP from configured URL.
 */
export function getPiHost(url?: string): string {
  const target = url || getPiBaseUrl();
  try {
    const parsed = new URL(target);
    return parsed.hostname;
  } catch {
    return target;
  }
}
