import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Scale,
  ArrowUpDown,
  Bot,
  Sparkles,
  AlertTriangle,
  Truck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { MandiService } from '../services/mandisetu';
import { Language, MandiPriceRecord, MarketComparisonRow } from '../types';
import { pickLang } from '../utils/i18nHelpers';
import { FormattedText } from '../components/FormattedText';

export const MarketComparisonPage: React.FC = () => {
  const { i18n } = useTranslation();
  const lang = (i18n.language as Language) || 'mr';

  const [cropKey, setCropKey] = useState('onion');
  const [quantity, setQuantity] = useState(100);
  const [transportRate, setTransportRate] = useState(0.55); // ₹ per km per quintal
  const [handlingPct, setHandlingPct] = useState(2.0);
  const [sortBy, setSortBy] = useState<'net' | 'price' | 'transport'>('net');

  const [records, setRecords] = useState<MandiPriceRecord[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [source, setSource] = useState('');
  const [aiRecommendation, setAiRecommendation] = useState('');
  const [aiSource, setAiSource] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    MandiService.fetchMandiPrices({ crop: cropKey }).then(res => {
      setRecords(res.records);
      setIsLive(res.isLive);
      setSource(res.source);
      setAiRecommendation('');
    });
  }, [cropKey]);

  const rows: MarketComparisonRow[] = MandiService.calculateMarketComparison(
    records,
    Number(quantity) || 1,
    Number(transportRate) || 0,
    Number(handlingPct) || 0
  );

  const sortedRows = [...rows].sort((a, b) => {
    if (sortBy === 'price') return b.modalPrice - a.modalPrice;
    if (sortBy === 'transport') return a.transportCost - b.transportCost;
    return b.netRealization - a.netRealization;
  });

  const handleGetAIRecommendation = async () => {
    if (sortedRows.length === 0) return;
    setLoadingAi(true);
    try {
      const res = await MandiService.callGeminiEndpoint({
        mode: 'market_advice',
        lang,
        marketContext: {
          crop: cropKey,
          quantityQuintals: Number(quantity),
          dataSource: source,
          dataDate: sortedRows[0].updatedDate,
          isLive,
          comparisons: sortedRows,
        },
      });
      setAiRecommendation(res.text || '');
      setAiSource(res.source);
    } finally {
      setLoadingAi(false);
    }
  };

  const chartData = sortedRows.map(r => ({
    market: r.district,
    Gross: r.grossValue,
    Expenses: r.transportCost + r.handlingCost,
    Net: r.netRealization,
  }));

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <Scale className="w-6 h-6 text-emerald-700" />
            <span>
              {pickLang(lang, {
                mr: 'बाजार तुलना व स्मार्ट विक्री सल्ला',
                hi: 'मंडी तुलना और स्मार्ट बिक्री सलाह',
                en: 'Market Comparison & Smart Selling Advisor',
              })}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {pickLang(lang, {
              mr: 'वाहतूक व हमाली खर्च वजा करून कोणत्या मंडीमध्ये सर्वाधिक निव्वळ रक्कम मिळेल ते पहा.',
              hi: 'परिवहन और मंडी खर्च घटाकर देखें कि किस मंडी में सबसे अधिक शुद्ध आय मिलेगी।',
              en: 'Compare gross value, transport distance costs, handling charges, and net realization across markets.',
            })}
          </p>
        </div>

        <button
          onClick={handleGetAIRecommendation}
          disabled={loadingAi || sortedRows.length === 0}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black shadow-md"
        >
          <Bot className="w-4 h-4" />
          <span>
            {loadingAi
              ? 'Analyzing...'
              : pickLang(lang, {
                  mr: 'AI विक्री सल्ला मिळवा',
                  hi: 'AI बिक्री सलाह पाएं',
                  en: 'Get AI Selling Advice',
                })}
          </span>
        </button>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        <div>
          <label className="block font-bold text-slate-600 mb-1">Crop</label>
          <select
            value={cropKey}
            onChange={e => setCropKey(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
          >
            <option value="onion">कांदा / Onion</option>
            <option value="wheat">गहू / Wheat</option>
            <option value="sugarcane">ऊस / Sugarcane</option>
            <option value="tomato">टोमॅटो / Tomato</option>
            <option value="potato">बटाटा / Potato</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Quantity (Qtl / Ton)</label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={e => setQuantity(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Transport (₹/km/qtl)</label>
          <input
            type="number"
            step="0.05"
            min="0"
            value={transportRate}
            onChange={e => setTransportRate(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Handling / Cess (%)</label>
          <input
            type="number"
            step="0.5"
            min="0"
            value={handlingPct}
            onChange={e => setHandlingPct(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-300"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1 flex items-center space-x-1">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Sort By</span>
          </label>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'net' | 'price' | 'transport')}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
          >
            <option value="net">Highest Net Realization</option>
            <option value="price">Highest Market Price</option>
            <option value="transport">Lowest Transport Cost</option>
          </select>
        </div>
      </div>

      {/* AI Recommendation Card */}
      {aiRecommendation && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-emerald-950 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>MANDISETU AI Selling Recommendation</span>
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-emerald-800 border border-emerald-200">
              {aiSource}
            </span>
          </div>
          <FormattedText
            text={aiRecommendation}
            className="text-xs sm:text-sm text-emerald-950"
          />
        </div>
      )}

      {/* Honest Data Disclaimer */}
      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center space-x-2">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
        <span>
          {source} • Transport and handling figures are estimates. Future market prices or profits are never guaranteed.
        </span>
      </div>

      {/* Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedRows.map((row, idx) => (
          <div
            key={row.marketId}
            className={`rounded-2xl p-4 border shadow-sm space-y-2.5 ${
              idx === 0 && sortBy === 'net'
                ? 'bg-gradient-to-br from-emerald-50 to-white border-emerald-400 ring-2 ring-emerald-200'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-black text-slate-900 text-sm">{row.market}</h3>
                <p className="text-[11px] text-slate-500 flex items-center space-x-1">
                  <Truck className="w-3 h-3" />
                  <span>
                    {row.distanceKm} km • {row.updatedDate} ({row.isLive ? 'Live' : 'Demo'})
                  </span>
                </p>
              </div>
              {idx === 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-bold">
                  #1 Top
                </span>
              )}
            </div>

            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600">Market Price:</span>
                <span className="font-bold">₹{row.modalPrice}/{row.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Gross Value ({quantity}):</span>
                <span className="font-bold">₹{row.grossValue.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Est. Transport Cost:</span>
                <span>-₹{row.transportCost.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Handling Charges ({handlingPct}%):</span>
                <span>-₹{row.handlingCost.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-black text-emerald-700">
                <span>Est. Net Realization:</span>
                <span>₹{row.netRealization.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Bar Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 mb-3">
            Gross vs Expenses vs Net Realization (₹)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="market" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Gross" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expenses" fill="#ef4444" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Net" fill="#15803d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
