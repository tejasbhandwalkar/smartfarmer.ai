import {
  AIChatMessage,
  BuyerProfile,
  CropIdentifyResult,
  FpoContribution,
  FpoGroup,
  MandiPriceRecord,
  MarketComparisonRow,
  MarketOrder,
  OrderWorkflowStatus,
  VisionDiagnosisResult,
} from '../types';
import { FarmDB } from './db';
import { OfflineSync } from './offlineSync';

const getLocal = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(`sfm_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const setLocal = <T>(key: string, val: T): void => {
  localStorage.setItem(`sfm_${key}`, JSON.stringify(val));
  if (!OfflineSync.isOnline()) {
    OfflineSync.addDraft(key, 'update', `Offline save: ${key}`);
  }
};

export const INITIAL_BUYERS: BuyerProfile[] = [
  {
    id: 'buyer-1',
    name: 'सदाशिवराव देशमुख (सह्याद्री अ‍ॅग्रो ट्रेडर्स)',
    organization: 'Sahyadri Agro Traders (Demo Profile)',
    buyerType: 'Wholesale Mandi Trader',
    verificationStatus: 'demo_unverified',
    supportedCrops: ['onion', 'potato', 'tomato'],
    requiredQuantityQuintals: 250,
    location: 'Gultekdi Market Yard, Pune',
    district: 'Pune',
    phone: '+91-98220-00101 (Demo)',
    notes: 'नमुना खरेदीदार प्रोफाइल — वास्तविक व्यवहारापूर्वी कागदपत्रे तपासा.',
  },
  {
    id: 'buyer-2',
    name: 'नवनाथ काळे (लासलगाव एक्सपोर्ट हब)',
    organization: 'Lasalgaon Onion Exports (Demo Profile)',
    buyerType: 'Exporter & Bulk Buyer',
    verificationStatus: 'demo_unverified',
    supportedCrops: ['onion'],
    requiredQuantityQuintals: 300,
    location: 'Lasalgaon APMC, Nashik',
    district: 'Nashik',
    phone: '+91-98230-00202 (Demo)',
    notes: 'FPO एकत्रित विक्रीसाठी ३००+ क्विंटल ग्रेड-A कांदा मागणी (डेमो).',
  },
  {
    id: 'buyer-3',
    name: 'राजेश शहा (वाशी फ्रेश सप्लाय चेन)',
    organization: 'Vashi Fresh Supply Chain (Demo Profile)',
    buyerType: 'Retail Chain Aggregator',
    verificationStatus: 'pending_kyc',
    supportedCrops: ['onion', 'tomato', 'wheat', 'potato'],
    requiredQuantityQuintals: 150,
    location: 'Vashi APMC, Navi Mumbai',
    district: 'Mumbai',
    phone: '+91-98190-00303 (Demo)',
    notes: 'थेट शेतकरी गटांकडून खरेदी (KYC प्रलंबित डेमो प्रोफाइल).',
  },
  {
    id: 'buyer-4',
    name: 'भीमा कृषी प्रक्रिया केंद्र',
    organization: 'Bhima Agro Processing (Demo Profile)',
    buyerType: 'Processor / Mill',
    verificationStatus: 'demo_unverified',
    supportedCrops: ['wheat', 'soybean', 'gram', 'sugarcane'],
    requiredQuantityQuintals: 200,
    location: 'Baramati MIDC, Pune',
    district: 'Pune',
    phone: '+91-94220-00404 (Demo)',
    notes: 'लोकवन गहू, हरभरा व सोयाबीन खरेदी केंद्र (डेमो).',
  },
];

export const INITIAL_FPO_GROUPS: FpoGroup[] = [
  {
    id: 'fpo-1',
    name: 'नीरा-बारामती कांदा उत्पादक गट (FPO)',
    district: 'Pune',
    state: 'Maharashtra',
    cropKey: 'onion',
    cropName: 'कांदा (Onion)',
    targetQuantityQuintals: 300,
    status: 'ready_for_sale',
    notes: 'एकत्रित विक्रीद्वारे वाहतूक खर्चात बचत आणि थेट मोठ्या खरेदीदारांशी करार.',
    contributions: [
      {
        id: 'fc-1',
        fpoGroupId: 'fpo-1',
        farmerName: 'शेतकरी अ (आपले शेत)',
        village: 'बारामती',
        quantityQuintals: 50,
        grade: 'Grade A / Red',
        addedAt: '2026-12-06',
      },
      {
        id: 'fc-2',
        fpoGroupId: 'fpo-1',
        farmerName: 'शेतकरी ब (विजय पाटील)',
        village: 'माळेगाव',
        quantityQuintals: 100,
        grade: 'Grade A / Red',
        addedAt: '2026-12-07',
      },
      {
        id: 'fc-3',
        fpoGroupId: 'fpo-1',
        farmerName: 'शेतकरी क (महेश जाधव)',
        village: 'निरा',
        quantityQuintals: 150,
        grade: 'FAQ / Medium',
        addedAt: '2026-12-08',
      },
    ],
  },
  {
    id: 'fpo-2',
    name: 'इंदापूर लोकवन गहू उत्पादक संघ',
    district: 'Pune',
    state: 'Maharashtra',
    cropKey: 'wheat',
    cropName: 'गहू (Wheat)',
    targetQuantityQuintals: 250,
    status: 'collecting',
    notes: 'रब्बी हंगाम लोकवन गहू एकत्रित विक्री गट.',
    contributions: [
      {
        id: 'fc-4',
        fpoGroupId: 'fpo-2',
        farmerName: 'शेतकरी अ (आपले शेत)',
        village: 'बारामती',
        quantityQuintals: 80,
        grade: 'Lokwan Grade A',
        addedAt: '2026-12-07',
      },
    ],
  },
];

export const INITIAL_ORDERS: MarketOrder[] = [
  {
    id: 'ord-1',
    buyerId: 'buyer-2',
    buyerName: 'नवनाथ काळे (लासलगाव एक्सपोर्ट हब)',
    fpoGroupId: 'fpo-1',
    fpoGroupName: 'नीरा-बारामती कांदा उत्पादक गट (FPO)',
    cropName: 'कांदा (Onion)',
    quantityQuintals: 300,
    agreedPricePerQuintal: 2560,
    transportCost: 32000,
    handlingCost: 15360,
    grossValue: 768000,
    netRealization: 720640,
    status: 'negotiation',
    notes: '३०० क्विंटल FPO एकत्रित लॉटसाठी दर चर्चा सुरू आहे (डेमो ऑर्डर).',
    createdAt: '2026-12-08',
    updatedAt: '2026-12-09',
  },
];

export const WORKFLOW_STEPS: OrderWorkflowStatus[] = [
  'request_created',
  'buyer_contacted',
  'negotiation',
  'order_confirmed',
  'produce_dispatched',
  'transaction_completed',
];

export const MandiService = {
  async fetchMandiPrices(params?: {
    crop?: string;
    state?: string;
    district?: string;
  }): Promise<{ isLive: boolean; source: string; records: MandiPriceRecord[] }> {
    const cacheKey = `mandi_cache_${params?.crop || 'all'}_${params?.state || 'all'}_${params?.district || 'all'}`;
    try {
      const qs = new URLSearchParams();
      if (params?.crop && params.crop !== 'all') qs.set('crop', params.crop);
      if (params?.state && params.state !== 'all') qs.set('state', params.state);
      if (params?.district && params.district !== 'all') qs.set('district', params.district);

      const res = await fetch(`/api/mandi?${qs.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        isLive: boolean;
        source: string;
        records: MandiPriceRecord[];
      };
      setLocal(cacheKey, data);
      return data;
    } catch {
      const cached = getLocal<{ isLive: boolean; source: string; records: MandiPriceRecord[] } | null>(
        cacheKey,
        null
      );
      if (cached) {
        return {
          ...cached,
          isLive: false,
          source: `${cached.source} (Offline Cached)`,
        };
      }
      return {
        isLive: false,
        source: 'Offline / API Unavailable — No live prices fetched',
        records: [],
      };
    }
  },

  calculateMarketComparison(
    records: MandiPriceRecord[],
    quantity: number,
    transportPerKmPerQuintal = 0.45,
    handlingPct = 2.0,
    otherExpenses = 0
  ): MarketComparisonRow[] {
    return records.map(r => {
      const grossValue = Math.round(quantity * r.modalPrice);
      const distanceKm = r.distanceFromBaramatiKm || 100;
      const transportCost = Math.round(distanceKm * quantity * transportPerKmPerQuintal);
      const handlingCost = Math.round((grossValue * handlingPct) / 100);
      const netRealization = grossValue - transportCost - handlingCost - otherExpenses;
      return {
        marketId: r.id,
        market: r.market,
        district: r.district,
        state: r.state,
        modalPrice: r.modalPrice,
        unit: r.unit,
        distanceKm,
        transportCost,
        handlingCost,
        otherExpenses,
        grossValue,
        netRealization,
        updatedDate: r.updatedDate,
        source: r.source,
        isLive: r.isLive,
      };
    });
  },

  async buildFarmContextSnapshot() {
    const [farms, crops, finances, tasks, health, mandi] = await Promise.all([
      FarmDB.getFarms(),
      FarmDB.getCrops(),
      FarmDB.getFinances(),
      FarmDB.getTasks(),
      FarmDB.getCropHealthRecords(),
      this.fetchMandiPrices({ crop: 'all' }),
    ]);

    const today = new Date().toISOString().split('T')[0];
    const totalAcres = farms.reduce((s, f) => s + Number(f.total_acres || 0), 0);
    const todayExpenses = finances
      .filter(f => f.type === 'expense' && f.date === today)
      .reduce((s, f) => s + Number(f.amount || 0), 0);
    const totalExpenses = finances
      .filter(f => f.type === 'expense')
      .reduce((s, f) => s + Number(f.amount || 0), 0);
    const totalIncome = finances
      .filter(f => f.type === 'income')
      .reduce((s, f) => s + Number(f.amount || 0), 0);

    return {
      totalAcres,
      farmsCount: farms.length,
      crops: crops.map(c => ({
        name: c.crop_name,
        variety: c.variety,
        stage: c.growth_stage,
        expectedHarvest: c.expected_harvest_date,
      })),
      todayExpenses,
      totalExpenses,
      totalIncome,
      pendingTasks: tasks.filter(t => t.status !== 'completed').length,
      healthAlerts: health
        .filter(h => h.status !== 'resolved')
        .map(h => `${h.crop_name}: ${h.symptoms}`),
      latestMandi: mandi.records.slice(0, 6).map(m => ({
        crop: m.cropEn,
        market: m.market,
        modalPrice: m.modalPrice,
      })),
    };
  },

  async callGeminiEndpoint(payload: Record<string, unknown>): Promise<{
    configured: boolean;
    source: string;
    text?: string;
    vision?: VisionDiagnosisResult;
    identification?: CropIdentifyResult;
    error?: string;
  }> {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`AI API returned HTTP ${res.status}`);
    }
    return res.json();
  },

  // Buyers
  getBuyers(): BuyerProfile[] {
    return getLocal<BuyerProfile[]>('buyers', INITIAL_BUYERS);
  },

  addBuyer(buyer: Omit<BuyerProfile, 'id'>): BuyerProfile {
    const all = this.getBuyers();
    const created: BuyerProfile = { ...buyer, id: `buyer-${Date.now()}` };
    setLocal('buyers', [created, ...all]);
    return created;
  },

  // FPO Groups
  getFpoGroups(): FpoGroup[] {
    return getLocal<FpoGroup[]>('fpo_groups', INITIAL_FPO_GROUPS);
  },

  createFpoGroup(group: Omit<FpoGroup, 'id' | 'contributions'>): FpoGroup {
    const all = this.getFpoGroups();
    const created: FpoGroup = { ...group, id: `fpo-${Date.now()}`, contributions: [] };
    setLocal('fpo_groups', [created, ...all]);
    return created;
  },

  addFpoContribution(
    fpoGroupId: string,
    contribution: Omit<FpoContribution, 'id' | 'fpoGroupId' | 'addedAt'>
  ): FpoGroup[] {
    const all = this.getFpoGroups();
    const updated = all.map(g => {
      if (g.id !== fpoGroupId) return g;
      const newContrib: FpoContribution = {
        ...contribution,
        id: `fc-${Date.now()}`,
        fpoGroupId,
        addedAt: new Date().toISOString().split('T')[0],
      };
      const nextContribs = [...g.contributions, newContrib];
      const totalQ = nextContribs.reduce((s, c) => s + Number(c.quantityQuintals), 0);
      return {
        ...g,
        status: totalQ >= g.targetQuantityQuintals ? ('ready_for_sale' as const) : g.status,
        contributions: nextContribs,
      };
    });
    setLocal('fpo_groups', updated);
    return updated;
  },

  // Orders & 6-Step Selling Workflow
  getOrders(): MarketOrder[] {
    return getLocal<MarketOrder[]>('market_orders', INITIAL_ORDERS);
  },

  createOrder(order: Omit<MarketOrder, 'id' | 'createdAt' | 'updatedAt'>): MarketOrder {
    const all = this.getOrders();
    const now = new Date().toISOString().split('T')[0];
    const created: MarketOrder = {
      ...order,
      id: `ord-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    setLocal('market_orders', [created, ...all]);
    return created;
  },

  updateOrderStatus(orderId: string, status: OrderWorkflowStatus): MarketOrder[] {
    const all = this.getOrders();
    const now = new Date().toISOString().split('T')[0];
    const updated = all.map(o => (o.id === orderId ? { ...o, status, updatedAt: now } : o));
    setLocal('market_orders', updated);
    return updated;
  },

  // AI Chat History
  getAIChatHistory(): AIChatMessage[] {
    return getLocal<AIChatMessage[]>('ai_chat_history', []);
  },

  saveAIChatHistory(messages: AIChatMessage[]): void {
    // Store last 40 messages without giant base64 thumbnails if needed
    const trimmed = messages.slice(-40).map(m => ({
      ...m,
      images: m.images?.slice(0, 2),
    }));
    setLocal('ai_chat_history', trimmed);
  },

  clearAIChatHistory(): void {
    localStorage.removeItem('sfm_ai_chat_history');
  },
};
