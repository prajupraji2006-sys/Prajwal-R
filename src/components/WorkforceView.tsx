import React, { useMemo, useState } from 'react';
import {
  Users,
  Building2,
  AlertTriangle,
  CheckCircle2,
  Search,
  ArrowRight,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';

export const WorkforceView: React.FC = () => {
  const { phcs, setSelectedPhcById } = useArogya();
  const [roleFilter, setRoleFilter] = useState<'all' | 'doctors' | 'nurses' | 'pharmacists' | 'lab'>('all');

  const workforceAggregates = useMemo(() => {
    let docReq = 0, docPres = 0;
    let nurseReq = 0, nursePres = 0;
    let pharmReq = 0, pharmPres = 0;
    let labReq = 0, labPres = 0;

    phcs.forEach((p) => {
      docReq += p.workforce.doctors.required;
      docPres += p.workforce.doctors.present;
      nurseReq += p.workforce.nurses.required;
      nursePres += p.workforce.nurses.present;
      pharmReq += p.workforce.pharmacists.required;
      pharmPres += p.workforce.pharmacists.present;
      labReq += p.workforce.labTechnicians.required;
      labPres += p.workforce.labTechnicians.present;
    });

    return {
      doctors: { req: docReq, pres: docPres, pct: Math.round((docPres / Math.max(1, docReq)) * 100) },
      nurses: { req: nurseReq, pres: nursePres, pct: Math.round((nursePres / Math.max(1, nurseReq)) * 100) },
      pharmacists: { req: pharmReq, pres: pharmPres, pct: Math.round((pharmPres / Math.max(1, pharmReq)) * 100) },
      lab: { req: labReq, pres: labPres, pct: Math.round((labPres / Math.max(1, labReq)) * 100) }
    };
  }, [phcs]);

  // Facilities with critical staffing shortages (<70% attendance or missing doctors)
  const shortStaffedPhcs = useMemo(() => {
    return phcs
      .filter((p) => p.workforce.overallAttendancePct < 75 || p.workforce.doctors.present === 0)
      .sort((a, b) => a.workforce.overallAttendancePct - b.workforce.overallAttendancePct);
  }, [phcs]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-violet-400" />
              <span>National Healthcare Workforce & Attendance Intelligence</span>
            </h3>
            <p className="text-xs text-slate-400">
              Clinical staffing density across Medical Officers, Staff Nurses, Pharmacists, and Technicians.
            </p>
          </div>
        </div>

        {/* Cadre Attendance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          {/* Doctors */}
          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Medical Officers (Doctors)</span>
              <strong className="text-teal-400">{workforceAggregates.doctors.pct}%</strong>
            </div>
            <div className="text-2xl font-bold text-slate-100">
              {workforceAggregates.doctors.pres}{' '}
              <span className="text-xs font-normal text-slate-400">
                / {workforceAggregates.doctors.req} Present
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-500 rounded-full"
                style={{ width: `${workforceAggregates.doctors.pct}%` }}
              />
            </div>
          </div>

          {/* Nurses */}
          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Staff Nurses</span>
              <strong className="text-indigo-400">{workforceAggregates.nurses.pct}%</strong>
            </div>
            <div className="text-2xl font-bold text-slate-100">
              {workforceAggregates.nurses.pres}{' '}
              <span className="text-xs font-normal text-slate-400">
                / {workforceAggregates.nurses.req} Present
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full"
                style={{ width: `${workforceAggregates.nurses.pct}%` }}
              />
            </div>
          </div>

          {/* Pharmacists */}
          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Pharmacists</span>
              <strong className="text-emerald-400">{workforceAggregates.pharmacists.pct}%</strong>
            </div>
            <div className="text-2xl font-bold text-slate-100">
              {workforceAggregates.pharmacists.pres}{' '}
              <span className="text-xs font-normal text-slate-400">
                / {workforceAggregates.pharmacists.req} Present
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${workforceAggregates.pharmacists.pct}%` }}
              />
            </div>
          </div>

          {/* Lab Techs */}
          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Lab Technicians</span>
              <strong className="text-sky-400">{workforceAggregates.lab.pct}%</strong>
            </div>
            <div className="text-2xl font-bold text-slate-100">
              {workforceAggregates.lab.pres}{' '}
              <span className="text-xs font-normal text-slate-400">
                / {workforceAggregates.lab.req} Present
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-500 rounded-full"
                style={{ width: `${workforceAggregates.lab.pct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Facilities with Staffing Deficits Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-lg space-y-2">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Priority Staffing Shortage Facilities ({shortStaffedPhcs.length})</span>
            </h4>
            <p className="text-xs text-slate-400">
              PHCs with attendance deficits or missing clinical officers
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">PHC Facility</th>
                <th className="py-3 px-3 text-center">Doctors (Pres/Req)</th>
                <th className="py-3 px-3 text-center">Nurses (Pres/Req)</th>
                <th className="py-3 px-3 text-center">Pharmacists</th>
                <th className="py-3 px-3 text-center">Attendance %</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {shortStaffedPhcs.map((phc) => (
                <tr key={phc.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-200">{phc.name}</div>
                    <div className="text-[11px] text-slate-400">{phc.district}, {phc.state}</div>
                  </td>
                  <td className="py-3 px-3 text-center font-bold">
                    <span
                      className={`px-2 py-0.5 rounded ${
                        phc.workforce.doctors.present === 0
                          ? 'bg-rose-500/20 text-rose-400'
                          : 'text-slate-200'
                      }`}
                    >
                      {phc.workforce.doctors.present} / {phc.workforce.doctors.required}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center text-slate-300">
                    {phc.workforce.nurses.present} / {phc.workforce.nurses.required}
                  </td>
                  <td className="py-3 px-3 text-center text-slate-300">
                    {phc.workforce.pharmacists.present} / {phc.workforce.pharmacists.required}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="font-bold text-amber-400">
                      {phc.workforce.overallAttendancePct}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setSelectedPhcById(phc.id)}
                      className="px-3 py-1 bg-slate-800 text-teal-400 hover:bg-slate-700 rounded-lg text-xs font-semibold"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
