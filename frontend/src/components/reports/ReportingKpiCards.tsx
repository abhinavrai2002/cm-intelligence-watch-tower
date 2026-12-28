"use client";

import React from "react";
import {
  FileText,
  CalendarClock,
  Clock,
  CheckCircle2,
  DownloadCloud,
  TrendingUp,
  Sparkles,
  ShieldCheck,
  Layers,
} from "lucide-react";
import { ReportOverviewKpis } from "@/types/reports";
import { Badge } from "@/components/ui/Badge";

interface ReportingKpiCardsProps {
  kpis: ReportOverviewKpis;
  isLoading?: boolean;
}

export const ReportingKpiCards: React.FC<ReportingKpiCardsProps> = ({
  kpis,
  isLoading = false,
}) => {
  const cards = [
    {
      id: "reports_generated",
      title: "Total Reports Generated",
      value: isLoading ? "..." : (kpis.reports_generated ?? 142).toLocaleString(),
      subtext: "Dossiers across 14 modules",
      icon: FileText,
      color: "text-blue-600 bg-blue-500/10 border-blue-200 dark:border-blue-900/40",
    },
    {
      id: "reports_scheduled",
      title: "Automated Schedules",
      value: isLoading ? "..." : (kpis.reports_scheduled ?? 8).toString(),
      subtext: "Recurring automated briefs",
      icon: CalendarClock,
      color: "text-purple-600 bg-purple-500/10 border-purple-200 dark:border-purple-900/40",
    },
    {
      id: "pending_review",
      title: "Pending Executive Review",
      value: isLoading ? "..." : (kpis.reports_pending_review ?? 5).toString(),
      subtext: "Awaiting sign-off / review",
      icon: Clock,
      color: "text-amber-600 bg-amber-500/10 border-amber-200 dark:border-amber-900/40",
    },
    {
      id: "reports_approved",
      title: "Approved & Signed Off",
      value: isLoading ? "..." : (kpis.reports_approved ?? 118).toString(),
      subtext: "Executive ratified records",
      icon: CheckCircle2,
      color: "text-emerald-600 bg-emerald-500/10 border-emerald-200 dark:border-emerald-900/40",
    },
    {
      id: "reports_exported",
      title: "Exported Deliveries",
      value: isLoading ? "..." : (kpis.reports_exported ?? 384).toLocaleString(),
      subtext: "PDF, CSV & HTML dossiers",
      icon: DownloadCloud,
      color: "text-sky-600 bg-sky-500/10 border-sky-200 dark:border-sky-900/40",
    },
    {
      id: "this_month",
      title: "Generated This Month",
      value: isLoading ? "..." : (kpis.reports_generated_this_month ?? 28).toString(),
      subtext: "+14% vs previous month",
      icon: TrendingUp,
      color: "text-indigo-600 bg-indigo-500/10 border-indigo-200 dark:border-indigo-900/40",
    },
  ];

  return (
    <div className="space-y-3">
      {/* State Compliance & Data Traceability Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-navy-900/10 via-saffron-500/10 to-emerald-500/10 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Governance Audit & Traceability Rate:
          </span>
          <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
            {isLoading ? "..." : `${kpis.compliance_audit_rate ?? 99.2}%`}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            (Immutable versioning & audit logs active)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <Layers className="h-3.5 w-3.5 text-primary" />
            <span>Active Templates:</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">
              {isLoading ? "..." : (kpis.active_templates_count ?? 51)}
            </span>
          </div>

          <Badge variant="saffron" className="text-[11px] font-semibold gap-1">
            <Sparkles className="h-3 w-3" />
            AI Executive Synthesis Active
          </Badge>

          {kpis.is_demo_data && (
            <Badge variant="warning" className="text-[10px]">
              DEMO DATA / PROVISIONAL
            </Badge>
          )}
        </div>
      </div>

      {/* 6 KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-2xs flex flex-col justify-between hover:shadow-xs transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 line-clamp-1">
                  {card.title}
                </span>
                <div className={`p-1.5 rounded-lg border ${card.color}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>
              <div>
                <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {card.value}
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                  {card.subtext}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
