import type { IncomingMessage, ServerResponse } from 'node:http';

export type SupportedLang = 'mr' | 'hi' | 'en';

export interface GeminiRequestBody {
  mode: 'chat' | 'vision' | 'crop_identify' | 'market_advice';
  query?: string;
  lang?: SupportedLang;
  images?: { mimeType: string; data: string }[]; // base64 without data: prefix
  farmContext?: {
    totalAcres?: number;
    farmsCount?: number;
    crops?: { name: string; variety?: string; stage?: string; acres?: number; expectedHarvest?: string }[];
    todayExpenses?: number;
    totalExpenses?: number;
    totalIncome?: number;
    pendingTasks?: number;
    healthAlerts?: string[];
    weatherSummary?: string;
    latestMandi?: { crop: string; market: string; modalPrice: number }[];
  };
  marketContext?: {
    crop: string;
    quantityQuintals: number;
    grade?: string;
    originDistrict?: string;
    dataSource: string;
    dataDate: string;
    isLive: boolean;
    comparisons: {
      market: string;
      district: string;
      modalPrice: number;
      distanceKm: number;
      transportCost: number;
      handlingCost: number;
      grossValue: number;
      netRealization: number;
    }[];
  };
}

export interface MandiApiRecord {
  id: string;
  cropKey: string;
  cropEn: string;
  cropMr: string;
  cropHi: string;
  state: string;
  district: string;
  market: string;
  grade: string;
  unit: 'Quintal' | 'Ton';
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  updatedDate: string;
  source: string;
  isLive: boolean;
  distanceFromBaramatiKm: number;
  trend: { date: string; price: number }[];
}

const DEMO_MANDI_RECORDS: MandiApiRecord[] = [
  {
    id: 'demo-onion-lasalgaon',
    cropKey: 'onion',
    cropEn: 'Onion',
    cropMr: 'कांदा',
    cropHi: 'प्याज',
    state: 'Maharashtra',
    district: 'Nashik',
    market: 'Lasalgaon APMC (लासलगाव)',
    grade: 'Grade A / Red Onion',
    unit: 'Quintal',
    minPrice: 1850,
    maxPrice: 2920,
    modalPrice: 2560,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 235,
    trend: [
      { date: '03 Dec', price: 2380 },
      { date: '04 Dec', price: 2420 },
      { date: '05 Dec', price: 2470 },
      { date: '06 Dec', price: 2510 },
      { date: '07 Dec', price: 2540 },
      { date: '08 Dec', price: 2560 },
    ],
  },
  {
    id: 'demo-onion-pune',
    cropKey: 'onion',
    cropEn: 'Onion',
    cropMr: 'कांदा',
    cropHi: 'प्याज',
    state: 'Maharashtra',
    district: 'Pune',
    market: 'Pune Gultekdi APMC (पुणे)',
    grade: 'Grade A / FAQ',
    unit: 'Quintal',
    minPrice: 1750,
    maxPrice: 2780,
    modalPrice: 2420,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 105,
    trend: [
      { date: '03 Dec', price: 2250 },
      { date: '04 Dec', price: 2290 },
      { date: '05 Dec', price: 2340 },
      { date: '06 Dec', price: 2380 },
      { date: '07 Dec', price: 2400 },
      { date: '08 Dec', price: 2420 },
    ],
  },
  {
    id: 'demo-onion-mumbai',
    cropKey: 'onion',
    cropEn: 'Onion',
    cropMr: 'कांदा',
    cropHi: 'प्याज',
    state: 'Maharashtra',
    district: 'Mumbai',
    market: 'Vashi APMC Navi Mumbai (मुंबई वाशी)',
    grade: 'Grade A / Export',
    unit: 'Quintal',
    minPrice: 2050,
    maxPrice: 3100,
    modalPrice: 2680,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 245,
    trend: [
      { date: '03 Dec', price: 2520 },
      { date: '04 Dec', price: 2560 },
      { date: '05 Dec', price: 2600 },
      { date: '06 Dec', price: 2630 },
      { date: '07 Dec', price: 2650 },
      { date: '08 Dec', price: 2680 },
    ],
  },
  {
    id: 'demo-onion-baramati',
    cropKey: 'onion',
    cropEn: 'Onion',
    cropMr: 'कांदा',
    cropHi: 'प्याज',
    state: 'Maharashtra',
    district: 'Pune',
    market: 'Baramati APMC (बारामती)',
    grade: 'FAQ / Medium',
    unit: 'Quintal',
    minPrice: 1650,
    maxPrice: 2550,
    modalPrice: 2290,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 12,
    trend: [
      { date: '03 Dec', price: 2150 },
      { date: '04 Dec', price: 2180 },
      { date: '05 Dec', price: 2210 },
      { date: '06 Dec', price: 2240 },
      { date: '07 Dec', price: 2270 },
      { date: '08 Dec', price: 2290 },
    ],
  },
  {
    id: 'demo-onion-solapur',
    cropKey: 'onion',
    cropEn: 'Onion',
    cropMr: 'कांदा',
    cropHi: 'प्याज',
    state: 'Maharashtra',
    district: 'Solapur',
    market: 'Solapur APMC (सोलापूर)',
    grade: 'Red / Garwa',
    unit: 'Quintal',
    minPrice: 1600,
    maxPrice: 2680,
    modalPrice: 2340,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 160,
    trend: [
      { date: '03 Dec', price: 2190 },
      { date: '04 Dec', price: 2220 },
      { date: '05 Dec', price: 2270 },
      { date: '06 Dec', price: 2300 },
      { date: '07 Dec', price: 2320 },
      { date: '08 Dec', price: 2340 },
    ],
  },
  {
    id: 'demo-wheat-pune',
    cropKey: 'wheat',
    cropEn: 'Wheat',
    cropMr: 'गहू',
    cropHi: 'गेहूं',
    state: 'Maharashtra',
    district: 'Pune',
    market: 'Pune Gultekdi APMC (पुणे)',
    grade: 'Lokwan Grade A',
    unit: 'Quintal',
    minPrice: 2750,
    maxPrice: 3350,
    modalPrice: 3080,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 105,
    trend: [
      { date: '03 Dec', price: 2990 },
      { date: '04 Dec', price: 3010 },
      { date: '05 Dec', price: 3040 },
      { date: '06 Dec', price: 3050 },
      { date: '07 Dec', price: 3070 },
      { date: '08 Dec', price: 3080 },
    ],
  },
  {
    id: 'demo-wheat-baramati',
    cropKey: 'wheat',
    cropEn: 'Wheat',
    cropMr: 'गहू',
    cropHi: 'गेहूं',
    state: 'Maharashtra',
    district: 'Pune',
    market: 'Baramati APMC (बारामती)',
    grade: 'Lokwan FAQ',
    unit: 'Quintal',
    minPrice: 2650,
    maxPrice: 3150,
    modalPrice: 2940,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 12,
    trend: [
      { date: '03 Dec', price: 2880 },
      { date: '04 Dec', price: 2890 },
      { date: '05 Dec', price: 2910 },
      { date: '06 Dec', price: 2920 },
      { date: '07 Dec', price: 2930 },
      { date: '08 Dec', price: 2940 },
    ],
  },
  {
    id: 'demo-wheat-indore',
    cropKey: 'wheat',
    cropEn: 'Wheat',
    cropMr: 'गहू',
    cropHi: 'गेहूं',
    state: 'Madhya Pradesh',
    district: 'Indore',
    market: 'Indore Mandi (इंदौर मंडी)',
    grade: 'Sharbati / Lokwan',
    unit: 'Quintal',
    minPrice: 2850,
    maxPrice: 3550,
    modalPrice: 3220,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 640,
    trend: [
      { date: '03 Dec', price: 3120 },
      { date: '04 Dec', price: 3140 },
      { date: '05 Dec', price: 3160 },
      { date: '06 Dec', price: 3190 },
      { date: '07 Dec', price: 3200 },
      { date: '08 Dec', price: 3220 },
    ],
  },
  {
    id: 'demo-sugarcane-baramati',
    cropKey: 'sugarcane',
    cropEn: 'Sugarcane',
    cropMr: 'ऊस',
    cropHi: 'गन्ना',
    state: 'Maharashtra',
    district: 'Pune',
    market: 'Baramati Sugar Factory Zone (बारामती कारखाना)',
    grade: 'Co 86032 FRP Rate',
    unit: 'Ton',
    minPrice: 3050,
    maxPrice: 3400,
    modalPrice: 3250,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 18,
    trend: [
      { date: '03 Dec', price: 3150 },
      { date: '04 Dec', price: 3150 },
      { date: '05 Dec', price: 3200 },
      { date: '06 Dec', price: 3200 },
      { date: '07 Dec', price: 3250 },
      { date: '08 Dec', price: 3250 },
    ],
  },
  {
    id: 'demo-sugarcane-kolhapur',
    cropKey: 'sugarcane',
    cropEn: 'Sugarcane',
    cropMr: 'ऊस',
    cropHi: 'गन्ना',
    state: 'Maharashtra',
    district: 'Kolhapur',
    market: 'Kolhapur Cooperative Mills (कोल्हापूर)',
    grade: 'High Recovery Co 86032',
    unit: 'Ton',
    minPrice: 3250,
    maxPrice: 3580,
    modalPrice: 3420,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 215,
    trend: [
      { date: '03 Dec', price: 3350 },
      { date: '04 Dec', price: 3380 },
      { date: '05 Dec', price: 3400 },
      { date: '06 Dec', price: 3400 },
      { date: '07 Dec', price: 3420 },
      { date: '08 Dec', price: 3420 },
    ],
  },
  {
    id: 'demo-tomato-narayangaon',
    cropKey: 'tomato',
    cropEn: 'Tomato',
    cropMr: 'टोमॅटो',
    cropHi: 'टमाटर',
    state: 'Maharashtra',
    district: 'Pune',
    market: 'Narayangaon APMC (नारायणगाव)',
    grade: 'Grade A Crate',
    unit: 'Quintal',
    minPrice: 1200,
    maxPrice: 2250,
    modalPrice: 1850,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 155,
    trend: [
      { date: '03 Dec', price: 1620 },
      { date: '04 Dec', price: 1680 },
      { date: '05 Dec', price: 1730 },
      { date: '06 Dec', price: 1790 },
      { date: '07 Dec', price: 1810 },
      { date: '08 Dec', price: 1850 },
    ],
  },
  {
    id: 'demo-tomato-pune',
    cropKey: 'tomato',
    cropEn: 'Tomato',
    cropMr: 'टोमॅटो',
    cropHi: 'टमाटर',
    state: 'Maharashtra',
    district: 'Pune',
    market: 'Pune Gultekdi APMC (पुणे)',
    grade: 'Hybrid FAQ',
    unit: 'Quintal',
    minPrice: 1300,
    maxPrice: 2300,
    modalPrice: 1920,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 105,
    trend: [
      { date: '03 Dec', price: 1700 },
      { date: '04 Dec', price: 1760 },
      { date: '05 Dec', price: 1800 },
      { date: '06 Dec', price: 1860 },
      { date: '07 Dec', price: 1890 },
      { date: '08 Dec', price: 1920 },
    ],
  },
  {
    id: 'demo-potato-pune',
    cropKey: 'potato',
    cropEn: 'Potato',
    cropMr: 'बटाटा',
    cropHi: 'आलू',
    state: 'Maharashtra',
    district: 'Pune',
    market: 'Manchar / Pune APMC (मंचर-पुणे)',
    grade: 'Jyoti / Chipsona',
    unit: 'Quintal',
    minPrice: 1550,
    maxPrice: 2250,
    modalPrice: 1960,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 130,
    trend: [
      { date: '03 Dec', price: 1840 },
      { date: '04 Dec', price: 1880 },
      { date: '05 Dec', price: 1900 },
      { date: '06 Dec', price: 1920 },
      { date: '07 Dec', price: 1940 },
      { date: '08 Dec', price: 1960 },
    ],
  },
  {
    id: 'demo-potato-mumbai',
    cropKey: 'potato',
    cropEn: 'Potato',
    cropMr: 'बटाटा',
    cropHi: 'आलू',
    state: 'Maharashtra',
    district: 'Mumbai',
    market: 'Vashi APMC Navi Mumbai (मुंबई वाशी)',
    grade: 'Agra / Indore Grade A',
    unit: 'Quintal',
    minPrice: 1700,
    maxPrice: 2450,
    modalPrice: 2140,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 245,
    trend: [
      { date: '03 Dec', price: 2020 },
      { date: '04 Dec', price: 2050 },
      { date: '05 Dec', price: 2080 },
      { date: '06 Dec', price: 2100 },
      { date: '07 Dec', price: 2120 },
      { date: '08 Dec', price: 2140 },
    ],
  },
  {
    id: 'demo-soybean-latur',
    cropKey: 'soybean',
    cropEn: 'Soybean',
    cropMr: 'सोयाबीन',
    cropHi: 'सोयाबीन',
    state: 'Maharashtra',
    district: 'Latur',
    market: 'Latur APMC (लातूर)',
    grade: 'Yellow FAQ',
    unit: 'Quintal',
    minPrice: 4350,
    maxPrice: 4920,
    modalPrice: 4780,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 255,
    trend: [
      { date: '03 Dec', price: 4650 },
      { date: '04 Dec', price: 4680 },
      { date: '05 Dec', price: 4710 },
      { date: '06 Dec', price: 4740 },
      { date: '07 Dec', price: 4760 },
      { date: '08 Dec', price: 4780 },
    ],
  },
  {
    id: 'demo-gram-ahmednagar',
    cropKey: 'gram',
    cropEn: 'Gram (Chana)',
    cropMr: 'हरभरा',
    cropHi: 'चना',
    state: 'Maharashtra',
    district: 'Ahmednagar',
    market: 'Ahmednagar APMC (अहिल्यानगर)',
    grade: 'Desi / Vijay',
    unit: 'Quintal',
    minPrice: 5400,
    maxPrice: 6350,
    modalPrice: 5980,
    updatedDate: '2026-12-08',
    source: 'Sample Reference Dataset (Demo)',
    isLive: false,
    distanceFromBaramatiKm: 135,
    trend: [
      { date: '03 Dec', price: 5820 },
      { date: '04 Dec', price: 5850 },
      { date: '05 Dec', price: 5890 },
      { date: '06 Dec', price: 5920 },
      { date: '07 Dec', price: 5950 },
      { date: '08 Dec', price: 5980 },
    ],
  },
];

const langLabel = (lang: SupportedLang) =>
  lang === 'mr' ? 'Marathi (मराठी)' : lang === 'hi' ? 'Hindi (हिंदी)' : 'English';

function buildLocalChatFallback(body: GeminiRequestBody): string {
  const lang = body.lang || 'mr';
  const q = (body.query || '').toLowerCase();
  const ctx = body.farmContext;

  const todayExp = ctx?.todayExpenses ?? 0;
  const totalInc = ctx?.totalIncome ?? 0;
  const totalExp = ctx?.totalExpenses ?? 0;
  const pendingTasks = ctx?.pendingTasks ?? 0;
  const totalAcres = ctx?.totalAcres ?? 20;

  if (q.includes('खर्च') || q.includes('expense') || q.includes('income') || q.includes('उत्पन्न') || q.includes('हिशोब')) {
    if (lang === 'mr') {
      return `💰 **तुमच्या शेताचा थेट आर्थिक आढावा (जतन केलेल्या नोंदींवर आधारित):**\n\n- **आजचा खर्च:** ₹${todayExp.toLocaleString('en-IN')}\n- **एकूण खर्च:** ₹${totalExp.toLocaleString('en-IN')}\n- **एकूण उत्पन्न:** ₹${totalInc.toLocaleString('en-IN')}\n- **अंदाजे निव्वळ नफा:** ₹${(totalInc - totalExp).toLocaleString('en-IN')}\n\nटीप: सविस्तर पीकनिहाय खर्चासाठी 'हिशोब व वित्त' किंवा 'अहवाल' विभाग पहा.`;
    }
    if (lang === 'hi') {
      return `💰 **आपके खेत का लाइव वित्तीय विवरण (सहेजे गए रिकॉर्ड के अनुसार):**\n\n- **आज का खर्च:** ₹${todayExp.toLocaleString('en-IN')}\n- **कुल खर्च:** ₹${totalExp.toLocaleString('en-IN')}\n- **कुल आय:** ₹${totalInc.toLocaleString('en-IN')}\n- **अनुमानित शुद्ध लाभ:** ₹${(totalInc - totalExp).toLocaleString('en-IN')}`;
    }
    return `💰 **Live Farm Financial Snapshot (From Saved Records):**\n\n- **Today's Expenses:** ₹${todayExp.toLocaleString('en-IN')}\n- **Total Expenses:** ₹${totalExp.toLocaleString('en-IN')}\n- **Total Income:** ₹${totalInc.toLocaleString('en-IN')}\n- **Net Position:** ₹${(totalInc - totalExp).toLocaleString('en-IN')}`;
  }

  if (q.includes('बाजार') || q.includes('भाव') || q.includes('mandi') || q.includes('price') || q.includes('sell') || q.includes('विक्री')) {
    const onionSample = DEMO_MANDI_RECORDS.filter(r => r.cropKey === 'onion');
    const top = onionSample[2]; // Vashi 2680
    const pune = onionSample[1]; // Pune 2420
    if (lang === 'mr') {
      return `📊 **MANDISETU बाजारभाव माहिती (नमुना संदर्भ दर - Demo):**\n\n- **पुणे गुलटेकडी APMC (कांदा):** ₹${pune.modalPrice}/क्विंटल (किमान ₹${pune.minPrice} - कमाल ₹${pune.maxPrice})\n- **लासलगाव APMC (कांदा):** ₹2,560/क्विंटल\n- **मुंबई वाशी APMC (कांदा):** ₹${top.modalPrice}/क्विंटल\n\n⚠️ *टीप: हे नमुना संदर्भ दर आहेत (Live AGMARKNET साठी सर्व्हरवर DATA_GOV_API_KEY जोडा). निव्वळ नफ्यासाठी 'बाजार तुलना' पेजवर वाहतूक व हमाली खर्च तपासा.*`;
    }
    if (lang === 'hi') {
      return `📊 **MANDISETU मंडी भाव (डेमो संदर्भ डेटा):**\n\n- **पुणे APMC (प्याज):** ₹${pune.modalPrice}/क्विंटल\n- **लासलगाव APMC (प्याज):** ₹2,560/क्विंटल\n- **मुंबई वाशी APMC (प्याज):** ₹${top.modalPrice}/क्विंटल\n\n⚠️ *यह डेमो संदर्भ डेटा है। परिवहन खर्च घटाकर शुद्ध लाभ देखने के लिए 'Market Comparison' खोलें।*`;
    }
    return `📊 **MANDISETU Market Snapshot (Sample Demo Data):**\n\n- **Pune Gultekdi APMC (Onion):** ₹${pune.modalPrice}/qtl\n- **Lasalgaon APMC (Onion):** ₹2,560/qtl\n- **Mumbai Vashi APMC (Onion):** ₹${top.modalPrice}/qtl\n\n⚠️ *Note: These are sample reference prices. Open Market Comparison to compare net realization after transport & handling.*`;
  }

  if (q.includes('कांदा') || q.includes('onion') || q.includes('प्याज')) {
    if (lang === 'mr') {
      return `🧅 **कांदा पीक सल्ला (आपले कांदा क्षेत्र तपासा):**\n\n1. **पानांवर जांभळे डाग / करपा असल्यास:** ढगाळ वातावरणात जांभळा करपा (Purple Blotch) किंवा थ्रिप्स येऊ शकतात.\n2. **प्राथमिक तपासणी:** पानांच्या बेचक्यात बारीक पिवळसर थ्रिप्स दिसतात का ते तपासा.\n3. **उपाय:** मॅन्कोझेब ७५% WP (२.५ ग्रॅम/लिटर) + स्टीकर फवारणी किंवा थ्रिप्ससाठी फिप्रोनिल ५% SC (१.५ मिली/लिटर) कृषि तज्ज्ञांच्या सल्ल्याने वापरा.\n4. **अधिक अचूक तपासणीसाठी:** कृपया कांद्याच्या पानाचा स्पष्ट फोटो कॅमेऱ्याने जोडून पाठवा.`;
    }
    if (lang === 'hi') {
      return `🧅 **प्याज फसल सलाह:**\n\n1. पत्तियों पर बैंगनी धब्बे या पीलापन **पर्पल ब्लॉच (झुलसा)** या **थ्रिप्स कीट** के लक्षण हो सकते हैं।\n2. फफूंद नियंत्रण के लिए मैंकोजेब 2.5 ग्राम/लीटर + स्टिकर और थ्रिप्स के लिए फिप्रोनिल 1.5 मिली/लीटर का उपयोग कृषि विशेषज्ञ की सलाह से करें।\n3. बेहतर जांच के लिए फसल की फोटो अपलोड करें।`;
    }
    return `🧅 **Onion Crop Advisory:**\n\n1. Purple lesions or tip drying can indicate **Purple Blotch** or **Thrips** infestation.\n2. Inspect leaf axils for tiny yellowish insects and check morning dew/humidity levels.\n3. Upload a clear close-up photo using the camera button for visual observation, and consult your local Krishi Vigyan Kendra before chemical spraying.`;
  }

  if (q.includes('ऊस') || q.includes('sugarcane') || q.includes('गन्ना') || q.includes('काप') || q.includes('harvest')) {
    const caneCrop = ctx?.crops?.find(c => c.name.includes('ऊस') || c.name.toLowerCase().includes('sugarcane'));
    const harvestInfo = caneCrop?.expectedHarvest || '2027-08-15';
    if (lang === 'mr') {
      return `🎋 **ऊस तोडणी व व्यवस्थापन सल्ला (${caneCrop?.variety || 'को-८६०३२'}):**\n\n- **नोंदवलेली अपेक्षित तोडणी तारीख:** ${harvestInfo}\n- **पक्वतेची लक्षणे:** सहसा १२ ते १४ महिन्यांनी ऊस कापणीस योग्य होतो. कांडीतील रस **Brix मीटरवर १८° ते २०°** आल्यास व पाने पिवळसर पडून खालची वाळल्यास साखर उतारा उत्तम मिळतो.\n- **तोडणीपूर्वी:** पाणी पाळी १५-२० दिवस आधी बंद करा जेणेकरून वजन व साखर उतारा चांगला मिळेल.`;
    }
    if (lang === 'hi') {
      return `🎋 **गन्ना कटाई व प्रबंधन सलाह:**\n\n- **अपेक्षित कटाई तिथि:** ${harvestInfo}\n- 12–14 महीने की आयु और ब्रिक्स (Brix) रीडिंग 18°–20° होने पर गन्ना कटाई के लिए उपयुक्त होता है। कटाई से 15–20 दिन पहले सिंचाई बंद करें।`;
    }
    return `🎋 **Sugarcane Harvest Readiness:**\n\n- **Recorded Expected Harvest:** ${harvestInfo}\n- Sugarcane (Co 86032) typically matures in 12–14 months when hand refractometer Brix reaches 18°–20°. Withhold irrigation 15–20 days before harvesting for better sugar recovery.`;
  }

  if (q.includes('गहू') || q.includes('wheat') || q.includes('गेहूं')) {
    if (lang === 'mr') {
      return `🌾 **गहू (लोकवन) पीक सल्ला:**\n- पेरणीनंतर १८-२१ दिवसांनी पहिली पाणी पाळी (CRI अवस्था) अत्यंत महत्त्वाची आहे.\n- पहिल्या पाण्यासोबत युरिया २५-३० किलो/एकर द्यावा व तण नियंत्रणाचे नियोजन करावे.`;
    }
    if (lang === 'hi') {
      return `🌾 **गेहूं (लोकवन) सलाह:**\n- बुवाई के 18–21 दिन बाद पहली सिंचाई (CRI अवस्था) अनिवार्य है। इसके साथ 25–30 किग्रा/एकड़ यूरिया दें।`;
    }
    return `🌾 **Wheat (Lokwan) Advisory:**\n- Ensure Crown Root Initiation (CRI) irrigation at 18–21 days after sowing along with top-dressing of Urea @ 25–30 kg/acre.`;
  }

  if (lang === 'mr') {
    return `🌾 **रामराम शेतकरी दादा! (Smart Farmer AI - लोकल अ‍ॅग्रोनॉमी मोड)**\n\nतुमच्या नोंदवलेल्या माहितीनुसार:\n- **एकूण शेती क्षेत्र:** ${totalAcres} एकर\n- **प्रलंबित कामे:** ${pendingTasks}\n- **आजचा खर्च:** ₹${todayExp.toLocaleString('en-IN')}\n\nतुम्ही मला पिकांचा रोग, खत नियोजन, पाणी पाळी, आजचा खर्च किंवा कांद्याचे बाजारभाव याबद्दल विचारू शकता. *(पूर्ण Gemini Live AI आणि फोटो विश्लेषणासाठी सर्व्हरवर \`GEMINI_API_KEY\` सेट करा.)*`;
  }
  if (lang === 'hi') {
    return `🌾 **नमस्ते किसान भाई! (लोकल एग्रोनॉमी मोड)**\n\nआपकी सहेजी गई जानकारी:\n- **कुल भूमि:** ${totalAcres} एकड़\n- **लंबित कार्य:** ${pendingTasks}\n- **आज का खर्च:** ₹${todayExp.toLocaleString('en-IN')}\n\n*(लाइव Gemini AI और फोटो विश्लेषण के लिए सर्वर पर \`GEMINI_API_KEY\` सेट करें।)*`;
  }
  return `🌾 **Hello Farmer! (Local Agronomy Fallback Mode)**\n\nFrom your saved farm records:\n- **Total Area:** ${totalAcres} Acres\n- **Pending Tasks:** ${pendingTasks}\n- **Today's Expenses:** ₹${todayExp.toLocaleString('en-IN')}\n\n*(Configure \`GEMINI_API_KEY\` on the server for live Gemini Vision & conversational AI.)*`;
}

function buildLocalVisionFallback(body: GeminiRequestBody) {
  const lang = body.lang || 'mr';
  const query = (body.query || '').toLowerCase();
  const isOnion = query.includes('कांदा') || query.includes('onion') || query.includes('प्याज');
  const isCane = query.includes('ऊस') || query.includes('sugarcane') || query.includes('गन्ना');

  if (lang === 'mr') {
    return {
      observations: isOnion
        ? 'तुम्ही अपलोड केलेल्या फोटोची नोंद घेतली आहे. लोकल मोडमध्ये पिकाच्या पानांवरील डाग, पिवळसरपणा किंवा वाळलेले शेंडे काळजीपूर्वक तपासणे आवश्यक आहे.'
        : isCane
        ? 'उसाच्या पानांवरील व खोडावरील दृश्य लक्षणे (पिवळेपणा, पोंगे वाळणे किंवा डाग) तपासून नोंदवा.'
        : 'पिकाचा फोटो प्राप्त झाला आहे. थेट व्हिजन विश्लेषणासाठी सर्व्हरवर GEMINI_API_KEY आवश्यक आहे; तथापि, पानांचा रंग, डाग आणि कीड लक्षणांची तपासणी खालीलप्रमाणे करा.',
      possibleCauses: [
        isOnion
          ? 'जांभळा करपा (Purple Blotch) किंवा थ्रिप्स (फुलकिडे) प्रादुर्भाव'
          : isCane
          ? 'खोडकिड (Shoot Borer), पांढरी माशी किंवा नत्र/लोह कमतरता'
          : 'बुरशीजन्य करपा रोग, रस शोषणारी कीड किंवा सूक्ष्म अन्नद्रव्य कमतरता',
        'पाणी साचणे किंवा अनियमित सिंचनामुळे मुळांवर ताण',
      ],
      confidence:
        'अनिश्चित (लोकल मार्गदर्शक मोड — छायाचित्रावरून कधीही १००% खात्रीशीर निदान केले जाऊ शकत नाही; प्रत्यक्ष शेत तपासणी आवश्यक आहे)',
      nextSteps: [
        'पानांच्या दोन्ही बाजूंनी लहान किडे (थ्रिप्स/मावा) आहेत का ते भिंगाने तपासा.',
        'प्रभावित झाडांची संख्या मोजून तात्काळ शेताच्या बांधावर पाणी साचत असल्यास निचरा करा.',
        'तज्ज्ञांच्या शिफारशीनुसारच योग्य बुरशीनाशक किंवा कीटकनाशकाची फवारणी करा.',
      ],
      preventiveMeasures: [
        'शेतात पिवळे व निळे चिकट सापळे (एकरी २०) लावा.',
        'फवारणीत नॉन-आयोनिक स्टीकर वापरा आणि सकाळी किंवा संध्याकाळी फवारणी करा.',
        'संतुलित नत्र-स्फुरद-पालाश व सूक्ष्मअन्नद्रव्ये द्या.',
      ],
      expertAdviceNeeded:
        '२०% पेक्षा जास्त पिकांवर लक्षणे पसरल्यास जवळच्या कृषी विज्ञान केंद्र (KVK), कृषी सहाय्यक किंवा किसान कॉल सेंटर (1800-180-1551) यांच्याशी तातडीने संपर्क साधा.',
    };
  }

  if (lang === 'hi') {
    return {
      observations:
        'फसल की फोटो प्राप्त हुई है। लाइव इमेज विज़न विश्लेषण के लिए सर्वर पर GEMINI_API_KEY आवश्यक है; नीचे सामान्य जांच और प्रारंभिक मार्गदर्शन दिया गया है।',
      possibleCauses: [
        'फफूंदजनित झुलसा (ब्लॉच/रस्ट) या रस चूसने वाले कीट (थ्रिप्स/माहू)',
        'नाइट्रोजन, जिंक या आयरन जैसे पोषक तत्वों की कमी या जलभराव',
      ],
      confidence: 'अनिश्चित (लोकल मोड — केवल फोटो से पक्का निदान संभव नहीं है)',
      nextSteps: [
        'पत्तियों के नीचे कीटों की जांच करें और प्रभावित पौधों को अलग चिन्हित करें।',
        'रासायनिक छिड़काव से पहले स्थानीय कृषि अधिकारी से पुष्टि करें।',
      ],
      preventiveMeasures: [
        'प्रति एकड़ 15–20 पीले/नीले चिपचिपे जाल (Sticky Traps) लगाएं।',
        'खेत में उचित जल निकासी और संतुलित खाद बनाए रखें।',
      ],
      expertAdviceNeeded:
        'यदि रोग तेजी से फैल रहा है, तो किसान कॉल सेंटर (1800-180-1551) या नजदीकी कृषि विज्ञान केंद्र (KVK) से सलाह लें।',
    };
  }

  return {
    observations:
      'Crop image(s) received. Live multimodal Gemini Vision requires GEMINI_API_KEY on the server; below is a structured field-inspection checklist for your crop.',
    possibleCauses: [
      'Fungal leaf spot / blight or sap-sucking pests (thrips, aphids, mites)',
      'Nutrient deficiency (Nitrogen, Magnesium, Zinc) or waterlogging stress',
    ],
    confidence:
      'Uncertain (Local guidance mode — an image alone cannot provide a guaranteed diagnosis)',
    nextSteps: [
      'Inspect both upper and lower leaf surfaces for insects or fungal spores.',
      'Check soil moisture and drainage around affected plants before spraying.',
      'Confirm treatment dosage with your local agronomist before chemical application.',
    ],
    preventiveMeasures: [
      'Install 15–20 yellow/blue sticky traps per acre for early pest monitoring.',
      'Spray during cool morning/evening hours with an agricultural sticker.',
    ],
    expertAdviceNeeded:
      'Consult your nearest Krishi Vigyan Kendra (KVK) or Kisan Call Center (1800-180-1551) if symptoms affect more than 15–20% of the field.',
  };
}

export async function handleGeminiRequest(body: GeminiRequestBody) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const lang: SupportedLang = body.lang || 'mr';

  if (!apiKey) {
    if (body.mode === 'vision') {
      return {
        configured: false,
        source: 'Local Agronomy Guidance (Demo — Set GEMINI_API_KEY on server for live Gemini Vision)',
        vision: buildLocalVisionFallback(body),
      };
    }
    if (body.mode === 'crop_identify') {
      return {
        configured: false,
        source: 'Manual / Demo Classifier (Set GEMINI_API_KEY on server for live Gemini Vision)',
        identification: {
          cropKey: 'onion',
          suggestedCropName: lang === 'mr' ? 'कांदा (Onion)' : lang === 'hi' ? 'प्याज (Onion)' : 'Onion',
          confidence: 'Low / Unverified (Server GEMINI_API_KEY not configured)',
          observations:
            lang === 'mr'
              ? 'सर्व्हरवर GEMINI_API_KEY नसल्यामुळे फोटोची थेट ओळख उपलब्ध नाही. कृपया खालील यादीतून तुमचे पीक तपासून निवडा.'
              : lang === 'hi'
              ? 'सर्वर पर GEMINI_API_KEY सेट न होने के कारण लाइव फोटो पहचान उपलब्ध नहीं है। कृपया नीचे फसल की पुष्टि करें।'
              : 'Live Gemini Vision is not configured on the server. Please confirm or select your crop, quantity, location, and grade below.',
          disclaimer:
            lang === 'mr'
              ? 'फोटोवरून कधीही मंडी दर, अचूक वजन किंवा प्रतवारी ठरवता येत नाही. कृपया खालील तपशील स्वतः तपासा.'
              : 'A photograph alone cannot establish reliable mandi prices, crop quantity, or exact grade. Please confirm these details below.',
        },
      };
    }
    if (body.mode === 'market_advice' && body.marketContext) {
      const mc = body.marketContext;
      const sorted = [...mc.comparisons].sort((a, b) => b.netRealization - a.netRealization);
      const best = sorted[0];
      const highestGross = [...mc.comparisons].sort((a, b) => b.modalPrice - a.modalPrice)[0];
      const text =
        lang === 'mr'
          ? `📈 **MANDISETU बाजार सल्ला (${mc.dataSource} | दिनांक: ${mc.dataDate}):**\n\n- **उपलब्ध बाजारभावानुसार:** **${highestGross?.market}** येथे सर्वाधिक कोट केलेला दर **₹${highestGross?.modalPrice}/क्विंटल** आहे.\n- **वाहतूक व हमाली खर्च वजा जाता:** **${best?.market}** येथे **₹${best?.netRealization.toLocaleString('en-IN')}** इतके सर्वाधिक अंदाजे निव्वळ उत्पन्न मिळू शकते (वाहतूक खर्च: ₹${best?.transportCost.toLocaleString('en-IN')}, अंतर: ${best?.distanceKm} किमी).\n- **अनिश्चितता:** प्रत्यक्ष बाजारभाव माल विक्रीच्या वेळची प्रतवारी, आवक आणि बोलीवर अवलंबून असतात; भविष्यातील दर किंवा नफ्याची कोणतीही हमी नाही.`
          : lang === 'hi'
          ? `📈 **MANDISETU मंडी सलाह (${mc.dataSource} | दिनांक: ${mc.dataDate}):**\n\n- **उपलब्ध डेटा के अनुसार:** **${highestGross?.market}** में उच्चतम भाव **₹${highestGross?.modalPrice}/क्विंटल** है।\n- **परिवहन व खर्च घटाने के बाद:** **${best?.market}** से **₹${best?.netRealization.toLocaleString('en-IN')}** की बेहतर अनुमानित शुद्ध आय हो सकती है।\n- **अनिश्चितता:** वास्तविक भाव मंडी की आवक और ग्रेड पर निर्भर करते हैं; भविष्य के मूल्य की गारंटी नहीं है।`
          : `📈 **MANDISETU Selling Insight (${mc.dataSource} | Date: ${mc.dataDate}):**\n\n- Based on available data, **${highestGross?.market}** has the highest quoted price (**₹${highestGross?.modalPrice}/unit**).\n- However, after estimated transport (**₹${best?.transportCost.toLocaleString('en-IN')}**) and handling charges (**₹${best?.handlingCost.toLocaleString('en-IN')}**), **${best?.market}** provides the highest estimated net realization of **₹${best?.netRealization.toLocaleString('en-IN')}**.\n- **Uncertainties:** Actual auction prices vary by lot quality, moisture, and daily arrivals. Future prices and profits cannot be guaranteed.`;
      return {
        configured: false,
        source: 'Deterministic Market Analyzer (Set GEMINI_API_KEY for Gemini narrative)',
        text,
      };
    }

    return {
      configured: false,
      source: 'Local Agronomy Engine (Set GEMINI_API_KEY on server for Live Gemini AI)',
      text: buildLocalChatFallback(body),
    };
  }

  // Call live Google Gemini API from server-side only
  const endpoint =
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

  let prompt = '';
  const parts: Record<string, unknown>[] = [];

  if (body.mode === 'vision') {
    prompt = `You are "SMART FARMER AI", an experienced Indian agricultural scientist assisting farmers in Maharashtra.
Respond STRICTLY in valid JSON matching this schema (all text values MUST be written in ${langLabel(lang)}):
{
  "observations": "string - objective visual observations from the photo(s)",
  "possibleCauses": ["string - possible diseases, pests, leaf discoloration, or nutrient deficiencies"],
  "confidence": "string - honest confidence/uncertainty note. NEVER claim a guaranteed diagnosis from an image",
  "nextSteps": ["string - practical immediate inspection or verification steps"],
  "preventiveMeasures": ["string - preventive cultural/IPM measures"],
  "expertAdviceNeeded": "string - when to contact KVK / agronomist / Kisan Call Center 1800-180-1551"
}
Farmer context/note: ${body.query || 'Please inspect this crop image.'}
Farm context: ${JSON.stringify(body.farmContext || {})}`;
    parts.push({ text: prompt });
    if (body.images?.length) {
      for (const img of body.images.slice(0, 4)) {
        parts.push({
          inlineData: {
            mimeType: img.mimeType || 'image/jpeg',
            data: img.data,
          },
        });
      }
    }
  } else if (body.mode === 'crop_identify') {
    prompt = `Identify the crop or agricultural produce shown in this photograph.
Respond STRICTLY in valid JSON with values written in ${langLabel(lang)}:
{
  "cropKey": "one of: onion, wheat, sugarcane, tomato, potato, soybean, gram, other",
  "suggestedCropName": "string - crop name in requested language",
  "confidence": "string - visual confidence and uncertainty",
  "observations": "string - what is visible in the photo",
  "disclaimer": "string - clearly state that a photograph alone cannot establish reliable mandi prices, crop quantity, or exact market grade and the farmer must confirm them"
}`;
    parts.push({ text: prompt });
    if (body.images?.[0]) {
      parts.push({
        inlineData: {
          mimeType: body.images[0].mimeType || 'image/jpeg',
          data: body.images[0].data,
        },
      });
    }
  } else if (body.mode === 'market_advice') {
    prompt = `You are MANDISETU Market Intelligence Advisor for Indian farmers in Maharashtra.
Respond in ${langLabel(lang)}.
Analyze the following market comparison data and explain the selling opportunity clearly.
Rules:
1. Cite the exact numbers, market names, data source (${body.marketContext?.dataSource}), and data date (${body.marketContext?.dataDate}).
2. Compare highest quoted price vs highest estimated net realization after transport & handling expenses.
3. Explicitly mention uncertainties and NEVER guarantee future prices or profits.
Market Comparison Data: ${JSON.stringify(body.marketContext || {})}`;
    parts.push({ text: prompt });
  } else {
    prompt = `You are "SMART FARMER AI ASSISTANT", an expert agricultural and farm-management advisor for Indian farmers, especially in Maharashtra.
Respond warmly, practically, and concisely in ${langLabel(lang)}.
Use the farmer's real saved farm data below whenever answering questions about their crops, expenses, tasks, weather, or mandi prices. Never invent live market prices—only cite prices present in the context and state their source/date.
Saved Farm Context: ${JSON.stringify(body.farmContext || {})}
Farmer's Question: ${body.query || ''}`;
    parts.push({ text: prompt });
    if (body.images?.length) {
      for (const img of body.images.slice(0, 3)) {
        parts.push({
          inlineData: {
            mimeType: img.mimeType || 'image/jpeg',
            data: img.data,
          },
        });
      }
    }
  }

  try {
    const res = await fetch(`${endpoint}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig:
          body.mode === 'vision' || body.mode === 'crop_identify'
            ? { responseMimeType: 'application/json', temperature: 0.3 }
            : { temperature: 0.4 },
      }),
    });

    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`Gemini HTTP ${res.status}: ${errTxt.slice(0, 180)}`);
    }

    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (body.mode === 'vision') {
      try {
        const parsed = JSON.parse(rawText);
        return { configured: true, source: 'Google Gemini Vision (Live)', vision: parsed };
      } catch {
        return {
          configured: true,
          source: 'Google Gemini Vision (Live)',
          vision: {
            observations: rawText,
            possibleCauses: [],
            confidence: 'Please confirm with a local agricultural expert.',
            nextSteps: [],
            preventiveMeasures: [],
            expertAdviceNeeded: 'Contact KVK or Kisan Call Center (1800-180-1551) if unsure.',
          },
        };
      }
    }

    if (body.mode === 'crop_identify') {
      try {
        const parsed = JSON.parse(rawText);
        return { configured: true, source: 'Google Gemini Vision (Live)', identification: parsed };
      } catch {
        return {
          configured: true,
          source: 'Google Gemini Vision (Live)',
          identification: {
            cropKey: 'other',
            suggestedCropName: rawText.slice(0, 60) || 'Crop',
            confidence: 'Uncertain',
            observations: rawText,
            disclaimer: 'Please confirm crop name, quantity, location, and grade manually.',
          },
        };
      }
    }

    return {
      configured: true,
      source: 'Google Gemini AI (Live)',
      text: rawText || buildLocalChatFallback(body),
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Gemini request failed';
    if (body.mode === 'vision') {
      return {
        configured: false,
        error: msg,
        source: 'Local Agronomy Fallback (Gemini call failed)',
        vision: buildLocalVisionFallback(body),
      };
    }
    return {
      configured: false,
      error: msg,
      source: 'Local Agronomy Fallback (Gemini call failed)',
      text: buildLocalChatFallback(body),
    };
  }
}

export async function handleMandiRequest(params: {
  crop?: string;
  state?: string;
  district?: string;
}) {
  const apiKey = (process.env.DATA_GOV_API_KEY || '').trim();
  const cropFilter = (params.crop || '').trim().toLowerCase();
  const stateFilter = (params.state || '').trim().toLowerCase();
  const districtFilter = (params.district || '').trim().toLowerCase();

  if (apiKey) {
    try {
      const url = new URL('https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070');
      url.searchParams.set('api-key', apiKey);
      url.searchParams.set('format', 'json');
      url.searchParams.set('limit', '60');
      if (params.state) url.searchParams.set('filters[state]', params.state);
      if (params.district) url.searchParams.set('filters[district]', params.district);
      if (params.crop) url.searchParams.set('filters[commodity]', params.crop);

      const res = await fetch(url.toString());
      if (res.ok) {
        const json = (await res.json()) as {
          records?: {
            state: string;
            district: string;
            market: string;
            commodity: string;
            variety: string;
            grade?: string;
            arrival_date: string;
            min_price: string;
            max_price: string;
            modal_price: string;
          }[];
        };
        if (json.records && json.records.length > 0) {
          const mapped: MandiApiRecord[] = json.records.map((r, i) => {
            const modal = Number(r.modal_price) || 0;
            const minP = Number(r.min_price) || modal;
            const maxP = Number(r.max_price) || modal;
            return {
              id: `agmarknet-${i}-${r.market}`,
              cropKey: (r.commodity || '').toLowerCase(),
              cropEn: r.commodity,
              cropMr: r.commodity,
              cropHi: r.commodity,
              state: r.state,
              district: r.district,
              market: r.market,
              grade: r.grade || r.variety || 'FAQ',
              unit: 'Quintal',
              minPrice: minP,
              maxPrice: maxP,
              modalPrice: modal,
              updatedDate: r.arrival_date || new Date().toISOString().split('T')[0],
              source: 'AGMARKNET (data.gov.in Live)',
              isLive: true,
              distanceFromBaramatiKm: 120,
              trend: [{ date: r.arrival_date || 'Today', price: modal }],
            };
          });
          return {
            isLive: true,
            source: 'AGMARKNET / data.gov.in Live API',
            records: mapped,
          };
        }
      }
    } catch (err) {
      console.warn('AGMARKNET live fetch failed, falling back to demo dataset:', err);
    }
  }

  const filtered = DEMO_MANDI_RECORDS.filter(item => {
    if (cropFilter && cropFilter !== 'all') {
      const matchCrop =
        item.cropKey === cropFilter ||
        item.cropEn.toLowerCase().includes(cropFilter) ||
        item.cropMr.includes(cropFilter);
      if (!matchCrop) return false;
    }
    if (stateFilter && stateFilter !== 'all' && item.state.toLowerCase() !== stateFilter) {
      return false;
    }
    if (districtFilter && districtFilter !== 'all' && item.district.toLowerCase() !== districtFilter) {
      return false;
    }
    return true;
  });

  return {
    isLive: false,
    source: 'Sample Reference Dataset (Demo — Set DATA_GOV_API_KEY on server for live AGMARKNET)',
    records: filtered,
  };
}

export async function handleWeatherRequest(params: {
  lat?: string;
  lon?: string;
  location?: string;
}) {
  const latitude = Number(params.lat) || 18.15;
  const longitude = Number(params.lon) || 74.58;
  const locationName = params.location || 'Baramati / Pune, Maharashtra';

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
    const data = (await res.json()) as {
      current: {
        temperature_2m: number;
        relative_humidity_2m: number;
        wind_speed_10m: number;
        weather_code: number;
      };
      daily: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_probability_max: number[];
      };
    };

    return {
      isLive: true,
      source: 'Open-Meteo Live Weather API',
      locationName,
      current: data.current,
      daily: data.daily,
    };
  } catch (err: unknown) {
    return {
      isLive: false,
      unavailableReason: err instanceof Error ? err.message : 'Weather service unreachable',
      locationName,
    };
  }
}

export async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const anyReq = req as IncomingMessage & { body?: unknown };
  if (anyReq.body && typeof anyReq.body === 'object') {
    return anyReq.body as Record<string, unknown>;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw) as Record<string, unknown>;
}

export function sendJson(res: ServerResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}
