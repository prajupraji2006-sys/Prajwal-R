import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Sparkles,
  Sliders,
  AlertTriangle,
  Building2,
  Bed,
  Pill,
  Users,
  RefreshCw
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';
import { DISTRICTS_LIST } from '../data/seedData';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';

export const DemandForecastView: React.FC = () => {
  const { phcs, selectedDistrict, setSelectedDistrict } = useArogya();

  const [selectedPhcId, setSelectedPhcId] = useState<string>('all');
  const [horizon, setHorizon] = useState<7 | 14 | 30>(14);
  const [surgeSlider, setSurgeSlider] = useState<number>(0);
  const [aiExplanation, setAiExplanation] = useState<{
    primaryDrivers: string[];
    riskAssessment: string;
    mitigationStrategy: string;
  }>({
    primaryDrivers: [
      'Seasonal monsoon transition creating elevated vector-borne transmission pockets across southern districts.',
      '28% surge in outpatient respiratory and fever presentations in Mandya and Mysuru agricultural belts.',
      'Sub-center referrals clustering into taluk-level Primary Health Centres due to local stock depletion.'
    ],
    riskAssessment: 'Without cross-facility redistribution, three taluk health centres will reach 0 safety stock on Amoxicillin and IV Fluids by Day 6.',
    mitigationStrategy: 'Execute automated donor transfers from northern surplus hubs and activate secondary observation cots.'
  });
  const [isLoadingExplanation, setIsLoadingExplanation] = useState<boolean>(false);

  const targetPhcs = useMemo(() => {
    return phcs.filter((p) => {
      if (selectedDistrict !== 'All' && p.district !== selectedDistrict) return false;
      if (selectedPhcId !== 'all' && p.id !== selectedPhcId) return false;
      return true;
    });
  }, [phcs, selectedDistrict, selectedPhcId]);

  // Aggregate multi-day forecast with the surge slider simulation applied
  const forecastChartData = useMemo(() => {
    const days = 30;
    const result = [];
    const multiplier = 1 + surgeSlider / 100;

    for (let i = 0; i < days; i++) {
      let baselineSum = 0;
      let forecastSum = 0;
      let bedOccupiedSum = 0;

      targetPhcs.forEach((p) => {
        baselineSum += p.historicalFootfall30d[i] || 0;
        const pred = p.predictedFootfall30d[i] || p.historicalFootfall30d[i] || 0;
        forecastSum += Math.round(pred * multiplier);
        bedOccupiedSum += Math.round(p.bedCapacity.occupied * (i >= 15 ? multiplier : 1));
      });

      result.push({
        day: `Day ${i + 1}`,
        historical: baselineSum,
        forecast: i >= 15 ? forecastSum : null,
        simulatedSurge: i >= 15 && surgeSlider > 0 ? forecastSum : null,
        bedsOccupied: bedOccupiedSum
      });
    }
    return result;
  }, [targetPhcs, surgeSlider]);

  const fetchAiExplanation = async () => {
    setIsLoadingExplanation(true);
    try {
      const response = await fetch('/api/ai/forecast-explanation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          district: selectedDistrict,
          phcCount: targetPhcs.length,
          horizonDays: horizon,
          surgeMultiplier: 1 + surgeSlider / 100
        })
      });
      const data = await response.json();
      if (data.primaryDrivers) {
        setAiExplanation(data);
      }
    } catch {
      // Keep state
    } finally {
      setIsLoadingExplanation(false);
    }
  };

  useEffect(() => {
    fetchAiExplanation();
  }, [selectedDistrict, horizon]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              <span>Multivariable Healthcare Demand & Capacity Forecasting</span>
            </h3>
            <p className="text-xs text-slate-400">
              Predictive models for Patient Footfall, Medicine Consumption, and Bed Capacity Stress.
            </p>
          </div>

          {/* Horizon Toggle */}
          <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs">
            <span className="text-slate-400 px-2">Forecast Horizon:</span>
            {[7, 14, 30].map((h) => (
              <button
                key={h}
                onClick={() => setHorizon(h as any)}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  horizon === h
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {h} Days
              </button>
            ))}
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* District selector */}
          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">
              Select District Scope:
            </label>
            <select
              value={selectedDistrict}
              onChange={(e) => {
                setSelectedDistrict(e.target.value);
                setSelectedPhcId('all');
              }}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Districts (50 PHCs)</option>
              {DISTRICTS_LIST.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} ({d.state})
                </option>
              ))}
            </select>
          </div>

          {/* PHC facility selector */}
          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">
              Select Facility Scope:
            </label>
            <select
              value={selectedPhcId}
              onChange={(e) => setSelectedPhcId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Facilities in Scope ({targetPhcs.length})</option>
              {targetPhcs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Scenario Stress Simulator Slider */}
      <div className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-teal-400" />
            <h4 className="text-sm font-bold text-slate-100">
              Interactive What-If Scenario Stress Testing
            </h4>
          </div>
          <span
            className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
              surgeSlider > 0 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-slate-800 text-slate-300'
            }`}
          >
            +{surgeSlider}% Outbreak Surge
          </span>
        </div>

        <p className="text-xs text-slate-300">
          Simulate abnormal epidemiological surge spikes (e.g. viral outbreak, seasonal floods) and observe the instantaneous downstream impact on patient load, stock depletion, and bed stress.
        </p>

        <div className="flex items-center gap-4 pt-1">
          <span className="text-xs text-slate-400 font-mono">0% (Baseline)</span>
          <input
            id="slider-surge-test"
            type="range"
            min="0"
            max="100"
            step="5"
            value={surgeSlider}
            onChange={(e) => setSurgeSlider(Number(e.target.value))}
            className="flex-1 accent-teal-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
          />
          <span className="text-xs text-rose-400 font-mono font-bold">+100% (Critical Spike)</span>
        </div>
      </div>

      {/* Forecast Chart */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-100">
              Aggregated Patient Footfall Forecast ({horizon} Days)
            </h4>
            <p className="text-xs text-slate-400">
              Historical baseline compared with AI predictive trajectory and simulated surge load
            </p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecastChartData}>
              <defs>
                <linearGradient id="forecastHistGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="forecastPredGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="forecastSurgeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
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
                name="Historical Consultations"
                stroke="#14b8a6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#forecastHistGrad)"
              />
              <Area
                type="monotone"
                dataKey="forecast"
                name="AI Predicted Load"
                stroke="#6366f1"
                strokeWidth={2}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#forecastPredGrad)"
              />
              {surgeSlider > 0 && (
                <Area
                  type="monotone"
                  dataKey="simulatedSurge"
                  name={`Simulated Outbreak Surge (+${surgeSlider}%)`}
                  stroke="#f43f5e"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#forecastSurgeGrad)"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Diagnostic Explanation: Why is Demand Increasing? */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teal-400" />
            <h4 className="text-sm font-bold text-slate-100">
              Why is Demand Increasing? — AI Epidemiological Diagnostics
            </h4>
          </div>
          <button
            onClick={fetchAiExplanation}
            disabled={isLoadingExplanation}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Refresh Diagnostic"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingExplanation ? 'animate-spin text-teal-400' : ''}`} />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Primary Drivers */}
          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
            <h5 className="text-xs font-bold text-teal-400 uppercase tracking-wide">
              1. Key Epidemiological Drivers
            </h5>
            <ul className="space-y-2 text-xs text-slate-300">
              {aiExplanation.primaryDrivers.map((driver, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-teal-400 font-bold">•</span>
                  <span>{driver}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Risk Assessment */}
          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
            <h5 className="text-xs font-bold text-rose-400 uppercase tracking-wide">
              2. Projected Risk Thresholds
            </h5>
            <p className="text-xs text-slate-300 leading-relaxed">
              {aiExplanation.riskAssessment}
            </p>
          </div>

          {/* Recommended Mitigation */}
          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
            <h5 className="text-xs font-bold text-indigo-400 uppercase tracking-wide">
              3. Recommended Mitigation Actions
            </h5>
            <p className="text-xs text-slate-300 leading-relaxed">
              {aiExplanation.mitigationStrategy}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
