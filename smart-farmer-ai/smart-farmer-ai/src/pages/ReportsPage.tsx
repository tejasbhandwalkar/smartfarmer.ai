import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FileBarChart2,
  Download,
  FileSpreadsheet,
  Calendar,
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
import { FarmDB } from '../services/db';
import { MandiService } from '../services/mandisetu';
import { exportFinanceToExcel, exportGenericReportPDF, exportWorkersToExcel } from '../services/export';
import { Crop, Farm, FinanceItem, HarvestSale, MandiPriceRecord, Plot, Worker } from '../types';
import { pickLang } from '../utils/i18nHelpers';

export const ReportsPage: React.FC = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const [fromDate, setFromDate] = useState('2026-01-01');
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);

  const [farms, setFarms] = useState<Farm[]>([]);
  const [plots, setPlots] = useState<Plot[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [finances, setFinances] = useState<FinanceItem[]>([]);
  const [sales, setSales] = useState<HarvestSale[]>([]);
  const [mandiRecords, setMandiRecords] = useState<MandiPriceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      FarmDB.getFarms(),
      FarmDB.getPlots(),
      FarmDB.getCrops(),
      FarmDB.getWorkers(),
      FarmDB.getFinances(),
      FarmDB.getHarvestSales(),
      MandiService.fetchMandiPrices({ crop: 'onion' }),
    ]).then(([f, p, c, w, fin, s, m]) => {
      setFarms(f);
      setPlots(p);
      setCrops(c);
      setWorkers(w);
      setFinances(fin);
      setSales(s);
      setMandiRecords(m.records);
      setLoading(false);
    });
  }, []);

  const filteredFinances = finances.filter(f => {
    if (fromDate && f.date < fromDate) return false;
    if (toDate && f.date > toDate) return false;
    return true;
  });

  const filteredSales = sales.filter(s => {
    if (fromDate && s.harvest_date < fromDate) return false;
    if (toDate && s.harvest_date > toDate) return false;
    return true;
  });

  const totalIncome = filteredFinances
    .filter(f => f.type === 'income')
    .reduce((s, f) => s + Number(f.amount || 0), 0);
  const totalExpense = filteredFinances
    .filter(f => f.type === 'expense')
    .reduce((s, f) => s + Number(f.amount || 0), 0);

  const marketComparisons = MandiService.calculateMarketComparison(mandiRecords, 100);
  const orders = MandiService.getOrders();

  const reportCards = [
    {
      id: 'farm-summary',
      title: pickLang(lang, { mr: '१. शेती सारांश अहवाल', hi: '१. खेत सारांश रिपोर्ट', en: '1. Farm Summary Report' }),
      desc: `${farms.length} Farm(s), ${plots.length} Plots, ${crops.length} Crops`,
      onPdf: () =>
        exportGenericReportPDF({
          title: 'SMART FARMER AI - FARM SUMMARY REPORT',
          subtitle: `Period: ${fromDate} to ${toDate}`,
          summaryLines: [
            `Total Farms: ${farms.length} | Total Plots: ${plots.length} | Active Crops: ${crops.length}`,
            `Total Area: ${farms.reduce((s, f) => s + Number(f.total_acres || 0), 0)} Acres`,
          ],
          head: ['Plot / Farm', 'Area (Acres)', 'Soil', 'Status', 'Crop'],
          rows: plots.map(p => [p.name, p.area_acres, p.soil_type, p.status, p.current_crop || '-']),
          filename: 'SmartFarmer_Farm_Summary.pdf',
        }),
    },
    {
      id: 'crop-expenses',
      title: pickLang(lang, { mr: '२. पीकनिहाय खर्च अहवाल', hi: '२. फसलवार खर्च रिपोर्ट', en: '2. Crop-Wise Expenses Report' }),
      desc: `${filteredFinances.filter(f => f.type === 'expense').length} Expense entries`,
      onPdf: () => {
        const byCrop: Record<string, number> = {};
        filteredFinances
          .filter(f => f.type === 'expense')
          .forEach(f => {
            const k = f.crop_name || f.category;
            byCrop[k] = (byCrop[k] || 0) + Number(f.amount || 0);
          });
        exportGenericReportPDF({
          title: 'SMART FARMER AI - CROP-WISE EXPENSES',
          subtitle: `Period: ${fromDate} to ${toDate}`,
          summaryLines: [`Total Expenses: Rs. ${totalExpense.toLocaleString('en-IN')}`],
          head: ['Crop / Category', 'Total Expense (INR)'],
          rows: Object.entries(byCrop).map(([k, v]) => [k, `Rs. ${v.toLocaleString('en-IN')}`]),
          filename: 'SmartFarmer_Crop_Expenses.pdf',
        });
      },
    },
    {
      id: 'labour-payments',
      title: pickLang(lang, { mr: '३. मजूर व वेतन अहवाल', hi: '३. मजदूर भुगतान रिपोर्ट', en: '3. Labour Payments Report' }),
      desc: `${workers.length} Workers tracked`,
      onPdf: () =>
        exportGenericReportPDF({
          title: 'SMART FARMER AI - LABOUR PAYMENTS REPORT',
          subtitle: `Active Workers: ${workers.length}`,
          summaryLines: [
            `Total Net Payable: Rs. ${workers.reduce((s, w) => s + (w.net_payable || 0), 0).toLocaleString('en-IN')}`,
          ],
          head: ['Worker', 'Wage/Day', 'Days', 'Earned', 'Advances', 'Net Payable'],
          rows: workers.map(w => [
            w.name,
            w.daily_wage,
            w.total_days_worked || 0,
            w.total_earned || 0,
            w.total_advances || 0,
            w.net_payable || 0,
          ]),
          filename: 'SmartFarmer_Labour_Payments.pdf',
        }),
    },
    {
      id: 'monthly-financial',
      title: pickLang(lang, { mr: '४. मासिक आर्थिक अहवाल', hi: '४. मासिक वित्तीय रिपोर्ट', en: '4. Monthly Financial Report' }),
      desc: `Income ₹${totalIncome.toLocaleString('en-IN')} | Expense ₹${totalExpense.toLocaleString('en-IN')}`,
      onPdf: () =>
        exportGenericReportPDF({
          title: 'SMART FARMER AI - MONTHLY FINANCIAL REPORT',
          subtitle: `Period: ${fromDate} to ${toDate}`,
          summaryLines: [
            `Total Income: Rs. ${totalIncome.toLocaleString('en-IN')} | Total Expense: Rs. ${totalExpense.toLocaleString('en-IN')}`,
            `Net Profit/Loss: Rs. ${(totalIncome - totalExpense).toLocaleString('en-IN')}`,
          ],
          head: ['Date', 'Type', 'Category', 'Amount (INR)', 'Notes'],
          rows: filteredFinances.map(f => [
            f.date,
            f.type.toUpperCase(),
            f.category,
            f.amount,
            f.notes || '-',
          ]),
          filename: 'SmartFarmer_Monthly_Financial.pdf',
        }),
    },
    {
      id: 'crop-production',
      title: pickLang(lang, { mr: '५. पीक उत्पादन अहवाल', hi: '५. फसल उत्पादन रिपोर्ट', en: '5. Crop Production Report' }),
      desc: `${crops.length} Crops • Target vs Sales`,
      onPdf: () =>
        exportGenericReportPDF({
          title: 'SMART FARMER AI - CROP PRODUCTION REPORT',
          subtitle: `Active Crops: ${crops.length}`,
          summaryLines: ['Summary of planted crops, varieties, and target yields'],
          head: ['Crop', 'Variety', 'Sowing Date', 'Expected Harvest', 'Target Yield'],
          rows: crops.map(c => [
            c.crop_name,
            c.variety,
            c.sowing_date,
            c.expected_harvest_date,
            `${c.target_yield} ${c.unit}`,
          ]),
          filename: 'SmartFarmer_Crop_Production.pdf',
        }),
    },
    {
      id: 'market-comparison',
      title: pickLang(lang, { mr: '६. बाजारभाव तुलना अहवाल', hi: '६. मंडी भाव तुलना रिपोर्ट', en: '6. Market Price Comparison Report' }),
      desc: `${marketComparisons.length} Markets compared (100 Qtl Onion basis)`,
      onPdf: () =>
        exportGenericReportPDF({
          title: 'MANDISETU - MARKET PRICE COMPARISON',
          subtitle: `Source: ${mandiRecords[0]?.source || 'Demo Reference'}`,
          summaryLines: ['Comparison based on 100 Quintals Onion with estimated transport & 2% handling'],
          head: ['Market', 'Price/Qtl', 'Distance km', 'Gross (INR)', 'Est. Net (INR)'],
          rows: marketComparisons.map(m => [
            m.market,
            m.modalPrice,
            m.distanceKm,
            m.grossValue,
            m.netRealization,
          ]),
          filename: 'MandiSetu_Market_Comparison.pdf',
        }),
    },
    {
      id: 'selling-transactions',
      title: pickLang(lang, { mr: '७. विक्री व्यवहार अहवाल', hi: '७. बिक्री लेनदेन रिपोर्ट', en: '7. Selling Transaction Report' }),
      desc: `${filteredSales.length} Direct Sales + ${orders.length} MANDISETU Orders`,
      onPdf: () =>
        exportGenericReportPDF({
          title: 'SMART FARMER AI - SELLING TRANSACTION REPORT',
          subtitle: `Period: ${fromDate} to ${toDate}`,
          summaryLines: [
            `Harvest Sales Count: ${filteredSales.length} | MANDISETU Orders: ${orders.length}`,
          ],
          head: ['Date', 'Crop', 'Qty', 'Buyer', 'Total (INR)', 'Status'],
          rows: filteredSales.map(s => [
            s.harvest_date,
            s.crop_name || '-',
            `${s.quantity} ${s.unit}`,
            s.buyer_name,
            s.total_amount,
            s.payment_status,
          ]),
          filename: 'SmartFarmer_Selling_Transactions.pdf',
        }),
    },
    {
      id: 'net-realization',
      title: pickLang(lang, { mr: '८. अंदाजे निव्वळ उत्पन्न अहवाल', hi: '८. अनुमानित शुद्ध आय रिपोर्ट', en: '8. Estimated Net Realization Report' }),
      desc: 'Gross vs Transport vs Handling vs Net across markets',
      onPdf: () =>
        exportGenericReportPDF({
          title: 'MANDISETU - ESTIMATED NET REALIZATION',
          subtitle: `Basis: 100 Qtl Onion | ${mandiRecords[0]?.updatedDate || ''}`,
          summaryLines: ['Shows Gross Value minus Transport & Handling charges per market'],
          head: ['Market', 'Gross', 'Transport', 'Handling', 'Net Realization'],
          rows: marketComparisons.map(m => [
            m.market,
            m.grossValue,
            m.transportCost,
            m.handlingCost,
            m.netRealization,
          ]),
          filename: 'MandiSetu_Net_Realization.pdf',
        }),
    },
  ];

  const monthlyChart = [
    {
      name: `${fromDate} → ${toDate}`,
      Income: totalIncome,
      Expense: totalExpense,
      Net: totalIncome - totalExpense,
    },
  ];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <FileBarChart2 className="w-6 h-6 text-emerald-700" />
            <span>
              {pickLang(lang, {
                mr: 'अहवाल आणि विश्लेषण (PDF / Excel)',
                hi: 'रिपोर्ट और विश्लेषण (PDF / Excel)',
                en: 'Reports & Analytics (PDF / Excel)',
              })}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {pickLang(lang, {
              mr: 'तारीख फिल्टरसह ८ प्रकारचे PDF अहवाल आणि Excel शीट डाउनलोड करा.',
              hi: 'दिनांक फ़िल्टर के साथ 8 प्रकार की PDF रिपोर्ट और Excel शीट डाउनलोड करें।',
              en: 'Filter by date range and download 8 structured PDF reports or Excel sheets.',
            })}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportFinanceToExcel(filteredFinances)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Finance Excel</span>
          </button>
          <button
            onClick={() => exportWorkersToExcel(workers)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-bold"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Labour Excel</span>
          </button>
        </div>
      </div>

      {/* Date Range Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center space-x-2 font-bold text-slate-700">
          <Calendar className="w-4 h-4 text-emerald-700" />
          <span>Date Filter:</span>
        </div>
        <div className="flex items-center space-x-2">
          <label className="text-slate-500 font-semibold">From:</label>
          <input
            type="date"
            value={fromDate}
            onChange={e => setFromDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300"
          />
        </div>
        <div className="flex items-center space-x-2">
          <label className="text-slate-500 font-semibold">To:</label>
          <input
            type="date"
            value={toDate}
            onChange={e => setToDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300"
          />
        </div>
      </div>

      {/* Summary Chart */}
      {!loading && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 mb-3">Financial Summary ({fromDate} to {toDate})</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Income" fill="#15803d" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Net" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 8 Downloadable PDF Report Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportCards.map(rc => (
          <div
            key={rc.id}
            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between space-y-4"
          >
            <div>
              <h3 className="font-black text-slate-900 text-sm">{rc.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{rc.desc}</p>
            </div>
            <button
              onClick={rc.onPdf}
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center space-x-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
