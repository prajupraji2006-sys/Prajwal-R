import React, { useState } from 'react';
import {
  Building2,
  MapPin,
  Pill,
  Bed,
  Users,
  Activity,
  ArrowLeftRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const PhcDetailView: React.FC = () => {
  const { selectedPhc, phcs, setActiveTab, redistributions, approveRedistribution } = useArogya();

  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'medicines' | 'beds' | 'workforce'>('overview');

  if (!selectedPhc) {
    return (
      <div className="p-8 text-center bg-slate-900/80 rounded-2xl border border-slate-800">
        <Building2 className="w-8 h-8 text-slate-500 mx-auto mb-2" />
        <h3 className="text-sm font-bold text-slate-200">No PHC Selected</h3>
        <button
          onClick={() => setActiveTab('phc_network')}
          className="mt-3 px-4 py-2 bg-teal-500 text-slate-950 text-xs font-bold rounded-xl"
        >
          Browse PHC Directory
        </button>
      </div>
    );
  }

  // Combine 30-day historical and 30-day forecast for the chart
  const footfallChartData = selectedPhc.historicalFootfall30d.map((val, idx) => ({
    day: `Day ${idx + 1}`,
    historical: val,
    predicted: selectedPhc.predictedFootfall30d[idx] || null
  }));

  // Find any active redistribution recommendations for this PHC (either as source or destination)
  const relatedPlans = redistributions.filter(
    (r) => r.destPhcId === selectedPhc.id || r.sourcePhcId === selectedPhc.id
  );

  const isCritical = selectedPhc.riskLevel === 'critical';
  const isWarning = selectedPhc.riskLevel === 'warning';

  return (
    <div className="space-y-6 pb-12">
      {/* Back Button & Header Dossier Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setActiveTab('phc_network')}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Network Directory</span>
          </button>
          <span className="text-[11px] font-mono text-slate-400">
            Facility ID: {selectedPhc.code}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg md:text-xl font-bold text-slate-100 tracking-tight">
                {selectedPhc.name}
              </h2>
              <span
                className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                  isCritical
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 animate-pulse'
                    : isWarning
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                }`}
              >
                {selectedPhc.riskLevel} status
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-2">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-teal-400" />
                {selectedPhc.district}, {selectedPhc.state}
              </span>
              <span>•</span>
              <span>Population Served: <strong className="text-slate-200">{selectedPhc.populationServed.toLocaleString()}</strong></span>
              <span>•</span>
              <span>Hub Distance: <strong>{selectedPhc.distanceFromDistrictHubKm} km</strong></span>
            </div>
          </div>

          {/* AI Health Score Meter */}
          <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 p-3 rounded-xl shrink-0">
            <div className="text-right">
              <div className="text-[10px] uppercase font-semibold text-slate-400">Overall AI Health</div>
              <div
                className={`text-xl font-black ${
                  selectedPhc.aiHealthScore < 50
                    ? 'text-rose-400'
                    : selectedPhc.aiHealthScore < 80
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {selectedPhc.aiHealthScore}%
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-teal-400" />
            </div>
          </div>
        </div>

        {selectedPhc.activeSurgeNotice && (
          <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-xl text-xs text-rose-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold text-rose-300">Surge Diagnostic: </strong>
              {selectedPhc.activeSurgeNotice}
            </div>
          </div>
        )}
      </div>

      {/* Actionable AI Recommendations Banner for this PHC */}
      {relatedPlans.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
            <ArrowLeftRight className="w-4 h-4" />
            <span>Recommended Resource Redistribution Actions</span>
          </h3>

          <div className="grid grid-cols-1 gap-3">
            {relatedPlans.map((plan) => {
              const isDestination = plan.destPhcId === selectedPhc.id;
              const isApproved = plan.status === 'approved';

              return (
                <div
                  key={plan.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isApproved
                      ? 'bg-emerald-950/30 border-emerald-500/40'
                      : 'bg-slate-900/90 border-indigo-500/40 shadow-lg'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            isApproved
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-indigo-500/20 text-indigo-300'
                          }`}
                        >
                          {isApproved ? 'SIMULATION APPROVED' : 'PENDING SIMULATION'}
                        </span>
                        <span className="text-xs text-slate-400">
                          {isDestination ? 'Inbound Transfer (Replenishment)' : 'Outbound Transfer (Surplus Donor)'}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-100">
                        Transfer {plan.quantity} {plan.unit} of{' '}
                        <span className="text-teal-400">{plan.resourceName}</span> from{' '}
                        <span className="text-indigo-300">{plan.sourcePhcName}</span> to{' '}
                        <span className="text-rose-400">{plan.destPhcName}</span>
                      </h4>

                      <p className="text-xs text-slate-300 max-w-2xl">{plan.reason}</p>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-400" />
                          Transit: <strong>{plan.estimatedDeliveryMinutes} mins</strong> ({plan.distanceKm} km)
                        </span>
                        <span>•</span>
                        <span>
                          Risk Drop: <strong className="text-rose-400">{plan.riskBefore}%</strong> →{' '}
                          <strong className="text-emerald-400">{plan.riskAfter}%</strong>
                        </span>
                        <span>•</span>
                        <span>
                          AI Confidence: <strong className="text-teal-400">{plan.aiConfidence}%</strong>
                        </span>
                      </div>
                    </div>

                    {!isApproved && (
                      <button
                        onClick={() => approveRedistribution(plan.id)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20 shrink-0 flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Simulate & Approve</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'overview'
              ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Patient Intelligence & Trends
        </button>
        <button
          onClick={() => setActiveSubTab('medicines')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'medicines'
              ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Medicine Inventory ({Object.keys(selectedPhc.medicines).length})
        </button>
        <button
          onClick={() => setActiveSubTab('beds')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'beds'
              ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Bed & Inpatient Capacity
        </button>
        <button
          onClick={() => setActiveSubTab('workforce')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'workforce'
              ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Workforce & Staffing
        </button>
      </div>

      {/* TAB 1: Patient Intelligence */}
      {activeSubTab === 'overview' && (
        <div className="space-y-5">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl">
              <div className="text-slate-400 text-xs">Today's Patients</div>
              <div className="text-xl font-bold text-slate-100 mt-1">
                {selectedPhc.patientCountToday}
              </div>
              <div className="text-[10px] text-slate-400">
                vs {selectedPhc.patientCountYesterday} yesterday
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl">
              <div className="text-slate-400 text-xs">7-Day Trajectory</div>
              <div className="text-xl font-bold text-rose-400 mt-1">
                +{Math.round(((selectedPhc.patientCountToday - selectedPhc.patientCountYesterday) / Math.max(1, selectedPhc.patientCountYesterday)) * 100)}%
              </div>
              <div className="text-[10px] text-slate-400">Outpatient inflow surge</div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl">
              <div className="text-slate-400 text-xs">AI Predicted 30d Load</div>
              <div className="text-xl font-bold text-indigo-400 mt-1">
                {selectedPhc.predictedFootfall30d[selectedPhc.predictedFootfall30d.length - 1]} pts/day
              </div>
              <div className="text-[10px] text-slate-400">Peak expected</div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl">
              <div className="text-slate-400 text-xs">Clinical Bed Load</div>
              <div className="text-xl font-bold text-sky-400 mt-1">
                {selectedPhc.bedCapacity.occupancyRate}%
              </div>
              <div className="text-[10px] text-slate-400">
                {selectedPhc.bedCapacity.occupied}/{selectedPhc.bedCapacity.total} beds
              </div>
            </div>
          </div>

          {/* 30-Day Trend Chart */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 md:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs md:text-sm font-bold text-slate-100">
                  Facility Patient Footfall History & AI Forecast (30 Days)
                </h4>
                <p className="text-[11px] text-slate-400">
                  Historical consultations overlaid with confidence prediction
                </p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={footfallChartData}>
                  <defs>
                    <linearGradient id="phcHistGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="phcPredGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0.0} />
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
                    name="Daily Consultations"
                    stroke="#14b8a6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#phcHistGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="predicted"
                    name="AI Forecast Load"
                    stroke="#818cf8"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    fillOpacity={1}
                    fill="url(#phcPredGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Medicine Intelligence */}
      {activeSubTab === 'medicines' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-100">Essential Medicine Inventory & Days of Cover</h4>
              <p className="text-xs text-slate-400">Stock buffers, consumption rates, and predicted stock-out risks</p>
            </div>
            <span className="text-xs text-teal-400 font-semibold">
              Medicine Health: {selectedPhc.medicineHealthScore}%
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Medicine Name</th>
                  <th className="py-3 px-3 text-right">Current Stock</th>
                  <th className="py-3 px-3 text-right">Daily Use</th>
                  <th className="py-3 px-3 text-right">Safety Stock</th>
                  <th className="py-3 px-3 text-center">Days Remaining</th>
                  <th className="py-3 px-4 text-center">Stock-Out Probability</th>
                  <th className="py-3 px-3 text-center">Risk Status</th>
                  <th className="py-3 px-4 text-right">Batch & Expiry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {Object.values(selectedPhc.medicines).map((med) => {
                  const isMedCritical = med.risk === 'critical';
                  const isMedWarning = med.risk === 'warning';

                  return (
                    <tr
                      key={med.medicineId}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isMedCritical ? 'bg-rose-950/20' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-200">{med.name}</div>
                        <div className="text-[10px] text-slate-400">{med.category}</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-200">
                        {med.currentStock.toLocaleString()} {med.unit}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-300">
                        {med.dailyConsumption} /day
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-400">
                        {med.safetyStock}
                      </td>
                      <td className="py-3 px-3 text-center font-bold">
                        <span
                          className={`px-2 py-0.5 rounded ${
                            med.daysRemaining <= 5
                              ? 'bg-rose-500/20 text-rose-400'
                              : med.daysRemaining <= 10
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        >
                          {med.daysRemaining} days
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center gap-2 justify-center">
                          <div className="w-20 bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                med.stockOutProbability > 70
                                  ? 'bg-rose-500'
                                  : med.stockOutProbability > 35
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${med.stockOutProbability}%` }}
                            />
                          </div>
                          <span className="font-mono font-semibold text-slate-300 w-8 text-right">
                            {med.stockOutProbability}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            isMedCritical
                              ? 'bg-rose-500 text-white'
                              : isMedWarning
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-emerald-500/20 text-emerald-400'
                          }`}
                        >
                          {med.risk}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-[11px] text-slate-400 font-mono">
                        <div>{med.batchNo}</div>
                        <div className="text-[10px] text-slate-400">{med.expiryDate}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Bed Intelligence */}
      {activeSubTab === 'beds' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Bed className="w-4 h-4 text-sky-400" />
              <span>Inpatient Bed Capacity Breakdown</span>
            </h4>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                <div className="text-[11px] text-slate-400">Total Beds</div>
                <div className="text-xl font-bold text-slate-100 mt-1">{selectedPhc.bedCapacity.total}</div>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                <div className="text-[11px] text-slate-400">Occupied</div>
                <div className="text-xl font-bold text-rose-400 mt-1">{selectedPhc.bedCapacity.occupied}</div>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                <div className="text-[11px] text-slate-400">Available</div>
                <div className="text-xl font-bold text-emerald-400 mt-1">{selectedPhc.bedCapacity.available}</div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Overall Occupancy Rate</span>
                  <strong className="text-slate-100">{selectedPhc.bedCapacity.occupancyRate}%</strong>
                </div>
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      selectedPhc.bedCapacity.occupancyRate > 85 ? 'bg-rose-500' : 'bg-teal-500'
                    }`}
                    style={{ width: `${selectedPhc.bedCapacity.occupancyRate}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">ICU Bed Saturation ({selectedPhc.bedCapacity.icuOccupied}/{selectedPhc.bedCapacity.icuBeds})</span>
                  <strong className="text-rose-400">
                    {Math.round((selectedPhc.bedCapacity.icuOccupied / selectedPhc.bedCapacity.icuBeds) * 100)}%
                  </strong>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-500 rounded-full"
                    style={{ width: `${(selectedPhc.bedCapacity.icuOccupied / selectedPhc.bedCapacity.icuBeds) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              <span>AI Capacity Stress Projections</span>
            </h4>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
                <span>7-Day Predicted Occupancy</span>
                <strong className="text-rose-400 text-sm">{selectedPhc.bedCapacity.predictedOccupancy7d}%</strong>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
                <span>14-Day Predicted Occupancy</span>
                <strong className="text-rose-400 text-sm">{selectedPhc.bedCapacity.predictedOccupancy14d}%</strong>
              </div>

              <div className="p-3 bg-indigo-950/30 border border-indigo-500/30 rounded-xl text-[11px] text-indigo-200">
                💡 <strong>AI Resource Advisory:</strong> If occupancy exceeds 90%, activate 6 overflow cots and redirect non-emergency observation cases to neighbouring sub-centers.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Workforce */}
      {activeSubTab === 'workforce' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-400" />
              <span>Clinical Personnel Attendance Matrix</span>
            </h4>
            <span className="text-xs font-bold text-teal-400">
              Overall Attendance: {selectedPhc.workforce.overallAttendancePct}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Doctors */}
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-300">Medical Officers / Doctors</div>
              <div className="text-2xl font-bold text-slate-100">
                {selectedPhc.workforce.doctors.present}{' '}
                <span className="text-xs font-normal text-slate-400">
                  / {selectedPhc.workforce.doctors.required} Required
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Sanctioned Posts: {selectedPhc.workforce.doctors.sanctioned}
              </div>
            </div>

            {/* Nurses */}
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-300">Staff Nurses (GNM / ANM)</div>
              <div className="text-2xl font-bold text-slate-100">
                {selectedPhc.workforce.nurses.present}{' '}
                <span className="text-xs font-normal text-slate-400">
                  / {selectedPhc.workforce.nurses.required} Required
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Sanctioned Posts: {selectedPhc.workforce.nurses.sanctioned}
              </div>
            </div>

            {/* Pharmacists */}
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-300">Pharmacists</div>
              <div className="text-2xl font-bold text-slate-100">
                {selectedPhc.workforce.pharmacists.present}{' '}
                <span className="text-xs font-normal text-slate-400">
                  / {selectedPhc.workforce.pharmacists.required} Required
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Sanctioned Posts: {selectedPhc.workforce.pharmacists.sanctioned}
              </div>
            </div>

            {/* Lab Technicians */}
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-300">Lab Technicians</div>
              <div className="text-2xl font-bold text-slate-100">
                {selectedPhc.workforce.labTechnicians.present}{' '}
                <span className="text-xs font-normal text-slate-400">
                  / {selectedPhc.workforce.labTechnicians.required} Required
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Sanctioned Posts: {selectedPhc.workforce.labTechnicians.sanctioned}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
