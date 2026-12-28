"use client";

import React from "react";
import { NationalRankingInsightItem } from "@/types/nationalRanking";
import {
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Info,
} from "lucide-react";

interface RankingInsightsPanelProps {
  insights: NationalRankingInsightItem[];
}

const SEVERITY_CONFIG: Record<
  string,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  CRITICAL: {
    label: "Critical Alert",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200 font-bold",
    icon: ShieldAlert,
  },
  WARNING: {
    label: "Warning",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200 font-semibold",
    icon: AlertTriangle,
  },
  OPPORTUNITY: {
    label: "Opportunity",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200 font-semibold",
    icon: TrendingUp,
  },
  INFO: {
    label: "Informational",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    icon: Info,
  },
};

export const RankingInsightsPanel: React.FC<RankingInsightsPanelProps> = ({
  insights,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Executive Policy Signals & Intelligence Insights
            </h3>
            <span className="text-[10px] bg-orange-100 text-orange-950 border border-orange-300 font-bold px-2 py-0.5 rounded shadow-2xs">
              CM Briefing Stream
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Automated signals triggered by ranking changes, statutory evaluation schedules, and cross-state shifts
          </p>
        </div>

        <span className="text-[11px] font-mono text-slate-400">
          [RULES-BASED ANALYTICS]
        </span>
      </div>

      <div className="space-y-3 mt-4">
        {insights.map((ins) => {
          const sevInfo =
            SEVERITY_CONFIG[ins.severity] || SEVERITY_CONFIG.INFO;
          const SevIcon = sevInfo.icon;

          return (
            <div
              key={ins.insight_code}
              className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                    ins.severity === "CRITICAL"
                      ? "bg-rose-100 text-rose-700"
                      : ins.severity === "WARNING"
                      ? "bg-amber-100 text-amber-800"
                      : ins.severity === "OPPORTUNITY"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  <SevIcon className="w-4 h-4" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border ${sevInfo.badgeClass}`}
                    >
                      {sevInfo.label}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {ins.insight_code}
                    </span>
                    {ins.related_department && (
                      <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {ins.related_department}
                      </span>
                    )}
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 mt-1.5">
                    {ins.title}
                  </h4>

                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {ins.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[11px] text-slate-400 font-mono">
                    <span>Source: {ins.data_source}</span>
                    <span>Date: {ins.generated_date}</span>
                  </div>
                </div>
              </div>

              {ins.action_label && (
                <div className="shrink-0 sm:pt-1">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-navy-light cursor-pointer">
                    {ins.action_label}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
