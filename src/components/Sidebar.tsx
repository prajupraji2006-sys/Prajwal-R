import React from 'react';
import {
  Activity,
  Network,
  Pill,
  TrendingUp,
  AlertTriangle,
  ArrowLeftRight,
  Bed,
  Users,
  Flame,
  Globe2,
  BotMessageSquare,
  ShieldCheck,
  Building2,
  Navigation,
  Globe,
  Film,
  Database
} from 'lucide-react';
import { ActiveTab } from '../types';
import { useArogya } from '../context/ArogyaContext';

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const { activeTab, setActiveTab, stats, emergencyState, federatedNodes } = useArogya();

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string | number; badgeColor?: string }[] = [
    {
      id: 'command_center',
      label: 'Command Center',
      icon: <Activity className="w-4 h-4" />
    },
    {
      id: 'phc_network',
      label: 'PHC Network',
      icon: <Building2 className="w-4 h-4" />,
      badge: stats.totalPhcs,
      badgeColor: 'bg-slate-700 text-slate-200'
    },
    {
      id: 'maps_grounding',
      label: 'Maps Grounding (GIS)',
      icon: <Navigation className="w-4 h-4" />,
      badge: 'Live GIS',
      badgeColor: 'bg-teal-500/20 text-teal-300'
    },
    {
      id: 'search_grounding',
      label: 'Search Grounding (Health)',
      icon: <Globe className="w-4 h-4" />,
      badge: 'Live Feeds',
      badgeColor: 'bg-indigo-500/20 text-indigo-300'
    },
    {
      id: 'veo_studio',
      label: 'Veo Video Studio',
      icon: <Film className="w-4 h-4" />,
      badge: 'Veo 3.1',
      badgeColor: 'bg-purple-500/20 text-purple-300'
    },
    {
      id: 'cloud_database',
      label: 'Cloud Sync & Auth',
      icon: <Database className="w-4 h-4" />,
      badge: 'Firebase',
      badgeColor: 'bg-amber-500/20 text-amber-300'
    },
    {
      id: 'medicine_intelligence',
      label: 'Medicine Intelligence',
      icon: <Pill className="w-4 h-4" />,
      badge: `${stats.medicineHealthScore}%`,
      badgeColor: stats.medicineHealthScore > 90 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
    },
    {
      id: 'demand_forecast',
      label: 'Demand Forecast',
      icon: <TrendingUp className="w-4 h-4" />
    },
    {
      id: 'risk_alerts',
      label: 'Risk & Alerts',
      icon: <AlertTriangle className="w-4 h-4" />,
      badge: stats.activeAlertsCount,
      badgeColor: stats.activeAlertsCount > 5 ? 'bg-rose-500 text-white animate-pulse' : 'bg-amber-500 text-slate-900'
    },
    {
      id: 'redistribution',
      label: 'Resource Optimizer',
      icon: <ArrowLeftRight className="w-4 h-4" />,
      badge: stats.pendingRedistributionsCount,
      badgeColor: 'bg-indigo-500 text-white'
    },
    {
      id: 'beds_capacity',
      label: 'Beds & Capacity',
      icon: <Bed className="w-4 h-4" />
    },
    {
      id: 'workforce',
      label: 'Workforce',
      icon: <Users className="w-4 h-4" />
    },
    {
      id: 'emergency_mode',
      label: 'Emergency Mode',
      icon: <Flame className="w-4 h-4" />,
      badge: emergencyState.active ? 'ACTIVE' : undefined,
      badgeColor: 'bg-rose-600 text-white font-bold animate-bounce'
    },
    {
      id: 'federated_ai',
      label: 'Federated AI Network',
      icon: <Globe2 className="w-4 h-4" />,
      badge: `${federatedNodes.length} Nodes`,
      badgeColor: 'bg-teal-500/20 text-teal-300'
    },
    {
      id: 'arogya_copilot',
      label: 'Arogya Copilot',
      icon: <BotMessageSquare className="w-4 h-4" />,
      badge: 'AI',
      badgeColor: 'bg-sky-500 text-slate-950 font-semibold'
    }
  ];

  const handleNavClick = (id: ActiveTab) => {
    setActiveTab(id);
    if (mobileOpen) setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 z-40 lg:hidden backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-68 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 p-0.5 shadow-lg shadow-teal-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
              <Network className="w-5 h-5 text-teal-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-slate-100 text-base tracking-tight">ArogyaGrid</h1>
              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-400 border border-teal-500/30">
                AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400">National Resource Command</p>
          </div>
        </div>

        {/* Emergency Alert Banner in Sidebar */}
        {emergencyState.active && (
          <div
            onClick={() => handleNavClick('emergency_mode')}
            className="mx-3 mt-3 p-2.5 rounded-lg bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs cursor-pointer hover:bg-rose-900/60 transition-colors"
          >
            <div className="flex items-center gap-1.5 font-semibold text-rose-300">
              <Flame className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              EMERGENCY ACTIVE
            </div>
            <p className="text-[11px] text-rose-200/80 mt-0.5 line-clamp-1">
              {emergencyState.affectedDistricts.length} Districts Surge (+45%)
            </p>
          </div>
        )}

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1 custom-scrollbar">
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-2 py-1">
            Operations Menu
          </div>
          {navItems.map((item) => {
            const isActive = activeTab === item.id || (item.id === 'phc_network' && activeTab === 'phc_detail');
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span className={isActive ? 'text-teal-400' : 'text-slate-400'}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                      item.badgeColor || 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Privacy & Protocol Guarantee Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 text-xs">
          <div className="flex items-center gap-2 text-emerald-400 font-medium text-[11px] mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>0% Patient Data Shared</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight">
            Federated Differential Privacy active across sovereign healthcare nodes.
          </p>
        </div>
      </aside>
    </>
  );
};
