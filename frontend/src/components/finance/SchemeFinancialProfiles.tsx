"use client";

import React, { useState } from "react";
import {
  Layers,
  Filter,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Percent,
  Search,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import { SchemeFinancialItem } from "@/types/financialIntelligence";

interface SchemeFinancialProfilesProps {
  schemes: SchemeFinancialItem[];
  onSchemeSelect?: (scheme: SchemeFinancialItem) => void;
}

export const SchemeFinancialProfiles: React.FC<SchemeFinancialProfilesProps> = ({
  schemes,
  onSchemeSelect,
}) => {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [riskFilter, setRiskFilter] = useState<string>("all");

  const filtered = schemes.filter((s) => {
    if (deptFilter !== "all" && s.department_code !== deptFilter) return false;
    if (categoryFilter !== "all" && s.scheme_category !== categoryFilter) return false;
    if (riskFilter !== "all" && s.financial_risk_status !== riskFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchName = s.scheme_name.toLowerCase().includes(q);
      const matchDept = s.department_name.toLowerCase().includes(q);
      const matchCode = s.scheme_id.toLowerCase().includes(q);
      if (!matchName && !matchDept && !matchCode) return false;
    }
    return true;
  });

  const getRiskBadge = (risk: string) => {
    switch (risk.toUpperCase()) {
      case "CRITICAL_RISK":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      case "HIGH_RISK":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "MODERATE_RISK":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
    }
  };

  const getMismatchBadge = (signal?: string | null) => {
    if (!signal) return null;
    switch (signal.toUpperCase()) {
      case "SPENDING_AHEAD_OF_PHYSICAL":
      case "SPENDING_AHEAD":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "PHYSICAL_AHEAD_OF_SPENDING":
      case "PHYSICAL_AHEAD":
        return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
      case "SIGNIFICANT_LAG":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Flagship Scheme Fiscal Profiles
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Surveillance of Saat Nischay-2, CSS devolution schemes, and state priority mission programs
          </p>
        </div>

        <div className="text-xs text-muted-foreground">
          Tracking <strong className="text-foreground">{filtered.length}</strong> of {schemes.length} Flagship Schemes
        </div>
      </div>

      {/* Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search Scheme or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border/70 bg-secondary/30 pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Departments</option>
          <option value="EDU">Education (EDU)</option>
          <option value="HLT">Health (HLT)</option>
          <option value="RWD">Rural Works (RWD)</option>
          <option value="ENG">Energy (ENG)</option>
          <option value="RCD">Road Construction (RCD)</option>
          <option value="SWD">Social Welfare (SWD)</option>
          <option value="WRD">Water Resources (WRD)</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Scheme Categories</option>
          <option value="Saat Nischay-2">Saat Nischay-2</option>
          <option value="Centrally Sponsored Scheme (CSS)">Centrally Sponsored (CSS)</option>
          <option value="State Flagship Mission">State Flagship Mission</option>
          <option value="Social Protection">Social Protection</option>
        </select>

        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Risk Levels</option>
          <option value="LOW_RISK">Low Risk</option>
          <option value="MODERATE_RISK">Moderate Risk</option>
          <option value="HIGH_RISK">High Risk</option>
          <option value="CRITICAL_RISK">Critical Risk</option>
        </select>
      </div>

      {/* Scheme Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((s) => {
          const phys = s.physical_progress_pct ?? s.financial_progress_pct;
          const diff = Math.round((s.financial_progress_pct - phys) * 10) / 10;

          return (
            <div
              key={s.scheme_id}
              onClick={() => onSchemeSelect && onSchemeSelect(s)}
              className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3 hover:border-border hover:bg-secondary/30 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-secondary">
                    {s.scheme_id}
                  </span>
                  <h4 className="font-semibold text-foreground text-sm mt-1 line-clamp-1 group-hover:text-primary transition-colors">
                    {s.scheme_name}
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    {s.department_name} • {s.scheme_category}
                  </p>
                </div>
                <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-medium border whitespace-nowrap ${getRiskBadge(s.financial_risk_status)}`}>
                  {s.financial_risk_status.replace("_", " ")}
                </span>
              </div>

              {/* Financial Outlay Breakdown */}
              <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-border/40">
                <div>
                  <span className="text-[10px] text-muted-foreground block">Allocation</span>
                  <span className="font-mono font-medium text-foreground">
                    ₹{s.budget_allocation_cr.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Released</span>
                  <span className="font-mono font-medium text-blue-400">
                    ₹{s.funds_released_cr.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Expenditure</span>
                  <span className="font-mono font-bold text-emerald-400">
                    ₹{s.expenditure_cr.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr
                  </span>
                </div>
              </div>

              {/* Comparison Bars */}
              <div className="space-y-2 pt-1 border-t border-border/40 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-muted-foreground">Financial Progress</span>
                    <span className="font-mono font-semibold text-foreground">{s.financial_progress_pct.toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${Math.min(100, s.financial_progress_pct)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-muted-foreground">Physical Execution</span>
                    <span className="font-mono font-semibold text-foreground">{phys.toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${Math.min(100, phys)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Mismatch indicator */}
              {s.mismatch_signal && (
                <div className="pt-2 border-t border-border/40 flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">Governance Signal:</span>
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-medium ${getMismatchBadge(s.mismatch_signal)}`}>
                    {s.mismatch_signal.replace(/_/g, " ")}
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
