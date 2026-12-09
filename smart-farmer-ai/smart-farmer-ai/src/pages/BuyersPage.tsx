import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Store,
  MapPin,
  Phone,
  Send,
  Plus,
  AlertCircle,
  CheckCircle2,
  Clock,
  X,
} from 'lucide-react';
import { MandiService, WORKFLOW_STEPS as WF_STEPS } from '../services/mandisetu';
import { BuyerProfile, BuyerVerificationStatus, MarketOrder } from '../types';
import { pickLang, WORKFLOW_LABELS } from '../utils/i18nHelpers';

export const BuyersPage: React.FC = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const [buyers, setBuyers] = useState<BuyerProfile[]>(() => MandiService.getBuyers());
  const [orders, setOrders] = useState<MarketOrder[]>(() => MandiService.getOrders());
  const [cropFilter, setCropFilter] = useState('all');

  // Selling request modal
  const [selectedBuyer, setSelectedBuyer] = useState<BuyerProfile | null>(null);
  const [reqCrop, setReqCrop] = useState('कांदा (Onion)');
  const [reqQty, setReqQty] = useState(100);
  const [reqPrice, setReqPrice] = useState(2500);
  const [reqTransport, setReqTransport] = useState(12000);
  const [reqNotes, setReqNotes] = useState('');

  // Add buyer modal
  const [addBuyerOpen, setAddBuyerOpen] = useState(false);
  const [bName, setBName] = useState('');
  const [bOrg, setBOrg] = useState('');
  const [bDistrict, setBDistrict] = useState('Pune');
  const [bPhone, setBPhone] = useState('');
  const [bQty, setBQty] = useState(100);

  const filteredBuyers = buyers.filter(
    b => cropFilter === 'all' || b.supportedCrops.includes(cropFilter)
  );

  const verificationBadge = (status: BuyerVerificationStatus) => {
    if (status === 'verified') {
      return (
        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
          <CheckCircle2 className="w-3 h-3" />
          <span>Verified</span>
        </span>
      );
    }
    if (status === 'pending_kyc') {
      return (
        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
          <Clock className="w-3 h-3" />
          <span>Pending KYC (Demo)</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-300">
        <AlertCircle className="w-3 h-3" />
        <span>Demo Profile (Unverified)</span>
      </span>
    );
  };

  const handleSendRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBuyer) return;
    const gross = Number(reqQty) * Number(reqPrice);
    const handling = Math.round(gross * 0.02);
    const net = gross - Number(reqTransport) - handling;

    MandiService.createOrder({
      buyerId: selectedBuyer.id,
      buyerName: selectedBuyer.name,
      cropName: reqCrop,
      quantityQuintals: Number(reqQty),
      agreedPricePerQuintal: Number(reqPrice),
      transportCost: Number(reqTransport),
      handlingCost: handling,
      grossValue: gross,
      netRealization: net,
      status: 'request_created',
      notes: reqNotes,
    });
    setOrders(MandiService.getOrders());
    setSelectedBuyer(null);
  };

  const handleAdvanceStatus = (order: MarketOrder) => {
    const idx = WF_STEPS.indexOf(order.status);
    if (idx < WF_STEPS.length - 1) {
      setOrders(MandiService.updateOrderStatus(order.id, WF_STEPS[idx + 1]));
    }
  };

  const handleAddBuyer = (e: React.FormEvent) => {
    e.preventDefault();
    MandiService.addBuyer({
      name: bName,
      organization: bOrg || bName,
      buyerType: 'Direct Buyer',
      verificationStatus: 'pending_kyc',
      supportedCrops: ['onion', 'wheat', 'tomato'],
      requiredQuantityQuintals: Number(bQty),
      location: `${bDistrict}, Maharashtra`,
      district: bDistrict,
      phone: bPhone,
    });
    setBuyers(MandiService.getBuyers());
    setAddBuyerOpen(false);
    setBName('');
    setBOrg('');
    setBPhone('');
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <Store className="w-6 h-6 text-emerald-700" />
            <span>
              {pickLang(lang, {
                mr: 'खरेदीदार नेटवर्क आणि विक्री विनंत्या',
                hi: 'खरीदार नेटवर्क और बिक्री अनुरोध',
                en: 'Buyer Discovery & Selling Requests',
              })}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {pickLang(lang, {
              mr: 'थेट व्यापारी, निर्यातदार आणि प्रक्रिया केंद्रांना विक्री विनंती पाठवा.',
              hi: 'व्यापारियों, निर्यातकों और मिलों से जुड़ें और बिक्री अनुरोध भेजें।',
              en: 'Discover regional buyers, inspect verification status transparently, and track selling orders.',
            })}
          </p>
        </div>

        <button
          onClick={() => setAddBuyerOpen(true)}
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add Buyer Contact</span>
        </button>
      </div>

      {/* Transparency Banner */}
      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start space-x-2">
        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <span>
          Sample buyer profiles are transparently marked as <strong>Demo Profile (Unverified)</strong> or{' '}
          <strong>Pending KYC</strong>. Demo buyers are never presented as KYC-verified.
        </span>
      </div>

      {/* Crop Filter */}
      <div className="flex flex-wrap gap-2 text-xs">
        {['all', 'onion', 'wheat', 'sugarcane', 'tomato', 'potato', 'soybean'].map(c => (
          <button
            key={c}
            onClick={() => setCropFilter(c)}
            className={`px-3.5 py-1.5 rounded-xl font-bold capitalize border ${
              cropFilter === c
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {c === 'all' ? 'All Crops' : c}
          </button>
        ))}
      </div>

      {/* Buyers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredBuyers.map(buyer => (
          <div
            key={buyer.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-black text-slate-900 text-sm sm:text-base">{buyer.name}</h3>
                  <p className="text-xs text-slate-500">{buyer.buyerType}</p>
                </div>
                {verificationBadge(buyer.verificationStatus)}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {buyer.supportedCrops.map(sc => (
                  <span
                    key={sc}
                    className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-200 capitalize"
                  >
                    {sc}
                  </span>
                ))}
              </div>

              <div className="text-xs text-slate-600 space-y-1">
                <p className="flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{buyer.location}</span>
                </p>
                <p className="flex items-center space-x-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{buyer.phone}</span>
                </p>
                <p>
                  Required Quantity: <strong>{buyer.requiredQuantityQuintals}+ Quintals</strong>
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedBuyer(buyer);
                setReqQty(Math.min(100, buyer.requiredQuantityQuintals));
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center space-x-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Selling Request</span>
            </button>
          </div>
        ))}
      </div>

      {/* Active Orders & Transaction Tracking */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h3 className="text-base font-black text-slate-900">
          Order & Transaction Workflow Tracking ({orders.length})
        </h3>
        <div className="space-y-3">
          {orders.map(ord => {
            const wf = WORKFLOW_LABELS[ord.status] || WORKFLOW_LABELS.request_created;
            const canAdvance = ord.status !== 'transaction_completed';
            return (
              <div
                key={ord.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <h4 className="font-bold text-slate-900 text-sm">
                      {ord.cropName} — {ord.quantityQuintals} Qtl → {ord.buyerName}
                    </h4>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${wf.color}`}>
                      {pickLang(lang, wf)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Price: ₹{ord.agreedPricePerQuintal}/qtl • Est. Net:{' '}
                    <strong className="text-emerald-700">₹{ord.netRealization.toLocaleString('en-IN')}</strong> • Updated:{' '}
                    {ord.updatedAt}
                  </p>
                </div>

                {canAdvance && (
                  <button
                    onClick={() => handleAdvanceStatus(ord)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0"
                  >
                    Advance Stage →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Send Selling Request Modal */}
      {selectedBuyer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base text-slate-900">Send Selling Request</h3>
              <button onClick={() => setSelectedBuyer(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">Buyer: <strong>{selectedBuyer.name}</strong></p>

            <form onSubmit={handleSendRequest} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={reqCrop}
                onChange={e => setReqCrop(e.target.value)}
                placeholder="Crop Name"
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Quantity (Qtl)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={reqQty}
                    onChange={e => setReqQty(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Expected Price (₹/Qtl)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={reqPrice}
                    onChange={e => setReqPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Est. Transport Cost (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={reqTransport}
                  onChange={e => setReqTransport(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <textarea
                rows={2}
                value={reqNotes}
                onChange={e => setReqNotes(e.target.value)}
                placeholder="Lot details, grade, pickup schedule..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => setSelectedBuyer(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Buyer Modal */}
      {addBuyerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">Add Buyer Contact</h3>
              <button onClick={() => setAddBuyerOpen(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddBuyer} className="space-y-3 text-xs">
              <input type="text" required value={bName} onChange={e => setBName(e.target.value)} placeholder="Buyer / Trader Name" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              <input type="text" value={bOrg} onChange={e => setBOrg(e.target.value)} placeholder="Organization / Firm" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required value={bDistrict} onChange={e => setBDistrict(e.target.value)} placeholder="District" className="px-3 py-2 rounded-xl border border-slate-300" />
                <input type="number" min="1" required value={bQty} onChange={e => setBQty(Number(e.target.value))} placeholder="Min Qty (Qtl)" className="px-3 py-2 rounded-xl border border-slate-300" />
              </div>
              <input type="text" required value={bPhone} onChange={e => setBPhone(e.target.value)} placeholder="Phone Number" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => setAddBuyerOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold">Save Buyer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
