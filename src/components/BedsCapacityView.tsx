import React, { useMemo } from 'react';
import {
  Bed,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Building2,
  Activity,
  Layers
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

export const BedsCapacityView: React.FC = () => {
  const { phcs, setSelectedPhcById, stats } = useArogya();

  // District-wise aggregation
  const districtBedsData = useMemo(() => {
    const distMap: Record<
      string,
      {
        name: string;
        state: string;
        total: number;
        occupied: number;
        icuTotal: number;
        icuOccupied: number;
        emgTotal: number;
        emgOccupied: number;
        phcs: any[];
      }
    > = {};

    phcs.forEach((p) => {
      if (!distMap[p.district]) {
        distMap[p.district] = {
          name: p.district,
          state: p.state,
          total: 0,
          occupied: 0,
          icuTotal: 0,
          icuOccupied: 0,
          emgTotal: 0,
          emgOccupied: 0,
          phcs: []
        };
      }
      const d = distMap[p.district];
      d.total += p.bedCapacity.total;
      d.occupied += p.bedCapacity.occupied;
      d.icuTotal += p.bedCapacity.icuBeds;
      d.icuOccupied += p.bedCapacity.icuOccupied;
      d.emgTotal += p.bedCapacity.emergencyBeds;
      d.emgOccupied += p.bedCapacity.emergencyOccupied;
      d.phcs.push(p);
    });

    return Object.values(distMap).map((d) => ({
      ...d,
      available: Math.max(0, d.total - d.occupied),
      occupancyRate: Math.round((d.occupied / Math.max(1, d.total)) * 100),
      icuRate: Math.round((d.icuOccupied / Math.max(1, d.icuTotal)) * 100)
    })).sort((a, b) => b.occupancyRate - a.occupancyRate);
  }, [phcs]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Bed className="w-5 h-5 text-sky-400" />
              <span>National Inpatient Bed Capacity & Occupancy Intelligence</span>
            </h3>
            <p className="text-xs text-slate-400">
              Real-time monitoring of general, ICU, and emergency observation bed saturation across districts.
            </p>
          </div>
        </div>

        {/* Aggregate KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl">
            <div className="text-xs text-slate-400">Total National Beds</div>
            <div className="text-2xl font-bold text-slate-100 mt-1">
              {phcs.reduce((acc, p) => acc + p.bedCapacity.total, 0)}
            </div>
            <div className="text-[11px] text-slate-400">Across 50 facilities</div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl">
            <div className="text-xs text-slate-400">Currently Occupied</div>
            <div className="text-2xl font-bold text-rose-400 mt-1">
              {stats.totalOccupiedBeds}
            </div>
            <div className="text-[11px] text-slate-400">
              {(100 - stats.bedAvailabilityPct).toFixed(1)}% national saturation
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl">
            <div className="text-xs text-slate-400">Available Beds</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">
              {stats.totalAvailableBeds}
            </div>
            <div className="text-[11px] text-emerald-400/80">Immediate intake open</div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl">
            <div className="text-xs text-slate-400">High-Stress Districts</div>
            <div className="text-2xl font-bold text-amber-400 mt-1">
              {districtBedsData.filter((d) => d.occupancyRate > 80).length} Districts
            </div>
            <div className="text-[11px] text-amber-400/80">&gt;80% bed occupancy</div>
          </div>
        </div>
      </div>

      {/* District Occupancy Comparison Chart */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
        <h4 className="text-sm font-bold text-slate-100">
          District-Level Bed Utilization Matrix
        </h4>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={districtBedsData.slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
              <Bar dataKey="occupied" name="Occupied Beds" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="available" name="Available Beds" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* District Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {districtBedsData.map((d) => {
          const isHighStress = d.occupancyRate >= 80;
          return (
            <div
              key={d.name}
              className={`p-4 bg-slate-900/80 rounded-2xl border transition-all ${
                isHighStress ? 'border-amber-500/40' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div>
                  <h5 className="font-bold text-slate-100 text-sm">{d.name}</h5>
                  <div className="text-[11px] text-slate-400">{d.state} • {d.phcs.length} PHCs</div>
                </div>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    isHighStress ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {d.occupancyRate}% Occupied
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden my-2">
                <div
                  className={`h-full rounded-full ${isHighStress ? 'bg-amber-500' : 'bg-teal-500'}`}
                  style={{ width: `${d.occupancyRate}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs mt-3">
                <div className="p-2 bg-slate-950/60 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Total</div>
                  <div className="font-bold text-slate-200">{d.total}</div>
                </div>
                <div className="p-2 bg-slate-950/60 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Available</div>
                  <div className="font-bold text-emerald-400">{d.available}</div>
                </div>
                <div className="p-2 bg-slate-950/60 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">ICU Stress</div>
                  <div className="font-bold text-rose-400">{d.icuRate}%</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
