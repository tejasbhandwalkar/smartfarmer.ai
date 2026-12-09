import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Sprout,
  Globe,
  Database,
  Menu,
  X,
  User,
  CheckCircle2,
  Calendar,
  Bot,
  Wifi,
  WifiOff,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { OfflineSync } from '../services/offlineSync';
import { pickLang } from '../utils/i18nHelpers';

interface HeaderProps {
  onOpenDbModal: () => void;
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenDbModal,
  onToggleSidebar,
  isSidebarOpen,
}) => {
  const { t, i18n } = useTranslation();
  const { updateLanguage, isCloudConnected, profile } = useAuth();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(OfflineSync.isOnline());
  const [pendingDrafts, setPendingDrafts] = useState(OfflineSync.getDrafts().length);
  const [syncing, setSyncing] = useState(false);

  const currentLang = (i18n.language || 'mr') as 'mr' | 'hi' | 'en';

  useEffect(() => {
    const refreshSyncState = () => {
      const online = OfflineSync.isOnline();
      setIsOnline(online);
      setPendingDrafts(OfflineSync.getDrafts().length);
      if (online && OfflineSync.getDrafts().length > 0) {
        OfflineSync.syncPendingDrafts().then(() => {
          setPendingDrafts(0);
        });
      }
    };

    window.addEventListener('online', refreshSyncState);
    window.addEventListener('offline', refreshSyncState);
    window.addEventListener('sfm-sync-updated', refreshSyncState);
    return () => {
      window.removeEventListener('online', refreshSyncState);
      window.removeEventListener('offline', refreshSyncState);
      window.removeEventListener('sfm-sync-updated', refreshSyncState);
    };
  }, []);

  const handleManualSync = async () => {
    if (!OfflineSync.isOnline()) return;
    setSyncing(true);
    await OfflineSync.syncPendingDrafts();
    setPendingDrafts(0);
    setTimeout(() => setSyncing(false), 500);
  };

  const languages = [
    { code: 'mr', label: 'मराठी', flag: '🚩' },
    { code: 'hi', label: 'हिंदी', flag: '🇮🇳' },
    { code: 'en', label: 'English', flag: '🌐' },
  ];

  const handleLangChange = (code: 'mr' | 'hi' | 'en') => {
    updateLanguage(code);
    setLangMenuOpen(false);
  };

  const todayStr = new Date().toLocaleDateString(
    currentLang === 'en' ? 'en-IN' : 'mr-IN',
    { weekday: 'short', day: 'numeric', month: 'short' }
  );

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-sm no-print">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Mobile hamburger & Logo */}
          <div className="flex items-center space-x-2.5 sm:space-x-3 min-w-0">
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                className="lg:hidden p-2 rounded-xl text-emerald-800 hover:bg-emerald-50 focus:outline-none"
                aria-label="Toggle menu"
              >
                {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            )}

            <Link to="/" className="flex items-center space-x-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 via-green-700 to-emerald-800 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 shrink-0">
                <Sprout className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5">
                  <h1 className="text-base sm:text-lg font-black text-emerald-950 tracking-tight leading-tight truncate">
                    {t('app.name')}
                  </h1>
                  <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    MANDISETU
                  </span>
                </div>
                <p className="text-[11px] text-emerald-700 font-medium hidden sm:block truncate max-w-md">
                  {t('app.tagline')}
                </p>
              </div>
            </Link>
          </div>

          {/* Right: Sync Status, Date, Language Switcher, AI Pill, DB Pill */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5">
            {/* Offline / Online Sync Pill */}
            <button
              onClick={handleManualSync}
              className={`hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                isOnline
                  ? 'bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-rose-50 text-rose-800 border-rose-300'
              }`}
              title={
                isOnline
                  ? pickLang(currentLang, {
                      mr: 'ऑनलाइन व सिंक तयार',
                      hi: 'ऑनलाइन और सिंक तैयार',
                      en: 'Online & Synced',
                    })
                  : pickLang(currentLang, {
                      mr: 'ऑफलाइन मोड — बदल स्थानिक जतन होत आहेत',
                      hi: 'ऑफलाइन मोड — डेटा स्थानीय रूप से सहेजा जा रहा है',
                      en: 'Offline Mode — Changes saved locally',
                    })
              }
            >
              {syncing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-700" />
              ) : isOnline ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-rose-600" />
              )}
              <span>
                {isOnline
                  ? pendingDrafts > 0
                    ? `Sync (${pendingDrafts})`
                    : pickLang(currentLang, { mr: 'सिंक', hi: 'सिंक', en: 'Synced' })
                  : pickLang(currentLang, { mr: 'ऑफलाइन', hi: 'ऑफलाइन', en: 'Offline' })}
              </span>
            </button>

            {/* Today's Date Badge */}
            <div className="hidden xl:flex items-center space-x-1 text-xs text-slate-600 bg-slate-100/80 px-2.5 py-1.5 rounded-lg border border-slate-200">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>{todayStr}</span>
            </div>

            {/* Language Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 transition-colors shadow-sm"
              >
                <Globe className="w-4 h-4 text-emerald-700" />
                <span>{languages.find(l => l.code === currentLang)?.label || 'मराठी'}</span>
                <span className="text-[10px] text-emerald-600">▼</span>
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white rounded-xl shadow-xl border border-emerald-100 py-1.5 z-50">
                  <div className="px-3 py-1 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                    {t('languages.select')}
                  </div>
                  {languages.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => handleLangChange(lang.code as 'mr' | 'hi' | 'en')}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs sm:text-sm text-left hover:bg-emerald-50 transition-colors ${
                        currentLang === lang.code
                          ? 'font-bold text-emerald-700 bg-emerald-50/70'
                          : 'text-slate-700'
                      }`}
                    >
                      <span className="flex items-center space-x-2">
                        <span>{lang.flag}</span>
                        <span>{lang.label}</span>
                      </span>
                      {currentLang === lang.code && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* AI Assistant Quick Pill */}
            <Link
              to="/ai-advisor"
              className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 text-white shadow-md shadow-emerald-700/20 hover:scale-105 transition-all border border-emerald-500/30"
              title={t('nav.ai_advisor')}
            >
              <Bot className="w-4 h-4 text-emerald-200" />
              <span className="hidden xs:inline">AI</span>
            </Link>

            {/* Supabase Database Connection Pill */}
            <button
              onClick={onOpenDbModal}
              className={`flex items-center space-x-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors shadow-sm ${
                isCloudConnected
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                  : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
              }`}
              title={
                isCloudConnected
                  ? t('database.status_connected')
                  : t('database.status_local_sync')
              }
            >
              <Database className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">
                {isCloudConnected ? 'Supabase' : 'Offline-Sync'}
              </span>
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isCloudConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
            </button>

            {/* Settings / Profile shortcut */}
            <Link
              to="/settings"
              className="p-1.5 rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 transition-colors"
              title={profile?.full_name || t('nav.settings')}
            >
              <User className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};
