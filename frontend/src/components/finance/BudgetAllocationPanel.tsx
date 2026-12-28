"use client";

import React, { useState } from "react";
import {
  IndianRupee,
  Layers,
  ArrowUpRight,
  TrendingUp,
  Building2,
  Filter,
  CheckCircle2,
  PieChart,
} from "lucide-react";
import { BudgetAllocationItem } from "@/types/financialIntelligence";

interface BudgetAllocationPanelProps {
  allocations: BudgetAllocationItem[];
  loading?: boolean;
}

export const BudgetAllocationPanel: React.FC<BudgetAllocationPanelProps> = ({
  allocations,
  loading,
}) => {
  const [selectedDept, setSelectedDept] = useState<string>("all");

  const filtered = selectedDept === "all"
    ? allocations
    : allocations.filter((a) => a.department_code === selectedDept);

  const totalOriginal = filtered.reduce((acc, curr) => acc + curr.original_allocation_cr, 0);
  const totalRevised = filtered.reduce((acc, curr) => acc + curr.revised_allocation_cr, 0);
  const totalSupplementary = filtered.reduce((acc, curr) => acc + curr.supplementary_cr, 0);
  const avgGrowth = filtered.length > 0
    ? filtered.reduce((acc, curr) => acc + curr.growth_rate_pct, 0) / filtered.length
    : 0;

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Departmental Budget Allocations & Outlay Provisions
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Original Budget Estimates (BE), Revised Estimates (RE), and Supplementary Appropriations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="rounded-lg border border-border/70 bg-secondary/40 px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Departments ({allocations.length})</option>
            {allocations.map((a) => (
              <option key={a.department_code} value={a.department_code}>
                {a.department_name} ({a.department_code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Aggregate Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Original Estimate (BE)</p>
          <p className="text-xl font-bold font-mono text-foreground">
            ₹{totalOriginal.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
          </p>
          <p className="text-[11px] text-muted-foreground">Legislative Budget Act</p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Revised Outlay (RE)</p>
          <p className="text-xl font-bold font-mono text-emerald-400">
            ₹{totalRevised.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
          </p>
          <p className="text-[11px] text-emerald-400/80 font-medium">
            +₹{(totalRevised - totalOriginal).toFixed(1)} Cr Revision
          </p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Supplementary Demands</p>
          <p className="text-xl font-bold font-mono text-cyan-400">
            ₹{totalSupplementary.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
          </p>
          <p className="text-[11px] text-muted-foreground">Second Demands for Grants</p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Avg YoY Growth Rate</p>
          <p className="text-xl font-bold font-mono text-primary">
            +{avgGrowth.toFixed(1)}%
          </p>
          <p className="text-[11px] text-muted-foreground">Expansion vs Previous FY</p>
        </div>
      </div>

      {/* Allocation Matrix Table */}
      <div className="overflow-x-auto rounded-lg border border-border/60">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border/60 bg-secondary/40 font-semibold text-muted-foreground">
              <th className="py-2.5 px-3">Department</th>
              <th className="py-2.5 px-3">Budget Head</th>
              <th className="py-2.5 px-3 text-right">Original (₹ Cr)</th>
              <th className="py-2.5 px-3 text-right">Revised (₹ Cr)</th>
              <th className="py-2.5 px-3 text-right">Supplementary (₹ Cr)</th>
              <th className="py-2.5 px-3 text-center">YoY Growth</th>
              <th className="py-2.5 px-3">Appropriation State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-secondary/20 transition-colors">
                <td className="py-2.5 px-3 whitespace-nowrap">
                  <div className="font-semibold text-foreground">{item.department_name}</div>
                  <div className="text-[11px] text-muted-foreground font-mono">{item.department_code} • {item.allocation_id}</div>
                </td>

                <td className="py-2.5 px-3">
                  <div className="text-foreground font-mono">{item.budget_head}</div>
                  {item.scheme_name && (
                    <div className="text-[11px] text-muted-foreground truncate max-w-[200px]">
                      {item.scheme_name}
                    </div>
                  )}
                </td>

                <td className="py-2.5 px-3 text-right font-mono text-muted-foreground whitespace-nowrap">
                  ₹{item.original_allocation_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })}
                </td>

                <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground whitespace-nowrap">
                  ₹{item.revised_allocation_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })}
                </td>

                <td className="py-2.5 px-3 text-right font-mono text-cyan-400 whitespace-nowrap">
                  {item.supplementary_cr > 0 ? `+₹${item.supplementary_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })}` : "—"}
                </td>

                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                  <span className="inline-flex items-center gap-0.5 font-mono font-medium text-emerald-400">
                    <TrendingUp className="h-3 w-3" />
                    +{item.growth_rate_pct.toFixed(1)}%
                  </span>
                </td>

                <td className="py-2.5 px-3 whitespace-nowrap">
                  <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
                    Sanctioned by Assembly
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
