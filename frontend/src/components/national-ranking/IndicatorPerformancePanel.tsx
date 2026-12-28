"use client";

import React, { useState } from "react";
import { NationalIndexIndicatorItem } from "@/types/nationalRanking";
import {
  CheckCircle,
  AlertTriangle,
  Minus,
  Building2,
  TrendingUp,
  TrendingDown,
  Layers,
  ArrowRight,
} from "lucide-react";

interface IndicatorPerformancePanelProps {
  indicators: NationalIndexIndicatorItem[];
}

export const IndicatorPerformancePanel: React.FC<
  IndicatorPerformancePanelProps
> = ({ indicators }) => {
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  const filtered = indicators.filter((ind) => {
    if (filterStatus === "ALL") return true;
    if (filterStatus === "STRONG") return ind.performance_status === "STRONG";
    if (filterStatus === "WEAK") return ind.performance_status === "WEAK";
    if (filterStatus === "IMPROVING") return ind.trend === "IMPROVING";
    return true;
  });

  const strongCount = indicators.filter(
    (i) => i.performance_status === "STRONG"
  ).length;
  const weakCount = indicators.filter(
    (i) => i.performance_status === "WEAK"
  ).length;

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Indicator-Level Intelligence Matrix
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded border border-slate-200">
              Sub-Indicator Decomposition
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Micro-level parameters determining composite national standing, highlighting high-performing pillars and bottlenecks
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { key: "ALL", label: `All (${indicators.length})` },
            { key: "STRONG", label: `Strong (${strongCount})` },
            { key: "WEAK", label: `Bottlenecks (${weakCount})` },
            { key: "IMPROVING", label: "Improving" },
          ].map((pill) => (
            <button
              key={pill.key}
              onClick={() => setFilterStatus(pill.key)}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors whitespace-nowrap ${
                filterStatus === pill.key
                  ? "bg-[#FFEDD5] text-orange-950 border border-orange-400 font-bold shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Indicators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-4">
        {filtered.map((ind) => {
          const isStrong = ind.performance_status === "STRONG";
          const isWeak = ind.performance_status === "WEAK";

          return (
            <div
              key={ind.indicator_code}
              className={`p-4 rounded-xl border transition-all ${
                isStrong
                  ? "border-emerald-200 bg-emerald-50/20"
                  : isWeak
                  ? "border-rose-200 bg-rose-50/20"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-slate-400">
                      {ind.indicator_code}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                      {ind.category}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mt-1 leading-snug">
                    {ind.indicator_name}
                  </h4>
                </div>

                {isStrong ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                    <CheckCircle className="w-3 h-3 text-emerald-700" />
                    Ahead
                  </span>
                ) : isWeak ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300 shrink-0">
                    <AlertTriangle className="w-3 h-3 text-rose-700" />
                    Lagging
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                    Normal
                  </span>
                )}
              </div>

              {/* Scores comparison */}
              <div className="mt-3 grid grid-cols-2 gap-2 p-2.5 bg-white/80 rounded-lg border border-slate-100 text-xs">
                <div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase">
                    Bihar Score
                  </div>
                  <div className="text-base font-extrabold text-navy font-mono mt-0.5">
                    {ind.bihar_score} {ind.unit}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase">
                    National Benchmark
                  </div>
                  <div className="text-base font-bold text-slate-700 font-mono mt-0.5">
                    {ind.benchmark_score} {ind.unit}
                  </div>
                </div>
              </div>

              {/* Policy Intervention */}
              {ind.potential_intervention && (
                <div className="mt-2.5 text-xs text-slate-600 bg-white/60 p-2 rounded border border-slate-100">
                  <span className="font-semibold text-slate-800">Intervention:</span>{" "}
                  {ind.potential_intervention}
                </div>
              )}

              {/* Department Ownership */}
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-slate-400" />
                  {ind.responsible_department}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  Weight: {ind.weight_pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
