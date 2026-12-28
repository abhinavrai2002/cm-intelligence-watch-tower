"use client";

import React from "react";
import { ImprovementOpportunityItem } from "@/types/nationalRanking";
import {
  Sparkles,
  ArrowRight,
  TrendingDown,
  Target,
  AlertTriangle,
  Building2,
  CheckCircle2,
} from "lucide-react";

interface ImprovementOpportunityPanelProps {
  opportunities: ImprovementOpportunityItem[];
}

export const ImprovementOpportunityPanel: React.FC<
  ImprovementOpportunityPanelProps
> = ({ opportunities }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Ranking Improvement Opportunities & Policy Levers
            </h3>
            <span className="text-[10px] bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded border border-amber-300 font-mono">
              RULE-BASED INSIGHT
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Algorithmic gap analysis pinpointing low-hanging interventions and policy reforms that deliver maximum ranking gains
          </p>
        </div>

        <span className="text-xs text-slate-400 font-mono">
          Deterministic Rule Engine
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {opportunities.map((opp) => (
          <div
            key={opp.id}
            className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
              opp.severity === "CRITICAL"
                ? "border-rose-200 bg-rose-50/20"
                : "border-slate-200 bg-slate-50/50 hover:border-slate-300"
            }`}
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                    opp.severity === "CRITICAL"
                      ? "bg-rose-100 text-rose-800 border-rose-300"
                      : "bg-amber-100 text-amber-800 border-amber-300"
                  }`}
                >
                  {opp.severity} Impact
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {opp.id}
                </span>
              </div>

              <h4 className="text-sm font-bold text-slate-900 mt-2 leading-snug">
                {opp.title}
              </h4>

              <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                Index: <span className="text-slate-800 font-semibold">{opp.index_name}</span>
              </div>

              {/* Positions Gap */}
              <div className="mt-3 p-2.5 bg-white rounded-lg border border-slate-200 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">
                    Current Position
                  </div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {opp.current_position}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-emerald-700 font-semibold uppercase">
                    Target Potential
                  </div>
                  <div className="font-bold text-emerald-800 mt-0.5">
                    {opp.target_position}
                  </div>
                </div>
              </div>

              {/* Gap Description */}
              <div className="mt-3 text-xs text-slate-600 leading-relaxed">
                <strong>Observed Gap:</strong> {opp.gap_description}
              </div>

              {/* Policy Lever Action */}
              <div className="mt-2.5 p-2.5 bg-blue-50/60 rounded-lg border border-blue-200/80 text-xs text-blue-900 leading-relaxed">
                <strong>Actionable Lever:</strong> {opp.recommended_action}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="flex items-center gap-1 font-semibold text-slate-700">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                {opp.primary_department}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                TRIGGER: {opp.rule_trigger}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
