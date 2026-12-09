import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Handshake,
  Users,
  Plus,
  Send,
  CheckCircle2,
  Package,
  X,
} from 'lucide-react';
import { FarmDB } from '../services/db';
import { MandiService, WORKFLOW_STEPS as WF_STEPS } from '../services/mandisetu';
import { FpoGroup, MarketOrder } from '../types';
import { pickLang, WORKFLOW_LABELS } from '../utils/i18nHelpers';

export const FpoCollectivePage: React.FC = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const [groups, setGroups] = useState<FpoGroup[]>(() => MandiService.getFpoGroups());
  const [orders, setOrders] = useState<MarketOrder[]>(() => MandiService.getOrders());
  const buyers = MandiService.getBuyers();

  // Create FPO Group Modal
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [gName, setGName] = useState('');
  const [gDistrict, setGDistrict] = useState('Pune');
  const [gCrop, setGCrop] = useState('कांदा (Onion)');
  const [gTarget, setGTarget] = useState(300);

  // Add Farmer Contribution Modal
  const [contribGroupId, setContribGroupId] = useState<string | null>(null);
  const [cFarmer, setCFarmer] = useState('');
  const [cVillage, setCVillage] = useState('बारामती');
  const [cQty, setCQty] = useState(50);
  const [cGrade, setCGrade] = useState('Grade A / Red');

  // Collective Selling Request Modal
  const [sellGroup, setSellGroup] = useState<FpoGroup | null>(null);
  const [sellBuyerId, setSellBuyerId] = useState(buyers[1]?.id || buyers[0]?.id || '');
  const [sellPrice, setSellPrice] = useState(2580);
  const [sellTransport, setSellTransport] = useState(28000);

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    MandiService.createFpoGroup({
      name: gName,
      district: gDistrict,
      state: 'Maharashtra',
      cropKey: gCrop.toLowerCase().includes('wheat') || gCrop.includes('गहू') ? 'wheat' : 'onion',
      cropName: gCrop,
      targetQuantityQuintals: Number(gTarget),
      status: 'collecting',
    });
    setGroups(MandiService.getFpoGroups());
    setGroupModalOpen(false);
    setGName('');
  };

  const handleAddContribution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contribGroupId) return;
    const updated = MandiService.addFpoContribution(contribGroupId, {
      farmerName: cFarmer,
      village: cVillage,
      quantityQuintals: Number(cQty),
      grade: cGrade,
    });
    setGroups(updated);
    setContribGroupId(null);
    setCFarmer('');
  };

  const handleSubmitCollectiveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellGroup) return;
    const totalQty = sellGroup.contributions.reduce((s, c) => s + Number(c.quantityQuintals), 0);
    const buyer = buyers.find(b => b.id === sellBuyerId) || buyers[0];
    const gross = totalQty * Number(sellPrice);
    const handling = Math.round(gross * 0.02);
    const net = gross - Number(sellTransport) - handling;

    MandiService.createOrder({
      buyerId: buyer?.id,
      buyerName: buyer?.name || 'Bulk Buyer',
      fpoGroupId: sellGroup.id,
      fpoGroupName: sellGroup.name,
      cropName: sellGroup.cropName,
      quantityQuintals: totalQty,
      agreedPricePerQuintal: Number(sellPrice),
      transportCost: Number(sellTransport),
      handlingCost: handling,
      grossValue: gross,
      netRealization: net,
      status: 'request_created',
      notes: `Collective FPO selling request from ${sellGroup.name}`,
    });
    setOrders(MandiService.getOrders());
    setSellGroup(null);
  };

  const handleAdvanceOrder = async (ord: MarketOrder) => {
    const idx = WF_STEPS.indexOf(ord.status);
    if (idx < WF_STEPS.length - 1) {
      const nextStatus = WF_STEPS[idx + 1];
      setOrders(MandiService.updateOrderStatus(ord.id, nextStatus));
      if (nextStatus === 'transaction_completed') {
        await FarmDB.addFinanceItem({
          type: 'income',
          category: 'cat_sale_onion',
          amount: ord.netRealization,
          date: new Date().toISOString().split('T')[0],
          crop_name: ord.cropName,
          payment_mode: 'bank_upi',
          notes: `MANDISETU FPO Order Completed: ${ord.buyerName} (${ord.quantityQuintals} Qtl)`,
        });
      }
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <Handshake className="w-6 h-6 text-emerald-700" />
            <span>
              {pickLang(lang, {
                mr: 'FPO व एकत्रित विक्री (Collective Selling)',
                hi: 'FPO व सामूहिक बिक्री (Collective Selling)',
                en: 'FPO & Collective Bulk Selling',
              })}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {pickLang(lang, {
              mr: 'शेतकरी गट एकत्र करून मोठ्या प्रमाणावर (३००+ क्विंटल) मालाची थेट विक्री करा आणि वाहतूक खर्च वाचवा.',
              hi: 'किसान समूह बनाकर बड़ी मात्रा (300+ क्विंटल) में उपज बेचें और बेहतर भाव पाएं।',
              en: 'Pool crop quantities with neighboring farmers to unlock bulk buyer contracts and lower transport cost.',
            })}
          </p>
        </div>

        <button
          onClick={() => setGroupModalOpen(true)}
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>
            {pickLang(lang, {
              mr: 'नवीन FPO गट तयार करा',
              hi: 'नया FPO समूह बनाएं',
              en: 'Create FPO Group',
            })}
          </span>
        </button>
      </div>

      {/* FPO Groups Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {groups.map(group => {
          const combinedQty = group.contributions.reduce(
            (s, c) => s + Number(c.quantityQuintals || 0),
            0
          );
          const pct = Math.min(100, Math.round((combinedQty / (group.targetQuantityQuintals || 1)) * 100));

          return (
            <div
              key={group.id}
              className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-black text-slate-900">{group.name}</h3>
                  <p className="text-xs text-slate-500">
                    {group.cropName} • {group.district}, {group.state}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {combinedQty} / {group.targetQuantityQuintals} Qtl
                </span>
              </div>

              {/* Combined Pool Progress */}
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700">Combined Pool Quantity:</span>
                  <span className="text-emerald-700">{combinedQty} Quintals ({pct}%)</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-2.5 bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>

              {/* Farmer Contributions List */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 flex items-center space-x-1">
                  <Users className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Contributing Farmers ({group.contributions.length})</span>
                </p>
                <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {group.contributions.map(c => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-100"
                    >
                      <div>
                        <span className="font-bold text-slate-800">{c.farmerName}</span>
                        <span className="text-[11px] text-slate-500 block">
                          {c.village} • {c.grade}
                        </span>
                      </div>
                      <span className="font-black text-emerald-700">{c.quantityQuintals} Qtl</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setContribGroupId(group.id)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold flex items-center justify-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Quantity</span>
                </button>
                <button
                  onClick={() => setSellGroup(group)}
                  disabled={combinedQty <= 0}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center space-x-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Collective Request</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Collective Selling Workflow & Transaction Tracker */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h3 className="text-base font-black text-slate-900 flex items-center space-x-2">
          <Package className="w-5 h-5 text-emerald-700" />
          <span>Transparent 6-Step Selling Workflow & Transactions</span>
        </h3>

        <div className="space-y-4">
          {orders.map(ord => {
            const currentIdx = WF_STEPS.indexOf(ord.status);
            return (
              <div
                key={ord.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-black text-slate-900 text-sm">
                      {ord.fpoGroupName ? `${ord.fpoGroupName} • ` : ''}
                      {ord.cropName} ({ord.quantityQuintals} Qtl) → {ord.buyerName}
                    </h4>
                    <p className="text-xs text-slate-600">
                      Gross: ₹{ord.grossValue.toLocaleString('en-IN')} | Est. Net:{' '}
                      <strong className="text-emerald-700">
                        ₹{ord.netRealization.toLocaleString('en-IN')}
                      </strong>
                    </p>
                  </div>

                  {ord.status !== 'transaction_completed' ? (
                    <button
                      onClick={() => handleAdvanceOrder(ord)}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold self-start md:self-auto"
                    >
                      Move to Next Step →
                    </button>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Completed & Logged</span>
                    </span>
                  )}
                </div>

                {/* 6-Step Stepper */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {WF_STEPS.map((step, i) => {
                    const done = i <= currentIdx;
                    const label = WORKFLOW_LABELS[step];
                    return (
                      <div
                        key={step}
                        className={`p-2 rounded-xl border text-[11px] font-bold text-center ${
                          done
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-white text-slate-400 border-slate-200'
                        }`}
                      >
                        {pickLang(lang, label)}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: Create FPO Group */}
      {groupModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">Create Farmer FPO Group</h3>
              <button onClick={() => setGroupModalOpen(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateGroup} className="space-y-3 text-xs">
              <input type="text" required value={gName} onChange={e => setGName(e.target.value)} placeholder="Group Name (e.g. Baramati Onion Collective)" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required value={gDistrict} onChange={e => setGDistrict(e.target.value)} placeholder="District" className="px-3 py-2 rounded-xl border border-slate-300" />
                <input type="text" required value={gCrop} onChange={e => setGCrop(e.target.value)} placeholder="Crop" className="px-3 py-2 rounded-xl border border-slate-300" />
              </div>
              <input type="number" min="10" required value={gTarget} onChange={e => setGTarget(Number(e.target.value))} placeholder="Target Quantity (Quintals)" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => setGroupModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold">Create Group</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Farmer Quantity */}
      {contribGroupId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">Add Farmer Contribution</h3>
              <button onClick={() => setContribGroupId(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddContribution} className="space-y-3 text-xs">
              <input type="text" required value={cFarmer} onChange={e => setCFarmer(e.target.value)} placeholder="Farmer Name" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required value={cVillage} onChange={e => setCVillage(e.target.value)} placeholder="Village" className="px-3 py-2 rounded-xl border border-slate-300" />
                <input type="number" min="1" required value={cQty} onChange={e => setCQty(Number(e.target.value))} placeholder="Quintals" className="px-3 py-2 rounded-xl border border-slate-300" />
              </div>
              <input type="text" required value={cGrade} onChange={e => setCGrade(e.target.value)} placeholder="Quality Grade" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => setContribGroupId(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold">Add to Pool</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Submit Collective Selling Request */}
      {sellGroup && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">Submit Collective Selling Request</h3>
              <button onClick={() => setSellGroup(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitCollectiveRequest} className="space-y-3 text-xs">
              <p className="font-bold text-emerald-800">{sellGroup.name}</p>
              <div>
                <label className="block font-bold mb-1">Select Buyer</label>
                <select value={sellBuyerId} onChange={e => setSellBuyerId(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
                  {buyers.map(b => (
                    <option key={b.id} value={b.id}>{b.name} ({b.district})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Price (₹/Qtl)</label>
                  <input type="number" min="1" required value={sellPrice} onChange={e => setSellPrice(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Bulk Transport (₹)</label>
                  <input type="number" min="0" required value={sellTransport} onChange={e => setSellTransport(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => setSellGroup(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold">Submit Collective Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
