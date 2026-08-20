import React, { useState } from 'react';
import {
  Menu,
  Flame,
  Search,
  RotateCcw,
  BotMessageSquare,
  Radio,
  Sparkles
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';
import { DISTRICTS_LIST } from '../data/seedData';

interface HeaderProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ setMobileOpen }) => {
  const {
    emergencyState,
    toggleEmergencyMode,
    activeTab,
    setActiveTab,
    selectedDistrict,
    setSelectedDistrict,
    searchQuery,
    setSearchQuery,
    resetToBaseline,
    stats
  } = useArogya();

  const [confirmEmergencyModal, setConfirmEmergencyModal] = useState(false);

  const getTabTitle = () => {
    switch (activeTab) {
      case 'command_center':
        return 'National Command Center';
      case 'phc_network':
        return 'PHC Network Directory';
      case 'phc_detail':
        return 'PHC Facility Intelligence Dossier';
      case 'medicine_intelligence':
        return 'Medicine Inventory & AI Forecasting';
      case 'demand_forecast':
        return 'AI Demand & Capacity Forecasting';
      case 'risk_alerts':
        return 'Risk & Alert Center';
      case 'redistribution':
        return 'AI Resource Optimizer';
      case 'beds_capacity':
        return 'Bed Capacity & Inpatient Intelligence';
      case 'workforce':
        return 'Workforce Attendance & Shortage Analysis';
      case 'emergency_mode':
        return 'Emergency Mode Command Hub';
      case 'federated_ai':
        return 'BRICS Federated AI Network';
      case 'arogya_copilot':
        return 'Arogya Copilot — Clinical Decision Support';
      default:
        return 'ArogyaGrid AI';
    }
  };

  const handleEmergencyClick = () => {
    if (!emergencyState.active) {
      setConfirmEmergencyModal(true);
    } else {
      toggleEmergencyMode();
    }
  };

  const confirmActivateEmergency = () => {
    setConfirmEmergencyModal(false);
    toggleEmergencyMode();
    setActiveTab('emergency_mode');
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & View Title */}
        <div className="flex items-center gap-3">
          <button
            id="mobile-nav-toggle"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            aria-label="Open Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm md:text-base font-bold text-slate-100 tracking-tight">
                {getTabTitle()}
              </h2>
              <div className="hidden sm:flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-full">
                <Radio className="w-3 h-3 animate-pulse" />
                <span>LIVE TELEMETRY</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              50 PHCs • 15 Districts • Real-time Demand Intelligence
            </p>
          </div>
        </div>

        {/* Center/Right: District Filter & Search */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Quick Search */}
          <div className="relative hidden md:block w-44 lg:w-56">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="global-search-input"
              type="text"
              placeholder="Search PHC, medicine, district..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700/80 text-slate-200 text-xs rounded-lg pl-8 pr-2.5 py-1.5 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
            />
          </div>

          {/* District Quick Filter */}
          <select
            id="district-select-filter"
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-teal-500 hidden sm:block"
          >
            <option value="All">All Districts (15)</option>
            {DISTRICTS_LIST.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name} ({d.state})
              </option>
            ))}
          </select>

          {/* Reset simulation */}
          <button
            id="btn-reset-simulation"
            onClick={resetToBaseline}
            title="Reset Simulation to Baseline"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800 text-xs flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden xl:inline text-[11px]">Reset</span>
          </button>

          {/* Copilot Trigger */}
          <button
            id="btn-open-copilot"
            onClick={() => setActiveTab('arogya_copilot')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'arogya_copilot'
                ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
                : 'bg-sky-950/70 border border-sky-600/50 text-sky-300 hover:bg-sky-900/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Arogya Copilot</span>
          </button>

          {/* Emergency Mode Button */}
          <button
            id="btn-emergency-mode-toggle"
            onClick={handleEmergencyClick}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-lg transition-all ${
              emergencyState.active
                ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse shadow-rose-600/30 border border-rose-400'
                : 'bg-slate-800 hover:bg-rose-950 text-rose-300 border border-rose-600/40 hover:border-rose-500'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span>
              {emergencyState.active ? '🚨 EMERGENCY ACTIVE' : 'ACTIVATE EMERGENCY'}
            </span>
          </button>
        </div>
      </header>

      {/* Emergency Confirmation Modal */}
      {confirmEmergencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-rose-500/50 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Activate Emergency Outbreak Protocol?
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                This will trigger a simulated regional <strong>Dengue Outbreak surge</strong> across Mysuru, Mandya, Hassan, and Coimbatore. Patient footfall will increase by <strong>+45%</strong>, accelerating antipyretic & IV fluid consumption, and generating urgent redistribution alerts.
              </p>
            </div>
            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div className="text-rose-300 font-semibold">• 4 Districts directly impacted</div>
              <div>• 64 additional acute care beds required</div>
              <div>• Automated AI Emergency Action Plan synthesized</div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmEmergencyModal(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-emergency"
                onClick={confirmActivateEmergency}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30"
              >
                Simulate Outbreak Surge
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
