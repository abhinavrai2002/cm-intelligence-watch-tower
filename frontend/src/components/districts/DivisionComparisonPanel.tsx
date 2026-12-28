"use client";

import React from "react";
import { DivisionDetail } from "@/types/districtIntelligence";
import { Layers, ArrowRight } from "lucide-react";

interface DivisionComparisonPanelProps {
  divisions: DivisionDetail[];
  onSelectDivision?: (divisionName: string) => void;
}

export const DivisionComparisonPanel: React.FC<DivisionComparisonPanelProps> = ({
  divisions,
  onSelectDivision,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-navy" />
          <h3 className="font-bold text-slate-900 text-sm">
            Divisional Comparative Analytics (All 9 Divisions)
          </h3>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Side-by-side performance indicators, public works volume, and citizen grievance resolution efficiency across divisions.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3">Division</th>
              <th className="py-2.5 px-3">Headquarters</th>
              <th className="py-2.5 px-3 text-center">Districts</th>
              <th className="py-2.5 px-3 text-center">Avg KPI Score</th>
              <th className="py-2.5 px-3 text-center">Active Projects</th>
              <th className="py-2.5 px-3 text-center">Delayed</th>
              <th className="py-2.5 px-3 text-center">Active Grievances</th>
              <th className="py-2.5 px-3 text-center">Critical Alerts</th>
              <th className="py-2.5 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {divisions.map((div) => (
              <tr
                key={div.division_code}
                onClick={() => onSelectDivision && onSelectDivision(div.division_name)}
                className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
              >
                <td className="py-3 px-3">
                  <div className="font-bold text-slate-900 group-hover:text-navy">
                    {div.division_name}
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">
                    {div.division_code}
                  </div>
                </td>
                <td className="py-3 px-3 text-slate-700 font-medium">
                  {div.headquarters}
                </td>
                <td className="py-3 px-3 text-center font-bold text-slate-800">
                  {div.district_count}
                </td>
                <td className="py-3 px-3 text-center font-black text-navy text-sm">
                  {div.average_kpi_score}
                </td>
                <td className="py-3 px-3 text-center font-semibold text-slate-800">
                  {div.active_projects}
                </td>
                <td className="py-3 px-3 text-center font-semibold">
                  {div.delayed_projects > 0 ? (
                    <span className="text-red-700 font-bold bg-red-50 px-1.5 py-0.5 rounded">
                      {div.delayed_projects}
                    </span>
                  ) : (
                    <span className="text-slate-400">0</span>
                  )}
                </td>
                <td className="py-3 px-3 text-center font-semibold text-slate-800">
                  {div.active_grievances}
                </td>
                <td className="py-3 px-3 text-center font-bold">
                  {div.critical_alerts > 0 ? (
                    <span className="text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded font-black">
                      {div.critical_alerts}
                    </span>
                  ) : (
                    <span className="text-slate-400">0</span>
                  )}
                </td>
                <td className="py-3 px-3 text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDivision && onSelectDivision(div.division_name);
                    }}
                    className="text-navy font-semibold text-[11px] hover:underline flex items-center justify-end gap-1 ml-auto"
                  >
                    <span>View Districts</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
