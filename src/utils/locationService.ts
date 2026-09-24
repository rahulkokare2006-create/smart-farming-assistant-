import type { Language } from '../data/types';
import { POPULAR_LOCATIONS, detectLanguageFromLocation } from '../data/translations';

/**
 * Calculate Haversine distance in KM between 2 lat/lng points
 */
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Reverse geocode latitude and longitude to real District & State name
 */
export async function reverseGeocodeCoords(
  lat: number,
  lng: number
): Promise<{ name: string; lang: Language }> {
  try {
    // 1. Fetch real-time Reverse Geocode from BigDataCloud (Free, CORS-friendly API)
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || '';
      const district = data.localityInfo?.administrative?.find((a: any) => a.order === 4 || a.order === 3)?.name || '';
      const state = data.principalSubdivision || data.countryName || '';

      const mainPlace = city || district;
      const locationParts = [mainPlace, state].filter(Boolean);

      if (locationParts.length > 0) {
        const placeName = locationParts.join(', ');
        const detectedLang = detectLanguageFromLocation(placeName, lat, lng);
        return { name: placeName, lang: detectedLang };
      }
    }
  } catch (e) {
    console.warn('Reverse geocoding lookup fallback to distance matching:', e);
  }

  // 2. Fallback: Find closest Indian district from POPULAR_LOCATIONS
  let minDistance = Infinity;
  let closestLoc = POPULAR_LOCATIONS[0];

  for (const loc of POPULAR_LOCATIONS) {
    const dist = getDistanceKm(lat, lng, loc.lat, loc.lng);
    if (dist < minDistance) {
      minDistance = dist;
      closestLoc = loc;
    }
  }

  // If within 150km of a known district, use that district name
  if (minDistance < 150) {
    return {
      name: closestLoc.name,
      lang: closestLoc.lang || detectLanguageFromLocation(closestLoc.name, lat, lng),
    };
  }

  const fallbackName = `Farm Location (${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E)`;
  return {
    name: fallbackName,
    lang: detectLanguageFromLocation(fallbackName, lat, lng),
  };
}
