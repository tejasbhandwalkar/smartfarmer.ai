import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  TrendingUp,
  Calculator,
  Search,
  Scale,
  AlertCircle,
  RefreshCw,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { MandiService } from '../services/mandisetu';
import { MandiPriceRecord } from '../types';
import { pickLang } from '../utils/i18nHelpers';

export const MarketIntelligencePage: React.FC = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const [records, setRecords] = useState<MandiPriceRecord[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(true);

  // Filters
  const [cropFilter, setCropFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [marketSearch, setMarketSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [selectedRecord, setSelectedRecord] = useState<MandiPriceRecord | null>(null);

  // Interactive Net Realization Calculator
  const [calcCrop, setCalcCrop] = useState('कांदा (Onion)');
  const [calcQty, setCalcQty] = useState(100);
  const [calcPrice, setCalcPrice] = useState(2560);
  const [calcTransport, setCalcTransport] = useState(10500);
  const [calcHandling, setCalcHandling] = useState(5120);
  const [calcOther, setCalcOther] = useState(1200);

  const loadPrices = async () => {
    setLoading(true);
    const res = await MandiService.fetchMandiPrices({
      crop: cropFilter,
      state: stateFilter,
      district: districtFilter,
    });
    setRecords(res.records);
    setIsLive(res.isLive);
    setSource(res.source);
    if (res.records.length > 0) {
      setSelectedRecord(res.records[0]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPrices();
  }, [cropFilter, stateFilter, districtFilter]);

  const filtered = records.filter(r => {
    if (
      marketSearch.trim() &&
      !r.market.toLowerCase().includes(marketSearch.toLowerCase()) &&
      !r.district.toLowerCase().includes(marketSearch.toLowerCase())
    ) {
      return false;
    }
    if (gradeFilter !== 'all' && !r.grade.toLowerCase().includes(gradeFilter.toLowerCase())) {
      return false;
    }
    return true;
  });

  const grossValue = Number(calcQty) * Number(calcPrice);
  const totalExpenses = Number(calcTransport) + Number(calcHandling) + Number(calcOther);
  const netRealization = grossValue - totalExpenses;

  const useInCalculator = (rec: MandiPriceRecord) => {
    setCalcCrop(lang === 'mr' ? rec.cropMr : lang === 'hi' ? rec.cropHi : rec.cropEn);
    setCalcPrice(rec.modalPrice);
    setCalcTransport(Math.round(rec.distanceFromBaramatiKm * calcQty * 0.45));
    setCalcHandling(Math.round(calcQty * rec.modalPrice * 0.02));
    setSelectedRecord(rec);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <TrendingUp className="w-6 h-6 text-emerald-700" />
            <span>
              {pickLang(lang, {
                mr: 'MANDISETU – कृषी बाजार माहिती',
                hi: 'MANDISETU – कृषि मंडी इंटेलिजेंस',
                en: 'MANDISETU – Agricultural Market Intelligence',
              })}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {pickLang(lang, {
              mr: 'मंडी भाव, निव्वळ उत्पन्न गणित आणि सर्वोत्तम विक्री संधी तपासा',
              hi: 'मंडी भाव, शुद्ध आय गणना और बेहतर बिक्री अवसर देखें',
              en: 'Track mandi prices, inspect trends, and compute net realization after expenses',
            })}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            to="/market-comparison"
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md"
          >
            <Scale className="w-4 h-4" />
            <span>
              {pickLang(lang, {
                mr: 'बाजार तुलना करा',
                hi: 'मंडी तुलना करें',
                en: 'Compare Markets',
              })}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={loadPrices}
            className="p-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Honest Data Source Banner */}
      <div
        className={`p-3.5 rounded-2xl border text-xs flex items-start space-x-2.5 ${
          isLive
            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
            : 'bg-amber-50 border-amber-300 text-amber-950'
        }`}
      >
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold block">
            {isLive ? 'Live AGMARKNET Feed' : 'Sample / Demo Reference Prices (Not Live AGMARKNET)'}
          </span>
          <span className="opacity-90">{source}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        <select
          value={cropFilter}
          onChange={e => setCropFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
        >
          <option value="all">सर्व पिके / All Crops</option>
          <option value="onion">कांदा / Onion</option>
          <option value="wheat">गहू / Wheat</option>
          <option value="sugarcane">ऊस / Sugarcane</option>
          <option value="tomato">टोमॅटो / Tomato</option>
          <option value="potato">बटाटा / Potato</option>
          <option value="soybean">सोयाबीन / Soybean</option>
          <option value="gram">हरभरा / Gram</option>
        </select>

        <select
          value={stateFilter}
          onChange={e => setStateFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
        >
          <option value="all">All States</option>
          <option value="Maharashtra">Maharashtra</option>
          <option value="Madhya Pradesh">Madhya Pradesh</option>
        </select>

        <select
          value={districtFilter}
          onChange={e => setDistrictFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
        >
          <option value="all">All Districts</option>
          <option value="Nashik">Nashik</option>
          <option value="Pune">Pune</option>
          <option value="Mumbai">Mumbai</option>
          <option value="Solapur">Solapur</option>
          <option value="Kolhapur">Kolhapur</option>
          <option value="Latur">Latur</option>
          <option value="Ahmednagar">Ahmednagar</option>
          <option value="Indore">Indore</option>
        </select>

        <select
          value={gradeFilter}
          onChange={e => setGradeFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
        >
          <option value="all">All Grades / Quality</option>
          <option value="Grade A">Grade A</option>
          <option value="FAQ">FAQ / Medium</option>
          <option value="Lokwan">Lokwan</option>
        </select>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={marketSearch}
            onChange={e => setMarketSearch(e.target.value)}
            placeholder={pickLang(lang, { mr: 'बाजार शोधा...', hi: 'मंडी खोजें...', en: 'Search market...' })}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300"
          />
        </div>
      </div>

      {/* Mandi Prices Table + Trend Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm overflow-x-auto">
          <h3 className="text-sm font-black text-slate-900 mb-3">
            {pickLang(lang, {
              mr: `मंडी दर यादी (${filtered.length})`,
              hi: `मंडी भाव सूची (${filtered.length})`,
              en: `Mandi Price Tracker (${filtered.length})`,
            })}
          </h3>

          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Crop / Grade</th>
                <th className="py-2 pr-3">Market</th>
                <th className="py-2 pr-3">Min – Max</th>
                <th className="py-2 pr-3">Modal Price</th>
                <th className="py-2 pr-3">Updated</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(rec => (
                <tr
                  key={rec.id}
                  className={`hover:bg-emerald-50/50 cursor-pointer ${
                    selectedRecord?.id === rec.id ? 'bg-emerald-50/70' : ''
                  }`}
                  onClick={() => setSelectedRecord(rec)}
                >
                  <td className="py-2.5 pr-3">
                    <span className="font-bold text-slate-900 block">
                      {lang === 'mr' ? rec.cropMr : lang === 'hi' ? rec.cropHi : rec.cropEn}
                    </span>
                    <span className="text-[10px] text-slate-500">{rec.grade}</span>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="font-semibold text-slate-800 block">{rec.market}</span>
                    <span className="text-[10px] text-slate-500 flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>
                        {rec.district}, {rec.state}
                      </span>
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-600">
                    ₹{rec.minPrice} – ₹{rec.maxPrice}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="font-black text-emerald-700 text-sm">
                      ₹{rec.modalPrice}
                    </span>
                    <span className="text-[10px] text-slate-500 block">per {rec.unit}</span>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="block text-slate-700">{rec.updatedDate}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        rec.isLive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {rec.isLive ? 'AGMARKNET' : 'Demo'}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        useInCalculator(rec);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-600 hover:text-white text-emerald-900 font-bold text-[11px] transition-colors"
                    >
                      Calc
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No market records match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Selected Market Trend + Net Realization Calculator */}
        <div className="space-y-5">
          {selectedRecord && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
              <h4 className="text-sm font-black text-slate-900">
                {selectedRecord.market}
              </h4>
              <p className="text-xs text-slate-500">
                {selectedRecord.cropEn} • {selectedRecord.source}
              </p>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selectedRecord.trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="price" stroke="#15803d" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* D. Interactive Net Realization Calculator */}
          <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl border border-emerald-200 p-4 shadow-sm space-y-3">
            <h3 className="text-sm font-black text-emerald-950 flex items-center space-x-2">
              <Calculator className="w-4 h-4 text-emerald-700" />
              <span>
                {pickLang(lang, {
                  mr: 'निव्वळ उत्पन्न कॅल्क्युलेटर (Net Realization)',
                  hi: 'शुद्ध आय कैलकुलेटर (Net Realization)',
                  en: 'Net Realization Calculator',
                })}
              </span>
            </h3>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Crop</label>
                <input
                  type="text"
                  value={calcCrop}
                  onChange={e => setCalcCrop(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Quantity (Qtl)</label>
                <input
                  type="number"
                  min="1"
                  value={calcQty}
                  onChange={e => setCalcQty(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Price (₹/Qtl)</label>
                <input
                  type="number"
                  min="0"
                  value={calcPrice}
                  onChange={e => setCalcPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Transport (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={calcTransport}
                  onChange={e => setCalcTransport(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Handling (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={calcHandling}
                  onChange={e => setCalcHandling(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Other Charges (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={calcOther}
                  onChange={e => setCalcOther(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                />
              </div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-emerald-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Gross Value ({calcQty} × ₹{calcPrice}):</span>
                <span className="font-bold text-slate-900">₹{grossValue.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Total Expenses:</span>
                <span>-₹{totalExpenses.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-slate-200 text-base font-black text-emerald-700">
                <span>Est. Net Realization:</span>
                <span>₹{netRealization.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
