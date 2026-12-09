import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  MapPin,
  Wheat,
  Bot,
  Camera,
  TrendingUp,
  Scale,
  Store,
  Handshake,
  Users,
  Droplets,
  Tractor,
  Wallet,
  CloudSun,
  ShoppingBag,
  FileBarChart2,
  Settings,
  Database,
  X,
  CheckSquare,
  Boxes,
  ShieldAlert,
  Map,
} from 'lucide-react';
import { FarmDB } from '../services/db';
import { pickLang } from '../utils/i18nHelpers';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDbModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, onOpenDbModal }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'mr';
  const [farmCount, setFarmCount] = useState(1);
  const [totalAcres, setTotalAcres] = useState(20);

  useEffect(() => {
    FarmDB.getFarms()
      .then(farms => {
        setFarmCount(farms.length);
        const sum = farms.reduce((acc, f) => acc + Number(f.total_acres || 0), 0);
        setTotalAcres(sum);
      })
      .catch(() => {});
  }, []);

  const primaryLinks = [
    { to: '/', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/farms', label: t('nav.farms'), icon: MapPin, badge: `${totalAcres} Ac` },
    { to: '/crops', label: t('nav.crops'), icon: Wheat },
    { to: '/ai-advisor', label: t('nav.ai_advisor'), icon: Bot, badge: 'Gemini' },
    { to: '/crop-scanner', label: t('nav.crop_scanner'), icon: Camera, badge: 'Scan' },
    { to: '/market-intelligence', label: t('nav.market_intelligence'), icon: TrendingUp, badge: 'MANDI' },
    { to: '/market-comparison', label: t('nav.market_comparison'), icon: Scale },
    { to: '/buyers', label: t('nav.buyers'), icon: Store },
    { to: '/fpo', label: t('nav.fpo'), icon: Handshake },
    { to: '/workers', label: t('nav.workers'), icon: Users },
    { to: '/irrigation', label: t('nav.irrigation'), icon: Droplets },
    { to: '/machinery', label: t('nav.machinery'), icon: Tractor },
    { to: '/finance', label: t('nav.finance'), icon: Wallet },
    { to: '/weather', label: t('nav.weather'), icon: CloudSun },
    { to: '/harvest-sales', label: t('nav.harvest_sales'), icon: ShoppingBag },
    { to: '/reports', label: t('nav.reports'), icon: FileBarChart2 },
    { to: '/settings', label: t('nav.settings'), icon: Settings },
  ];

  const secondaryLinks = [
    { to: '/plots', label: t('nav.plots'), icon: Map },
    { to: '/tasks', label: t('nav.tasks'), icon: CheckSquare },
    { to: '/inventory', label: t('nav.inventory'), icon: Boxes },
    { to: '/crop-health', label: t('nav.crop_health'), icon: ShieldAlert },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 no-print ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:static lg:z-30`}
      >
        {/* Sidebar Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-emerald-100 bg-gradient-to-r from-emerald-50 to-green-50/70">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-700 flex items-center justify-center text-white font-bold text-base shadow-sm shrink-0">
              🌾
            </div>
            <div className="min-w-0">
              <span className="font-black text-emerald-950 text-sm leading-tight block truncate">
                {t('app.name')}
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold block truncate">
                {farmCount} {pickLang(lang, { mr: 'शेत', hi: 'खेत', en: 'Farm(s)' })} • {totalAcres}{' '}
                {t('dashboard.acres')}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 17 Main Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {primaryLinks.map(link => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30 font-semibold'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                  }`
                }
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{link.label}</span>
                </div>
                {link.badge && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 shrink-0 ml-1">
                    {link.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="pt-3 mt-2 border-t border-slate-100">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {pickLang(lang, {
                mr: 'इतर शेती साधने',
                hi: 'अन्य कृषि मॉड्यूल',
                en: 'Farm Operations',
              })}
            </p>
            {secondaryLinks.map(link => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-emerald-600 text-white font-semibold'
                        : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{link.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Database Button in Sidebar footer */}
        <div className="p-3 border-t border-slate-200">
          <button
            onClick={() => {
              onClose();
              onOpenDbModal();
            }}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 border border-slate-300 hover:border-emerald-300 transition-colors"
          >
            <Database className="w-4 h-4 text-emerald-700" />
            <span>{t('database.title')}</span>
          </button>
        </div>
      </aside>
    </>
  );
};
