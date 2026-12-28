"use client";

import React from "react";
import {
  TrendingUp,
  AlertTriangle,
  Clock,
  Layers,
  ArrowUpRight,
  ShieldAlert,
  Percent,
  CheckCircle2,
} from "lucide-react";
import { FinancialAnalyticsResponse } from "@/types/financialIntelligence";

interface ExpenditureMonitoringPanelProps {
  analytics: FinancialAnalyticsResponse;
}

export const ExpenditureMonitoringPanel: React.FC<ExpenditureMonitoringPanelProps> = ({
  analytics,
}) => {
  const qData = analytics.quarterly_trend;

  // Calculate year-end rush metrics: Q4 expenditure proportion
  const totalExp = qData.reduce((acc, q) => acc + q.expenditure_cr, 0);
  const q4Exp = qData.find((q) => q.quarter.includes("Q4"))?.expenditure_cr || 0;
  const q4Pct = totalExp > 0 ? (q4Exp / totalExp) * 100 : 0;

  const isRushRisk = q4Pct > 35;

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Expenditure Velocity & Absorption Pacing
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Surveillance of quarterly cash drawals, bill clearing pacing, and year-end spending rush prevention
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isRushRisk ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-400 border border-amber-500/30">
              <AlertTriangle className="h-3.5 w-3.5" />
              Q4 Spending Surge Warning
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Pacing Normal
            </span>
          )}
        </div>
      </div>

      {/* Pacing Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        {qData.map((q) => {
          const isComplete = !q.quarter.includes("Q4");
          return (
            <div
              key={q.quarter}
              className={`rounded-xl border p-4 space-y-2.5 transition-all ${
                q.quarter.includes("Q3")
                  ? "border-primary/50 bg-primary/5 shadow-sm"
                  : "border-border/60 bg-secondary/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">{q.quarter}</span>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded ${
                    isComplete
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                  }`}
                >
                  {isComplete ? "Audited" : "Projected"}
                </span>
              </div>

              <div>
                <p className="text-lg font-bold font-mono text-foreground">
                  ₹{q.expenditure_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Released: ₹{q.released_cr.toLocaleString("en-IN")} Cr
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">Absorption Rate</span>
                  <span className="font-mono font-medium text-foreground">
                    {q.utilization_pct.toFixed(1)}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      q.utilization_pct >= 70
                        ? "bg-emerald-500"
                        : q.utilization_pct >= 50
                        ? "bg-blue-500"
                        : "bg-amber-500"
                    }`}
                    style={{ width: `${Math.min(100, q.utilization_pct)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Burn Rate Guidelines & Anti-Rush Monitoring */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border/60 bg-secondary/15 p-4 space-y-3">
          <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-primary" />
            Financial Pacing Norms & FRBM Compliance
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Finance Department guidelines mandate smooth quarter-wise expenditure: Q1 (20%), Q2 (25%), Q3 (30%), Q4 (25%). Disproportionate concentration of expenditure in the last quarter (March rush) is flagged for treasury audit review.
          </p>
          <div className="space-y-2 pt-1 text-xs">
            <div className="flex justify-between border-b border-border/30 pb-1.5">
              <span className="text-muted-foreground">Current Cumulative Burn:</span>
              <span className="font-mono font-bold text-emerald-400">
                {analytics.kpis.budget_utilization_pct.toFixed(1)}% (Target: 75%)
              </span>
            </div>
            <div className="flex justify-between border-b border-border/30 pb-1.5">
              <span className="text-muted-foreground">Unspent SNA Cash Balance:</span>
              <span className="font-mono text-foreground">₹4,210 Cr in Bank Accounts</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Bill Passing Velocity:</span>
              <span className="font-medium text-emerald-400">4.2 Days Avg (Treasury Benchmark: 5 Days)</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/15 p-4 space-y-3">
          <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            Underutilization & Parking of Funds Surveillance
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Automatic triggers detect departments where sanctioned funds have remained in Single Nodal Agency (SNA) accounts for &gt;60 days without sub-allocation or vendor disbursement.
          </p>
          <div className="space-y-2 pt-1 text-xs">
            <div className="flex justify-between border-b border-border/30 pb-1.5">
              <span className="text-muted-foreground">Departments at Risk of Rush:</span>
              <span className="font-mono text-amber-400 font-semibold">2 Departments (&gt;40% in Q4)</span>
            </div>
            <div className="flex justify-between border-b border-border/30 pb-1.5">
              <span className="text-muted-foreground">Pending Utilization Certificates:</span>
              <span className="font-mono text-foreground">37 UCs Awaiting Field Submission</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Audit Compliance:</span>
              <span className="text-emerald-400 font-medium">94.8% Reconciled via CFMS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
