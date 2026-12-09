import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CloudSun,
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  MapPin,
  Calendar,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { fetchFarmWeather, MAHARASHTRA_DISTRICTS } from '../services/weather';
import { WeatherData } from '../types';
import { pickLang } from '../utils/i18nHelpers';

export const WeatherPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const [selectedDistrictIdx, setSelectedDistrictIdx] = useState(0);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadWeather = async (idx = selectedDistrictIdx) => {
    const dist = MAHARASHTRA_DISTRICTS[idx] || MAHARASHTRA_DISTRICTS[0];
    setLoading(true);
    const label = lang === 'mr' ? dist.labelMr : lang === 'hi' ? dist.labelHi : dist.name;
    const data = await fetchFarmWeather(dist.lat, dist.lon, `${label}, Maharashtra`);
    setWeather(data);
    setLoading(false);
  };

  useEffect(() => {
    loadWeather(selectedDistrictIdx);
  }, [selectedDistrictIdx]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadWeather(selectedDistrictIdx);
    setRefreshing(false);
  };

  if (loading || !weather) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-emerald-800 text-xs font-semibold">{t('common.loading')}</p>
      </div>
    );
  }

  const isUnavailable = !weather.isLive && weather.weatherCode === -1;
  const hasRainAlert = weather.rainfallProbability >= 30;
  const hasHeatAlert = weather.temperature >= 33;

  return (
    <div className="space-y-6 pb-20">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <CloudSun className="w-6 h-6 text-emerald-700" />
            <span>{t('weather.title')}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{t('weather.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedDistrictIdx}
            onChange={e => setSelectedDistrictIdx(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800"
          >
            {MAHARASHTRA_DISTRICTS.map((d, idx) => (
              <option key={d.name} value={idx}>
                {lang === 'mr' ? d.labelMr : lang === 'hi' ? d.labelHi : d.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>
              {pickLang(lang, { mr: 'ताजी माहिती', hi: 'ताजा मौसम', en: 'Refresh' })}
            </span>
          </button>
        </div>
      </div>

      {/* Weather Source / Unavailability Notice */}
      {!weather.isLive && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-start space-x-3 text-xs text-amber-950">
          <WifiOff className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">
              {isUnavailable
                ? pickLang(lang, {
                    mr: 'थेट हवामान सेवा सध्या उपलब्ध नाही (Offline / Unreachable)',
                    hi: 'लाइव मौसम सेवा अभी उपलब्ध नहीं है',
                    en: 'Live weather information is currently unavailable',
                  })
                : pickLang(lang, {
                    mr: 'ऑफलाइन कॅश केलेली हवामान माहिती दाखवत आहे (थेट API उपलब्ध नाही)',
                    hi: 'ऑफलाइन सहेजा गया मौसम डेटा दिखाया जा रहा है',
                    en: 'Showing previously cached weather snapshot (Live API unreachable)',
                  })}
            </p>
            {weather.unavailableReason && (
              <p className="text-[11px] text-amber-800 mt-0.5">{weather.unavailableReason}</p>
            )}
          </div>
        </div>
      )}

      {!isUnavailable && (
        <>
          {/* Hero Current Weather Card */}
          <div className="bg-gradient-to-br from-blue-700 via-sky-800 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-sky-950/20 relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-sky-300" />
                    <span>{weather.locationName}</span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      weather.isLive
                        ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-300/30'
                        : 'bg-amber-400/20 text-amber-100 border border-amber-300/30'
                    }`}
                  >
                    {weather.source || 'Open-Meteo'}
                  </span>
                </div>

                <div className="flex items-center space-x-4 pt-1">
                  <span className="text-6xl sm:text-7xl font-black tracking-tight">
                    {weather.temperature}°C
                  </span>
                  <div className="space-y-1">
                    <span className="text-lg sm:text-xl font-bold block text-sky-100">
                      {weather.conditionText}
                    </span>
                    <span className="text-xs text-sky-200 block">
                      {pickLang(lang, {
                        mr: 'पाऊस शक्यता',
                        hi: 'बारिश की संभावना',
                        en: 'Rain probability',
                      })}
                      : <strong>{weather.rainfallProbability}%</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 text-center text-xs">
                <div>
                  <Droplets className="w-5 h-5 mx-auto text-sky-300 mb-1" />
                  <span className="text-[10px] text-sky-200 block">{t('weather.humidity')}</span>
                  <span className="font-bold text-sm block mt-0.5">{weather.humidity}%</span>
                </div>
                <div>
                  <Wind className="w-5 h-5 mx-auto text-sky-300 mb-1" />
                  <span className="text-[10px] text-sky-200 block">{t('weather.wind')}</span>
                  <span className="font-bold text-sm block mt-0.5">{weather.windSpeed} km/h</span>
                </div>
                <div>
                  <CloudRain className="w-5 h-5 mx-auto text-sky-300 mb-1" />
                  <span className="text-[10px] text-sky-200 block">{t('weather.rain_prob')}</span>
                  <span className="font-bold text-sm block mt-0.5">
                    {weather.rainfallProbability}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Irrigation & Crop Reminders */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>
                {pickLang(lang, {
                  mr: 'सिंचन सूचना आणि पीक सल्ला (Agro-Advisory)',
                  hi: 'सिंचाई सुझाव व फसल सलाह',
                  en: 'Irrigation Suggestions & Crop Reminders',
                })}
              </span>
            </h3>

            {hasRainAlert ? (
              <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl text-amber-950 text-xs sm:text-sm flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-amber-900">
                    {pickLang(lang, {
                      mr: `पाऊस शक्यता (${weather.rainfallProbability}%) — सिंचन व फवारणी थांबवा`,
                      hi: `बारिश की संभावना (${weather.rainfallProbability}%) — सिंचाई व छिड़काव रोकें`,
                      en: `Rain Alert (${weather.rainfallProbability}%) — Pause Irrigation & Spraying`,
                    })}
                  </span>
                  <p className="mt-0.5 leading-relaxed text-amber-900/90">{t('weather.alert_rain')}</p>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-950 text-xs sm:text-sm flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-emerald-900">{t('weather.alert_clear')}</span>
                  <p className="mt-0.5 leading-relaxed text-emerald-900/90">
                    {pickLang(lang, {
                      mr: 'कांदा फवारणी, गहू सिंचन आणि काढणीसाठी हवामान अनुकूल आहे.',
                      hi: 'प्याज छिड़काव, गेहूं सिंचाई और कटाई के लिए मौसम अनुकूल है।',
                      en: 'Suitable window for foliar spraying, drip/canal irrigation, and harvesting.',
                    })}
                  </p>
                </div>
              </div>
            )}

            {hasHeatAlert && (
              <div className="p-4 bg-orange-50 border border-orange-300 rounded-2xl text-orange-950 text-xs sm:text-sm flex items-start space-x-3">
                <Thermometer className="w-5 h-5 text-orange-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-orange-900">{t('weather.alert_heat')}</span>
                  <p className="mt-0.5 leading-relaxed text-orange-900/90">
                    {pickLang(lang, {
                      mr: 'दुपारचे सिंचन टाळा; सकाळी ७ पूर्वी किंवा सायंकाळी ५ नंतर पंप चालवा.',
                      hi: 'दोपहर में सिंचाई न करें; सुबह या शाम को पंप चलाएं।',
                      en: 'Avoid midday watering; irrigate early morning or after 5 PM to reduce evaporation.',
                    })}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 7-Day Forecast Grid */}
          {weather.forecast.length > 0 && (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-emerald-700" />
                <span>{t('weather.forecast_7days')}</span>
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                {weather.forecast.map((f, i) => (
                  <div
                    key={f.date}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      i === 0
                        ? 'bg-emerald-50 border-emerald-300 shadow-sm'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-800 block">{f.dayName}</span>
                    <span className="text-[10px] text-slate-500 block">
                      {new Date(f.date).toLocaleDateString(
                        lang === 'en' ? 'en-IN' : 'mr-IN',
                        { day: 'numeric', month: 'short' }
                      )}
                    </span>
                    <div className="text-3xl my-2">{f.icon}</div>
                    <div className="text-xs font-black text-slate-900">
                      {f.maxTemp}° /{' '}
                      <span className="text-slate-500 font-semibold">{f.minTemp}°</span>
                    </div>
                    <div className="mt-1 text-[10px] font-bold text-blue-700 bg-blue-50 py-0.5 rounded-md">
                      {f.rainProb}% Rain
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
