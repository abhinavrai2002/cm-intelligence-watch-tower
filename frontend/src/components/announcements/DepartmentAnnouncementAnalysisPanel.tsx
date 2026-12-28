"use client";

import React from "react";
import { DepartmentAnnouncementSummaryItem } from "@/types/announcement";
import { Building, CheckCircle2, Clock, AlertTriangle, ShieldAlert, BadgeCheck } from "lucide-react";

interface DepartmentAnnouncementAnalysisPanelProps {
  departments: DepartmentAnnouncementSummaryItem[];
  onSelectDepartment?: (deptCode: string) => void;
}

export const DepartmentAnnouncementAnalysisPanel: React.FC<DepartmentAnnouncementAnalysisPanelProps> = ({
  departments,
  onSelectDepartment,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      <div className="p-4 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Building className="w-4 h-4 text-navy" />
          <h3 className="font-bold text-slate-900 text-sm">
            Department-wise Commitment & Accountability Ledger
          </h3>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Comparative departmental execution velocity, average progress milestones, and third-party verified completion rates.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3">Department</th>
              <th className="py-2.5 px-3 text-center">Total Assigned</th>
              <th className="py-2.5 px-3 text-center">Completed</th>
              <th className="py-2.5 px-3 text-center">In Progress</th>
              <th className="py-2.5 px-3 text-center">Overdue</th>
              <th className="py-2.5 px-3 text-center">At Risk</th>
              <th className="py-2.5 px-3 min-w-[140px]">Avg Progress</th>
              <th className="py-2.5 px-3 text-right">Verified Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {departments.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  No departmental records available.
                </td>
              </tr>
            ) : (
              departments.map((d) => (
                <tr
                  key={d.department_code}
                  onClick={() => onSelectDepartment && onSelectDepartment(d.department_code)}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                >
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900 group-hover:text-navy">
                      {d.department_name}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">
                      Code: {d.department_code}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-slate-900">
                    {d.total_commitments}
                  </td>
                  <td className="py-3 px-3 text-center font-semibold text-emerald-700">
                    {d.completed_count}
                  </td>
                  <td className="py-3 px-3 text-center font-semibold text-blue-700">
                    {d.in_progress_count}
                  </td>
                  <td className="py-3 px-3 text-center font-semibold">
                    {d.overdue_count > 0 ? (
                      <span className="text-red-700 font-bold bg-red-50 px-1.5 py-0.5 rounded">
                        {d.overdue_count}
                      </span>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center font-semibold">
                    {d.at_risk_count > 0 ? (
                      <span className="text-rose-700 font-bold bg-rose-50 px-1.5 py-0.5 rounded">
                        {d.at_risk_count}
                      </span>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-800 mb-1">
                      <span>{d.avg_progress_pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          d.avg_progress_pct >= 80
                            ? "bg-emerald-500"
                            : d.avg_progress_pct >= 50
                            ? "bg-blue-600"
                            : "bg-amber-500"
                        }`}
                        style={{ width: `${d.avg_progress_pct}%` }}
                      />
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="inline-flex items-center gap-1 font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                      <BadgeCheck className="w-3 h-3" />
                      <span>{d.verified_completion_rate}%</span>
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
