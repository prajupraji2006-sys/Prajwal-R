import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Building2,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Pill,
  Bed,
  Users,
  MapPin,
  ArrowUpDown,
  Map,
  Table as TableIcon
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';
import { DISTRICTS_LIST } from '../data/seedData';
import { RiskLevel } from '../types';
import { InteractivePhcMap } from './InteractivePhcMap';

export const PhcNetworkView: React.FC = () => {
  const { phcs, redistributions, setSelectedPhcById, selectedDistrict, setSelectedDistrict, setActiveTab } = useArogya();

  const [viewMode, setViewMode] = useState<'table' | 'map'>('table');
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [riskFilter, setRiskFilter] = useState<string>('All');
  const [localSearch, setLocalSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<'name' | 'aiHealth' | 'patientCount' | 'medHealth' | 'occupancy'>('aiHealth');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const states = useMemo(() => {
    return Array.from(new Set(DISTRICTS_LIST.map((d) => d.state)));
  }, []);

  const filteredPhcs = useMemo(() => {
    return phcs
      .filter((p) => {
        if (stateFilter !== 'All' && p.state !== stateFilter) return false;
        if (selectedDistrict !== 'All' && p.district !== selectedDistrict) return false;
        if (riskFilter !== 'All' && p.riskLevel !== riskFilter) return false;
        if (localSearch.trim()) {
          const q = localSearch.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.district.toLowerCase().includes(q) ||
            p.code.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        let valA: any = a.name;
        let valB: any = b.name;

        if (sortBy === 'aiHealth') {
          valA = a.aiHealthScore;
          valB = b.aiHealthScore;
        } else if (sortBy === 'patientCount') {
          valA = a.patientCountToday;
          valB = b.patientCountToday;
        } else if (sortBy === 'medHealth') {
          valA = a.medicineHealthScore;
          valB = b.medicineHealthScore;
        } else if (sortBy === 'occupancy') {
          valA = a.bedCapacity.occupancyRate;
          valB = b.bedCapacity.occupancyRate;
        }

        if (valA < valB) return sortAsc ? -1 : 1;
        if (valA > valB) return sortAsc ? 1 : -1;
        return 0;
      });
  }, [phcs, stateFilter, selectedDistrict, riskFilter, localSearch, sortBy, sortAsc]);

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(col);
      setSortAsc(col === 'name' ? true : false); // Default descending for numbers
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header & Filter Row */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 md:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-teal-400" />
              <span>PHC Network Directory</span>
            </h3>
            <p className="text-xs text-slate-400">
              Search and filter all 50 primary health centers with real-time health telemetry.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-slate-800 border border-slate-700 rounded-xl p-0.5 text-xs">
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === 'table'
                    ? 'bg-teal-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Table</span>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === 'map'
                    ? 'bg-teal-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span>Interactive Map</span>
              </button>
            </div>

            <div className="text-xs text-slate-400 hidden sm:flex items-center gap-1">
              <span>Showing:</span>
              <strong className="text-slate-100">{filteredPhcs.length}</strong> of{' '}
              <strong>{phcs.length}</strong> facilities
            </div>
          </div>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search PHC name, code..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-teal-500"
            />
          </div>

          {/* State Filter */}
          <select
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setSelectedDistrict('All');
            }}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-teal-500"
          >
            <option value="All">All States (5)</option>
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* District Filter */}
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Districts (15)</option>
            {DISTRICTS_LIST.filter((d) => stateFilter === 'All' || d.state === stateFilter).map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          {/* Risk Level Filter */}
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Risk Levels</option>
            <option value="critical">Critical Stock/Stress (Red)</option>
            <option value="warning">Elevated Warning (Yellow)</option>
            <option value="healthy">Healthy Baseline (Green)</option>
          </select>
        </div>
      </div>

      {/* Directory Table or Interactive Map */}
      {viewMode === 'map' ? (
        <InteractivePhcMap
          phcs={filteredPhcs}
          redistributions={redistributions}
          onSelectPhc={(id) => setSelectedPhcById(id)}
          onOpenPhcDetail={(id) => {
            setSelectedPhcById(id);
            setActiveTab('phc_detail');
          }}
          onOpenRedistribution={() => setActiveTab('redistribution')}
          height="620px"
        />
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th
                  onClick={() => toggleSort('name')}
                  className="py-3.5 px-4 font-semibold cursor-pointer hover:text-slate-200"
                >
                  <div className="flex items-center gap-1">
                    <span>PHC Facility & Location</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('aiHealth')}
                  className="py-3.5 px-3 font-semibold cursor-pointer hover:text-slate-200 text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>AI Health</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('patientCount')}
                  className="py-3.5 px-3 font-semibold cursor-pointer hover:text-slate-200 text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Daily Patients</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('medHealth')}
                  className="py-3.5 px-3 font-semibold cursor-pointer hover:text-slate-200 text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Medicine Health</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('occupancy')}
                  className="py-3.5 px-3 font-semibold cursor-pointer hover:text-slate-200 text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Bed Occupancy</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3.5 px-3 font-semibold text-center">Workforce</th>
                <th className="py-3.5 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredPhcs.map((phc) => {
                const isCritical = phc.riskLevel === 'critical';
                const isWarning = phc.riskLevel === 'warning';

                return (
                  <tr
                    key={phc.id}
                    className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                    onClick={() => setSelectedPhcById(phc.id)}
                  >
                    {/* Name & District */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-200 text-xs">{phc.name}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="text-teal-400 font-medium">{phc.district}</span>
                        <span>•</span>
                        <span>{phc.state}</span>
                        <span>•</span>
                        <span>Pop: {phc.populationServed.toLocaleString()}</span>
                      </div>
                    </td>

                    {/* AI Health Score */}
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${
                          isCritical
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : isWarning
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {phc.aiHealthScore}%
                      </span>
                    </td>

                    {/* Daily Patients */}
                    <td className="py-3 px-3 text-right">
                      <div className="font-bold text-slate-200">{phc.patientCountToday}</div>
                      <div className="text-[10px] text-slate-400">
                        {phc.patientCountToday > phc.patientCountYesterday ? (
                          <span className="text-rose-400">
                            +{Math.round(((phc.patientCountToday - phc.patientCountYesterday) / phc.patientCountYesterday) * 100)}%
                          </span>
                        ) : (
                          <span className="text-emerald-400">Stable</span>
                        )}
                      </div>
                    </td>

                    {/* Medicine Health */}
                    <td className="py-3 px-3 text-center">
                      <div className="font-semibold text-slate-200">{phc.medicineHealthScore}%</div>
                      <div className="w-16 bg-slate-800 h-1.5 rounded-full mx-auto mt-1 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            phc.medicineHealthScore < 60
                              ? 'bg-rose-500'
                              : phc.medicineHealthScore < 80
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${phc.medicineHealthScore}%` }}
                        />
                      </div>
                    </td>

                    {/* Bed Occupancy */}
                    <td className="py-3 px-3 text-center">
                      <div className="font-semibold text-slate-200">
                        {phc.bedCapacity.occupied} / {phc.bedCapacity.total} ({phc.bedCapacity.occupancyRate}%)
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {phc.bedCapacity.available} available
                      </div>
                    </td>

                    {/* Workforce */}
                    <td className="py-3 px-3 text-center">
                      <div className="text-[11px] text-slate-300">
                        {phc.workforce.doctors.present}/{phc.workforce.doctors.required} Docs •{' '}
                        {phc.workforce.nurses.present}/{phc.workforce.nurses.required} Nurses
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {phc.workforce.overallAttendancePct}% Attendance
                      </div>
                    </td>

                    {/* Action Button */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPhcById(phc.id);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 text-teal-400 hover:bg-teal-500/20 hover:text-teal-300 transition-colors inline-flex items-center gap-1 text-[11px] font-semibold"
                      >
                        <span>Dossier</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
};
