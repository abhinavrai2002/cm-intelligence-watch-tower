"use client";

import React from "react";
import {
  FileText,
  Activity,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  AlertTriangle,
  PauseCircle,
  TrendingUp,
} from "lucide-react";
import { DirectiveOverviewKpis } from "@/types/cmDirectives";
import { Badge } from "@/components/ui/Badge";

interface DirectiveKpiCardsProps {
  kpis: DirectiveOverviewKpis;
  isLoading?: boolean;
}

export const DirectiveKpiCards: React.FC<DirectiveKpiCardsProps> = ({ kpis, isLoading = false }) => {
  const cards = [
    {
      id: "total",
      title: "Total Mandates",
      value: isLoading ? "..." : kpis.total_directives.toString(),
      subtext: "+3 this month",
      icon: FileText,
      color: "text-blue-500 bg-blue-500/10 border-blue-200 dark:border-blue-900",
    },
    {
      id: "active",
      title: "Active / In Progress",
      value: isLoading ? "..." : kpis.active_directives.toString(),
      subtext: "Execution phase",
      icon: Activity,
      color: "text-sky-500 bg-sky-500/10 border-sky-200 dark:border-sky-900",
    },
    {
      id: "completed",
      title: "Fully Completed",
      value: isLoading ? "..." : kpis.completed_directives.toString(),
      subtext: "Verified closure",
      icon: CheckCircle2,
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-200 dark:border-emerald-900",
    },
    {
      id: "overdue",
      title: "Overdue",
      value: isLoading ? "..." : kpis.overdue_directives.toString(),
      subtext: "Critical SLA",
      icon: AlertCircle,
      color: "text-rose-500 bg-rose-500/10 border-rose-200 dark:border-rose-900",
    },
    {
      id: "due_soon",
      title: "Due in 7 Days",
      value: isLoading ? "..." : kpis.due_soon_directives.toString(),
      subtext: "Imminent review",
      icon: Clock,
      color: "text-amber-500 bg-amber-500/10 border-amber-200 dark:border-amber-900",
    },
    {
      id: "verification",
      title: "Pending Verification",
      value: isLoading ? "..." : kpis.pending_verification.toString(),
      subtext: "Sign-off queue",
      icon: ShieldCheck,
      color: "text-purple-500 bg-purple-500/10 border-purple-200 dark:border-purple-900",
    },
    {
      id: "escalated",
      title: "Escalated",
      value: isLoading ? "..." : kpis.escalated_directives.toString(),
      subtext: "High Authority",
      icon: AlertTriangle,
      color: "text-red-600 bg-red-500/10 border-red-200 dark:border-red-900",
    },
    {
      id: "on_hold",
      title: "On Hold / Rework",
      value: isLoading ? "..." : kpis.on_hold_directives.toString(),
      subtext: "Pending clearance",
      icon: PauseCircle,
      color: "text-slate-500 bg-slate-500/10 border-slate-200 dark:border-slate-800",
    },
  ];

  return (
    <div className="space-y-3">
      {/* State Compliance Rate Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-emerald-500/10 via-primary/5 to-transparent border border-emerald-500/20 rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Statewide Directive Compliance Velocity:
          </span>
          <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
            {kpis.compliance_rate_pct.toFixed(1)}%
          </span>
          <Badge variant="success" className="text-[10px]">
            On Target
          </Badge>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Last Synchronized: {new Date(kpis.last_synced).toLocaleTimeString()}</span>
          {kpis.is_demo_data && (
            <Badge variant="warning" className="text-[10px]">
              PROVISIONAL / DEMO
            </Badge>
          )}
        </div>
      </div>

      {/* 8 Executive KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.id}
              className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider line-clamp-1">
                  {c.title}
                </span>
                <div className={`p-1 rounded-md border ${c.color}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900 dark:text-slate-100 font-sans">
                  {c.value}
                </div>
                <div className="text-[10px] text-muted-foreground">{c.subtext}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
