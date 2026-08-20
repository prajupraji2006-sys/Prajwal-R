import React, { useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  TrendingDown,
  Sparkles,
  Layers,
  HelpCircle,
  Check,
  ShieldCheck
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';

export const ResourceOptimizerView: React.FC = () => {
  const { redistributions, approveRedistribution, rejectRedistribution, setSelectedPhcById } = useArogya();

  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [showFormulaModal, setShowFormulaModal] = useState<boolean>(false);

  const filteredPlans = redistributions.filter((r) => {
    if (statusFilter === 'all') return true;
    return r.status === statusFilter;
  });

  const pendingCount = redistributions.filter((r) => r.status === 'pending').length;
  const approvedCount = redistributions.filter((r) => r.status === 'approved').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <ArrowLeftRight className="w-5 h-5 text-indigo-400" />
              <span>AI Resource Optimizer & Cross-Facility Redistribution</span>
            </h3>
            <p className="text-xs text-slate-400">
              Heuristic multi-criteria optimization engine balancing surplus donors against critical stock-outs.
            </p>
          </div>

          {/* Heuristic Formula Info Button */}
          <button
            onClick={() => setShowFormulaModal(true)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 text-teal-400 border border-slate-700 hover:bg-slate-700 flex items-center gap-1.5 transition-colors shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>View Scoring Formula</span>
          </button>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            All Plans ({redistributions.length})
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === 'pending'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Pending Simulation ({pendingCount})
          </button>
          <button
            onClick={() => setStatusFilter('approved')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === 'approved'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Approved ({approvedCount})
          </button>
        </div>
      </div>

      {/* Redistribution Recommendations Cards Grid */}
      <div className="space-y-4">
        {filteredPlans.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/80 rounded-2xl border border-slate-800 text-slate-400 text-xs">
            No redistribution plans found matching the selected filter.
          </div>
        ) : (
          filteredPlans.map((plan) => {
            const isApproved = plan.status === 'approved';
            const isRejected = plan.status === 'rejected';

            return (
              <div
                key={plan.id}
                className={`bg-slate-900 border rounded-2xl p-5 transition-all shadow-lg ${
                  isApproved
                    ? 'border-emerald-500/40 bg-emerald-950/20'
                    : isRejected
                    ? 'border-slate-800 opacity-60'
                    : 'border-indigo-500/40 hover:border-indigo-400'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {/* Left: Origin, Destination & Resource Info */}
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          isApproved
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : isRejected
                            ? 'bg-slate-800 text-slate-400'
                            : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        }`}
                      >
                        {isApproved ? 'Approved & Dispatched' : isRejected ? 'Rejected' : 'Recommended Transfer'}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Plan ID: {plan.id}
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className="text-xs font-bold text-teal-400">
                        Priority Score: {plan.priorityScore}/100
                      </span>
                    </div>

                    {/* From -> To Visual Flow */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-slate-950/70 rounded-xl border border-slate-800 text-xs">
                      {/* Source */}
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase font-bold text-emerald-400">
                          Surplus Donor (Source)
                        </div>
                        <div
                          onClick={() => setSelectedPhcById(plan.sourcePhcId)}
                          className="font-bold text-slate-100 hover:text-teal-400 cursor-pointer transition-colors"
                        >
                          {plan.sourcePhcName}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-500" />
                          <span>Coordinates: Node Verified</span>
                        </div>
                      </div>

                      {/* Destination */}
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase font-bold text-rose-400">
                          Critical Recipient (Destination)
                        </div>
                        <div
                          onClick={() => setSelectedPhcById(plan.destPhcId)}
                          className="font-bold text-slate-100 hover:text-teal-400 cursor-pointer transition-colors"
                        >
                          {plan.destPhcName}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-500" />
                          <span>Recipient Shortage Corridor</span>
                        </div>
                      </div>
                    </div>

                    {/* Reasoning */}
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {plan.reason}
                    </p>

                    {/* Quantitative Logistics Breakdown */}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">Quantity:</span>
                        <strong className="text-teal-400 font-mono text-sm">
                          {plan.quantity} {plan.unit}
                        </strong>
                        <span className="text-slate-300">of {plan.resourceName}</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-slate-400">Est. Transit:</span>
                        <strong>{plan.estimatedDeliveryMinutes} mins</strong> ({plan.distanceKm} km)
                      </div>
                      <span>•</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">AI Confidence:</span>
                        <strong className="text-teal-400">{plan.aiConfidence}%</strong>
                      </div>
                    </div>
                  </div>

                  {/* Right: Risk Reduction Metric & Actions */}
                  <div className="flex lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800 pt-3 lg:pt-0 lg:pl-5">
                    {/* Risk Before vs After */}
                    <div className="text-left lg:text-right">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase">
                        Stock-Out Risk Shift
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-sm font-bold text-rose-400">{plan.riskBefore}%</span>
                        <TrendingDown className="w-4 h-4 text-emerald-400" />
                        <span className="text-lg font-black text-emerald-400">{plan.riskAfter}%</span>
                      </div>
                      <div className="text-[10px] text-emerald-400/80">
                        -{plan.riskBefore - plan.riskAfter}% Risk Reduction
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                      {!isApproved && !isRejected ? (
                        <>
                          <button
                            onClick={() => rejectRedistribution(plan.id)}
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                            title="Reject Plan"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                          <button
                            id={`btn-approve-plan-${plan.id}`}
                            onClick={() => approveRedistribution(plan.id)}
                            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20 flex items-center gap-1.5 transition-all"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Simulate & Approve</span>
                          </button>
                        </>
                      ) : isApproved ? (
                        <div className="px-3.5 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
                          <Check className="w-4 h-4" />
                          <span>Transfer En Route</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">Plan Dismissed</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Heuristic Formula Modal / Explainer */}
      {showFormulaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-indigo-500/40 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
                <Sparkles className="w-5 h-5" />
                <span>Heuristic Priority Scoring Formula</span>
              </div>
              <button
                onClick={() => setShowFormulaModal(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-teal-300 leading-relaxed overflow-x-auto">
              <code>
                Priority Score = (StockOutRisk × 0.30) + (EmergencySeverity × 0.25) + (PredictedSurge × 0.20) + (PatientLoad × 0.15) - (DonorSafetyRisk × 0.20) - (DistanceKm × 0.10)
              </code>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <h5 className="font-bold text-slate-100">Weight Factor Rationale:</h5>
              <ul className="space-y-1.5 pl-4 list-disc text-slate-400">
                <li>
                  <strong className="text-slate-200">StockOutRisk (30%):</strong> Destination PHC days-of-cover and depletion probability.
                </li>
                <li>
                  <strong className="text-slate-200">EmergencySeverity (25%):</strong> Active vector-borne outbreaks or surge alerts in the destination corridor.
                </li>
                <li>
                  <strong className="text-slate-200">DonorSafetyRisk (-20% Penalty):</strong> Ensures donor facility never drops below 1.5× safety stock buffer.
                </li>
                <li>
                  <strong className="text-slate-200">DistanceKm (-10% Penalty):</strong> Penalizes long transport distances to prioritize rapid sub-hour deliveries.
                </li>
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowFormulaModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
