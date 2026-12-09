import { Language } from '../types';

export function pickLang<T>(lang: string | Language, labels: { mr: T; hi: T; en: T }): T {
  if (lang === 'hi') return labels.hi;
  if (lang === 'en') return labels.en;
  return labels.mr;
}

export const WORKFLOW_LABELS: Record<
  string,
  { mr: string; hi: string; en: string; color: string }
> = {
  request_created: {
    mr: '१. विनंती तयार',
    hi: '१. अनुरोध बनाया गया',
    en: '1. Request Created',
    color: 'bg-slate-100 text-slate-800 border-slate-300',
  },
  buyer_contacted: {
    mr: '२. खरेदीदाराशी संपर्क',
    hi: '२. खरीदार से संपर्क',
    en: '2. Buyer Contacted',
    color: 'bg-sky-100 text-sky-800 border-sky-300',
  },
  negotiation: {
    mr: '३. दर चर्चा सुरू',
    hi: '३. मोलभाव जारी',
    en: '3. Negotiation',
    color: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  order_confirmed: {
    mr: '४. ऑर्डर निश्चित',
    hi: '४. ऑर्डर पक्का',
    en: '4. Order Confirmed',
    color: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  },
  produce_dispatched: {
    mr: '५. माल रवाना',
    hi: '५. माल रवाना',
    en: '5. Produce Dispatched',
    color: 'bg-purple-100 text-purple-800 border-purple-300',
  },
  transaction_completed: {
    mr: '६. व्यवहार पूर्ण',
    hi: '६. लेनदेन पूर्ण',
    en: '6. Transaction Completed',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
};
