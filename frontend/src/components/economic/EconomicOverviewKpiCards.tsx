"use client";

import React from "react";
import {
  FileText,
  DollarSign,
  TrendingUp,
  Briefcase,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  MapPin,
  Layers,
  Activity,
  Flame,
} from "lucide-react";
import { EconomicOverviewKpis } from "@/types/economicIntelligence";

interface EconomicOverviewKpiCardsProps {
  kpis: EconomicOverviewKpis | null;
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  loading?: boolean;
}

export function EconomicOverviewKpiCards({
  kpis,
  selectedStatus,
  onSelectStatus,
  loading = false,
}: EconomicOverviewKpiCardsProps) {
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
      id: "TOTAL_PROPOSALS",
      label: "Total Proposals",
      value: kpis.total_investment_proposals,
      suffix: "",
      subtitle: "State industrial pipeline",
      icon: FileText,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      statusFilter: "ALL",
    },
    {
      id: "PROPOSED_CR",
      label: "Proposed Capex",
      value: `₹${kpis.total_proposed_investment_cr.toLocaleString("en-IN")}`,
      suffix: "Cr",
      subtitle: "Across all sectors",
      icon: DollarSign,
      color: "text-indigo-500",
      bgColor: "bg-indigo-500/10",
      statusFilter: "ALL",
    },
    {
      id: "APPROVED_CR",
      label: "SIPB Approved",
      value: `₹${kpis.approved_investment_cr.toLocaleString("en-IN")}`,
      suffix: "Cr",
      subtitle: "Single-window cleared",
      icon: CheckCircle2,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      statusFilter: "APPROVED",
    },
    {
      id: "IMPLEMENTATION_CR",
      label: "Under Execution",
      value: `₹${kpis.under_implementation_cr.toLocaleString("en-IN")}`,
      suffix: "Cr",
      subtitle: "Active civil/erection work",
      icon: Activity,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      statusFilter: "IMPLEMENTATION",
    },
    {
      id: "REALIZED_CR",
      label: "Realized Capex",
      value: `₹${kpis.realized_investment_cr.toLocaleString("en-IN")}`,
      suffix: "Cr",
      subtitle: `${kpis.realization_rate_pct.toFixed(1)}% realization rate`,
      icon: TrendingUp,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      statusFilter: "COMPLETED",
    },
    {
      id: "REALIZATION_RATE",
      label: "Realization Rate",
      value: `${kpis.realization_rate_pct.toFixed(1)}%`,
      suffix: "",
      subtitle: "Capex on ground vs approved",
      icon: Layers,
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
      statusFilter: "ALL",
    },
    {
      id: "ACTIVE_PROJECTS",
      label: "Active Projects",
      value: kpis.projects_under_implementation,
      suffix: "",
      subtitle: "Ongoing on-ground works",
      icon: Briefcase,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      statusFilter: "ON_TRACK",
    },
    {
      id: "COMPLETED_PROJECTS",
      label: "Commissioned Units",
      value: kpis.completed_investment_projects,
      suffix: "",
      subtitle: "Operational manufacturing",
      icon: CheckCircle2,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      statusFilter: "COMPLETED",
    },
    {
      id: "DELAYED_PROJECTS",
      label: "Delayed Projects",
      value: kpis.delayed_projects,
      suffix: "",
      subtitle: "Flagged with bottlenecks",
      icon: AlertTriangle,
      color: "text-rose-500",
      bgColor: "bg-rose-500/10",
      statusFilter: "DELAYED",
    },
    {
      id: "ESTIMATED_EMPLOYMENT",
      label: "Committed Jobs",
      value: kpis.estimated_employment.toLocaleString("en-IN"),
      suffix: "",
      subtitle: "Investor commitments",
      icon: Users,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      statusFilter: "ALL",
    },
    {
      id: "ACTUAL_EMPLOYMENT",
      label: "Jobs Realized",
      value: kpis.actual_employment_generated.toLocaleString("en-IN"),
      suffix: "",
      subtitle: `${kpis.employment_realization_rate_pct.toFixed(1)}% fulfillment`,
      icon: Users,
      color: "text-teal-500",
      bgColor: "bg-teal-500/10",
      statusFilter: "ALL",
    },
    {
      id: "DISTRICTS_COVERED",
      label: "Districts Covered",
      value: `${kpis.districts_receiving_investments}/38`,
      suffix: "",
      subtitle: `${kpis.sectors_receiving_investments} industrial sectors`,
      icon: MapPin,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      statusFilter: "ALL",
    },
  ];

  return (
    <div className="space-y-2">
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
                  {card.value} {card.suffix && <span className="text-xs font-medium text-muted-foreground">{card.suffix}</span>}
                </div>
                <div className="text-[10px] text-muted-foreground line-clamp-1">
                  {card.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
