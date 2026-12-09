import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  TrendingUp,
  Camera,
  Bot,
  Menu,
} from 'lucide-react';
import { pickLang } from '../utils/i18nHelpers';

interface BottomNavProps {
  onOpenMoreMenu: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ onOpenMoreMenu }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'mr';

  const navItems = [
    { to: '/', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/crop-scanner', label: pickLang(lang, { mr: 'स्कॅनर', hi: 'स्कैनर', en: 'Scanner' }), icon: Camera },
    { to: '/ai-advisor', label: 'AI 🤖', icon: Bot, isAi: true },
    { to: '/market-intelligence', label: pickLang(lang, { mr: 'मंडी', hi: 'मंडी', en: 'Mandi' }), icon: TrendingUp },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1 shadow-lg safe-area-bottom no-print">
      <div className="grid grid-cols-5 gap-1 items-center max-w-lg mx-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all ${
                  isActive
                    ? item.isAi
                      ? 'text-emerald-800 font-bold bg-emerald-100 shadow-sm'
                      : 'text-emerald-700 font-bold bg-emerald-50/90'
                    : item.isAi
                    ? 'text-emerald-700 font-bold'
                    : 'text-slate-600 hover:text-emerald-600'
                }`
              }
            >
              <Icon className={`w-5 h-5 mb-0.5 ${item.isAi ? 'text-emerald-600' : ''}`} />
              <span className="text-[11px] leading-tight truncate max-w-[64px] text-center">
                {item.label}
              </span>
            </NavLink>
          );
        })}

        <button
          onClick={onOpenMoreMenu}
          className="flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-slate-600 hover:text-emerald-700 transition-colors"
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] leading-tight text-center font-medium">
            {pickLang(lang, { mr: 'मेनू', hi: 'मेनू', en: 'Menu' })}
          </span>
        </button>
      </div>
    </nav>
  );
};
