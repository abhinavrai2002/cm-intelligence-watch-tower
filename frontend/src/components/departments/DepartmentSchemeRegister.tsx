"use client";

import React, { useState, useEffect } from "react";
import {
  Layers,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  IndianRupee,
  Users,
  Building2,
  ExternalLink,
} from "lucide-react";
import { DepartmentSchemeItem } from "@/types/departmentIntelligence";
import { DepartmentIntelligenceService } from "@/services/departmentIntelligenceService";

export function DepartmentSchemeRegister() {
  const [schemes, setSchemes] = useState<DepartmentSchemeItem[]>([]);
  const [category, setCategory] = useState<string>("ALL");
  const [status, setStatus] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("" );
  const [loading, setLoading] = useState<boolean>(true);

  const fetchSchemes = () => {
    setLoading(true);
    DepartmentIntelligenceService.getSchemes({
      category: category !== "ALL" ? category : undefined,
      status: status !== "ALL" ? status : undefined,
      search: search || undefined,
      page_size: 20,
    })
      .then((res) => {
        if (res.data) {
          setSchemes(res.data.schemes);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSchemes();
  }, [category, status, search]);

  const categories = [
    { value: "ALL", label: "All Categories" },
    { value: "FLAGSHIP", label: "Flagship Mission" },
    { value: "SECTORAL", label: "Sectoral Program" },
    { value: "CENTRALLY_SPONSORED", label: "Centrally Sponsored" },
  ];

  const statuses = [
    { value: "ALL", label: "All Statuses" },
    { value: "ACTIVE", label: "Active" },
    { value: "UNDER_REVIEW", label: "Under Review" },
    { value: "COMPLETED", label: "Completed" },
  ];

  return (
    <div className="bg-card border border-border/80 rounded-xl shadow-sm overflow-hidden p-5 space-y-4">
      {/* Header & Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <h3 className="text-base font-bold text-foreground flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            <span>Government Schemes Portfolio</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Monitor state flagship schemes, target saturation %, financial allocation, and beneficiary coverage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search scheme name, id, department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border/70 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Category Filter */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-border/70 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-border/70 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {statuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Schemes Grid */}
      {loading ? (
        <div className="h-48 flex items-center justify-center text-xs text-muted-foreground">
          Loading state schemes...
        </div>
      ) : schemes.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-xs text-muted-foreground">
          No schemes found matching the search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {schemes.map((scheme) => (
            <div
              key={scheme.scheme_id}
              className="p-4 rounded-xl border border-border/80 bg-muted/10 space-y-3 flex flex-col justify-between hover:border-primary/50 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted font-bold text-muted-foreground">
                    {scheme.scheme_id}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600">
                    {scheme.scheme_status}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-foreground mt-1.5 leading-snug">
                  {scheme.scheme_name}
                </h4>
                <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-1">
                  <Building2 className="w-3 h-3 text-primary" />
                  <span>{scheme.department_code}</span>
                  {scheme.supporting_departments && (
                    <span className="truncate">• Supp: {scheme.supporting_departments}</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                  {scheme.objective || scheme.description}
                </p>
              </div>

              {/* Progress & Metrics */}
              <div className="space-y-2 pt-2 border-t border-border/40">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-muted-foreground">{scheme.target_metric}:</span>
                  <span className="font-bold text-foreground">
                    {scheme.achievement_value}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${Math.min(100, scheme.achievement_pct)}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                  <div>
                    <span className="text-muted-foreground">Financial Outlay:</span>
                    <div className="font-semibold text-foreground">
                      ₹{scheme.financial_allocation_cr.toLocaleString()} Cr
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Exp:</span>
                    <div className="font-semibold text-emerald-600">
                      ₹{scheme.expenditure_cr.toLocaleString()} Cr ({scheme.utilization_pct.toFixed(1)}%)
                    </div>
                  </div>
                </div>

                {scheme.beneficiaries_actual && (
                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground pt-1 border-t border-border/20">
                    <Users className="w-3 h-3 text-primary" />
                    <span>Beneficiaries: {scheme.beneficiaries_actual.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
