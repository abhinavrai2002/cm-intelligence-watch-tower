"use client";

import React, { useState } from "react";
import { DistrictAnnouncementSummaryItem } from "@/types/announcement";
import { MapPin, Search, CheckCircle2, AlertOctagon, TrendingUp } from "lucide-react";

interface DistrictAnnouncementAnalysisPanelProps {
  districts: DistrictAnnouncementSummaryItem[];
  onSelectDistrict?: (distName: string) => void;
}

export const DistrictAnnouncementAnalysisPanel: React.FC<DistrictAnnouncementAnalysisPanelProps> = ({
  districts,
  onSelectDistrict,
}) => {
  const [filterDivision, setFilterDivision] = useState<string>("ALL");
  const [searchDistrict, setSearchDistrict] = useState<string>("");

  const divisions = Array.from(new Set(districts.map((d) => d.division))).sort();

  const filteredDistricts = districts.filter((d) => {
    if (filterDivision !== "ALL" && d.division !== filterDivision) return false;
    if (searchDistrict && !d.district_name.toLowerCase().includes(searchDistrict.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-navy" />
            <h3 className="font-bold text-slate-900 text-sm">
              District-wise Commitment Deployment (All 38 Bihar Districts)
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Geographic dispersion of Chief Minister development promises, active project sites, and district completion scores.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Division Filter */}
          <select
            value={filterDivision}
            onChange={(e) => setFilterDivision(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700"
          >
            <option value="ALL">All 9 Divisions</option>
            {divisions.map((div) => (
              <option key={div} value={div}>
                {div} Division
              </option>
            ))}
          </select>

          {/* Search */}
          <input
            type="text"
            value={searchDistrict}
            onChange={(e) => setSearchDistrict(e.target.value)}
            placeholder="Search district..."
            className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700 w-36"
          />
        </div>
      </div>

      {/* Grid of District Cards */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {filteredDistricts.length === 0 ? (
          <div className="col-span-full py-8 text-center text-slate-400 text-xs">
            No districts match the criteria.
          </div>
        ) : (
          filteredDistricts.map((d) => (
            <div
              key={d.district_code}
              onClick={() => onSelectDistrict && onSelectDistrict(d.district_name)}
              className="p-3 rounded-xl border border-slate-200 hover:border-navy hover:shadow-xs transition-all cursor-pointer bg-white group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs group-hover:text-navy">
                    {d.district_name}
                  </span>
                  <span className="text-[9px] font-mono font-semibold text-slate-400">
                    {d.district_code}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {d.division} Div.
                </div>
              </div>

              <div className="my-2 border-t border-slate-100 pt-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Commitments:</span>
                  <span className="font-bold text-slate-900">{d.total_commitments}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] mt-0.5">
                  <span className="text-slate-500">Delivered:</span>
                  <span className="font-semibold text-emerald-700">{d.completed_count}</span>
                </div>
                {d.overdue_count > 0 && (
                  <div className="flex items-center justify-between text-[10px] text-red-600 font-bold mt-0.5">
                    <span>Overdue:</span>
                    <span>{d.overdue_count}</span>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span>Avg Velocity</span>
                  <span className="font-bold text-slate-700">{d.avg_progress_pct}%</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-navy h-full rounded-full"
                    style={{ width: `${Math.min(100, d.avg_progress_pct)}%` }}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
