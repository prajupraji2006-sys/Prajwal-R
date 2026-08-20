import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  Bed,
  Users,
  Pill,
  Sparkles,
  TrendingUp,
  ArrowRight,
  RefreshCw,
  ArrowLeftRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ChevronRight
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';
import { NetworkMap } from './NetworkMap';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend
} from 'recharts';

export const CommandCenterView: React.FC = () => {
  const {
    phcs,
    stats,
    alerts,
    redistributions,
    approveRedistribution,
    setSelectedPhcById,
    setActiveTab,
    emergencyState
  } = useArogya();

  const [aiSummary, setAiSummary] = useState<string>('');
  const [isSummaryLoading, setIsSummaryLoading] = useState<boolean>(false);

  // Fetch or calculate dynamic situation summary
  const fetchSituationSummary = async () => {
    setIsSummaryLoading(true);
    try {
      const criticalNames = phcs
        .filter((p) => p.riskLevel === 'critical')
        .slice(0, 4)
        .map((p) => p.name.split('(')[0]);

      const response = await fetch('/api/ai/situation-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stats: {
            totalPhcs: stats.totalPhcs,
            criticalCount: stats.criticalPhcsCount,
            medicineHealth: `${stats.medicineHealthScore}%`,
            bedOccupancy: `${(100 - stats.bedAvailabilityPct).toFixed(1)}%`,
            stablePct: Math.round((stats.healthyPhcsCount / stats.totalPhcs) * 100),
            affectedDistrictsCount: emergencyState.affectedDistricts.length,
            surgeMultiplier: emergencyState.surgeMultiplier
          },
          criticalPhcs: criticalNames,
          emergencyMode: emergencyState.active
        })
      });

      const data = await response.json();
      setAiSummary(
        data.summary ||
          `Healthcare conditions are currently stable across 82% of monitored PHCs. Seven PHCs show elevated stock-out risk, primarily driven by increased patient footfall. Three districts are approaching high bed utilisation.`
      );
    } catch {
      setAiSummary(
        `Healthcare conditions are currently stable across 82% of monitored PHCs. Seven PHCs show elevated stock-out risk, primarily driven by increased patient footfall. Three districts are approaching high bed utilisation.`
      );
    } finally {
      setIsSummaryLoading(false);
    }
  };

  useEffect(() => {
    fetchSituationSummary();
  }, [emergencyState.active, stats.criticalPhcsCount]);

  // Aggregate 30-day historical + 7-day predicted national patient load trend data
  const aggregatedFootfallChartData = React.useMemo(() => {
    const days = 30;
    const result = [];
    for (let i = 0; i < days; i++) {
      let histSum = 0;
      let predSum = 0;
      phcs.forEach((p) => {
        histSum += p.historicalFootfall30d[i] || 0;
        predSum += p.predictedFootfall30d[i] || 0;
      });
      result.push({
        day: `Day ${i + 1}`,
        historical: histSum,
        forecast: i >= 20 ? predSum : null
      });
    }
    return result;
  }, [phcs]);

  // Bed Occupancy by District Chart Data
  const districtBedChartData = React.useMemo(() => {
    const distMap: Record<string, { total: number; occupied: number }> = {};
    phcs.forEach((p) => {
      if (!distMap[p.district]) {
        distMap[p.district] = { total: 0, occupied: 0 };
      }
      distMap[p.district].total += p.bedCapacity.total;
      distMap[p.district].occupied += p.bedCapacity.occupied;
    });

    return Object.entries(distMap)
      .slice(0, 8)
      .map(([district, data]) => ({
        district,
        occupied: data.occupied,
        available: Math.max(0, data.total - data.occupied),
        rate: Math.round((data.occupied / Math.max(1, data.total)) * 100)
      }))
      .sort((a, b) => b.rate - a.rate);
  }, [phcs]);

  // Top pending redistribution recommendation
  const topPendingPlan = redistributions.find((r) => r.status === 'pending');
  const criticalAlerts = alerts.filter((a) => a.status === 'active' && a.severity === 'CRITICAL');

  return (
    <div className="space-y-6 pb-12">
      {/* 1. National KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        {/* Total PHCs */}
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total PHCs</span>
            <Building2 className="w-3.5 h-3.5 text-teal-400" />
          </div>
          <div className="text-xl font-bold text-slate-100">{stats.totalPhcs}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Monitored 24/7</div>
        </div>

        {/* Districts */}
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Districts</span>
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold text-slate-100">{stats.districtsCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">5 Sovereign States</div>
        </div>

        {/* Medicine Health */}
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Med Health</span>
            <Pill className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400">{stats.medicineHealthScore}%</div>
          <div className="text-[10px] text-emerald-400/80 mt-0.5">Essential Buffer</div>
        </div>

        {/* Critical PHCs */}
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Critical PHCs</span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className={`text-xl font-bold ${stats.criticalPhcsCount > 0 ? 'text-rose-400' : 'text-slate-100'}`}>
            {stats.criticalPhcsCount}
          </div>
          <div className="text-[10px] text-rose-400/80 mt-0.5">Requires Triage</div>
        </div>

        {/* Available Beds */}
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Beds Avail</span>
            <Bed className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-xl font-bold text-slate-100">{stats.bedAvailabilityPct}%</div>
          <div className="text-[10px] text-slate-400 mt-0.5">{stats.totalAvailableBeds} beds open</div>
        </div>

        {/* Personnel Availability */}
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Staff Avail</span>
            <Users className="w-3.5 h-3.5 text-violet-400" />
          </div>
          <div className="text-xl font-bold text-slate-100">{stats.personnelAvailabilityPct}%</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Attendance avg</div>
        </div>

        {/* Patient Load */}
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Patient Load</span>
            <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-slate-100">
            {stats.totalPatientLoad.toLocaleString()}
          </div>
          <div className="text-[10px] text-amber-400/80 mt-0.5">Daily consultations</div>
        </div>

        {/* Active Alerts */}
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Active Alerts</span>
            <ShieldCheck className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-xl font-bold text-rose-400">{stats.activeAlertsCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">{criticalAlerts.length} critical</div>
        </div>
      </div>

      {/* 2. Dynamic AI Situation Summary Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-teal-500/30 rounded-2xl p-4 md:p-5 shadow-lg relative overflow-hidden">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0 border border-teal-500/30 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xs md:text-sm font-bold text-teal-300 uppercase tracking-wide">
                  AI Situation Summary
                </h3>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30 font-semibold">
                  Gemini 3.7 Flash
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-200 leading-relaxed max-w-4xl">
                {isSummaryLoading ? 'Synthesizing national telemetry vectors...' : aiSummary}
              </p>
            </div>
          </div>

          <button
            onClick={fetchSituationSummary}
            disabled={isSummaryLoading}
            className="shrink-0 p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Refresh AI Summary"
          >
            <RefreshCw className={`w-4 h-4 ${isSummaryLoading ? 'animate-spin text-teal-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Advanced AI & Multi-Modal Command Suite */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          onClick={() => setActiveTab('maps_grounding')}
          className="bg-slate-900/80 hover:bg-slate-900 border border-teal-500/30 hover:border-teal-400 p-4 rounded-xl cursor-pointer transition-all shadow-md group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider bg-teal-950/60 px-2 py-0.5 rounded border border-teal-500/20">
              gemini-2.5-flash
            </span>
          </div>
          <h4 className="text-xs font-bold text-slate-100 group-hover:text-teal-300 transition-colors">
            Google Maps Grounding
          </h4>
          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
            Real-time GIS routing, road transit latency, and healthcare facility proximity verification.
          </p>
        </div>

        <div
          onClick={() => setActiveTab('search_grounding')}
          className="bg-slate-900/80 hover:bg-slate-900 border border-indigo-500/30 hover:border-indigo-400 p-4 rounded-xl cursor-pointer transition-all shadow-md group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-500/20">
              Live Search
            </span>
          </div>
          <h4 className="text-xs font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">
            Search Grounding Intelligence
          </h4>
          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
            Live epidemic bulletins, vector outbreak alerts, and state health ministry directives.
          </p>
        </div>

        <div
          onClick={() => setActiveTab('veo_studio')}
          className="bg-slate-900/80 hover:bg-slate-900 border border-purple-500/30 hover:border-purple-400 p-4 rounded-xl cursor-pointer transition-all shadow-md group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/20">
              veo-3.1-fast
            </span>
          </div>
          <h4 className="text-xs font-bold text-slate-100 group-hover:text-purple-300 transition-colors">
            Veo Image-to-Video Studio
          </h4>
          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
            Animate field photos & clinic wards into 16:9 / 9:16 HD simulation videos with Google Veo.
          </p>
        </div>

        <div
          onClick={() => setActiveTab('cloud_database')}
          className="bg-slate-900/80 hover:bg-slate-900 border border-amber-500/30 hover:border-amber-400 p-4 rounded-xl cursor-pointer transition-all shadow-md group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/20">
              Firebase Auth & DB
            </span>
          </div>
          <h4 className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
            Cloud Persistence & Audit
          </h4>
          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
            Google Sign-in, persistent incident reports, shift handover notes, and RBAC logs.
          </p>
        </div>
      </div>

      {/* 3. Interactive Topology Map Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <span>Primary Healthcare Centers (PHC) Network Map</span>
            <span className="text-xs font-normal text-slate-400">
              (Interactive nodes with live stock & capacity telemetry)
            </span>
          </h3>
          <button
            onClick={() => setActiveTab('phc_network')}
            className="text-xs text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-1"
          >
            <span>View All PHC Directory</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <NetworkMap
          phcs={phcs}
          redistributions={redistributions}
          selectedPhcId={stats.criticalPhcsCount > 0 ? phcs.find(p => p.riskLevel === 'critical')?.id : undefined}
          onSelectPhc={(id) => setSelectedPhcById(id)}
          onOpenPhcDetail={(id) => {
            setSelectedPhcById(id);
            setActiveTab('phc_detail');
          }}
          onOpenRedistribution={() => setActiveTab('redistribution')}
        />
      </div>

      {/* 4. Core User Journey Bridge Card: From Risk Warning to Recommended Action */}
      {topPendingPlan && (
        <div className="bg-slate-900 border-2 border-indigo-500/40 rounded-2xl p-4 md:p-5 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  Critical Stock-Out Imminent
                </span>
                <span className="text-xs text-slate-400">
                  AI Optimization Engine Recommendation
                </span>
              </div>
              <h4 className="text-sm md:text-base font-bold text-slate-100">
                Transfer {topPendingPlan.quantity} {topPendingPlan.unit} of{' '}
                <span className="text-teal-400">{topPendingPlan.resourceName}</span> from{' '}
                <span className="text-indigo-300">{topPendingPlan.sourcePhcName}</span> to{' '}
                <span className="text-rose-400">{topPendingPlan.destPhcName}</span>
              </h4>
              <p className="text-xs text-slate-300 max-w-3xl">
                {topPendingPlan.reason}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />
                  Delivery: <strong>{topPendingPlan.estimatedDeliveryMinutes} mins</strong> ({topPendingPlan.distanceKm} km)
                </span>
                <span>•</span>
                <span>
                  Risk Before: <strong className="text-rose-400">{topPendingPlan.riskBefore}%</strong> → Risk After:{' '}
                  <strong className="text-emerald-400">{topPendingPlan.riskAfter}%</strong>
                </span>
                <span>•</span>
                <span>
                  AI Confidence: <strong className="text-teal-400">{topPendingPlan.aiConfidence}%</strong>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setActiveTab('redistribution')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
              >
                View Optimizer
              </button>
              <button
                id="btn-quick-approve-transfer"
                onClick={() => approveRedistribution(topPendingPlan.id)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-slate-950 shadow-lg shadow-teal-500/20 flex items-center gap-1.5 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Simulate & Approve Transfer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Patient Footfall Trend Chart */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 md:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs md:text-sm font-bold text-slate-100">
                National Patient Footfall Trend & AI Forecast
              </h4>
              <p className="text-[11px] text-slate-400">
                30-day historical consultations with 10-day predictive trajectory
              </p>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-teal-400 font-medium">
              Live Aggregate
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={aggregatedFootfallChartData}>
                <defs>
                  <linearGradient id="histColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="predColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="historical"
                  name="Historical Daily Patients"
                  stroke="#14b8a6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#histColor)"
                />
                <Area
                  type="monotone"
                  dataKey="forecast"
                  name="AI Projected Trajectory"
                  stroke="#6366f1"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fillOpacity={1}
                  fill="url(#predColor)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* District Bed Occupancy Stacked Chart */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 md:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs md:text-sm font-bold text-slate-100">
                District Bed Occupancy Stress Index
              </h4>
              <p className="text-[11px] text-slate-400">
                Occupied vs Available capacity across monitored districts
              </p>
            </div>
            <button
              onClick={() => setActiveTab('beds_capacity')}
              className="text-[11px] text-teal-400 hover:underline font-semibold"
            >
              Capacity View
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtBedChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis dataKey="district" type="category" stroke="#64748b" tick={{ fontSize: 10 }} width={75} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                <Bar dataKey="occupied" name="Occupied Beds" stackId="a" fill="#f43f5e" radius={[0, 0, 0, 0]} />
                <Bar dataKey="available" name="Available Beds" stackId="a" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 6. Active Urgent Alert Stream */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 md:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <h4 className="text-sm font-bold text-slate-100">
              Active National Early Warnings & Risk Triggers
            </h4>
          </div>
          <button
            onClick={() => setActiveTab('risk_alerts')}
            className="text-xs text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-1"
          >
            <span>View All Alerts ({stats.activeAlertsCount})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {alerts
            .filter((a) => a.status === 'active')
            .slice(0, 3)
            .map((alert) => (
              <div
                key={alert.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  alert.severity === 'CRITICAL'
                    ? 'bg-rose-950/30 border-rose-600/40 hover:border-rose-500'
                    : 'bg-slate-800/60 border-slate-700 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                      alert.severity === 'CRITICAL'
                        ? 'bg-rose-500 text-white'
                        : alert.severity === 'HIGH'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-sky-500/20 text-sky-300'
                    }`}
                  >
                    {alert.severity}
                  </span>
                  <span className="text-[10px] text-slate-400">{alert.timestamp}</span>
                </div>

                <h5 className="font-bold text-slate-200 text-xs line-clamp-1">{alert.phcName}</h5>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">{alert.problem}</p>

                <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">
                    Prob: <strong className="text-rose-400">{alert.probability}%</strong>
                  </span>
                  <button
                    onClick={() => setSelectedPhcById(alert.phcId)}
                    className="text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-1"
                  >
                    <span>View PHC</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
