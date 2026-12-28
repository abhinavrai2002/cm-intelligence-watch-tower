"use client";

import React, { useState } from "react";
import { DistrictOverviewItem } from "@/types/districtIntelligence";
import { ArrowLeftRight, Check, X, Building, TrendingUp } from "lucide-react";

interface DistrictComparisonPanelProps {
  districts: DistrictOverviewItem[];
  onOpenProfile?: (district: DistrictOverviewItem) => void;
}

export const DistrictComparisonPanel: React.FC<DistrictComparisonPanelProps> = ({
  districts,
  onOpenProfile,
}) => {
  const [selectedCodes, setSelectedCodes] = useState<string[]>([
    "BR-PAT",
    "BR-GAY",
    "BR-MUZ",
  ]);

  const toggleDistrict = (code: string) => {
    if (selectedCodes.includes(code)) {
      if (selectedCodes.length > 2) {
        setSelectedCodes(selectedCodes.filter((c) => c !== code));
      }
    } else {
      if (selectedCodes.length < 4) {
        setSelectedCodes([...selectedCodes, code]);
      }
    }
  };

  const comparedDistricts = districts.filter((d) => selectedCodes.includes(d.code));

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-navy" />
            <h3 className="font-bold text-slate-900 text-sm">
              District Comparative Governance Intelligence Matrix
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Select 2 to 4 districts to compare administrative performance, project velocity, and service delivery SLA rates side-by-side.
          </p>
        </div>
      </div>

      {/* District Selector Chips */}
      <div className="p-3 border-b border-slate-200 bg-slate-50/30 flex items-center gap-1.5 overflow-x-auto text-xs">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
          Select (Max 4):
        </span>
        {districts.map((d) => {
          const isSelected = selectedCodes.includes(d.code);
          return (
            <button
              key={d.code}
              onClick={() => toggleDistrict(d.code)}
              className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap transition-colors flex items-center gap-1 ${
                isSelected
                  ? "bg-navy text-white shadow-2xs"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>{d.name}</span>
              {isSelected && <Check className="w-3 h-3 text-saffron" />}
            </button>
          );
        })}
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 min-w-[180px]">Metric / Indicator</th>
              {comparedDistricts.map((d) => (
                <th key={d.code} className="py-2.5 px-3 text-center min-w-[160px]">
                  <div className="font-bold text-slate-900 text-xs">{d.name}</div>
                  <div className="text-[10px] text-slate-400 font-normal">{d.division} Division</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="py-3 px-3 font-semibold text-slate-800">State Composite Rank</td>
              {comparedDistricts.map((d) => (
                <td key={d.code} className="py-3 px-3 text-center font-black text-sm text-slate-900">
                  #{d.composite_rank}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-3 font-semibold text-slate-800">Composite KPI Score</td>
              {comparedDistricts.map((d) => (
                <td key={d.code} className="py-3 px-3 text-center font-bold text-navy text-sm">
                  {d.composite_kpi_score}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-3 font-semibold text-slate-800">Performance Status</td>
              {comparedDistricts.map((d) => (
                <td key={d.code} className="py-3 px-3 text-center">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    d.performance_status === "EXCELLENT" ? "bg-emerald-100 text-emerald-800" : d.performance_status === "NORMAL" ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"
                  }`}>
                    {d.performance_status}
                  </span>
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-3 font-semibold text-slate-800">Development Progress %</td>
              {comparedDistricts.map((d) => (
                <td key={d.code} className="py-3 px-3 text-center font-bold text-emerald-700">
                  {d.development_progress_pct}%
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-3 font-semibold text-slate-800">Active Public Works Projects</td>
              {comparedDistricts.map((d) => (
                <td key={d.code} className="py-3 px-3 text-center font-bold text-slate-900">
                  {d.active_projects_count}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-3 font-semibold text-slate-800">Citizen Grievances Backlog</td>
              {comparedDistricts.map((d) => (
                <td key={d.code} className="py-3 px-3 text-center font-semibold text-slate-700">
                  {d.active_grievances}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-3 font-semibold text-slate-800">Grievance SLA Clearance Rate</td>
              {comparedDistricts.map((d) => (
                <td key={d.code} className="py-3 px-3 text-center font-bold text-emerald-700">
                  {d.grievances_resolution_rate}%
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-3 font-semibold text-slate-800">District Plan Budget Spend Rate</td>
              {comparedDistricts.map((d) => (
                <td key={d.code} className="py-3 px-3 text-center font-bold text-blue-700">
                  {d.budget_spend_rate}%
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-3 font-semibold text-slate-800">Critical Operational Alerts</td>
              {comparedDistricts.map((d) => (
                <td key={d.code} className={`py-3 px-3 text-center font-black ${
                  d.critical_alerts_count > 0 ? "text-rose-600" : "text-slate-400"
                }`}>
                  {d.critical_alerts_count}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
