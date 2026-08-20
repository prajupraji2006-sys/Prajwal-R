import React, { useState } from 'react';
import {
  Flame,
  AlertTriangle,
  Building2,
  Bed,
  Pill,
  Users,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';

export const EmergencyModeView: React.FC = () => {
  const { emergencyState, toggleEmergencyMode, phcs, setSelectedPhcById, setActiveTab } = useArogya();

  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const affectedPhcs = phcs.filter((p) =>
    emergencyState.affectedDistricts.includes(p.district)
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Emergency Status Banner */}
      <div
        className={`rounded-2xl p-6 border shadow-2xl transition-all ${
          emergencyState.active
            ? 'bg-gradient-to-r from-rose-950 via-slate-900 to-rose-950/60 border-rose-500/60 text-white'
            : 'bg-slate-900 border-slate-800'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                <Flame className={`w-6 h-6 ${emergencyState.active ? 'animate-bounce' : ''}`} />
              </div>
              <div>
                <span
                  className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                    emergencyState.active
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {emergencyState.active ? 'ACTIVE OUTBREAK PROTOCOL' : 'STANDBY MODE'}
                </span>
                <h3 className="text-lg md:text-xl font-bold tracking-tight mt-0.5">
                  {emergencyState.name}
                </h3>
              </div>
            </div>

            <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
              {emergencyState.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-1">
              <span>
                Affected Districts:{' '}
                <strong className="text-rose-400">
                  {emergencyState.affectedDistricts.join(', ')} ({emergencyState.affectedDistricts.length})
                </strong>
              </span>
              <span>•</span>
              <span>
                Simulated Surge Multiplier:{' '}
                <strong className="text-rose-400">+{Math.round((emergencyState.surgeMultiplier - 1) * 100)}%</strong>
              </span>
              {emergencyState.startedAt && (
                <>
                  <span>•</span>
                  <span className="text-slate-400">{emergencyState.startedAt}</span>
                </>
              )}
            </div>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              id="btn-toggle-emergency-main"
              onClick={toggleEmergencyMode}
              className={`px-5 py-3 rounded-xl text-xs font-extrabold shadow-xl transition-all flex items-center justify-center gap-2 ${
                emergencyState.active
                  ? 'bg-slate-800 hover:bg-slate-700 text-rose-300 border border-rose-500/40'
                  : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>{emergencyState.active ? 'Deactivate Emergency Protocol' : 'Activate Dengue Outbreak Mode'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Emergency Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-1">
          <div className="text-xs text-slate-400">Impacted Facilities</div>
          <div className="text-2xl font-bold text-rose-400">{affectedPhcs.length} PHCs</div>
          <div className="text-[11px] text-slate-400">In 4 frontline surge corridors</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-1">
          <div className="text-xs text-slate-400">Estimated Additional Beds Needed</div>
          <div className="text-2xl font-bold text-amber-400">{emergencyState.additionalBedsNeeded} Beds</div>
          <div className="text-[11px] text-slate-400">Acute observation overflow</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-1">
          <div className="text-xs text-slate-400">Surge Staffing Deficit</div>
          <div className="text-2xl font-bold text-indigo-400">{emergencyState.personnelShortageEstimate} Nurses / MOs</div>
          <div className="text-[11px] text-slate-400">Rapid rotation required</div>
        </div>
      </div>

      {/* Dynamic 5-Step AI Emergency Action Plan */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teal-400" />
            <h4 className="text-sm font-bold text-slate-100">
              Automated AI Emergency Action Plan (5 Protocol Directives)
            </h4>
          </div>
          <span className="text-xs text-slate-400">
            {Object.values(completedSteps).filter(Boolean).length} / {emergencyState.actionPlan.length} Executed
          </span>
        </div>

        <div className="space-y-3">
          {emergencyState.actionPlan.map((action, idx) => {
            const isDone = !!completedSteps[idx];

            return (
              <div
                key={idx}
                onClick={() => toggleStep(idx)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3.5 ${
                  isDone
                    ? 'bg-emerald-950/20 border-emerald-500/30 opacity-75'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    isDone
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 border border-slate-700 text-slate-400'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                </div>

                <div className="flex-1 text-xs md:text-sm text-slate-200 leading-relaxed">
                  <span className={isDone ? 'line-through text-slate-400' : ''}>{action}</span>
                </div>

                <span className="text-[11px] font-semibold text-teal-400 shrink-0">
                  {isDone ? 'Marked Complete' : 'Execute Directive'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Impacted PHCs in Outbreak Corridor */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-teal-400" />
            <span>Impacted Outbreak Corridor Facilities ({affectedPhcs.length})</span>
          </h4>
          <button
            onClick={() => setActiveTab('redistribution')}
            className="text-xs text-teal-400 hover:underline font-semibold flex items-center gap-1"
          >
            <span>Open Redistribution Engine</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {affectedPhcs.slice(0, 6).map((phc) => (
            <div
              key={phc.id}
              onClick={() => setSelectedPhcById(phc.id)}
              className="p-3.5 bg-slate-950/60 border border-rose-500/30 rounded-xl hover:bg-slate-800/60 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="font-bold text-slate-200 text-xs">{phc.name}</div>
                <span className="text-[10px] font-bold text-rose-400 bg-rose-500/20 px-1.5 py-0.5 rounded">
                  {phc.patientCountToday} pts
                </span>
              </div>
              <div className="text-[11px] text-slate-400">{phc.district} • Beds: {phc.bedCapacity.occupied}/{phc.bedCapacity.total} ({phc.bedCapacity.occupancyRate}%)</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
