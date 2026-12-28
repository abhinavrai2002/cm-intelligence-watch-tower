"use client";

import React from "react";
import { NationalIndexKpiSummary } from "@/types/nationalRanking";
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Calendar,
  Layers,
  Award,
} from "lucide-react";

interface RankingKpiCardsProps {
  summary: NationalIndexKpiSummary;
  onFilterTrend?: (trend: string) => void;
  onSelectAttention?: () => void;
  onSelectCalendar?: () => void;
}

export const RankingKpiCards: React.FC<RankingKpiCardsProps> = ({
  summary,
  onFilterTrend,
  onSelectAttention,
  onSelectCalendar,
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-6">
      {/* 1. Total Tracked Indices */}
      <div className="p-3.5 bg-gradient-to-br from-amber-50 to-orange-100 border border-orange-300 text-orange-950 rounded-xl shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between text-orange-800">
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Tracked Indices
          </span>
          <Layers className="w-3.5 h-3.5 text-orange-600" />
        </div>
        <div className="my-2">
          <div className="text-2xl font-extrabold text-orange-950">
            {summary.total_tracked_indices}
          </div>
          <div className="text-[11px] text-orange-800 mt-0.5 truncate">
            Across 8 Official Pillars
          </div>
        </div>
        <div className="text-[10px] text-orange-800 border-t border-orange-200/80 pt-1.5 flex items-center justify-between font-mono">
          <span>Active Registry</span>
          <span className="font-bold text-orange-700">ALL STATES</span>
        </div>
      </div>

      {/* 2. Bihar's Average Rank */}
      <div className="p-3.5 bg-white border border-slate-200/90 rounded-xl shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider">
            State Avg Rank
          </span>
          <Trophy className="w-3.5 h-3.5 text-navy" />
        </div>
        <div className="my-2">
          <div className="text-2xl font-extrabold text-slate-900">
            #{summary.bihar_average_rank}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 truncate">
            Median Rank: #{Math.round(summary.bihar_average_rank)}
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1.5 truncate">
          Top: <strong className="text-slate-800">{summary.top_performing_index}</strong>
        </div>
      </div>

      {/* 3. Indices Showing Improvement */}
      <div
        onClick={() => onFilterTrend && onFilterTrend("IMPROVING")}
        className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl shadow-xs flex flex-col justify-between cursor-pointer hover:border-emerald-300 hover:shadow-sm transition-all"
      >
        <div className="flex items-center justify-between text-emerald-800">
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Improving Ranks
          </span>
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
        </div>
        <div className="my-2">
          <div className="text-2xl font-extrabold text-emerald-800">
            {summary.indices_improving}
          </div>
          <div className="text-[11px] text-emerald-700 mt-0.5">
            Gaining state standing
          </div>
        </div>
        <div className="text-[10px] text-emerald-700 border-t border-emerald-200/80 pt-1.5 flex items-center justify-between">
          <span>+2 to +3 Rank jumps</span>
          <span className="font-semibold">Filter →</span>
        </div>
      </div>

      {/* 4. Indices Showing Decline */}
      <div
        onClick={() => onFilterTrend && onFilterTrend("DECLINING")}
        className="p-3.5 bg-rose-50/70 border border-rose-200 rounded-xl shadow-xs flex flex-col justify-between cursor-pointer hover:border-rose-300 hover:shadow-sm transition-all"
      >
        <div className="flex items-center justify-between text-rose-800">
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Declining Ranks
          </span>
          <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
        </div>
        <div className="my-2">
          <div className="text-2xl font-extrabold text-rose-800">
            {summary.indices_declining}
          </div>
          <div className="text-[11px] text-rose-700 mt-0.5">
            Slipped in latest cycle
          </div>
        </div>
        <div className="text-[10px] text-rose-700 border-t border-rose-200/80 pt-1.5 flex items-center justify-between">
          <span>Requires intervention</span>
          <span className="font-semibold">Filter →</span>
        </div>
      </div>

      {/* 5. Indices Requiring Attention */}
      <div
        onClick={() => onSelectAttention && onSelectAttention()}
        className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl shadow-xs flex flex-col justify-between cursor-pointer hover:border-amber-300 hover:shadow-sm transition-all"
      >
        <div className="flex items-center justify-between text-amber-800">
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Priority Watch
          </span>
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
        </div>
        <div className="my-2">
          <div className="text-2xl font-extrabold text-amber-800">
            {summary.indices_attention_required}
          </div>
          <div className="text-[11px] text-amber-700 mt-0.5">
            Rank &gt; 75th percentile
          </div>
        </div>
        <div className="text-[10px] text-amber-700 border-t border-amber-200/80 pt-1.5 flex items-center justify-between">
          <span>Policy bottlenecks</span>
          <span className="font-semibold">View →</span>
        </div>
      </div>

      {/* 6. Upcoming Assessments */}
      <div
        onClick={() => onSelectCalendar && onSelectCalendar()}
        className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl shadow-xs flex flex-col justify-between cursor-pointer hover:border-slate-300 hover:shadow-sm transition-all"
      >
        <div className="flex items-center justify-between text-slate-600">
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Assessments
          </span>
          <Calendar className="w-3.5 h-3.5 text-navy" />
        </div>
        <div className="my-2">
          <div className="text-2xl font-extrabold text-slate-900">
            {summary.upcoming_assessments_count}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Scheduled in 2027
          </div>
        </div>
        <div className="text-[10px] text-navy font-semibold border-t border-slate-200 pt-1.5 flex items-center justify-between">
          <span>Readiness Tracker</span>
          <span>Timeline →</span>
        </div>
      </div>
    </div>
  );
};
