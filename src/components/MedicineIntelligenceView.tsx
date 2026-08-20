import React, { useState, useMemo } from 'react';
import {
  Pill,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers,
  ArrowLeftRight
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';
import { MEDICINE_CATALOG } from '../data/seedData';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';

export const MedicineIntelligenceView: React.FC = () => {
  const {
    phcs,
    selectedMedicineId,
    setSelectedMedicineId,
    setSelectedPhcById,
    setActiveTab,
    redistributions,
    approveRedistribution
  } = useArogya();

  const [forecastHorizon, setForecastHorizon] = useState<7 | 14 | 30>(14);

  const currentMedicine = useMemo(() => {
    return MEDICINE_CATALOG.find((m) => m.id === selectedMedicineId) || MEDICINE_CATALOG[0];
  }, [selectedMedicineId]);

  // Aggregate stats for this specific medicine across all 50 PHCs
  const medStats = useMemo(() => {
    let totalStock = 0;
    let totalDailyUse = 0;
    let criticalPhcs: { phc: any; days: number; stock: number; prob: number }[] = [];
    let surplusPhcs: { phc: any; days: number; stock: number }[] = [];

    phcs.forEach((p) => {
      const stock = p.medicines[currentMedicine.id];
      if (stock) {
        totalStock += stock.currentStock;
        totalDailyUse += stock.dailyConsumption;

        if (stock.stockOutProbability > 50 || stock.daysRemaining <= 7) {
          criticalPhcs.push({
            phc: p,
            days: stock.daysRemaining,
            stock: stock.currentStock,
            prob: stock.stockOutProbability
          });
        } else if (stock.daysRemaining > 35 && stock.currentStock > stock.safetyStock * 1.5) {
          surplusPhcs.push({
            phc: p,
            days: stock.daysRemaining,
            stock: stock.currentStock
          });
        }
      }
    });

    criticalPhcs.sort((a, b) => a.days - b.days);
    surplusPhcs.sort((a, b) => b.days - a.days);

    const nationalDaysCover = Number((totalStock / Math.max(1, totalDailyUse)).toFixed(1));

    return {
      totalStock,
      totalDailyUse,
      nationalDaysCover,
      criticalPhcs,
      surplusPhcs
    };
  }, [phcs, currentMedicine]);

  // Generate 30-day demand vs forecast curve for selected medicine
  const medChartData = useMemo(() => {
    const days = 30;
    const result = [];
    for (let i = 0; i < days; i++) {
      const hist = Math.round(medStats.totalDailyUse * (0.88 + Math.sin(i / 3) * 0.12));
      const pred = i >= 18 ? Math.round(hist * (1 + (forecastHorizon / 100) * 0.4)) : null;
      result.push({
        day: `Day ${i + 1}`,
        historical: hist,
        predicted: pred
      });
    }
    return result;
  }, [medStats, forecastHorizon]);

  // Related pending redistribution for this medicine
  const relatedPendingPlan = redistributions.find(
    (r) => r.resourceId === currentMedicine.id && r.status === 'pending'
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Pill className="w-5 h-5 text-emerald-400" />
              <span>National Medicine Inventory & AI Demand Intelligence</span>
            </h3>
            <p className="text-xs text-slate-400">
              Predictive stock-out modeling across 10 essential medicines with cross-facility donor balancing.
            </p>
          </div>

          {/* Forecast Horizon Selector */}
          <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs">
            <span className="text-slate-400 px-2">AI Forecast Horizon:</span>
            {[7, 14, 30].map((h) => (
              <button
                key={h}
                onClick={() => setForecastHorizon(h as any)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  forecastHorizon === h
                    ? 'bg-teal-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {h} Days
              </button>
            ))}
          </div>
        </div>

        {/* Medicine Selector Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {MEDICINE_CATALOG.map((med) => {
            const isSelected = med.id === currentMedicine.id;
            return (
              <button
                key={med.id}
                onClick={() => setSelectedMedicineId(med.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 border shrink-0 ${
                  isSelected
                    ? 'bg-teal-500/20 text-teal-300 border-teal-500/40 shadow-sm'
                    : 'bg-slate-800/60 text-slate-400 border-slate-700/60 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Pill className="w-3.5 h-3.5" />
                <span>{med.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Medicine Deep Dive Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">Total National Stock</div>
          <div className="text-2xl font-bold text-slate-100 mt-1">
            {medStats.totalStock.toLocaleString()}{' '}
            <span className="text-xs font-normal text-slate-400">{currentMedicine.unit}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Across 50 facilities</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">National Daily Consumption</div>
          <div className="text-2xl font-bold text-indigo-400 mt-1">
            {medStats.totalDailyUse.toLocaleString()}{' '}
            <span className="text-xs font-normal text-slate-400">/ day</span>
          </div>
          <div className="text-[11px] text-indigo-400/80 mt-0.5">Aggregated burn rate</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">Average Days of Cover</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            {medStats.nationalDaysCover} Days
          </div>
          <div className="text-[11px] text-emerald-400/80 mt-0.5">System-wide buffer</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">Critical Stock-Out PHCs</div>
          <div
            className={`text-2xl font-bold mt-1 ${
              medStats.criticalPhcs.length > 0 ? 'text-rose-400' : 'text-slate-100'
            }`}
          >
            {medStats.criticalPhcs.length} Facilities
          </div>
          <div className="text-[11px] text-rose-400/80 mt-0.5">
            {medStats.criticalPhcs.length > 0 ? 'Immediate transfer recommended' : 'All buffers safe'}
          </div>
        </div>
      </div>

      {/* Pending Recommendation Banner for this Medicine */}
      {relatedPendingPlan && (
        <div className="bg-slate-900 border-2 border-indigo-500/40 rounded-2xl p-4 md:p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
              Immediate Replenishment Recommended
            </span>
            <h4 className="text-sm font-bold text-slate-100">
              Redistribute {relatedPendingPlan.quantity} {relatedPendingPlan.unit} from{' '}
              <span className="text-indigo-300">{relatedPendingPlan.sourcePhcName}</span> to{' '}
              <span className="text-rose-400">{relatedPendingPlan.destPhcName}</span>
            </h4>
            <p className="text-xs text-slate-300">{relatedPendingPlan.reason}</p>
          </div>

          <button
            onClick={() => approveRedistribution(relatedPendingPlan.id)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20 shrink-0 flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Approve Transfer</span>
          </button>
        </div>
      )}

      {/* Demand & Forecast Chart */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-100">
              {currentMedicine.name} — National Demand Curve & AI Forecast ({forecastHorizon} Days)
            </h4>
            <p className="text-xs text-slate-400">
              Epidemiological consumption projection calibrated to seasonal trends
            </p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={medChartData}>
              <defs>
                <linearGradient id="medHistGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="medPredGrad" x1="0" y1="0" x2="0" y2="1">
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
                name="Historical Daily Consumption"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#medHistGrad)"
              />
              <Area
                type="monotone"
                dataKey="predicted"
                name={`AI Predicted Demand (${forecastHorizon}d)`}
                stroke="#6366f1"
                strokeWidth={2}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#medPredGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Critical Stock-Out Facilities vs Surplus Donors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Critical Shortage PHCs */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Highest Stock-Out Risk Facilities ({medStats.criticalPhcs.length})</span>
            </h4>
          </div>

          {medStats.criticalPhcs.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No facilities currently at critical risk for {currentMedicine.name}.
            </div>
          ) : (
            <div className="space-y-2">
              {medStats.criticalPhcs.map(({ phc, days, stock, prob }) => (
                <div
                  key={phc.id}
                  onClick={() => setSelectedPhcById(phc.id)}
                  className="p-3 bg-slate-950/60 border border-rose-500/30 rounded-xl flex items-center justify-between hover:bg-slate-800/50 cursor-pointer transition-colors"
                >
                  <div>
                    <div className="font-bold text-slate-200 text-xs">{phc.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {phc.district} • Stock: <strong className="text-slate-200">{stock}</strong> {currentMedicine.unit}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-rose-400">{days} Days Remaining</div>
                    <div className="text-[10px] text-rose-300/80 font-mono">
                      Stock-Out Prob: {prob}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Surplus Donors */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Surplus Donor Facilities Available ({medStats.surplusPhcs.length})</span>
            </h4>
          </div>

          <div className="space-y-2">
            {medStats.surplusPhcs.slice(0, 5).map(({ phc, days, stock }) => (
              <div
                key={phc.id}
                onClick={() => setSelectedPhcById(phc.id)}
                className="p-3 bg-slate-950/60 border border-emerald-500/30 rounded-xl flex items-center justify-between hover:bg-slate-800/50 cursor-pointer transition-colors"
              >
                <div>
                  <div className="font-bold text-slate-200 text-xs">{phc.name}</div>
                  <div className="text-[11px] text-slate-400">
                    {phc.district} • Stock: <strong className="text-emerald-400">{stock}</strong> {currentMedicine.unit}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-emerald-400">{days} Days Buffer</div>
                  <div className="text-[10px] text-slate-400">Ready for redistribution</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
