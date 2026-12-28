"use client";

import React from "react";
import { DistrictKpiSummary } from "@/types/districtIntelligence";
import {
  MapPin,
  Layers,
  AlertOctagon,
  Clock,
  AlertTriangle,
  TrendingUp,
  HardHat,
  MessageSquareWarning,
} from "lucide-react";

interface DistrictOverviewKpiCardsProps {
  summary: DistrictKpiSummary;
  activeFilter?: { type: string; value: string } | null;
  onSelectFilter?: (type: string, value: string) => void;
}

export const DistrictOverviewKpiCards: React.FC<DistrictOverviewKpiCardsProps> = ({
  summary,
  activeFilter,
  onSelectFilter,
}) => {
  const handleClick = (type: string, value: string) => {
    if (onSelectFilter) {
      if (activeFilter?.type === type && activeFilter?.value === value) {
        onSelectFilter("ALL", "ALL");
      } else {
        onSelectFilter(type, value);
      }
    }
  };

  const isCardActive = (type: string, value: string) =>
    activeFilter?.type === type && activeFilter?.value === value;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
      {/* 1. Total Divisions */}
      <button
        onClick={() => handleClick("view", "divisions")}
        className={`text-left p-3 rounded-xl transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("view", "divisions")
            ? "ring-2 ring-saffron bg-slate-900 shadow-md"
            : "bg-slate-900 text-white hover:bg-slate-800 shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Divisions
          </span>
          <Layers className="w-3.5 h-3.5 text-saffron" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-white">
            {summary.total_divisions}
          </div>
          <div className="text-[10px] text-slate-300 truncate">
            Admin Divisions
          </div>
        </div>
        <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-1 flex items-center justify-between">
          <span>Statewide</span>
          <span className="font-mono text-saffron text-[9px]">BIHAR</span>
        </div>
      </button>

      {/* 2. Total Districts */}
      <button
        onClick={() => handleClick("ALL", "ALL")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("ALL", "ALL")
            ? "ring-2 ring-navy bg-slate-50 border-navy/40"
            : "bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-800">
            Districts
          </span>
          <MapPin className="w-3.5 h-3.5 text-navy" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-slate-900">
            {summary.total_districts}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            All 38 Districts
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Coverage</span>
          <span className="font-semibold text-navy">100% Monitored</span>
        </div>
      </button>

      {/* 3. Critical Alerts */}
      <button
        onClick={() => handleClick("alerts", "CRITICAL")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("alerts", "CRITICAL")
            ? "ring-2 ring-rose-500 bg-rose-50/70 border-rose-300"
            : "bg-white border-slate-200/90 hover:border-rose-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800">
            Critical Alerts
          </span>
          <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-rose-700">
            {summary.districts_with_critical_alerts}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Districts Flagged
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Urgent</span>
          <span className="font-bold text-rose-600 text-[9px]">ACTION REQ.</span>
        </div>
      </button>

      {/* 4. Overdue Commitments */}
      <button
        onClick={() => handleClick("commitments", "OVERDUE")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("commitments", "OVERDUE")
            ? "ring-2 ring-red-500 bg-red-50/60 border-red-300"
            : "bg-white border-slate-200/90 hover:border-red-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-red-800">
            CM Overdue
          </span>
          <Clock className="w-3.5 h-3.5 text-red-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-red-700">
            {summary.districts_with_overdue_commitments}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Delayed Directives
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Phase 4 Sync</span>
          <span className="font-semibold text-red-600">Pending</span>
        </div>
      </button>

      {/* 5. Requiring Attention */}
      <button
        onClick={() => handleClick("status", "NEEDS_ATTENTION")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("status", "NEEDS_ATTENTION")
            ? "ring-2 ring-amber-500 bg-amber-50/60 border-amber-300"
            : "bg-white border-slate-200/90 hover:border-amber-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
            Attention
          </span>
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-amber-700">
            {summary.districts_requiring_attention}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Low Velocity / Lag
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Status</span>
          <span className="font-semibold text-amber-600">Under Review</span>
        </div>
      </button>

      {/* 6. Showing Improvement */}
      <button
        onClick={() => handleClick("status", "EXCELLENT")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("status", "EXCELLENT")
            ? "ring-2 ring-emerald-500 bg-emerald-50/60 border-emerald-300"
            : "bg-white border-slate-200/90 hover:border-emerald-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
            Improving
          </span>
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-emerald-700">
            {summary.districts_showing_improvement}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Score ≥ 75.0
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Share</span>
          <span className="font-semibold text-emerald-600">
            {Math.round((summary.districts_showing_improvement / 38) * 100)}%
          </span>
        </div>
      </button>

      {/* 7. Active District Projects */}
      <button
        onClick={() => handleClick("view", "projects")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("view", "projects")
            ? "ring-2 ring-blue-500 bg-blue-50/60 border-blue-300"
            : "bg-white border-slate-200/90 hover:border-blue-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
            Active Works
          </span>
          <HardHat className="w-3.5 h-3.5 text-blue-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-blue-700">
            {summary.total_active_projects}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            District Projects
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Public Works</span>
          <span className="font-semibold text-blue-600">Executing</span>
        </div>
      </button>

      {/* 8. Active Grievances */}
      <button
        onClick={() => handleClick("view", "grievances")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("view", "grievances")
            ? "ring-2 ring-purple-500 bg-purple-50/60 border-purple-300"
            : "bg-white border-slate-200/90 hover:border-purple-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800">
            Grievances
          </span>
          <MessageSquareWarning className="w-3.5 h-3.5 text-purple-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-purple-700">
            {summary.active_district_grievances.toLocaleString("en-IN")}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Samadhan Backlog
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Portal</span>
          <span className="font-semibold text-purple-600">Tracked</span>
        </div>
      </button>
    </div>
  );
};
