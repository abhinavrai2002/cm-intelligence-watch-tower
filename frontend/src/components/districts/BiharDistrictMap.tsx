"use client";

import React, { useState } from "react";
import { DistrictOverviewItem } from "@/types/districtIntelligence";
import { MapPin, Navigation, Trophy, AlertTriangle, ArrowRight, Layers, Eye } from "lucide-react";

interface BiharDistrictMapProps {
  districts: DistrictOverviewItem[];
  selectedDistrict: DistrictOverviewItem | null;
  onSelectDistrict: (district: DistrictOverviewItem) => void;
  onOpenProfile: (district: DistrictOverviewItem) => void;
}

export const BiharDistrictMap: React.FC<BiharDistrictMapProps> = ({
  districts,
  selectedDistrict,
  onSelectDistrict,
  onOpenProfile,
}) => {
  const [filterDivision, setFilterDivision] = useState<string>("ALL");
  const [hoveredDistrict, setHoveredDistrict] = useState<DistrictOverviewItem | null>(null);

  const divisions = [
    "Patna",
    "Tirhut",
    "Saran",
    "Darbhanga",
    "Kosi",
    "Purnia",
    "Bhagalpur",
    "Munger",
    "Magadh",
  ];

  const activeList = districts.filter((d) => {
    if (filterDivision !== "ALL" && d.division.toLowerCase() !== filterDivision.toLowerCase()) {
      return false;
    }
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "EXCELLENT":
        return "bg-emerald-500 text-white border-emerald-600";
      case "NORMAL":
        return "bg-blue-600 text-white border-blue-700";
      case "NEEDS_ATTENTION":
        return "bg-amber-500 text-white border-amber-600";
      default:
        return "bg-slate-700 text-white border-slate-800";
    }
  };

  const currentDisplay = hoveredDistrict || selectedDistrict || (districts.length > 0 ? districts[0] : null);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Navigation className="w-4 h-4 text-navy" />
          <h3 className="font-bold text-slate-900 text-sm">
            Interactive Bihar District Geographic Intelligence Hub
          </h3>
          <span className="text-[10px] font-bold text-saffron bg-slate-900 px-2 py-0.5 rounded font-mono">
            38 DISTRICTS
          </span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Excellent (≥80)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <span>Normal (70-79)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Needs Attention (&lt;70)</span>
          </div>
        </div>
      </div>

      {/* Division Quick Filter Bar */}
      <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/40 flex items-center gap-1.5 overflow-x-auto text-xs">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
          Divisions:
        </span>
        <button
          onClick={() => setFilterDivision("ALL")}
          className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap transition-colors ${
            filterDivision === "ALL"
              ? "bg-navy text-white shadow-2xs"
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
          }`}
        >
          All 9 Divisions
        </button>
        {divisions.map((div) => (
          <button
            key={div}
            onClick={() => setFilterDivision(div)}
            className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap transition-colors ${
              filterDivision.toLowerCase() === div.toLowerCase()
                ? "bg-navy text-white shadow-2xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {div}
          </button>
        ))}
      </div>

      {/* Main Map / Interactive Geographic Canvas */}
      <div className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Geographic District Matrix (2 Columns) */}
        <div className="lg:col-span-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
            {activeList.map((d) => {
              const isSelected = selectedDistrict?.code === d.code;
              return (
                <div
                  key={d.code}
                  onMouseEnter={() => setHoveredDistrict(d)}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => onSelectDistrict(d)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "ring-2 ring-navy bg-slate-900 text-white border-slate-900 shadow-md"
                      : "bg-white hover:border-navy hover:shadow-xs border-slate-200 text-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-xs truncate max-w-[100px]">
                        {d.name}
                      </div>
                      <div className={`text-[10px] mt-0.5 ${isSelected ? "text-slate-400" : "text-slate-500"}`}>
                        {d.division} Div.
                      </div>
                    </div>
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded font-mono ${
                        isSelected
                          ? "bg-slate-800 text-saffron"
                          : getStatusColor(d.performance_status)
                      }`}
                    >
                      #{d.composite_rank}
                    </span>
                  </div>

                  <div className="mt-2.5 pt-1.5 border-t border-slate-100/30 flex items-center justify-between text-[10px]">
                    <span className={isSelected ? "text-slate-300" : "text-slate-500"}>
                      Score: <b className="font-bold">{d.composite_kpi_score}</b>
                    </span>
                    <span className={isSelected ? "text-slate-300" : "text-slate-500"}>
                      {d.active_projects_count} works
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected District Telemetry Inspector Card (1 Column) */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
          {currentDisplay ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-navy bg-white px-2 py-0.5 rounded border border-slate-200">
                    {currentDisplay.code}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      currentDisplay.performance_status === "EXCELLENT"
                        ? "bg-emerald-100 text-emerald-800"
                        : currentDisplay.performance_status === "NORMAL"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {currentDisplay.performance_status}
                  </span>
                </div>
                <h4 className="text-xl font-black text-slate-900 mt-2">
                  {currentDisplay.name}
                </h4>
                <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    HQ: <b>{currentDisplay.headquarters}</b> • {currentDisplay.division} Division
                  </span>
                </div>
              </div>

              {/* Telemetry Numbers */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">
                    Composite Rank
                  </div>
                  <div className="text-lg font-black text-slate-900 mt-0.5">
                    #{currentDisplay.composite_rank}{" "}
                    <span className="text-[11px] font-normal text-slate-400">/ 38</span>
                  </div>
                </div>

                <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">
                    KPI Score
                  </div>
                  <div className="text-lg font-black text-navy mt-0.5">
                    {currentDisplay.composite_kpi_score}
                  </div>
                </div>

                <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">
                    Development Progress
                  </div>
                  <div className="text-lg font-black text-emerald-700 mt-0.5">
                    {currentDisplay.development_progress_pct}%
                  </div>
                </div>

                <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">
                    Active Projects
                  </div>
                  <div className="text-lg font-black text-slate-900 mt-0.5">
                    {currentDisplay.active_projects_count}
                  </div>
                </div>
              </div>

              <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Active Grievances:</span>
                  <span className="font-bold text-slate-900">{currentDisplay.active_grievances}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Grievance Resolution:</span>
                  <span className="font-semibold text-emerald-700">{currentDisplay.grievances_resolution_rate}%</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Budget Spend Rate:</span>
                  <span className="font-semibold text-blue-700">{currentDisplay.budget_spend_rate}%</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Critical Alerts:</span>
                  <span className={`font-bold ${currentDisplay.critical_alerts_count > 0 ? "text-rose-600" : "text-slate-400"}`}>
                    {currentDisplay.critical_alerts_count}
                  </span>
                </div>
              </div>

              <button
                onClick={() => onOpenProfile(currentDisplay)}
                className="w-full py-2 px-3 text-xs font-bold text-white bg-navy rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Open Full District Profile</span>
              </button>
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-400">
              Select or hover a district to inspect telemetry
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
