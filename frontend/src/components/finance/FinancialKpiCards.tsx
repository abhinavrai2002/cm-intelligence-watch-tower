"use client";

import React from "react";
import {
  IndianRupee,
  TrendingUp,
  Percent,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Layers,
  ArrowUpRight,
  ShieldAlert,
} from "lucide-react";
import { FinancialOverviewKpis } from "@/types/financialIntelligence";

interface FinancialKpiCardsProps {
  kpis: FinancialOverviewKpis;
  activeFilter?: string;
  onFilterChange?: (filterKey: string) => void;
}

export const FinancialKpiCards: React.FC<FinancialKpiCardsProps> = ({
  kpis,
  activeFilter,
  onFilterChange,
}) => {
  const cards = [
    {
      id: "allocation",
      label: "Total Budget Allocation",
      value: `₹${kpis.total_budget_allocation_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`,
      subtext: `FY 2025-26 State Budget Outlay`,
      icon: IndianRupee,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
      accent: "from-emerald-600 to-teal-500",
      progress: 100,
      progressLabel: "Sanctioned Outlay",
    },
    {
      id: "released",
      label: "Funds Released",
      value: `₹${kpis.total_funds_released_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`,
      subtext: `Release Ratio: ${kpis.release_ratio_pct.toFixed(1)}% of Allocation`,
      icon: Layers,
      color: "text-blue-400 bg-blue-500/10 border-blue-500/30",
      accent: "from-blue-600 to-cyan-500",
      progress: kpis.release_ratio_pct,
      progressLabel: `${kpis.release_ratio_pct.toFixed(1)}% Released`,
    },
    {
      id: "expenditure",
      label: "Total Expenditure",
      value: `₹${kpis.total_expenditure_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`,
      subtext: `Absorption: ${kpis.expenditure_vs_release_pct.toFixed(1)}% of Released Funds`,
      icon: TrendingUp,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
      accent: "from-indigo-600 to-violet-500",
      progress: kpis.expenditure_vs_release_pct,
      progressLabel: `${kpis.expenditure_vs_release_pct.toFixed(1)}% Absorbed`,
    },
    {
      id: "utilization",
      label: "Budget Utilization Rate",
      value: `${kpis.budget_utilization_pct.toFixed(1)}%`,
      subtext: `Target: 75.0% by Q3 (Variance: ${(kpis.budget_utilization_pct - 75.0).toFixed(1)}%)`,
      icon: Percent,
      color:
        kpis.budget_utilization_pct >= 60
          ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
          : "text-amber-400 bg-amber-500/10 border-amber-500/30",
      accent: "from-amber-600 to-emerald-500",
      progress: kpis.budget_utilization_pct,
      progressLabel: `${kpis.budget_utilization_pct.toFixed(1)}% Overall`,
    },
    {
      id: "remaining",
      label: "Remaining Budget",
      value: `₹${kpis.remaining_budget_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`,
      subtext: `Unspent Balance across Departments`,
      icon: ArrowUpRight,
      color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30",
      accent: "from-cyan-600 to-blue-500",
      progress: Math.max(0, 100 - kpis.budget_utilization_pct),
      progressLabel: `${(100 - kpis.budget_utilization_pct).toFixed(1)}% Available`,
    },
    {
      id: "unreleased",
      label: "Unreleased Funds",
      value: `₹${kpis.unreleased_funds_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`,
      subtext: `Pending Tranche Disbursals`,
      icon: Building2,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/30",
      accent: "from-amber-600 to-orange-500",
      progress: Math.max(0, 100 - kpis.release_ratio_pct),
      progressLabel: `${(100 - kpis.release_ratio_pct).toFixed(1)}% Pending`,
    },
    {
      id: "schemes_dept",
      label: "Monitored Entities",
      value: `${kpis.schemes_monitored_count} Schemes`,
      subtext: `${kpis.departments_monitored_count} Departments Tracked`,
      icon: CheckCircle2,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/30",
      accent: "from-purple-600 to-pink-500",
      progress: 100,
      progressLabel: "Full State Coverage",
    },
    {
      id: "risks",
      label: "Critical Risks & Alerts",
      value: `${kpis.critical_risks_count} Risks`,
      subtext: `${kpis.active_alerts_count} Active Monitoring Alerts`,
      icon: ShieldAlert,
      color:
        kpis.critical_risks_count > 0
          ? "text-rose-400 bg-rose-500/10 border-rose-500/30"
          : "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
      accent: "from-rose-600 to-red-500",
      progress: kpis.critical_risks_count * 20,
      progressLabel: `${kpis.critical_risks_count} High Escalations`,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Executive Fiscal Overview (FY 2025-26)
          </span>
          {kpis.is_demo_data && (
            <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-400 border border-amber-500/20">
              DEMO DATA / PROVISIONAL
            </span>
          )}
        </div>
        <div className="text-xs text-muted-foreground">
          Last Synced: <span className="font-mono text-foreground">{kpis.last_synced}</span> via CFMS / e-Kuber
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {cards.map((card) => {
          const Icon = card.icon;
          const isSelected = activeFilter === card.id;

          return (
            <div
              key={card.id}
              onClick={() => onFilterChange && onFilterChange(card.id)}
              className={`group relative overflow-hidden rounded-xl border p-4 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "border-primary bg-accent/30 shadow-md ring-1 ring-primary/40"
                  : "border-border/60 bg-card/60 hover:border-border hover:bg-card/90 hover:shadow-sm"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground tracking-wide">
                    {card.label}
                  </p>
                  <p className="text-2xl font-bold tracking-tight text-foreground font-mono">
                    {card.value}
                  </p>
                </div>
                <div className={`rounded-lg p-2.5 border ${card.color} transition-transform group-hover:scale-105`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{card.progressLabel}</span>
                  <span className="font-mono font-medium">{Math.min(100, Math.round(card.progress))}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/50">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${card.accent} transition-all duration-500`}
                    style={{ width: `${Math.min(100, Math.max(4, card.progress))}%` }}
                  />
                </div>
              </div>

              <div className="mt-2.5 pt-2 border-t border-border/40 text-[11px] text-muted-foreground flex items-center justify-between">
                <span className="truncate">{card.subtext}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
