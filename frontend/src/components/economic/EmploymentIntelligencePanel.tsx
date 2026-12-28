"use client";

import React from "react";
import {
  Users,
  Briefcase,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  PieChart,
  Layers,
} from "lucide-react";
import { EmploymentIntelligenceResponse } from "@/types/economicIntelligence";

interface EmploymentIntelligencePanelProps {
  employmentData: EmploymentIntelligenceResponse | null;
  loading?: boolean;
}

export function EmploymentIntelligencePanel({
  employmentData,
  loading = false,
}: EmploymentIntelligencePanelProps) {
  if (loading || !employmentData) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 bg-card border border-border/60 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  const {
    total_committed_employment,
    total_realized_employment,
    realization_gap,
    realization_rate_pct,
    sector_employment,
    district_employment,
  } = employmentData;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          Direct Employment Generation & Industrial Workforce Telemetry
        </h3>
        <p className="text-xs text-muted-foreground">
          Tracking private investor commitments versus verified payroll on the ground
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg border border-border bg-card">
          <div className="text-[10px] font-semibold text-muted-foreground uppercase">
            Committed Direct Jobs
          </div>
          <div className="text-xl font-bold text-foreground mt-0.5">
            {total_committed_employment.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-muted-foreground">Investor MOUs / SIPB filings</div>
        </div>

        <div className="p-3.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5">
          <div className="text-[10px] font-semibold text-emerald-600 uppercase">
            Verified Jobs Created
          </div>
          <div className="text-xl font-bold text-emerald-600 mt-0.5">
            {total_realized_employment.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-emerald-600/80">Active on-site payrolls</div>
        </div>

        <div className="p-3.5 rounded-lg border border-amber-500/30 bg-amber-500/5">
          <div className="text-[10px] font-semibold text-amber-600 uppercase">
            Realization Gap
          </div>
          <div className="text-xl font-bold text-amber-600 mt-0.5">
            {realization_gap.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-amber-600/80">To be absorbed upon commissioning</div>
        </div>

        <div className="p-3.5 rounded-lg border border-primary/30 bg-primary/5">
          <div className="text-[10px] font-semibold text-primary uppercase">
            Realization Rate
          </div>
          <div className="text-xl font-bold text-primary mt-0.5">
            {realization_rate_pct.toFixed(1)}%
          </div>
          <div className="text-[11px] text-muted-foreground">Statewide fulfillment index</div>
        </div>
      </div>

      {/* Two-column table layout: Sectors & Districts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Sector employment breakdown */}
        <div className="bg-card border border-border/70 rounded-lg p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-primary" />
              Sector-Wise Job Creation
            </h4>
            <span className="text-[11px] text-muted-foreground">SIPB & PF Telemetry</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 text-muted-foreground text-[10px] uppercase border-b border-border">
                <tr>
                  <th className="py-2 px-2.5">Sector</th>
                  <th className="py-2 px-2.5 text-right">Committed</th>
                  <th className="py-2 px-2.5 text-right">Realized</th>
                  <th className="py-2 px-2.5 text-right">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {sector_employment.map((item) => (
                  <tr key={item.sector} className="hover:bg-muted/30">
                    <td className="py-2 px-2.5 font-medium text-foreground truncate max-w-[170px]">
                      {item.sector}
                    </td>
                    <td className="py-2 px-2.5 text-right text-muted-foreground">
                      {item.committed.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2 px-2.5 text-right font-semibold text-emerald-600">
                      {item.realized.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2 px-2.5 text-right">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-primary/10 text-primary">
                        {item.realization_rate_pct.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* District employment breakdown */}
        <div className="bg-card border border-border/70 rounded-lg p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-primary" />
              District-Wise Employment Delivery
            </h4>
            <span className="text-[11px] text-muted-foreground">Major Hubs</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 text-muted-foreground text-[10px] uppercase border-b border-border">
                <tr>
                  <th className="py-2 px-2.5">District</th>
                  <th className="py-2 px-2.5 text-right">Committed</th>
                  <th className="py-2 px-2.5 text-right">Realized</th>
                  <th className="py-2 px-2.5 text-right">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {district_employment.map((item) => (
                  <tr key={item.district} className="hover:bg-muted/30">
                    <td className="py-2 px-2.5 font-medium text-foreground">
                      {item.district}
                    </td>
                    <td className="py-2 px-2.5 text-right text-muted-foreground">
                      {item.committed.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2 px-2.5 text-right font-semibold text-emerald-600">
                      {item.realized.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2 px-2.5 text-right">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-600">
                        {item.realization_rate_pct.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
