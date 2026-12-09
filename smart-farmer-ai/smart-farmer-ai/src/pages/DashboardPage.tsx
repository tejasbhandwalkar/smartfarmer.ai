import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Map,
  Wheat,
  Users,
  CheckSquare,
  TrendingUp,
  TrendingDown,
  Droplets,
  Power,
  CloudSun,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Bot,
  Camera,
  Store,
  Handshake,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { FarmDB } from '../services/db';
import { MandiService } from '../services/mandisetu';
import { fetchFarmWeather } from '../services/weather';
import {
  Farm,
  Plot,
  Crop,
  Worker,
  WorkerAttendance,
  DailyTask,
  CanalSchedule,
  IrrigationLog,
  FinanceItem,
  WeatherData,
  CropHealthRecord,
  HarvestSale,
  MandiPriceRecord,
} from '../types';
import { pickLang } from '../utils/i18nHelpers';

export const DashboardPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const [loading, setLoading] = useState(true);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [plots, setPlots] = useState<Plot[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [attendance, setAttendance] = useState<WorkerAttendance[]>([]);
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [canalSchedules, setCanalSchedules] = useState<CanalSchedule[]>([]);
  const [irrigationLogs, setIrrigationLogs] = useState<IrrigationLog[]>([]);
  const [finances, setFinances] = useState<FinanceItem[]>([]);
  const [healthRecords, setHealthRecords] = useState<CropHealthRecord[]>([]);
  const [harvestSales, setHarvestSales] = useState<HarvestSale[]>([]);
  const [mandiPrices, setMandiPrices] = useState<MandiPriceRecord[]>([]);
  const [mandiIsLive, setMandiIsLive] = useState(false);
  const [mandiSource, setMandiSource] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [selectedTrendCrop, setSelectedTrendCrop] = useState('onion');

  const [isPumpRunning, setIsPumpRunning] = useState(false);
  const [pumpStartTime, setPumpStartTime] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const [
          farmsData,
          plotsData,
          cropsData,
          workersData,
          attData,
          tasksData,
          canalData,
          irrData,
          finData,
          healthData,
          salesData,
          mandiRes,
          weatherData,
        ] = await Promise.all([
          FarmDB.getFarms(),
          FarmDB.getPlots(),
          FarmDB.getCrops(),
          FarmDB.getWorkers(),
          FarmDB.getAttendance(today),
          FarmDB.getTasks(),
          FarmDB.getCanalSchedules(),
          FarmDB.getIrrigationLogs(),
          FarmDB.getFinances(),
          FarmDB.getCropHealthRecords(),
          FarmDB.getHarvestSales(),
          MandiService.fetchMandiPrices({ crop: 'all' }),
          fetchFarmWeather(),
        ]);

        setFarms(farmsData);
        setPlots(plotsData);
        setCrops(cropsData);
        setWorkers(workersData);
        setAttendance(attData);
        setTasks(tasksData);
        setCanalSchedules(canalData);
        setIrrigationLogs(irrData);
        setFinances(finData);
        setHealthRecords(healthData);
        setHarvestSales(salesData);
        setMandiPrices(mandiRes.records);
        setMandiIsLive(mandiRes.isLive);
        setMandiSource(mandiRes.source);
        setWeather(weatherData);

        if (localStorage.getItem('sfm_pump_running') === 'true') {
          setIsPumpRunning(true);
          setPumpStartTime(localStorage.getItem('sfm_pump_start') || '08:00');
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];

  // Computed metrics from REAL saved data
  const totalFarmAcres =
    farms.length > 0
      ? farms.reduce((sum, f) => sum + Number(f.total_acres || 0), 0)
      : FarmDB.TOTAL_FARM_ACRES;
  const cultivatedAcres = plots
    .filter(p => p.status === 'cultivated')
    .reduce((sum, p) => sum + Number(p.area_acres || 0), 0);

  const presentCount = attendance.filter(a => a.status === 'present').length;
  const halfDayCount = attendance.filter(a => a.status === 'half_day').length;
  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  const activeAlerts = healthRecords.filter(h => h.status !== 'resolved');

  const todayExpenses = finances
    .filter(f => f.type === 'expense' && f.date === todayStr)
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const totalIncome = finances
    .filter(f => f.type === 'income')
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const totalExpenses = finances
    .filter(f => f.type === 'expense')
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const netProfit = totalIncome - totalExpenses;

  const nextCanal = canalSchedules.find(c => c.status === 'scheduled' || c.status === 'running');
  const upcomingHarvests = [...crops]
    .filter(c => c.expected_harvest_date)
    .sort((a, b) => a.expected_harvest_date.localeCompare(b.expected_harvest_date))
    .slice(0, 3);

  // 1. Monthly Income & Expenses Chart (computed dynamically from finances)
  const monthlyMap: Record<string, { month: string; Income: number; Expense: number }> = {};
  finances.forEach(item => {
    const ym = (item.date || '').slice(0, 7) || 'Unknown';
    if (!monthlyMap[ym]) {
      monthlyMap[ym] = { month: ym, Income: 0, Expense: 0 };
    }
    if (item.type === 'income') monthlyMap[ym].Income += Number(item.amount || 0);
    else monthlyMap[ym].Expense += Number(item.amount || 0);
  });
  const monthlyChartData = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));

  // 2. Crop-wise Expenses Chart (computed dynamically from finances)
  const cropExpenseMap: Record<string, number> = {};
  finances
    .filter(f => f.type === 'expense')
    .forEach(f => {
      const key =
        f.crop_name ||
        (f.category === 'cat_labour'
          ? pickLang(lang, { mr: 'मजुरी', hi: 'मजदूरी', en: 'Labour' })
          : pickLang(lang, { mr: 'सामान्य शेत खर्च', hi: 'सामान्य खर्च', en: 'General Farm' }));
      cropExpenseMap[key] = (cropExpenseMap[key] || 0) + Number(f.amount || 0);
    });
  const pieColors = ['#15803d', '#f59e0b', '#8b5cf6', '#0ea5e9', '#ef4444', '#64748b'];
  const cropExpenseChartData = Object.entries(cropExpenseMap).map(([name, value], i) => ({
    name,
    value,
    color: pieColors[i % pieColors.length],
  }));

  // 3. Production Statistics (Target vs Sold/Actual across crops)
  const productionChartData = crops.map(crop => {
    const soldQty = harvestSales
      .filter(s => s.crop_id === crop.id || s.crop_name?.includes(crop.crop_name))
      .reduce((sum, s) => sum + Number(s.quantity || 0), 0);
    return {
      name: crop.crop_name,
      Target: Number(crop.target_yield || 0),
      Harvested: Math.max(Number(crop.actual_yield || 0), soldQty),
    };
  });

  // 4. Farm Performance (Plot / Farm Utilization & Profit Margin)
  const farmPerfData = plots.length
    ? plots.map(p => ({
        name: p.name.split('(')[0].trim(),
        Acres: Number(p.area_acres || 0),
      }))
    : farms.map(f => ({
        name: f.name,
        Acres: Number(f.total_acres || 0),
      }));

  // 5. Market Price Trend Chart (from MandiService)
  const trendMatch =
    mandiPrices.find(m => m.cropKey === selectedTrendCrop) || mandiPrices[0];
  const marketTrendData = trendMatch?.trend || [];

  // Dynamic AI Recommendations derived from actual farm state
  const aiRecommendations: { title: string; detail: string; to: string; tone: string }[] = [];
  if (activeAlerts.length > 0) {
    aiRecommendations.push({
      title: pickLang(lang, {
        mr: `पीक आरोग्य सूचना (${activeAlerts.length})`,
        hi: `फसल स्वास्थ्य चेतावनी (${activeAlerts.length})`,
        en: `Crop Health Alert (${activeAlerts.length})`,
      }),
      detail: `${activeAlerts[0].crop_name}: ${activeAlerts[0].symptoms}`,
      to: '/ai-advisor',
      tone: 'border-rose-200 bg-rose-50/70 text-rose-900',
    });
  }
  if (weather?.isLive && weather.rainfallProbability >= 40) {
    aiRecommendations.push({
      title: pickLang(lang, {
        mr: 'पावसाची शक्यता — फवारणी टाळा',
        hi: 'बारिश की संभावना — छिड़काव टालें',
        en: 'Rain Forecast — Defer Spraying',
      }),
      detail: `${weather.rainfallProbability}% rain probability in ${weather.locationName}`,
      to: '/weather',
      tone: 'border-amber-200 bg-amber-50/70 text-amber-900',
    });
  }
  const topOnionMandi = mandiPrices
    .filter(m => m.cropKey === 'onion')
    .sort((a, b) => b.modalPrice - a.modalPrice)[0];
  if (topOnionMandi) {
    aiRecommendations.push({
      title: pickLang(lang, {
        mr: 'MANDISETU बाजार संधी (कांदा)',
        hi: 'MANDISETU मंडी अवसर (प्याज)',
        en: 'MANDISETU Market Insight (Onion)',
      }),
      detail: `${topOnionMandi.market}: ₹${topOnionMandi.modalPrice}/qtl (${
        topOnionMandi.isLive ? 'Live AGMARKNET' : 'Demo Reference'
      })`,
      to: '/market-comparison',
      tone: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
    });
  }

  const handleTogglePump = async () => {
    const nextState = !isPumpRunning;
    setIsPumpRunning(nextState);
    if (nextState) {
      const nowStr = new Date().toLocaleTimeString('mr-IN', { hour: '2-digit', minute: '2-digit' });
      setPumpStartTime(nowStr);
      localStorage.setItem('sfm_pump_running', 'true');
      localStorage.setItem('sfm_pump_start', nowStr);
    } else {
      localStorage.removeItem('sfm_pump_running');
      localStorage.removeItem('sfm_pump_start');
      setPumpStartTime(null);
      await FarmDB.addIrrigationLog({
        plot_id: plots[0]?.id || 'plot-1',
        plot_name: plots[0]?.name || farms[0]?.name || 'Farm',
        source: 'pump',
        date: todayStr,
        duration_hours: 4.0,
        energy_type: 'electric',
        electricity_units: 24,
        notes: 'Dashboard quick pump log',
      });
      setIrrigationLogs(await FarmDB.getIrrigationLogs());
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    await FarmDB.updateTask(taskId, { status: 'completed' });
    setTasks(prev => prev.map(tk => (tk.id === taskId ? { ...tk, status: 'completed' } : tk)));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-emerald-800 font-semibold">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-emerald-800 via-green-800 to-emerald-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl shadow-emerald-900/15 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-bold text-emerald-100">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>SMART FARMER AI • MANDISETU</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {t('dashboard.greeting')}! {farms[0]?.name || t('app.name')}
            </h2>
            <p className="text-emerald-100 text-xs sm:text-sm">{t('app.tagline')}</p>
          </div>

          {/* Primary Action CTAs */}
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/crop-scanner"
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-black text-xs sm:text-sm shadow-lg hover:bg-emerald-50 transition-all"
            >
              <Camera className="w-4 h-4 text-emerald-700" />
              <span>
                {pickLang(lang, {
                  mr: 'पीक स्कॅन करा',
                  hi: 'फसल स्कैन करें',
                  en: 'Scan Crop',
                })}
              </span>
            </Link>
            <Link
              to="/ai-advisor"
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm border border-emerald-400/40 shadow-md"
            >
              <Bot className="w-4 h-4" />
              <span>{t('nav.ai_advisor')}</span>
            </Link>
            <Link
              to="/market-intelligence"
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs sm:text-sm shadow-md"
            >
              <TrendingUp className="w-4 h-4" />
              <span>{t('nav.market_intelligence')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Grid (All Live Computed Data) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Link
          to="/farms"
          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:border-emerald-300 transition-all"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('dashboard.total_land')}</span>
            <Map className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1.5">
            {totalFarmAcres.toFixed(1)} {t('dashboard.acres')}
          </p>
          <p className="text-[11px] text-emerald-700 font-medium mt-1">
            {farms.length} {pickLang(lang, { mr: 'शेत', hi: 'खेत', en: 'Farm(s)' })} • {cultivatedAcres}{' '}
            {pickLang(lang, { mr: 'लागवड', hi: 'बोया गया', en: 'Cultivated' })}
          </p>
        </Link>

        <Link
          to="/crops"
          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:border-emerald-300 transition-all"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('dashboard.active_crops')}</span>
            <Wheat className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1.5">{crops.length}</p>
          <p className="text-[11px] text-slate-600 mt-1 truncate">
            {crops.map(c => c.crop_name).slice(0, 3).join(', ') || '-'}
          </p>
        </Link>

        <Link
          to="/workers"
          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:border-emerald-300 transition-all"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('dashboard.total_workers')}</span>
            <Users className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1.5">{workers.length}</p>
          <p className="text-[11px] text-sky-700 font-medium mt-1">
            {pickLang(lang, { mr: 'आज हजर', hi: 'आज उपस्थित', en: 'Present today' })}: {presentCount}
            {halfDayCount > 0 ? ` (+${halfDayCount}½)` : ''}
          </p>
        </Link>

        <Link
          to="/tasks"
          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:border-emerald-300 transition-all"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{pickLang(lang, { mr: 'प्रलंबित कामे', hi: 'लंबित कार्य', en: 'Pending Tasks' })}</span>
            <CheckSquare className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1.5">{pendingTasks.length}</p>
          <p className="text-[11px] text-slate-600 mt-1">
            {pickLang(lang, { mr: 'एकूण नोंदी', hi: 'कुल कार्य', en: 'Total activities' })}: {tasks.length}
          </p>
        </Link>

        <Link
          to="/finance"
          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:border-emerald-300 transition-all"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{pickLang(lang, { mr: 'आजचा खर्च', hi: 'आज का खर्च', en: "Today's Expenses" })}</span>
            <ArrowDownRight className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-rose-700 mt-1.5">
            ₹{todayExpenses.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {pickLang(lang, { mr: 'एकूण खर्च', hi: 'कुल खर्च', en: 'Total' })}: ₹{totalExpenses.toLocaleString('en-IN')}
          </p>
        </Link>

        <Link
          to="/finance"
          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:border-emerald-300 transition-all"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{pickLang(lang, { mr: 'एकूण उत्पन्न', hi: 'कुल आय', en: 'Total Income' })}</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-emerald-700 mt-1.5">
            ₹{totalIncome.toLocaleString('en-IN')}
          </p>
          <p className={`text-[11px] font-bold mt-1 ${netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
            {pickLang(lang, { mr: 'निव्वळ', hi: 'शुद्ध लाभ', en: 'Net' })}: ₹{netProfit.toLocaleString('en-IN')}
          </p>
        </Link>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('dashboard.irrigation_status')}</span>
            <Droplets className="w-4 h-4 text-sky-600" />
          </div>
          <div className="flex items-center justify-between mt-1.5">
            <span className={`text-sm font-black ${isPumpRunning ? 'text-emerald-700' : 'text-slate-700'}`}>
              {isPumpRunning ? t('dashboard.pump_running') : t('dashboard.pump_off')}
            </span>
            <button
              onClick={handleTogglePump}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center space-x-1 ${
                isPumpRunning
                  ? 'bg-rose-600 text-white'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <Power className="w-3 h-3" />
              <span>{isPumpRunning ? 'Stop' : 'Start'}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 truncate">
            {pumpStartTime
              ? `Started: ${pumpStartTime}`
              : nextCanal
              ? `${pickLang(lang, { mr: 'कालवा', hi: 'नहर', en: 'Canal' })}: ${nextCanal.expected_date}`
              : `${irrigationLogs.length} logs`}
          </p>
        </div>

        <Link
          to="/weather"
          className="bg-gradient-to-br from-sky-700 to-indigo-800 text-white rounded-2xl p-4 shadow-sm hover:opacity-95 transition-opacity"
        >
          <div className="flex items-center justify-between text-xs text-sky-100 font-semibold">
            <span>{t('dashboard.weather_summary')}</span>
            <CloudSun className="w-4 h-4 text-yellow-300" />
          </div>
          {weather?.isLive || weather?.temperature ? (
            <>
              <p className="text-xl sm:text-2xl font-black mt-1.5">{weather.temperature}°C</p>
              <p className="text-[11px] text-sky-100 mt-1 truncate">
                {weather.humidity}% RH • {weather.rainfallProbability}% Rain
              </p>
            </>
          ) : (
            <p className="text-xs font-bold text-amber-200 mt-2">
              {pickLang(lang, {
                mr: 'हवामान उपलब्ध नाही',
                hi: 'मौसम उपलब्ध नहीं',
                en: 'Weather unavailable',
              })}
            </p>
          )}
        </Link>
      </div>

      {/* Alerts, Upcoming Harvests, AI Recommendations & Latest Mandi Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Crop Health Alerts & Upcoming Harvesting */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>
                {pickLang(lang, {
                  mr: 'पीक आरोग्य इशारे व काढणी',
                  hi: 'फसल स्वास्थ्य व कटाई',
                  en: 'Health Alerts & Upcoming Harvest',
                })}
              </span>
            </h3>
            <Link to="/crop-health" className="text-xs font-bold text-emerald-700 hover:underline">
              {pickLang(lang, { mr: 'सर्व पहा', hi: 'सभी देखें', en: 'View all' })}
            </Link>
          </div>

          {activeAlerts.length === 0 ? (
            <p className="text-xs text-emerald-700 bg-emerald-50 p-3 rounded-xl font-medium">
              {pickLang(lang, {
                mr: 'सध्या कोणताही सक्रिय पीक रोग इशारा नाही.',
                hi: 'अभी कोई सक्रिय फसल रोग चेतावनी नहीं है।',
                en: 'No active crop health alerts right now.',
              })}
            </p>
          ) : (
            <div className="space-y-2">
              {activeAlerts.slice(0, 2).map(alert => (
                <div
                  key={alert.id}
                  className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-bold text-rose-900">
                    <span>{alert.crop_name}</span>
                    <span className="uppercase text-[10px] px-2 py-0.5 rounded-full bg-rose-200 text-rose-900">
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-rose-800 line-clamp-2">{alert.symptoms}</p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <p className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {pickLang(lang, {
                  mr: 'आगामी काढणी वेळापत्रक',
                  hi: 'आगामी कटाई अनुसूची',
                  en: 'Upcoming Harvesting',
                })}
              </span>
            </p>
            {upcomingHarvests.map(c => (
              <div
                key={c.id}
                className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl"
              >
                <span className="font-bold text-slate-800">
                  {c.crop_name} ({c.variety})
                </span>
                <span className="font-semibold text-emerald-700">{c.expected_harvest_date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Current Farming Activities & Quick Complete */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
              <CheckSquare className="w-4 h-4 text-emerald-700" />
              <span>
                {pickLang(lang, {
                  mr: 'सध्याची शेती कामे',
                  hi: 'वर्तमान कृषि गतिविधियां',
                  en: 'Current Farming Activities',
                })}
              </span>
            </h3>
            <Link to="/tasks" className="text-xs font-bold text-emerald-700 hover:underline">
              {pickLang(lang, { mr: 'सर्व कामे', hi: 'सभी कार्य', en: 'All tasks' })}
            </Link>
          </div>

          <div className="space-y-2">
            {tasks.slice(0, 4).map(task => (
              <div
                key={task.id}
                className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="min-w-0">
                  <p
                    className={`text-xs font-bold truncate ${
                      task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {task.plot_name || '-'} • {task.due_date}
                  </p>
                </div>
                {task.status !== 'completed' ? (
                  <button
                    onClick={() => handleCompleteTask(task.id)}
                    className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-600 hover:text-white transition-colors shrink-0"
                    title="Mark Completed"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                ) : (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Done
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* AI Recommendations + Latest Mandi Snapshot */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
              <Bot className="w-4 h-4 text-emerald-700" />
              <span>
                {pickLang(lang, {
                  mr: 'AI शिफारसी आणि बाजारभाव',
                  hi: 'AI सुझाव और मंडी भाव',
                  en: 'AI Recommendations & Mandi',
                })}
              </span>
            </h3>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                mandiIsLive
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}
              title={mandiSource}
            >
              {mandiIsLive ? 'Live AGMARKNET' : 'Demo Mandi Data'}
            </span>
          </div>

          <div className="space-y-2">
            {aiRecommendations.map((rec, idx) => (
              <Link
                key={idx}
                to={rec.to}
                className={`block p-3 rounded-xl border text-xs transition-transform hover:scale-[1.01] ${rec.tone}`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>{rec.title}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
                <p className="mt-0.5 opacity-90">{rec.detail}</p>
              </Link>
            ))}
          </div>

          {/* Quick MANDISETU action links */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              to="/buyers"
              className="flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 text-xs font-bold"
            >
              <Store className="w-3.5 h-3.5 text-emerald-700" />
              <span>{t('nav.buyers')}</span>
            </Link>
            <Link
              to="/fpo"
              className="flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 text-xs font-bold"
            >
              <Handshake className="w-3.5 h-3.5 text-emerald-700" />
              <span>FPO</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 5 Interactive Recharts Analytics (100% Real Computed Data) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Chart 1: Monthly Income & Expenses */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-emerald-700" />
              <span>
                {pickLang(lang, {
                  mr: 'मासिक उत्पन्न व खर्च',
                  hi: 'मासिक आय और खर्च',
                  en: 'Monthly Income & Expenses',
                })}
              </span>
            </h3>
            <Link to="/finance" className="text-xs font-bold text-emerald-700">
              {t('nav.finance')} →
            </Link>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Income" fill="#15803d" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Crop-wise Expenses */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 mb-3 flex items-center space-x-2">
            <TrendingDown className="w-4 h-4 text-rose-600" />
            <span>
              {pickLang(lang, {
                mr: 'पीकनिहाय खर्च विभागणी',
                hi: 'फसलवार खर्च वितरण',
                en: 'Crop-wise Expenses',
              })}
            </span>
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cropExpenseChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {cropExpenseChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Production Statistics */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 mb-3 flex items-center space-x-2">
            <Wheat className="w-4 h-4 text-amber-600" />
            <span>
              {pickLang(lang, {
                mr: 'पीक उत्पादन आकडेवारी (लक्ष्य विरुद्ध प्रत्यक्ष)',
                hi: 'फसल उत्पादन आंकड़े (लक्ष्य बनाम वास्तविक)',
                en: 'Crop Production Statistics (Target vs Actual)',
              })}
            </span>
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productionChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Target" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Harvested" fill="#16a34a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4 & 5: Market Price Trends + Farm Plot Performance */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <span>
                {pickLang(lang, {
                  mr: 'बाजारभाव कल (Market Price Trends)',
                  hi: 'मंडी भाव रुझान (Market Price Trends)',
                  en: 'Market Price Trends',
                })}
              </span>
            </h3>
            <select
              value={selectedTrendCrop}
              onChange={e => setSelectedTrendCrop(e.target.value)}
              className="text-xs font-bold border border-slate-300 rounded-lg px-2.5 py-1 bg-slate-50"
            >
              <option value="onion">कांदा / Onion</option>
              <option value="wheat">गहू / Wheat</option>
              <option value="sugarcane">ऊस / Sugarcane</option>
              <option value="tomato">टोमॅटो / Tomato</option>
              <option value="potato">बटाटा / Potato</option>
            </select>
          </div>

          <p className="text-[11px] text-slate-500">
            {trendMatch ? `${trendMatch.market} • ${trendMatch.source}` : ''}
          </p>

          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={marketTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#059669"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Farm Area Utilization Strip */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2 text-[11px]">
            {farmPerfData.map((fp, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 font-semibold border border-emerald-200"
              >
                {fp.name}: {fp.Acres} Ac
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Latest Mandi Prices Strip */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>
                {pickLang(lang, {
                  mr: 'ताजे मंडी बाजारभाव (MANDISETU)',
                  hi: 'नवीनतम मंडी भाव (MANDISETU)',
                  en: 'Latest Mandi Prices (MANDISETU)',
                })}
              </span>
            </h3>
            <p className="text-xs text-slate-500">{mandiSource}</p>
          </div>
          <Link
            to="/market-intelligence"
            className="text-xs font-bold text-emerald-700 hover:underline flex items-center space-x-1"
          >
            <span>
              {pickLang(lang, {
                mr: 'सर्व बाजार व तुलना पहा',
                hi: 'सभी मंडियां व तुलना देखें',
                en: 'Explore All Markets & Compare',
              })}
            </span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {mandiPrices.slice(0, 4).map(item => (
            <div
              key={item.id}
              className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900">
                  {lang === 'mr' ? item.cropMr : lang === 'hi' ? item.cropHi : item.cropEn}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.isLive
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {item.isLive ? 'LIVE' : 'DEMO'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 truncate">{item.market}</p>
              <p className="text-lg font-black text-emerald-700">
                ₹{item.modalPrice.toLocaleString('en-IN')}{' '}
                <span className="text-[11px] font-semibold text-slate-500">/ {item.unit}</span>
              </p>
              <p className="text-[10px] text-slate-400">
                Min ₹{item.minPrice} – Max ₹{item.maxPrice} • {item.updatedDate}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
