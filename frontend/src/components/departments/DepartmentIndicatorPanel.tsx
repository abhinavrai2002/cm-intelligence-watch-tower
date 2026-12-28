"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  Clock,
  Sliders,
  Filter,
  Search,
  Building2,
} from "lucide-react";
import { DepartmentIndicatorItem } from "@/types/departmentIntelligence";
import { DepartmentIntelligenceService } from "@/services/departmentIntelligenceService";
import { StatusBadge } from "@/components/shared/StatusBadge";

export function DepartmentIndicatorPanel() {
  const [indicators, setIndicators] = useState<DepartmentIndicatorItem[]>([]);
  const [category, setCategory] = useState<string>("ALL");
  const [deptCode, setDeptCode] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  const fetchIndicators = () => {
    setLoading(true);
    DepartmentIntelligenceService.getIndicators({
      category: category !== "ALL" ? category : undefined,
      department_code: deptCode !== "ALL" ? deptCode : undefined,
    })
      .then((res) => {
        if (res.data) {
          setIndicators(res.data);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchIndicators();
  }, [category, deptCode]);

  const filtered = indicators.filter((ind) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      ind.indicator_name.toLowerCase().includes(q) ||
      ind.department_code.toLowerCase().includes(q) ||
      (ind.description && ind.description.toLowerCase().includes(q))
    );
  });

  const categories = [
    { value: "ALL", label: "All Indicator Categories" },
    { value: "INFRASTRUCTURE", label: "Infrastructure" },
    { value: "SERVICE_DELIVERY", label: "Service Delivery" },
    { value: "SCHEME_IMPLEMENTATION", label: "Scheme Implementation" },
    { value: "FINANCIAL_PERFORMANCE", label: "Financial Performance" },
    { value: "ADMINISTRATIVE_EFFICIENCY", label: "Administrative Efficiency" },
  ];

  return (
    <div className="bg-card border border-border/80 rounded-xl shadow-sm overflow-hidden p-5 space-y-4">
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <h3 className="text-base font-bold text-foreground flex items-center gap-2">
            <Sliders className="w-4 h-4 text-primary" />
            <span>Departmental Performance Indicators & Target vs Achievement</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configurable indicator telemetry with directionality (higher/lower is better), benchmarks, and gap analysis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search indicator, department..."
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
        </div>
      </div>

      {/* Indicator Cards Grid */}
      {loading ? (
        <div className="h-48 flex items-center justify-center text-xs text-muted-foreground">
          Loading performance indicators...
        </div>
      ) : filtered.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-xs text-muted-foreground">
          No indicators found matching the filter criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ind) => {
            const isHigher = ind.directionality === "HIGHER_IS_BETTER";
            const isImproving = ind.trend === "IMPROVING";

            return (
              <div
                key={ind.indicator_id}
                className="p-4 rounded-xl border border-border/80 bg-muted/10 space-y-3 flex flex-col justify-between hover:border-primary/50 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted font-bold text-muted-foreground">
                      {ind.department_code}
                    </span>
                    <StatusBadge status={ind.status} />
                  </div>
                  <h4 className="font-bold text-sm text-foreground mt-1.5 leading-snug">
                    {ind.indicator_name}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {ind.description}
                  </p>
                </div>

                {/* Achievement vs Target */}
                <div className="space-y-2 pt-2 border-t border-border/40">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-bold text-foreground">
                        {ind.actual_value}
                      </span>
                      <span className="text-xs text-muted-foreground ml-1">
                        {ind.unit}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-muted-foreground">Target: </span>
                      <span className="text-xs font-semibold text-foreground">
                        {ind.target_value} {ind.unit}
                      </span>
                    </div>
                  </div>

                  <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        ind.achievement_pct >= 95
                          ? "bg-emerald-500"
                          : ind.achievement_pct >= 80
                          ? "bg-primary"
                          : "bg-amber-500"
                      }`}
                      style={{ width: `${Math.min(100, ind.achievement_pct)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                    <div className="flex items-center gap-1 font-medium">
                      {isImproving ? (
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                      )}
                      <span>Trend: {ind.trend}</span>
                    </div>
                    <span className="font-mono text-[10px] bg-muted px-1 rounded">
                      {isHigher ? "Higher is better" : "Lower is better"}
                    </span>
                  </div>

                  <div className="flex justify-between text-[10px] text-muted-foreground border-t border-border/20 pt-1">
                    <span>Benchmark: {ind.benchmark_value ? `${ind.benchmark_value} ${ind.unit}` : "N/A"}</span>
                    <span>Gap: {ind.gap_to_target.toFixed(1)} {ind.unit}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
