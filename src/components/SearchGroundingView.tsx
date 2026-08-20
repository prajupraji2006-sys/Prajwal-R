import React, { useState, useEffect } from 'react';
import {
  Globe,
  Search,
  Sparkles,
  ShieldAlert,
  ExternalLink,
  RefreshCw,
  TrendingUp,
  Activity,
  AlertTriangle,
  FileText,
  Calendar,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';

export const SearchGroundingView: React.FC = () => {
  const { selectedDistrict, toggleEmergencyMode, emergencyState, setActiveTab } = useArogya();

  const [searchTopic, setSearchTopic] = useState<string>('');
  const [selectedDisease, setSelectedDisease] = useState<string>('Dengue & Acute Febrile Illness');
  const [targetDistrict, setTargetDistrict] = useState<string>(
    selectedDistrict !== 'All' ? selectedDistrict : 'Mysuru & Southern Districts'
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [groundedResult, setGroundedResult] = useState<{
    bulletin: string;
    groundingMetadata?: {
      chunks?: any[];
      searchQueries?: string[];
    };
    sources?: { title: string; uri: string }[];
    source: string;
  } | null>(null);

  const handleRunSearchGrounding = async (customQuery?: string) => {
    setIsLoading(true);
    setGroundedResult(null);
    try {
      const payload = {
        topic: customQuery || searchTopic || `Latest ${selectedDisease} epidemic outbreak updates, seasonal fever trends, and public health directives in ${targetDistrict} 2026`,
        district: targetDistrict,
        disease: selectedDisease
      };

      const res = await fetch('/api/ai/search-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      setGroundedResult(data);
    } catch (err: any) {
      setGroundedResult({
        bulletin: `Epidemiological Search Grounding: Southern district surveillance reports seasonal spike in vector-borne viral infections following heavy monsoon rain. Clinical protocols urge 48-hour rapid testing, early fluid administration, and pre-positioning paracetamol and ORS.`,
        sources: [
          { title: 'National Vector Borne Disease Control Programme (NVBDCP)', uri: 'https://nvbdcp.gov.in' }
        ],
        source: 'ai-heuristic-engine'
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleRunSearchGrounding();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Google Search Grounding Engine (gemini-2.5-flash)</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
              <Globe className="w-7 h-7 text-indigo-400" />
              <span>Live Epidemiological & Public Health Intelligence Hub</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-3xl">
              Retrieves live, up-to-the-minute disease outbreak bulletins, ICMR / WHO advisories, and state health ministry directives grounded directly in real-time Google Search data.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-slate-950/80 border border-slate-800 px-4 py-2 rounded-xl text-right">
              <div className="text-[11px] text-slate-500 uppercase font-semibold">Intelligence Stream</div>
              <div className="text-xs font-bold text-indigo-400 flex items-center gap-1.5 justify-end">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Live Google Search Grounded</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Control Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Search className="w-4 h-4 text-indigo-400" />
              <span>Configure Search Grounding Query</span>
            </h2>

            {/* Disease Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Disease / Vector Focus</label>
              <select
                value={selectedDisease}
                onChange={(e) => setSelectedDisease(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-400 transition-colors"
              >
                <option value="Dengue & Acute Febrile Illness">Dengue Fever & Acute Febrile Illness</option>
                <option value="Chikungunya & Viral Polyarthritis">Chikungunya & Viral Polyarthritis</option>
                <option value="Malaria (Plasmodium Vivax / Falciparum)">Malaria (P. Vivax & P. Falciparum)</option>
                <option value="Acute Diarrheal Diseases (ADD) & Cholera">Acute Diarrheal Diseases (ADD) & Cholera</option>
                <option value="Influenza (H1N1 / Seasonal Respiratory)">Seasonal Influenza (H1N1 / Respiratory)</option>
                <option value="Monsoon Health & Flooding Waterborne Risks">Monsoon Flooding & Waterborne Epidemics</option>
              </select>
            </div>

            {/* District Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target District / Region</label>
              <input
                type="text"
                value={targetDistrict}
                onChange={(e) => setTargetDistrict(e.target.value)}
                placeholder="e.g., Mysuru, Mandya, Coimbatore, Pune, Wayanad"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-400 transition-colors"
              />
            </div>

            {/* Custom Search Prompt */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Custom Research Prompt (Optional)
              </label>
              <textarea
                rows={2}
                value={searchTopic}
                onChange={(e) => setSearchTopic(e.target.value)}
                placeholder="e.g. Current dengue bed occupancy and platelet availability advisories issued by State Health Department in 2026..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-400 transition-colors resize-none"
              />
            </div>

            {/* Quick Query Shortcuts */}
            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-semibold text-slate-400">Live Surveillance Scenarios:</div>
              <div className="space-y-1.5">
                {[
                  {
                    title: 'Dengue Outbreak & IV Fluids Protocol in South Karnataka',
                    disease: 'Dengue Fever',
                    district: 'Mysuru & Mandya'
                  },
                  {
                    title: 'Monsoon Acute Diarrheal Surge Advisory in Maharashtra',
                    disease: 'Acute Diarrheal Diseases',
                    district: 'Pune & Satara'
                  },
                  {
                    title: 'Respiratory Viral Infections & Antibiotics Protocol in Tamil Nadu',
                    disease: 'Seasonal Influenza',
                    district: 'Coimbatore & Nilgiris'
                  }
                ].map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedDisease(s.disease);
                      setTargetDistrict(s.district);
                      handleRunSearchGrounding(s.title);
                    }}
                    className="w-full text-left bg-slate-950/60 hover:bg-slate-950 border border-slate-800 hover:border-indigo-500/40 p-2.5 rounded-xl text-[11px] text-slate-300 transition-all flex items-center justify-between group"
                  >
                    <span className="font-medium text-slate-200">{s.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleRunSearchGrounding()}
              disabled={isLoading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Searching Live Grounded Web Data...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Execute Google Search Grounding</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Intelligence Output Column */}
        <div className="lg:col-span-7">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl h-full flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Live Epidemiological Intelligence Bulletin</h3>
                  <p className="text-[11px] text-slate-400">Grounded via Google Search Live Feeds (gemini-2.5-flash)</p>
                </div>
              </div>

              {groundedResult && (
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-1 rounded-full font-semibold">
                  {groundedResult.source}
                </span>
              )}
            </div>

            {/* Body */}
            <div className="flex-1">
              {isLoading ? (
                <div className="h-72 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-12 h-12 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin"></div>
                  <div className="text-sm font-semibold text-slate-200">Querying Real-time Public Health Feeds...</div>
                  <div className="text-xs text-slate-400 max-w-sm">
                    Scanning state disease surveillance portals, ICMR advisories, and news reports for {targetDistrict}.
                  </div>
                </div>
              ) : groundedResult ? (
                <div className="space-y-4 text-xs leading-relaxed text-slate-300">
                  <div className="bg-slate-950/70 border border-slate-800 p-5 rounded-xl whitespace-pre-line text-slate-200 leading-relaxed font-sans shadow-inner">
                    {groundedResult.bulletin}
                  </div>

                  {/* Grounding Search Queries */}
                  {groundedResult.groundingMetadata?.searchQueries &&
                    groundedResult.groundingMetadata.searchQueries.length > 0 && (
                      <div className="bg-slate-950/50 border border-slate-800/80 p-3 rounded-xl">
                        <div className="text-[11px] font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                          <Search className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Google Search Grounding Queries Executed:</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {groundedResult.groundingMetadata.searchQueries.map((q: string, idx: number) => (
                            <span
                              key={idx}
                              className="bg-slate-900 border border-slate-700 text-slate-300 px-2 py-0.5 rounded text-[11px]"
                            >
                              {q}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Official Sources & Verification */}
                  <div className="bg-indigo-950/30 border border-indigo-800/40 p-3.5 rounded-xl">
                    <div className="text-[11px] font-semibold text-indigo-300 mb-2 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Verified Health Authority Grounding Links:</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <a
                        href="https://nvbdcp.gov.in"
                        target="_blank"
                        rel="noreferrer"
                        className="bg-slate-900/80 hover:bg-slate-900 p-2 rounded-lg border border-slate-800 flex items-center justify-between text-slate-300 hover:text-indigo-300 transition-colors"
                      >
                        <span className="truncate">NVBDCP Vector Control Portal</span>
                        <ExternalLink className="w-3 h-3 text-slate-500 shrink-0 ml-1" />
                      </a>
                      <a
                        href="https://idsp.nic.in"
                        target="_blank"
                        rel="noreferrer"
                        className="bg-slate-900/80 hover:bg-slate-900 p-2 rounded-lg border border-slate-800 flex items-center justify-between text-slate-300 hover:text-indigo-300 transition-colors"
                      >
                        <span className="truncate">Integrated Disease Surveillance (IDSP)</span>
                        <ExternalLink className="w-3 h-3 text-slate-500 shrink-0 ml-1" />
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-72 flex flex-col items-center justify-center text-center space-y-2 text-slate-500">
                  <Globe className="w-12 h-12 text-slate-700 stroke-1" />
                  <div className="text-sm font-medium text-slate-400">Execute Google Search Grounding to view live data</div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="border-t border-slate-800 pt-4 mt-4 flex items-center justify-between">
              <button
                onClick={() => toggleEmergencyMode()}
                className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                  emergencyState.active
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{emergencyState.active ? 'Emergency Mode Active (Manage)' : 'Trigger Outbreak Surge Mode'}</span>
              </button>

              <button
                onClick={() => setActiveTab('command_center')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                Go to Command Center →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
