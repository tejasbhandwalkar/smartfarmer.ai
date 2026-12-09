import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Settings,
  Globe,
  Database,
  Wifi,
  WifiOff,
  RefreshCw,
  User,
  CheckCircle2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FarmDB } from '../services/db';
import { OfflineSync } from '../services/offlineSync';
import { Language } from '../types';
import { pickLang } from '../utils/i18nHelpers';

interface SettingsPageProps {
  onOpenDbModal: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onOpenDbModal }) => {
  const { i18n } = useTranslation();
  const { profile, updateLanguage, isCloudConnected } = useAuth();
  const lang = (i18n.language as Language) || 'mr';

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [farmName, setFarmName] = useState(profile?.farm_name || '');
  const [phone, setPhone] = useState(profile?.phone_number || '');
  const [savedNotice, setSavedNotice] = useState('');

  const [isOnline, setIsOnline] = useState(OfflineSync.isOnline());
  const [draftsCount, setDraftsCount] = useState(OfflineSync.getDrafts().length);
  const [lastSync, setLastSync] = useState(OfflineSync.getLastSyncedAt());

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setFarmName(profile.farm_name || '');
      setPhone(profile.phone_number || '');
    }
  }, [profile]);

  useEffect(() => {
    const update = () => {
      setIsOnline(OfflineSync.isOnline());
      setDraftsCount(OfflineSync.getDrafts().length);
      setLastSync(OfflineSync.getLastSyncedAt());
    };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    window.addEventListener('sfm-sync-updated', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      window.removeEventListener('sfm-sync-updated', update);
    };
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await FarmDB.updateProfile({
      full_name: fullName,
      farm_name: farmName,
      phone_number: phone,
    });
    setSavedNotice(
      pickLang(lang, {
        mr: 'प्रोफाइल माहिती यशस्वीरित्या जतन केली!',
        hi: 'प्रोफ़ाइल जानकारी सहेजी गई!',
        en: 'Profile saved successfully!',
      })
    );
    setTimeout(() => setSavedNotice(''), 3000);
  };

  return (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
          <Settings className="w-6 h-6 text-emerald-700" />
          <span>
            {pickLang(lang, {
              mr: 'सेटिंग्ज, भाषा आणि ऑफलाइन सिंक',
              hi: 'सेटिंग्स, भाषा और ऑफलाइन सिंक',
              en: 'Settings, Language & Offline Sync',
            })}
          </span>
        </h2>
      </div>

      {/* Language Switcher */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
          <Globe className="w-4 h-4 text-emerald-700" />
          <span>
            {pickLang(lang, {
              mr: 'अ‍ॅपची भाषा निवडा (Marathi Default)',
              hi: 'ऐप की भाषा चुनें',
              en: 'Select Application Language',
            })}
          </span>
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { code: 'mr' as Language, label: 'मराठी (Marathi)' },
            { code: 'hi' as Language, label: 'हिंदी (Hindi)' },
            { code: 'en' as Language, label: 'English' },
          ].map(item => (
            <button
              key={item.code}
              onClick={() => updateLanguage(item.code)}
              className={`py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold border transition-all ${
                lang === item.code
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-md'
                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-emerald-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Farmer Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4"
      >
        <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
          <User className="w-4 h-4 text-emerald-700" />
          <span>
            {pickLang(lang, { mr: 'शेतकरी प्रोफाइल', hi: 'किसान प्रोफ़ाइल', en: 'Farmer Profile' })}
          </span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Farmer Name</label>
            <input
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Primary Farm Name</label>
            <input
              type="text"
              value={farmName}
              onChange={e => setFarmName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
            />
          </div>
        </div>
        <div className="flex items-center justify-between">
          {savedNotice ? (
            <span className="text-xs font-bold text-emerald-700 flex items-center space-x-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>{savedNotice}</span>
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
          >
            Save Profile
          </button>
        </div>
      </form>

      {/* Offline PWA & Sync Status */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
            {isOnline ? (
              <Wifi className="w-4 h-4 text-emerald-700" />
            ) : (
              <WifiOff className="w-4 h-4 text-rose-600" />
            )}
            <span>Offline & PWA Sync Status</span>
          </h3>
          <button
            onClick={async () => {
              const res = await OfflineSync.syncPendingDrafts();
              setDraftsCount(0);
              setLastSync(res.syncedAt);
            }}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Now</span>
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block">Connection:</span>
            <strong className={isOnline ? 'text-emerald-700' : 'text-rose-700'}>
              {isOnline ? 'Online' : 'Offline Mode'}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block">Pending Local Drafts:</span>
            <strong>{draftsCount}</strong>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block">Last Saved / Synced:</span>
            <strong>{lastSync ? new Date(lastSync).toLocaleString() : 'Local Cache Ready'}</strong>
          </div>
        </div>
      </div>

      {/* Supabase & Server Integration */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
              <Database className="w-4 h-4 text-emerald-700" />
              <span>Supabase Cloud & Environment Integrations</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Status: {isCloudConnected ? 'Connected to Supabase' : 'Local Offline-Sync Mode'} • Server env vars: GEMINI_API_KEY, DATA_GOV_API_KEY
            </p>
          </div>
          <button
            onClick={onOpenDbModal}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
          >
            Open Supabase Settings
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          <button
            onClick={async () => {
              if (window.confirm('Reset sample 20-acre Maharashtra demo dataset?')) {
                await FarmDB.resetAllDataToDefaults();
                window.location.reload();
              }
            }}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Demo Data</span>
          </button>

          <button
            onClick={async () => {
              if (window.confirm('Clear all farm records? This action cannot be undone.')) {
                await FarmDB.clearAllFarmData();
                window.location.reload();
              }
            }}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
