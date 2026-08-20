import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Clock,
  ShieldAlert,
  ArrowLeftRight,
  Building2
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';
import { AlertSeverity, AlertCategory } from '../types';

export const RiskAlertsView: React.FC = () => {
  const { alerts, dismissAlert, setSelectedPhcById, setActiveTab } = useArogya();

  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (severityFilter !== 'All' && a.severity !== severityFilter) return false;
      if (categoryFilter !== 'All' && a.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          a.phcName.toLowerCase().includes(q) ||
          a.problem.toLowerCase().includes(q) ||
          a.district.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [alerts, severityFilter, categoryFilter, searchQuery]);

  const activeAlerts = filteredAlerts.filter((a) => a.status === 'active');
  const resolvedAlerts = filteredAlerts.filter((a) => a.status === 'resolved' || a.status === 'dismissed');

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Filter Controls */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              <span>National Healthcare Risk & Early Warning Center</span>
            </h3>
            <p className="text-xs text-slate-400">
              Automated anomaly detection across stock depletion, inpatient stress, and epidemiologic surges.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Active Warnings:</span>
            <strong className="text-rose-400">{alerts.filter((a) => a.status === 'active').length}</strong>
          </div>
        </div>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search alerts, PHC, cause..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-teal-500"
            />
          </div>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Severities</option>
            <option value="CRITICAL">CRITICAL (Immediate Action)</option>
            <option value="HIGH">HIGH (24-48 hr Risk)</option>
            <option value="MEDIUM">MEDIUM (Elevated)</option>
            <option value="LOW">LOW (Observational)</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Risk Categories</option>
            <option value="medicine_stockout">Medicine Stock-Out Risk</option>
            <option value="bed_capacity">Bed Capacity Stress</option>
            <option value="patient_surge">Patient Footfall Surge</option>
            <option value="workforce_shortage">Workforce Shortage</option>
            <option value="emergency">Outbreak Emergency Protocol</option>
          </select>
        </div>
      </div>

      {/* Active Alerts List */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Active Warning Stream ({activeAlerts.length})
        </h4>

        {activeAlerts.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/80 rounded-2xl border border-slate-800 text-slate-400 text-xs">
            No active alerts matching your criteria.
          </div>
        ) : (
          activeAlerts.map((alert) => {
            const isCritical = alert.severity === 'CRITICAL';
            const isHigh = alert.severity === 'HIGH';

            return (
              <div
                key={alert.id}
                className={`bg-slate-900 border rounded-2xl p-5 shadow-lg transition-all ${
                  isCritical
                    ? 'border-rose-500/40 bg-rose-950/20'
                    : isHigh
                    ? 'border-amber-500/40'
                    : 'border-slate-800'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left Column: Details */}
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          isCritical
                            ? 'bg-rose-500 text-white animate-pulse'
                            : isHigh
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-sky-500/20 text-sky-300'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        {alert.category.replace('_', ' ').toUpperCase()}
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {alert.timestamp}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <h4
                        onClick={() => setSelectedPhcById(alert.phcId)}
                        className="text-sm md:text-base font-bold text-slate-100 hover:text-teal-400 cursor-pointer transition-colors"
                      >
                        {alert.phcName}
                      </h4>
                      <span className="text-xs text-slate-400 font-medium">
                        ({alert.district}, {alert.state})
                      </span>
                    </div>

                    {/* Problem Statement */}
                    <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs text-slate-200">
                      <strong className="text-rose-400">Problem: </strong>
                      {alert.problem}
                    </div>

                    {/* AI Prediction & Root Cause Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
                      <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                        <div className="text-[10px] uppercase font-bold text-teal-400 mb-1">
                          AI Prediction & Probability
                        </div>
                        <div>{alert.prediction}</div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          Depletion Risk: <strong className="text-rose-400">{alert.probability}%</strong> • Horizon: <strong>{alert.expectedTime}</strong>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                        <div className="text-[10px] uppercase font-bold text-indigo-400 mb-1">
                          Diagnostic Root Cause
                        </div>
                        <div>{alert.rootCause}</div>
                      </div>
                    </div>

                    {/* Action Advisory */}
                    <div className="text-xs text-slate-300 flex items-start gap-1.5 pt-1">
                      <strong className="text-emerald-400 shrink-0">Advisory:</strong>
                      <span>{alert.recommendedAction}</span>
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800 pt-3 lg:pt-0 lg:pl-5">
                    <div className="text-right hidden lg:block">
                      <div className="text-[10px] text-slate-400 uppercase">Probability</div>
                      <div className="text-xl font-bold text-rose-400">{alert.probability}%</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => dismissAlert(alert.id)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                      >
                        Dismiss
                      </button>
                      <button
                        onClick={() => setSelectedPhcById(alert.phcId)}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 flex items-center gap-1"
                      >
                        <span>Inspect PHC</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Resolved Alerts Archive */}
      {resolvedAlerts.length > 0 && (
        <div className="space-y-3 pt-6 border-t border-slate-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Resolved & Dispatched Alerts ({resolvedAlerts.length})
          </h4>
          <div className="space-y-2">
            {resolvedAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl flex items-center justify-between text-xs text-slate-400"
              >
                <div>
                  <span className="font-semibold text-slate-300">{alert.phcName}:</span>{' '}
                  <span>{alert.problem}</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-semibold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mitigated</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
