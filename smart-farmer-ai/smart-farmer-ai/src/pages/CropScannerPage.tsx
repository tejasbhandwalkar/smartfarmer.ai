import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Camera,
  ImagePlus,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Scale,
  Store,
} from 'lucide-react';
import { MandiService } from '../services/mandisetu';
import { CropIdentifyResult, Language, MarketComparisonRow } from '../types';
import { compressImageFile, EncodedImage } from '../utils/imageHelpers';
import { pickLang } from '../utils/i18nHelpers';
import { FormattedText } from '../components/FormattedText';

export const CropScannerPage: React.FC = () => {
  const { i18n } = useTranslation();
  const lang = (i18n.language as Language) || 'mr';

  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const [image, setImage] = useState<EncodedImage | null>(null);
  const [identifying, setIdentifying] = useState(false);
  const [identification, setIdentification] = useState<CropIdentifyResult | null>(null);
  const [aiSource, setAiSource] = useState('');

  // Step 2: Farmer confirmation inputs
  const [cropKey, setCropKey] = useState('onion');
  const [quantity, setQuantity] = useState<number>(100);
  const [location, setLocation] = useState('Baramati, Maharashtra');
  const [grade, setGrade] = useState('Grade A / FAQ');

  // Step 3: Retrieved markets & net realization
  const [loadingMarkets, setLoadingMarkets] = useState(false);
  const [comparisons, setComparisons] = useState<MarketComparisonRow[]>([]);
  const [marketAdvice, setMarketAdvice] = useState('');
  const [mandiSource, setMandiSource] = useState('');
  const [mandiIsLive, setMandiIsLive] = useState(false);

  const handleSelectPhoto = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    const encoded = await compressImageFile(files[0]);
    setImage(encoded);
    setIdentifying(true);
    setComparisons([]);
    setMarketAdvice('');

    try {
      const res = await MandiService.callGeminiEndpoint({
        mode: 'crop_identify',
        lang,
        images: [{ mimeType: encoded.mimeType, data: encoded.base64 }],
      });
      if (res.identification) {
        setIdentification(res.identification);
        setAiSource(res.source);
        if (res.identification.cropKey && res.identification.cropKey !== 'other') {
          setCropKey(res.identification.cropKey);
        }
      }
    } catch (err) {
      console.error('Crop identify error:', err);
    } finally {
      setIdentifying(false);
    }
  };

  const handleDiscoverMarkets = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingMarkets(true);
    try {
      const mandiRes = await MandiService.fetchMandiPrices({ crop: cropKey });
      setMandiSource(mandiRes.source);
      setMandiIsLive(mandiRes.isLive);

      const rows = MandiService.calculateMarketComparison(mandiRes.records, Number(quantity) || 1);
      const sorted = [...rows].sort((a, b) => b.netRealization - a.netRealization);
      setComparisons(sorted);

      if (sorted.length > 0) {
        const adviceRes = await MandiService.callGeminiEndpoint({
          mode: 'market_advice',
          lang,
          marketContext: {
            crop: cropKey,
            quantityQuintals: Number(quantity),
            grade,
            originDistrict: location,
            dataSource: mandiRes.source,
            dataDate: sorted[0].updatedDate,
            isLive: mandiRes.isLive,
            comparisons: sorted,
          },
        });
        setMarketAdvice(adviceRes.text || '');
      }
    } finally {
      setLoadingMarkets(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-950 rounded-3xl p-6 text-white shadow-xl">
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold text-emerald-100 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
          <span>AI CROP & MARKET DISCOVERY</span>
        </span>
        <h2 className="text-xl sm:text-2xl font-black tracking-tight">
          {pickLang(lang, {
            mr: 'पीक स्कॅन करा – सर्वोत्तम बाजारपेठ शोधा',
            hi: 'फसल स्कैन करें – बेहतर मंडी खोजें',
            en: 'SCAN YOUR CROP – DISCOVER YOUR MARKET',
          })}
        </h2>
        <p className="text-xs sm:text-sm text-emerald-100 mt-1">
          {pickLang(lang, {
            mr: 'पिकाचा फोटो काढा, तपशील तपासा आणि वाहतूक खर्च वजा करून सर्वाधिक निव्वळ नफा देणारी मंडी पहा.',
            hi: 'फसल की फोटो लें, मात्रा व ग्रेड की पुष्टि करें और परिवहन खर्च घटाकर शुद्ध लाभ वाली मंडी देखें।',
            en: 'Capture a crop photo, confirm quantity & grade, compare mandi prices, and calculate net realization.',
          })}
        </p>
      </div>

      {/* Step 1: Capture / Upload Photo */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h3 className="text-base font-black text-slate-900">
          1. {pickLang(lang, { mr: 'पिकाचा फोटो काढा किंवा निवडा', hi: 'फसल की फोटो लें या अपलोड करें', en: 'Capture or Upload Crop Photograph' })}
        </h3>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => cameraRef.current?.click()}
            className="inline-flex items-center space-x-2 px-5 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md"
          >
            <Camera className="w-5 h-5" />
            <span>{pickLang(lang, { mr: 'कॅमेरा उघडा', hi: 'कैमरा खोलें', en: 'Open Mobile Camera' })}</span>
          </button>

          <button
            onClick={() => galleryRef.current?.click()}
            className="inline-flex items-center space-x-2 px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm border border-slate-300"
          >
            <ImagePlus className="w-5 h-5" />
            <span>{pickLang(lang, { mr: 'गॅलरीतून निवडा', hi: 'गैलरी से चुनें', en: 'Upload from Gallery' })}</span>
          </button>
        </div>

        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={e => handleSelectPhoto(e.target.files)}
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => handleSelectPhoto(e.target.files)}
        />

        {image && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <img
              src={image.dataUrl}
              alt="Scanned crop"
              className="w-full h-48 object-cover rounded-2xl border border-emerald-200"
            />
            <div className="md:col-span-2 bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2">
              {identifying ? (
                <div className="flex items-center space-x-2 text-emerald-700 font-bold text-sm">
                  <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  <span>{pickLang(lang, { mr: 'AI फोटो तपासत आहे...', hi: 'AI फोटो की पहचान कर रहा है...', en: 'Analyzing crop photo...' })}</span>
                </div>
              ) : identification ? (
                <>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-sm font-black text-emerald-900">
                      {pickLang(lang, { mr: 'अंदाजे पीक:', hi: 'संभावित फसल:', en: 'Suggested Crop:' })}{' '}
                      {identification.suggestedCropName}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      {aiSource}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">{identification.observations}</p>
                  <p className="text-xs font-semibold text-slate-600">{identification.confidence}</p>
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>{identification.disclaimer}</span>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {/* Step 2: Confirm Crop, Quantity, Location & Grade */}
      <form
        onSubmit={handleDiscoverMarkets}
        className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4"
      >
        <h3 className="text-base font-black text-slate-900 flex items-center space-x-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          <span>
            2.{' '}
            {pickLang(lang, {
              mr: 'पीक, प्रमाण (क्विंटल), ठिकाण व प्रतवारी निश्चित करा',
              hi: 'फसल, मात्रा, स्थान और ग्रेड की पुष्टि करें',
              en: 'Confirm Crop, Quantity, Location & Grade',
            })}
          </span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              {pickLang(lang, { mr: 'पीक', hi: 'फसल', en: 'Crop' })}
            </label>
            <select
              value={cropKey}
              onChange={e => setCropKey(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
            >
              <option value="onion">कांदा / Onion</option>
              <option value="wheat">गहू / Wheat</option>
              <option value="sugarcane">ऊस / Sugarcane</option>
              <option value="tomato">टोमॅटो / Tomato</option>
              <option value="potato">बटाटा / Potato</option>
              <option value="soybean">सोयाबीन / Soybean</option>
              <option value="gram">हरभरा / Gram</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              {pickLang(lang, { mr: 'प्रमाण (क्विंटल / टन)', hi: 'मात्रा (क्विंटल / टन)', en: 'Quantity (Qtl / Ton)' })}
            </label>
            <input
              type="number"
              min="1"
              required
              value={quantity}
              onChange={e => setQuantity(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              {pickLang(lang, { mr: 'तुमचे ठिकाण / जिल्हा', hi: 'स्थान / जिला', en: 'Your Location' })}
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              {pickLang(lang, { mr: 'प्रतवारी / दर्जा', hi: 'गुणवत्ता / ग्रेड', en: 'Quality Grade' })}
            </label>
            <select
              value={grade}
              onChange={e => setGrade(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
            >
              <option value="Grade A / FAQ">Grade A / Export</option>
              <option value="FAQ / Medium">FAQ / Medium</option>
              <option value="Grade B / Small">Grade B / Small</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loadingMarkets}
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm shadow-lg"
        >
          <TrendingUp className="w-4 h-4" />
          <span>
            {loadingMarkets
              ? pickLang(lang, { mr: 'बाजारभाव शोधत आहे...', hi: 'मंडी भाव खोज रहे हैं...', en: 'Finding Markets...' })
              : pickLang(lang, {
                  mr: 'बाजारभाव व निव्वळ नफा पहा',
                  hi: 'मंडी भाव और शुद्ध लाभ देखें',
                  en: 'Discover Markets & Net Realization',
                })}
          </span>
        </button>
      </form>

      {/* Step 3: Market Comparison & AI Insights */}
      {comparisons.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-black text-slate-900">
              3.{' '}
              {pickLang(lang, {
                mr: `${quantity} क्विंटलसाठी बाजार तुलना आणि निव्वळ उत्पन्न`,
                hi: `${quantity} क्विंटल के लिए मंडी तुलना और शुद्ध आय`,
                en: `Market Options & Net Realization for ${quantity} Quintals`,
              })}
            </h3>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                mandiIsLive
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}
            >
              {mandiSource}
            </span>
          </div>

          {marketAdvice && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-emerald-950">
              <FormattedText text={marketAdvice} className="text-xs sm:text-sm" />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {comparisons.map((row, idx) => (
              <div
                key={row.marketId}
                className={`rounded-2xl p-4 border shadow-sm space-y-2 ${
                  idx === 0
                    ? 'bg-gradient-to-br from-emerald-50 to-white border-emerald-400 ring-2 ring-emerald-200'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-black text-slate-900 text-sm">{row.market}</h4>
                    <p className="text-[11px] text-slate-500">
                      {row.district} • {row.distanceKm} km • {row.updatedDate}
                    </p>
                  </div>
                  {idx === 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-bold">
                      Best Net
                    </span>
                  )}
                </div>

                <div className="text-xs space-y-1 pt-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Quoted Price:</span>
                    <span className="font-bold">₹{row.modalPrice}/{row.unit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Gross Value:</span>
                    <span className="font-bold">₹{row.grossValue.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-rose-700">
                    <span>Est. Transport + Handling:</span>
                    <span>
                      -₹{(row.transportCost + row.handlingCost).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-slate-200 text-sm font-black text-emerald-800">
                    <span>Est. Net Realization:</span>
                    <span>₹{row.netRealization.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/market-comparison"
              className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold"
            >
              <Scale className="w-4 h-4" />
              <span>Open Full Market Comparison</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/buyers"
              className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold"
            >
              <Store className="w-4 h-4 text-emerald-700" />
              <span>Find Buyers & Send Selling Request</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
