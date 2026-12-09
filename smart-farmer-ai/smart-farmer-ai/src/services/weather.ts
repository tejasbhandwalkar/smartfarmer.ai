import { WeatherData } from '../types';

export interface MaharashtraDistrictCoord {
  name: string;
  labelMr: string;
  labelHi: string;
  lat: number;
  lon: number;
}

export const MAHARASHTRA_DISTRICTS: MaharashtraDistrictCoord[] = [
  { name: 'Baramati / Pune', labelMr: 'बारामती / पुणे', labelHi: 'बारामती / पुणे', lat: 18.15, lon: 74.58 },
  { name: 'Nashik / Lasalgaon', labelMr: 'नाशिक / लासलगाव', labelHi: 'नासिक / लासलगांव', lat: 20.14, lon: 74.24 },
  { name: 'Solapur', labelMr: 'सोलापूर', labelHi: 'सोलापुर', lat: 17.66, lon: 75.91 },
  { name: 'Satara', labelMr: 'सातारा', labelHi: 'सातारा', lat: 17.69, lon: 74.0 },
  { name: 'Kolhapur', labelMr: 'कोल्हापूर', labelHi: 'कोल्हापुर', lat: 16.7, lon: 74.24 },
  { name: 'Ahmednagar', labelMr: 'अहिल्यानगर', labelHi: 'अहिल्यानगर', lat: 19.09, lon: 74.74 },
  { name: 'Latur', labelMr: 'लातूर', labelHi: 'लातूर', lat: 18.4, lon: 76.56 },
  { name: 'Nagpur', labelMr: 'नागपूर', labelHi: 'नागपुर', lat: 21.15, lon: 79.09 },
];

export const fetchFarmWeather = async (
  latitude: number = 18.15,
  longitude: number = 74.58,
  locationName: string = 'बारामती / पुणे शेती परिसर'
): Promise<WeatherData> => {
  try {
    // Prefer server-side /api/weather endpoint, fallback to direct Open-Meteo
    let data: any = null;
    try {
      const apiRes = await fetch(
        `/api/weather?lat=${latitude}&lon=${longitude}&location=${encodeURIComponent(locationName)}`
      );
      if (apiRes.ok) {
        const json = await apiRes.json();
        if (json.isLive && json.current && json.daily) {
          data = json;
        }
      }
    } catch {
      // Fallback to direct Open-Meteo below
    }

    if (!data) {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Weather API HTTP ${res.status}`);
      data = await res.json();
    }

    const current = data.current;
    const daily = data.daily;

    const weatherCodeNames: Record<number, string> = {
      0: 'निरभ्र आकाश (Clear Sky)',
      1: 'मुख्यतः निरभ्र (Mainly Clear)',
      2: 'काहीसे ढगाळ (Partly Cloudy)',
      3: 'पूर्ण ढगाळ (Overcast)',
      45: 'धुक्याची शक्यता (Foggy)',
      51: 'हलकी रिमझिम पाऊस (Light Drizzle)',
      61: 'हलका पाऊस (Slight Rain)',
      63: 'मध्यम पाऊस (Moderate Rain)',
      65: 'मुसळधार पाऊस (Heavy Rain)',
      80: 'पावसाच्या जोरदार सरी (Rain Showers)',
      95: 'वादळी वाऱ्यासह पाऊस (Thunderstorm)',
    };

    const daysOfWeek = ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

    const forecast = daily.time.map((dateStr: string, idx: number) => {
      const d = new Date(dateStr);
      const dayName = daysOfWeek[d.getDay()];
      const code = daily.weather_code[idx];
      let icon = '☀️';
      if (code >= 51 && code <= 65) icon = '🌧️';
      else if (code >= 80) icon = '⛈️';
      else if (code === 2 || code === 3) icon = '⛅';
      else if (code === 45) icon = '🌫️';

      return {
        date: dateStr,
        dayName,
        maxTemp: Math.round(daily.temperature_2m_max[idx]),
        minTemp: Math.round(daily.temperature_2m_min[idx]),
        rainProb: daily.precipitation_probability_max[idx] || 0,
        icon,
      };
    });

    const weatherResult: WeatherData = {
      temperature: Math.round(current.temperature_2m),
      humidity: Math.round(current.relative_humidity_2m),
      windSpeed: Math.round(current.wind_speed_10m),
      rainfallProbability: daily.precipitation_probability_max[0] || 0,
      weatherCode: current.weather_code,
      conditionText: weatherCodeNames[current.weather_code] || 'सामान्य हवामान',
      locationName,
      isLive: true,
      source: 'Open-Meteo Live Weather',
      forecast: forecast.slice(0, 7),
    };

    localStorage.setItem('sfm_last_weather', JSON.stringify(weatherResult));
    return weatherResult;
  } catch (err: unknown) {
    const reason = err instanceof Error ? err.message : 'Network unavailable';
    const cachedRaw = localStorage.getItem('sfm_last_weather');
    if (cachedRaw) {
      try {
        const cached = JSON.parse(cachedRaw) as WeatherData;
        return {
          ...cached,
          locationName,
          isLive: false,
          source: 'Cached Weather Snapshot (Offline)',
          unavailableReason: reason,
        };
      } catch {
        // ignore parse error
      }
    }

    return {
      temperature: 0,
      humidity: 0,
      windSpeed: 0,
      rainfallProbability: 0,
      weatherCode: -1,
      conditionText: 'Live weather unavailable (Offline / API unreachable)',
      locationName,
      isLive: false,
      source: 'Unavailable',
      unavailableReason: reason,
      forecast: [],
    };
  }
};
