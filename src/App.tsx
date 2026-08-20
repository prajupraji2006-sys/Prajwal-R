import React, { useState } from 'react';
import { ArogyaProvider, useArogya } from './context/ArogyaContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { CommandCenterView } from './components/CommandCenterView';
import { PhcNetworkView } from './components/PhcNetworkView';
import { PhcDetailView } from './components/PhcDetailView';
import { MedicineIntelligenceView } from './components/MedicineIntelligenceView';
import { DemandForecastView } from './components/DemandForecastView';
import { RiskAlertsView } from './components/RiskAlertsView';
import { ResourceOptimizerView } from './components/ResourceOptimizerView';
import { BedsCapacityView } from './components/BedsCapacityView';
import { WorkforceView } from './components/WorkforceView';
import { EmergencyModeView } from './components/EmergencyModeView';
import { FederatedAiView } from './components/FederatedAiView';
import { ArogyaCopilotView } from './components/ArogyaCopilotView';
import { MapsGroundingView } from './components/MapsGroundingView';
import { SearchGroundingView } from './components/SearchGroundingView';
import { VeoVideoStudio } from './components/VeoVideoStudio';
import { CloudDatabaseView } from './components/CloudDatabaseView';
import { ShieldCheck, Info } from 'lucide-react';

const MainContent: React.FC = () => {
  const { activeTab } = useArogya();
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderActiveView = () => {
    switch (activeTab) {
      case 'command_center':
        return <CommandCenterView />;
      case 'phc_network':
        return <PhcNetworkView />;
      case 'phc_detail':
        return <PhcDetailView />;
      case 'maps_grounding':
        return <MapsGroundingView />;
      case 'search_grounding':
        return <SearchGroundingView />;
      case 'veo_studio':
        return <VeoVideoStudio />;
      case 'cloud_database':
        return <CloudDatabaseView />;
      case 'medicine_intelligence':
        return <MedicineIntelligenceView />;
      case 'demand_forecast':
        return <DemandForecastView />;
      case 'risk_alerts':
        return <RiskAlertsView />;
      case 'redistribution':
        return <ResourceOptimizerView />;
      case 'beds_capacity':
        return <BedsCapacityView />;
      case 'workforce':
        return <WorkforceView />;
      case 'emergency_mode':
        return <EmergencyModeView />;
      case 'federated_ai':
        return <FederatedAiView />;
      case 'arogya_copilot':
        return <ArogyaCopilotView />;
      default:
        return <CommandCenterView />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar Navigation */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main App Canvas */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-68">
        {/* Header */}
        <Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

        {/* Dynamic View Canvas */}
        <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">
          {renderActiveView()}
        </main>

        {/* Global Footer Notice */}
        <footer className="border-t border-slate-800/80 bg-slate-950/80 py-3 px-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>ArogyaGrid AI — Federated National Healthcare Resource Intelligence</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Info className="w-3 h-3" />
            <span>Healthcare administrative decision-support system • Simulated telemetry dataset</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ArogyaProvider>
      <MainContent />
    </ArogyaProvider>
  );
}
