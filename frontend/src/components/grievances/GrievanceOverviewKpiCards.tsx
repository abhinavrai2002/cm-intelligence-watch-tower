"use client";

import React from "react";
import {
  MessageSquareWarning,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Flame,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Activity,
  Layers,
  FileCheck2,
  Calendar,
} from "lucide-react";
import { GrievanceOverviewKpis } from "@/types/grievanceIntelligence";

interface GrievanceOverviewKpiCardsProps {
  kpis: GrievanceOverviewKpis | null;
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  loading?: boolean;
}

export function GrievanceOverviewKpiCards({
  kpis,
  selectedStatus,
  onSelectStatus,
  loading = false,
}: GrievanceOverviewKpiCardsProps) {
  if (loading || !kpis) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {Array.from({ length: 12 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 bg-card border border-border/60 rounded-lg animate-pulse p-3"
          />
        ))}
      </div>
    );
  }

  const cards = [
    {
      id: "TOTAL",
      label: "Total Received",
      value: kpis.total_grievances_received.toLocaleString("en-IN"),
      subtitle: "All channels logged",
      icon: MessageSquareWarning,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      statusFilter: "ALL",
    },
    {
      id: "THIS_MONTH",
      label: "Intake This Month",
      value: kpis.grievances_this_month.toLocaleString("en-IN"),
      subtitle: "Current cycle intake",
      icon: Calendar,
      color: "text-indigo-500",
      bgColor: "bg-indigo-500/10",
      statusFilter: "ALL",
    },
    {
      id: "PENDING",
      label: "Active Pending",
      value: kpis.grievances_pending.toLocaleString("en-IN"),
      subtitle: "Under investigation / action",
      icon: Clock,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      statusFilter: "IN_PROGRESS",
    },
    {
      id: "RESOLVED",
      label: "Total Resolved",
      value: kpis.grievances_resolved.toLocaleString("en-IN"),
      subtitle: `${kpis.resolution_rate_pct.toFixed(1)}% overall rate`,
      icon: CheckCircle2,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      statusFilter: "RESOLVED",
    },
    {
      id: "OVERDUE",
      label: "Overdue Breaches",
      value: kpis.grievances_overdue.toLocaleString("en-IN"),
      subtitle: "Exceeded SLA deadline",
      icon: AlertTriangle,
      color: "text-rose-500",
      bgColor: "bg-rose-500/10",
      statusFilter: "OVERDUE",
    },
    {
      id: "ESCALATED",
      label: "Active Escalations",
      value: kpis.grievances_escalated.toLocaleString("en-IN"),
      subtitle: "Higher authority radar",
      icon: Flame,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      statusFilter: "ESCALATED",
    },
    {
      id: "REOPENED",
      label: "Reopened Cases",
      value: kpis.grievances_reopened.toLocaleString("en-IN"),
      subtitle: "Citizen unverified / appeal",
      icon: RotateCcw,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      statusFilter: "REOPENED",
    },
    {
      id: "RESOLUTION_RATE",
      label: "Resolution Rate",
      value: `${kpis.resolution_rate_pct.toFixed(1)}%`,
      subtitle: "Disposal velocity index",
      icon: TrendingUp,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      statusFilter: "ALL",
    },
    {
      id: "SLA_RATE",
      label: "SLA Compliance",
      value: `${kpis.sla_compliance_rate_pct.toFixed(1)}%`,
      subtitle: "Resolved within statutory days",
      icon: ShieldCheck,
      color: "text-teal-500",
      bgColor: "bg-teal-500/10",
      statusFilter: "ALL",
    },
    {
      id: "AVG_DAYS",
      label: "Avg Resolution",
      value: `${kpis.avg_resolution_days.toFixed(1)} d`,
      subtitle: "Statewide turnaround",
      icon: Activity,
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
      statusFilter: "ALL",
    },
    {
      id: "VERIFY_QUEUE",
      label: "Awaiting Verification",
      value: kpis.awaiting_verification_count.toLocaleString("en-IN"),
      subtitle: "Independent citizen check",
      icon: FileCheck2,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      statusFilter: "PENDING_VERIFICATION",
    },
    {
      id: "HIGH_PRIORITY",
      label: "Critical / High",
      value: kpis.high_priority_count.toLocaleString("en-IN"),
      subtitle: "Immediate intervention",
      icon: AlertTriangle,
      color: "text-rose-600",
      bgColor: "bg-rose-600/10",
      statusFilter: "CRITICAL",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = selectedStatus === card.statusFilter && card.statusFilter !== "ALL";

        return (
          <button
            key={card.id}
            onClick={() => onSelectStatus(card.statusFilter)}
            className={`p-3 rounded-lg border text-left transition-all duration-150 flex flex-col justify-between ${
              isSelected
                ? "bg-primary/10 border-primary shadow-sm"
                : "bg-card border-border/70 hover:border-border hover:shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider line-clamp-1">
                {card.label}
              </span>
              <div className={`p-1 rounded-md ${card.bgColor} ${card.color}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <div className="text-lg font-bold text-foreground tracking-tight">
                {card.value}
              </div>
              <div className="text-[10px] text-muted-foreground line-clamp-1">
                {card.subtitle}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
