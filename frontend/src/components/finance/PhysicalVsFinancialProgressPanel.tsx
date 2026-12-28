"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Info,
  Scale,
  ShieldAlert,
  ArrowRight,
  Building2,
} from "lucide-react";
import { PhysicalVsFinancialItem } from "@/types/financialIntelligence";

interface PhysicalVsFinancialProgressPanelProps {
  items: PhysicalVsFinancialItem[];
}

export const PhysicalVsFinancialProgressPanel: React.FC<PhysicalVsFinancialProgressPanelProps> = ({
  items,
}) => {
  const [signalFilter, setSignalFilter] = useState<string>("all");

  const filtered = signalFilter === "all"
    ? items
    : items.filter((i) => i.mismatch_signal.toUpperCase().includes(signalFilter.toUpperCase()));

  const alignedCount = items.filter((i) => i.mismatch_signal === "ALIGNED").length;
  const spendingAheadCount = items.filter((i) => i.mismatch_signal.includes("SPENDING_AHEAD")).length;
  const physicalAheadCount = items.filter((i) => i.mismatch_signal.includes("PHYSICAL_AHEAD")).length;

  const getSignalBadge = (signal: string) => {
    switch (signal.toUpperCase()) {
      case "ALIGNED":
        return {
          label: "Aligned Progress (±10%)",
          color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
          icon: CheckCircle2,
          desc: "Disbursement pacing matches physical ground milestones.",
        };
      case "SPENDING_AHEAD":
      case "SPENDING_AHEAD_OF_PHYSICAL":
        return {
          label: "Spending Ahead of Physical",
          color: "bg-amber-500/10 text-amber-400 border-amber-500/30",
          icon: AlertTriangle,
          desc: "Fund disbursement is ahead of ground execution; inspect unspent advance balances.",
        };
      case "PHYSICAL_AHEAD":
      case "PHYSICAL_AHEAD_OF_SPENDING":
        return {
          label: "Physical Ahead of Spending",
          color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
          icon: Info,
          desc: "Field milestones completed ahead of treasury payment; expedite bill settlement.",
        };
      default:
        return {
          label: "Significant Lag",
          color: "bg-rose-500/10 text-rose-400 border-rose-500/30",
          icon: ShieldAlert,
          desc: "Both execution and spending lagging behind quarterly timeline.",
        };
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Physical vs Financial Progress Divergence Matrix
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Cross-verification between treasury expenditure drawals and physical ground engineering verification
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={signalFilter}
            onChange={(e) => setSignalFilter(e.target.value)}
            className="rounded-lg border border-border/70 bg-secondary/30 px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Divergence Categories</option>
            <option value="ALIGNED">Aligned Progress</option>
            <option value="SPENDING_AHEAD">Spending Ahead of Physical</option>
            <option value="PHYSICAL_AHEAD">Physical Ahead of Spending</option>
          </select>
        </div>
      </div>

      {/* Governance Disclaimer Alert */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200/90 flex items-start gap-3">
        <Info className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-300">
            Executive Governance Protocol: Statistical Monitoring Signal
          </p>
          <p className="leading-relaxed text-amber-200/80">
            Divergences between expenditure and physical completion represent statistical monitoring indicators generated from CFMS disbursement records and department portal telemetry. They are audit-prioritization triggers to verify utilization certificates or expedite vendor bills; they do NOT constitute formal allegations of irregularity.
          </p>
        </div>
      </div>

      {/* Aggregate Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Harmonized & Aligned</p>
          <p className="text-xl font-bold font-mono text-emerald-400">{alignedCount} Schemes</p>
          <p className="text-[11px] text-muted-foreground">Variance within ±10% margin</p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Financial Ahead of Physical</p>
          <p className="text-xl font-bold font-mono text-amber-400">{spendingAheadCount} Schemes</p>
          <p className="text-[11px] text-muted-foreground">Sub-agency advance reconciliation required</p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Physical Ahead of Financial</p>
          <p className="text-xl font-bold font-mono text-cyan-400">{physicalAheadCount} Schemes</p>
          <p className="text-[11px] text-muted-foreground">Contractor bill settlement recommended</p>
        </div>
      </div>

      {/* Comparison Items Table */}
      <div className="overflow-x-auto rounded-lg border border-border/60">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border/60 bg-secondary/40 font-semibold text-muted-foreground">
              <th className="py-2.5 px-3">Scheme & Department</th>
              <th className="py-2.5 px-3 text-center">Financial %</th>
              <th className="py-2.5 px-3 text-center">Physical %</th>
              <th className="py-2.5 px-3 text-center">Variance</th>
              <th className="py-2.5 px-3">Governance Classification</th>
              <th className="py-2.5 px-3">Operational Recommendation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {filtered.map((item) => {
              const sig = getSignalBadge(item.mismatch_signal);
              const Icon = sig.icon;
              const variance = item.financial_expenditure_pct - item.physical_progress_pct;

              return (
                <tr key={item.scheme_id} className="hover:bg-secondary/20 transition-colors">
                  <td className="py-2.5 px-3 max-w-[240px]">
                    <div className="font-semibold text-foreground truncate">{item.scheme_name}</div>
                    <div className="text-[11px] text-muted-foreground font-mono">
                      {item.department_name} • {item.scheme_id}
                    </div>
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-400 whitespace-nowrap">
                    {item.financial_expenditure_pct.toFixed(1)}%
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono font-bold text-blue-400 whitespace-nowrap">
                    {item.physical_progress_pct.toFixed(1)}%
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        Math.abs(variance) <= 10
                          ? "text-emerald-400"
                          : variance > 10
                          ? "text-amber-400"
                          : "text-cyan-400"
                      }`}
                    >
                      {variance > 0 ? `+${variance.toFixed(1)}%` : `${variance.toFixed(1)}%`}
                    </span>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium border ${sig.color}`}>
                      <Icon className="h-3 w-3" />
                      {sig.label}
                    </span>
                  </td>

                  <td className="py-2.5 px-3 text-muted-foreground text-[11px] max-w-[280px]">
                    {sig.desc}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
