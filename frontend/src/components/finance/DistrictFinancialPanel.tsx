"use client";

import React, { useState } from "react";
import {
  MapPin,
  Search,
  Filter,
  TrendingUp,
  Percent,
  Layers,
  Building2,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { DistrictFinancialItem } from "@/types/financialIntelligence";

interface DistrictFinancialPanelProps {
  districts: DistrictFinancialItem[];
  onDistrictSelect?: (district: DistrictFinancialItem) => void;
}

const DIVISIONS = [
  "All Divisions",
  "Patna",
  "Tirhut",
  "Magadh",
  "Saran",
  "Darbhanga",
  "Kosi",
  "Purnia",
  "Bhagalpur",
  "Munger",
];

export const DistrictFinancialPanel: React.FC<DistrictFinancialPanelProps> = ({
  districts,
  onDistrictSelect,
}) => {
  const [selectedDivision, setSelectedDivision] = useState<string>("All Divisions");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"utilization" | "allocation">("utilization");

  const filtered = districts.filter((d) => {
    if (selectedDivision !== "All Divisions" && d.division !== selectedDivision) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!d.district_name.toLowerCase().includes(q) && !d.district_code.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "utilization") {
      return b.utilization_pct - a.utilization_pct;
    }
    return b.total_allocation_cr - a.total_allocation_cr;
  });

  const totalAllocation = filtered.reduce((acc, d) => acc + d.total_allocation_cr, 0);
  const totalExpenditure = filtered.reduce((acc, d) => acc + d.expenditure_cr, 0);
  const avgUtilization = filtered.length > 0
    ? filtered.reduce((acc, d) => acc + d.utilization_pct, 0) / filtered.length
    : 0;

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              District & Divisional Financial Decentralization
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Decentralized expenditure absorption matrix across all 38 Bihar districts and 9 Administrative Divisions
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search District..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-border/70 bg-secondary/30 pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary w-40 sm:w-48"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="utilization">Sort by Utilization</option>
            <option value="allocation">Sort by Allocation</option>
          </select>
        </div>
      </div>

      {/* Division Selector Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
        {DIVISIONS.map((div) => (
          <button
            key={div}
            onClick={() => setSelectedDivision(div)}
            className={`px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap transition-all ${
              selectedDivision === div
                ? "bg-primary text-primary-foreground shadow-sm font-semibold"
                : "bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            {div}
          </button>
        ))}
      </div>

      {/* Aggregate Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Decentralized Allocation</p>
          <p className="text-xl font-bold font-mono text-foreground">
            ₹{totalAllocation.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
          </p>
          <p className="text-[11px] text-muted-foreground">{filtered.length} Districts Displayed</p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">District Expenditure</p>
          <p className="text-xl font-bold font-mono text-emerald-400">
            ₹{totalExpenditure.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
          </p>
          <p className="text-[11px] text-emerald-400/80 font-medium">Total Booked Absorption</p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Average Absorption Rate</p>
          <p className="text-xl font-bold font-mono text-primary">
            {avgUtilization.toFixed(1)}%
          </p>
          <p className="text-[11px] text-muted-foreground">Regional Performance Mean</p>
        </div>
      </div>

      {/* District Matrix Table */}
      <div className="overflow-x-auto rounded-lg border border-border/60">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border/60 bg-secondary/40 font-semibold text-muted-foreground">
              <th className="py-2.5 px-3">District</th>
              <th className="py-2.5 px-3">Division</th>
              <th className="py-2.5 px-3 text-right">Allocation (₹ Cr)</th>
              <th className="py-2.5 px-3 text-right">Released (₹ Cr)</th>
              <th className="py-2.5 px-3 text-right">Expenditure (₹ Cr)</th>
              <th className="py-2.5 px-3 text-center">Utilization</th>
              <th className="py-2.5 px-3 text-center">Schemes</th>
              <th className="py-2.5 px-3 text-center">Risk Alerts</th>
              <th className="py-2.5 px-3">Lead Sector</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {sorted.map((dist) => (
              <tr
                key={dist.district_code}
                onClick={() => onDistrictSelect && onDistrictSelect(dist)}
                className="hover:bg-secondary/20 transition-colors cursor-pointer group"
              >
                <td className="py-2.5 px-3 font-semibold text-foreground whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-muted-foreground px-1 py-0.2 rounded bg-secondary">
                      {dist.district_code}
                    </span>
                    <span>{dist.district_name}</span>
                  </div>
                </td>

                <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                  {dist.division}
                </td>

                <td className="py-2.5 px-3 text-right font-mono font-medium text-foreground whitespace-nowrap">
                  ₹{dist.total_allocation_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })}
                </td>

                <td className="py-2.5 px-3 text-right font-mono text-blue-400 whitespace-nowrap">
                  ₹{dist.funds_released_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })}
                </td>

                <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                  ₹{dist.expenditure_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })}
                </td>

                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                  <span
                    className={`font-mono font-bold ${
                      dist.utilization_pct >= 68
                        ? "text-emerald-400"
                        : dist.utilization_pct >= 55
                        ? "text-blue-400"
                        : "text-amber-400"
                    }`}
                  >
                    {dist.utilization_pct.toFixed(1)}%
                  </span>
                </td>

                <td className="py-2.5 px-3 text-center font-mono text-foreground whitespace-nowrap">
                  {dist.active_schemes_count}
                </td>

                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                  {dist.financial_risk_count > 0 ? (
                    <span className="inline-flex items-center rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-400 border border-rose-500/20">
                      {dist.financial_risk_count} Alert
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
                      Clear
                    </span>
                  )}
                </td>

                <td className="py-2.5 px-3 text-muted-foreground text-[11px] truncate max-w-[160px]">
                  {dist.top_spending_department}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
