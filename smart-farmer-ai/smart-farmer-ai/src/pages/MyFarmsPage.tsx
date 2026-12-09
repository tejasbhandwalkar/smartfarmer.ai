import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MapPin,
  Plus,
  Edit2,
  Trash2,
  Layers,
  Droplets,
  Wheat,
  Map,
  CheckCircle2,
  X,
  ArrowRight,
} from 'lucide-react';
import { FarmDB } from '../services/db';
import { Crop, CropType, Farm, Plot, SoilType } from '../types';
import { pickLang } from '../utils/i18nHelpers';

export const MyFarmsPage: React.FC = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const [farms, setFarms] = useState<Farm[]>([]);
  const [plots, setPlots] = useState<Plot[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [totalAcres, setTotalAcres] = useState<number>(5);
  const [location, setLocation] = useState('');
  const [district, setDistrict] = useState('Pune');
  const [stateName, setStateName] = useState('Maharashtra');
  const [hasPlots, setHasPlots] = useState(true);
  const [soilTypes, setSoilTypes] = useState<SoilType[]>(['black']);
  const [irrigationSources, setIrrigationSources] = useState<('canal' | 'pump')[]>(['pump']);
  const [mainCrops, setMainCrops] = useState<CropType[]>(['onion']);
  const [notes, setNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    const [fData, pData, cData] = await Promise.all([
      FarmDB.getFarms(),
      FarmDB.getPlots(),
      FarmDB.getCrops(),
    ]);
    setFarms(fData);
    setPlots(pData);
    setCrops(cData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalArea = farms.reduce((s, f) => s + Number(f.total_acres || 0), 0);

  const openAdd = () => {
    setEditingFarm(null);
    setName('');
    setTotalAcres(5);
    setLocation('');
    setDistrict('Pune');
    setStateName('Maharashtra');
    setHasPlots(false);
    setSoilTypes(['black']);
    setIrrigationSources(['pump']);
    setMainCrops(['onion']);
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (f: Farm) => {
    setEditingFarm(f);
    setName(f.name);
    setTotalAcres(Number(f.total_acres));
    setLocation(f.location || '');
    setDistrict(f.district || 'Pune');
    setStateName(f.state || 'Maharashtra');
    setHasPlots(f.has_plots !== false);
    setSoilTypes(f.soil_types || ['black']);
    setIrrigationSources(f.irrigation_sources || ['pump']);
    setMainCrops(f.main_crops || ['sugarcane']);
    setNotes(f.notes || '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || totalAcres <= 0) return;

    const payload: Omit<Farm, 'id'> = {
      name: name.trim(),
      total_acres: Number(totalAcres),
      location: location.trim() || `${district}, ${stateName}`,
      district,
      state: stateName,
      has_plots: hasPlots,
      soil_types: soilTypes,
      irrigation_sources: irrigationSources,
      main_crops: mainCrops,
      notes,
    };

    if (editingFarm) {
      await FarmDB.updateFarm(editingFarm.id, payload);
    } else {
      await FarmDB.addFarm(payload);
    }
    setModalOpen(false);
    await loadData();
  };

  const handleDelete = async (id: string) => {
    if (farms.length <= 1) {
      alert(
        pickLang(lang, {
          mr: 'किमान एक शेत ठेवणे आवश्यक आहे.',
          hi: 'कम से कम एक खेत रखना आवश्यक है।',
          en: 'At least one farm must remain.',
        })
      );
      return;
    }
    if (
      window.confirm(
        pickLang(lang, {
          mr: 'तुम्हाला खात्री आहे का हे शेत हटवायचे?',
          hi: 'क्या आप इस खेत को हटाना चाहते हैं?',
          en: 'Are you sure you want to delete this farm?',
        })
      )
    ) {
      await FarmDB.deleteFarm(id);
      await loadData();
    }
  };

  const toggleSoil = (soil: SoilType) => {
    setSoilTypes(prev =>
      prev.includes(soil) ? (prev.length > 1 ? prev.filter(s => s !== soil) : prev) : [...prev, soil]
    );
  };

  const toggleIrr = (src: 'canal' | 'pump') => {
    setIrrigationSources(prev =>
      prev.includes(src) ? (prev.length > 1 ? prev.filter(s => s !== src) : prev) : [...prev, src]
    );
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <MapPin className="w-6 h-6 text-emerald-700" />
            <span>
              {pickLang(lang, {
                mr: 'माझी शेती आणि जमीन व्यवस्थापन',
                hi: 'मेरे खेत और भूमि प्रबंधन',
                en: 'My Farms & Land Management',
              })}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {pickLang(lang, {
              mr: 'एकापेक्षा जास्त शेती, प्लॉट असलेले किंवा अखंड (विना-प्लॉट) शेत व्यवस्थापित करा',
              hi: 'कई खेत, डिजिटल प्लॉट या बिना प्लॉट विभाजन वाले खेतों का प्रबंधन करें',
              en: 'Manage multiple farms — with digital plot divisions or undivided single-block farms',
            })}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            to="/plots"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-50"
          >
            <Map className="w-4 h-4" />
            <span>
              {pickLang(lang, {
                mr: `प्लॉट पहा (${plots.length})`,
                hi: `प्लॉट देखें (${plots.length})`,
                en: `View Plots (${plots.length})`,
              })}
            </span>
          </Link>
          <button
            onClick={openAdd}
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>
              {pickLang(lang, {
                mr: 'नवीन शेत जोडा',
                hi: 'नया खेत जोड़ें',
                en: 'Add New Farm',
              })}
            </span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <span className="text-xs font-semibold text-slate-500">
            {pickLang(lang, { mr: 'एकूण शेते', hi: 'कुल खेत', en: 'Total Farms' })}
          </span>
          <p className="text-2xl font-black text-emerald-900 mt-1">{farms.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <span className="text-xs font-semibold text-slate-500">
            {pickLang(lang, { mr: 'एकूण क्षेत्रफळ', hi: 'कुल क्षेत्रफल', en: 'Total Farm Area' })}
          </span>
          <p className="text-2xl font-black text-emerald-900 mt-1">
            {totalArea.toFixed(1)} {pickLang(lang, { mr: 'एकर', hi: 'एकड़', en: 'Acres' })}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <span className="text-xs font-semibold text-slate-500">
            {pickLang(lang, { mr: 'सक्रिय पिके', hi: 'सक्रिय फसलें', en: 'Active Crops' })}
          </span>
          <p className="text-2xl font-black text-emerald-900 mt-1">{crops.length}</p>
        </div>
      </div>

      {/* Farms Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {farms.map(farm => {
            const farmPlots = plots.filter(
              p => p.farm_id === farm.id || (!p.farm_id && farm.id === 'farm-1')
            );
            const farmHasPlots = farm.has_plots !== false;

            return (
              <div
                key={farm.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        <h3 className="text-lg font-black text-slate-900">{farm.name}</h3>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          {farm.total_acres} {pickLang(lang, { mr: 'एकर', hi: 'एकड़', en: 'Acres' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{farm.location || `${farm.district || 'Pune'}, ${farm.state || 'Maharashtra'}`}</span>
                      </p>
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => openEdit(farm)}
                        className="p-2 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50"
                        title="Edit Farm"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(farm.id)}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50"
                        title="Delete Farm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Plot Mode Badge */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span
                      className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg font-semibold border ${
                        farmHasPlots
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>
                        {farmHasPlots
                          ? pickLang(lang, {
                              mr: `डिजिटल प्लॉट्स (${farmPlots.length})`,
                              hi: `डिजिटल प्लॉट (${farmPlots.length})`,
                              en: `Divided into Plots (${farmPlots.length})`,
                            })
                          : pickLang(lang, {
                              mr: 'अखंड शेत (प्लॉट विभाजन नाही)',
                              hi: 'संपूर्ण खेत (बिना प्लॉट विभाजन)',
                              en: 'Single Undivided Farm (No Plots)',
                            })}
                      </span>
                    </span>

                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <Droplets className="w-3.5 h-3.5" />
                      <span>{(farm.irrigation_sources || ['pump']).join(' + ')}</span>
                    </span>
                  </div>

                  {farm.notes && <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">{farm.notes}</p>}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  {farmHasPlots ? (
                    <Link
                      to="/plots"
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1"
                    >
                      <span>
                        {pickLang(lang, {
                          mr: 'प्लॉट व्यवस्थापन पहा',
                          hi: 'प्लॉट प्रबंधन देखें',
                          en: 'Manage Digital Plots',
                        })}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <Link
                      to="/crops"
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1"
                    >
                      <Wheat className="w-3.5 h-3.5" />
                      <span>
                        {pickLang(lang, {
                          mr: 'या शेतात थेट पीक जोडा',
                          hi: 'इस खेत में सीधे फसल जोड़ें',
                          en: 'Assign Crops Directly to Farm',
                        })}
                      </span>
                    </Link>
                  )}

                  <span className="text-[11px] text-slate-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{pickLang(lang, { mr: 'सक्रिय', hi: 'सक्रिय', en: 'Active' })}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Farm Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">
                {editingFarm
                  ? pickLang(lang, { mr: 'शेत माहिती बदला', hi: 'खेत विवरण संपादित करें', en: 'Edit Farm' })
                  : pickLang(lang, { mr: 'नवीन शेत जोडा', hi: 'नया खेत जोड़ें', en: 'Add New Farm' })}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pickLang(lang, { mr: 'शेताचे नाव', hi: 'खेत का नाम', en: 'Farm Name' })} *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="उदा. निरा काठ शेती / मळा"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pickLang(lang, { mr: 'क्षेत्रफळ (एकर)', hi: 'क्षेत्रफल (एकड़)', en: 'Area (Acres)' })} *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    value={totalAcres}
                    onChange={e => setTotalAcres(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pickLang(lang, { mr: 'जिल्हा', hi: 'जिला', en: 'District' })}
                  </label>
                  <input
                    type="text"
                    value={district}
                    onChange={e => setDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pickLang(lang, { mr: 'गाव / ठिकाण', hi: 'गाँव / स्थान', en: 'Location / Village' })}
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="उदा. बारामती, जि. पुणे"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              {/* Plot Division Option */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                <label className="flex items-center space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasPlots}
                    onChange={e => setHasPlots(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span className="text-xs font-bold text-emerald-950">
                    {pickLang(lang, {
                      mr: 'हे शेत डिजिटल प्लॉटमध्ये विभागलेले आहे (अखंड शेतासाठी बंद ठेवा)',
                      hi: 'यह खेत डिजिटल प्लॉट में विभाजित है (अविभाजित खेत के लिए अनचेक करें)',
                      en: 'This farm is divided into digital plots (uncheck for undivided farm)',
                    })}
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {pickLang(lang, { mr: 'मातीचा प्रकार', hi: 'मिट्टी का प्रकार', en: 'Soil Types' })}
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['black', 'alluvial', 'loamy', 'red'] as SoilType[]).map(s => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => toggleSoil(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        soilTypes.includes(s)
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-700 border-slate-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {pickLang(lang, { mr: 'सिंचन स्रोत', hi: 'सिंचाई स्रोत', en: 'Irrigation Sources' })}
                </label>
                <div className="flex gap-2">
                  {(['canal', 'pump'] as const).map(src => (
                    <button
                      type="button"
                      key={src}
                      onClick={() => toggleIrr(src)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        irrigationSources.includes(src)
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-slate-50 text-slate-700 border-slate-300'
                      }`}
                    >
                      {src === 'canal'
                        ? pickLang(lang, { mr: 'कालवा', hi: 'नहर', en: 'Canal' })
                        : pickLang(lang, { mr: 'विहीर / बोर पंप', hi: 'कुआं / पंप', en: 'Well / Bore Pump' })}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pickLang(lang, { mr: 'विशेष नोंद', hi: 'टिप्पणी', en: 'Notes' })}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700"
                >
                  {pickLang(lang, { mr: 'रद्द करा', hi: 'रद्द करें', en: 'Cancel' })}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
                >
                  {pickLang(lang, { mr: 'जतन करा', hi: 'सहेजें', en: 'Save Farm' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
