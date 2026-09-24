import type { WeatherComparison, RainForecastData } from '../data/types';

export interface LiveWeatherData {
  isRaining: boolean;
  rainProbability6h: number;
  nextRainWindow: string;
  barometerTrend: 'falling' | 'stable' | 'rising';
  apiTemp: number;
  apiHumidity: number;
  locationName: string;
  precipitationMm: number;
  weatherCode: number;
  conditionText: string;
  conditionEmoji: string;
  lat: number;
  lon: number;
}

export function getWmoWeatherDescription(code: number): { text: string; emoji: string } {
  switch (code) {
    case 0:
      return { text: 'Clear Sky / Sunny', emoji: '☀️' };
    case 1:
      return { text: 'Mainly Clear', emoji: '🌤️' };
    case 2:
      return { text: 'Partly Cloudy', emoji: '⛅' };
    case 3:
      return { text: 'Overcast Skies', emoji: '☁️' };
    case 45:
    case 48:
      return { text: 'Fog / Misty Atmosphere', emoji: '🌫️' };
    case 51:
    case 53:
    case 55:
      return { text: 'Light Drizzle', emoji: '🌦️' };
    case 56:
    case 57:
      return { text: 'Freezing Drizzle', emoji: '🌧️' };
    case 61:
      return { text: 'Slight Rain Showers', emoji: '🌧️' };
    case 63:
      return { text: 'Moderate Rainfall', emoji: '🌧️' };
    case 65:
      return { text: 'Heavy Rainfall', emoji: '⛈️' };
    case 66:
    case 67:
      return { text: 'Freezing Rain', emoji: '🌧️' };
    case 71:
    case 73:
    case 75:
      return { text: 'Snow Fall', emoji: '❄️' };
    case 80:
    case 81:
      return { text: 'Rain Showers', emoji: '🌦️' };
    case 82:
      return { text: 'Violent Rain Showers', emoji: '⛈️' };
    case 95:
      return { text: 'Thunderstorm Warning', emoji: '🌩️' };
    case 96:
    case 99:
      return { text: 'Thunderstorm with Hail', emoji: '⛈️' };
    default:
      return { text: 'Clear / Fair Weather', emoji: '☀️' };
  }
}

/**
 * Open-Meteo Free Public Weather & Rain Forecast API
 * No API key required. Supports live global lat/lon querying for any farm location.
 */
export async function fetchLiveInternetRainData(
  lat: number = 18.5204,
  lon: number = 73.8567,
  locationName: string = 'Pune District Meteorological Station'
): Promise<LiveWeatherData> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,surface_pressure&hourly=precipitation_probability,rain&forecast_days=2&timezone=auto`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather API returned status ${response.status}`);
    }

    const data = await response.json();
    const current = data.current || {};
    const hourly = data.hourly || {};

    const apiTemp = current.temperature_2m !== undefined ? round(current.temperature_2m, 1) : 29.2;
    const apiHumidity = current.relative_humidity_2m !== undefined ? round(current.relative_humidity_2m, 0) : 68;
    const currentRainMm = current.rain !== undefined ? round(current.rain, 1) : 0;
    const isRaining = currentRainMm > 0 || (current.precipitation && current.precipitation > 0.1);

    // Calculate max rain probability in next 24 hours
    const rainProbs: number[] = hourly.precipitation_probability || [];
    const next24hProbs = rainProbs.slice(0, 24);
    const maxProb = next24hProbs.length > 0 ? Math.max(...next24hProbs) : 15;

    // Find peak rain hour
    let peakHourIndex = next24hProbs.indexOf(maxProb);
    let nextRainWindow = 'Next 24-48 hours (~15% probability)';

    if (maxProb > 40 && peakHourIndex >= 0) {
      const peakTime = new Date(Date.now() + peakHourIndex * 3600 * 1000);
      const timeStr = peakTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      nextRainWindow = `Rain Expected around ${timeStr} (${maxProb}% probability)`;
    } else if (maxProb <= 20) {
      nextRainWindow = `Clear skies / Low rain risk in next 24 hours (${maxProb}% chance)`;
    } else {
      nextRainWindow = `Moderate Cloudiness (${maxProb}% rain chance in 24h)`;
    }

    // Barometric pressure trend calculation
    const pressure = current.surface_pressure || 1012;
    const trend: 'falling' | 'stable' | 'rising' = pressure < 1008 ? 'falling' : pressure > 1016 ? 'rising' : 'stable';

    const wmoCode = current.weather_code !== undefined ? current.weather_code : 0;
    const { text: conditionText, emoji: conditionEmoji } = getWmoWeatherDescription(wmoCode);

    return {
      isRaining,
      rainProbability6h: maxProb,
      nextRainWindow,
      barometerTrend: trend,
      apiTemp,
      apiHumidity,
      locationName,
      precipitationMm: currentRainMm,
      weatherCode: wmoCode,
      conditionText,
      conditionEmoji,
      lat,
      lon,
    };
  } catch (error) {
    console.warn('Live Internet Weather API fetch failed for lat/lon:', lat, lon, error);
    return {
      isRaining: false,
      rainProbability6h: 15,
      nextRainWindow: 'Clear skies / Low rain risk in next 24 hours',
      barometerTrend: 'stable',
      apiTemp: 29.2,
      apiHumidity: 68,
      locationName: locationName || 'Regional Meteorological Station (Open-Meteo API)',
      precipitationMm: 0,
      weatherCode: 0,
      conditionText: 'Clear Sky / Sunny',
      conditionEmoji: '☀️',
      lat,
      lon,
    };
  }
}

function round(val: number, decimals: number): number {
  return Number(Math.round(Number(val + 'e' + decimals)) + 'e-' + decimals);
}
