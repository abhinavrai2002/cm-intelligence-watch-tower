"use client";

import React from "react";
import {
  Building2,
  FolderKanban,
  CheckCircle2,
  Clock,
  Award,
  AlertTriangle,
  Flame,
  ShieldAlert,
} from "lucide-react";
import { DepartmentKpiSummary } from "@/types/departmentIntelligence";

interface DepartmentOverviewKpiCardsProps {
  summary: DepartmentKpiSummary | null;
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  loading?: boolean;
}

export function DepartmentOverviewKpiCards({
  summary,
  selectedStatus,
  onSelectStatus,
  loading = false,
}: DepartmentOverviewKpiCardsProps) {
  if (loading || !summary) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 bg-card border border-border/60 rounded-lg animate-pulse p-3"
          />
        ))}
      </div>
    );
  }

  const kpis = [
    {
      id: "TOTAL",
      label: "Total Departments",
      value: summary.total_departments,
      subtitle: "State secretariat",
      icon: Building2,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      statusFilter: "ALL",
    },
    {
      id: "ACTIVE_PROJECTS",
      label: "Active Projects",
      value: summary.active_departmental_projects,
      subtitle: "Across all sectors",
      icon: FolderKanban,
      color: "text-indigo-500",
      bgColor: "bg-indigo-500/10",
      statusFilter: "ALL",
    },
    {
      id: "COMPLETED_PROJECTS",
      label: "Completed Works",
      value: summary.completed_projects,
      subtitle: "Delivered to date",
      icon: CheckCircle2,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      statusFilter: "EXCELLENT",
    },
    {
      id: "DELAYED_PROJECTS",
      label: "Delayed Projects",
      value: summary.delayed_projects,
      subtitle: "Past timeline SLA",
      icon: Clock,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      statusFilter: "NEEDS_ATTENTION",
    },
    {
      id: "ACTIVE_COMMITMENTS",
      label: "CM Commitments",
      value: summary.active_cm_commitments,
      subtitle: "Assigned & tracked",
      icon: Award,
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
      statusFilter: "ALL",
    },
    {
      id: "OVERDUE_COMMITMENTS",
      label: "Overdue Directives",
      value: summary.overdue_cm_commitments,
      subtitle: "Urgent review",
      icon: Flame,
      color: "text-rose-500",
      bgColor: "bg-rose-500/10",
      statusFilter: "CRITICAL_DELAY",
    },
    {
      id: "DEPARTMENTAL_ALERTS",
      label: "Active Alerts",
      value: summary.departmental_alerts,
      subtitle: "Governance flags",
      icon: AlertTriangle,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      statusFilter: "NEEDS_ATTENTION",
    },
    {
      id: "ATTENTION_DEPTS",
      label: "Requires Attention",
      value: summary.departments_requiring_attention,
      subtitle: "Slippage detected",
      icon: ShieldAlert,
      color: "text-red-500",
      bgColor: "bg-red-500/10",
      statusFilter: "NEEDS_ATTENTION",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        const isSelected =
          kpi.statusFilter !== "ALL" && selectedStatus === kpi.statusFilter;

        return (
          <button
            key={kpi.id}
            onClick={() => onSelectStatus(kpi.statusFilter)}
            className={`flex flex-col text-left p-3 rounded-lg border transition-all ${
              isSelected
                ? "bg-accent/40 border-primary shadow-sm ring-1 ring-primary/40"
                : "bg-card border-border/70 hover:border-border hover:bg-muted/30"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1.5">
              <span className="text-[11px] font-medium text-muted-foreground truncate leading-tight">
                {kpi.label}
              </span>
              <div className={`p-1 rounded ${kpi.bgColor} shrink-0 ml-1`}>
                <Icon className={`w-3.5 h-3.5 ${kpi.color}`} />
              </div>
            </div>
            <div className="text-xl font-bold tracking-tight text-foreground">
              {kpi.value.toLocaleString()}
            </div>
            <div className="text-[10px] text-muted-foreground truncate mt-0.5">
              {kpi.subtitle}
            </div>
          </button>
        );
      })}
    </div>
  );
}
