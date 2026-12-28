"use client";

import React, { useState, useEffect } from "react";
import {
  MapPin,
  Building2,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  FolderKanban,
  Layers,
} from "lucide-react";
import {
  DepartmentOverviewItem,
  DepartmentDistrictExecutionItem,
} from "@/types/departmentIntelligence";
import { DepartmentIntelligenceService } from "@/services/departmentIntelligenceService";
import { StatusBadge } from "@/components/shared/StatusBadge";

interface DepartmentDistrictExecutionMatrixProps {
  departments: DepartmentOverviewItem[];
}

export function DepartmentDistrictExecutionMatrix({
  departments,
}: DepartmentDistrictExecutionMatrixProps) {
  const [selectedDeptCode, setSelectedDeptCode] = useState<string>("DEPT-RCD");
  const [districtData, setDistrictData] = useState<DepartmentDistrictExecutionItem[]>([]);
  const [divisionFilter, setDivisionFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setLoading(true);
    DepartmentIntelligenceService.getDepartmentDistrictExecution(selectedDeptCode)
      .then((res) => {
        if (res.data) {
          setDistrictData(res.data.districts);
        }
      })
      .finally(() => setLoading(false));
  }, [selectedDeptCode]);

  const divisions = [
    "ALL",
    "Patna",
    "Tirhut",
    "Saran",
    "Darbhanga",
    "Kosi",
    "Purnia",
    "Bhagalpur",
    "Munger",
    "Magadh",
  ];

  const filteredDistricts = districtData.filter((d) => {
    if (divisionFilter !== "ALL" && d.division !== divisionFilter) return false;
    if (search && !d.district_name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const selectedDept = departments.find((d) => d.code === selectedDeptCode);

  return (
    <div className="bg-card border border-border/80 rounded-xl shadow-sm overflow-hidden p-5 space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <h3 className="text-base font-bold text-foreground flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            <span>District-Wise Departmental Execution Telemetry (38 Districts)</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Monitor ground implementation, target achievement %, and works backlog across Bihar districts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Department Selector */}
          <select
            value={selectedDeptCode}
            onChange={(e) => setSelectedDeptCode(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-primary/40 bg-primary/5 text-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {departments.map((d) => (
              <option key={d.code} value={d.code}>
                {d.name} ({d.short_name})
              </option>
            ))}
          </select>

          {/* Division Filter */}
          <select
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-border/70 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {divisions.map((div) => (
              <option key={div} value={div}>
                {div === "ALL" ? "All 9 Divisions" : `${div} Division`}
              </option>
            ))}
          </select>

          {/* District Search */}
          <div className="relative min-w-[160px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search district..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border/70 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Execution Matrix Table */}
      <div className="overflow-x-auto max-h-[500px]">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-border/60 text-[11px] uppercase font-bold text-muted-foreground bg-muted/40 sticky top-0 z-10 backdrop-blur">
              <th className="py-2.5 px-3">District</th>
              <th className="py-2.5 px-3">Division</th>
              <th className="py-2.5 px-3 text-center">Active Works</th>
              <th className="py-2.5 px-3 text-center">Schemes</th>
              <th className="py-2.5 px-3 text-center">Achievement %</th>
              <th className="py-2.5 px-3 text-right">Budget Spend</th>
              <th className="py-2.5 px-3 text-center">Pending Tasks</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={8} className="py-3 px-3 bg-muted/10 h-8" />
                </tr>
              ))
            ) : filteredDistricts.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-muted-foreground">
                  No districts found matching filter criteria.
                </td>
              </tr>
            ) : (
              filteredDistricts.map((d) => (
                <tr key={d.district_code} className="hover:bg-muted/30 transition-colors">
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-foreground">{d.district_name}</span>
                    <span className="font-mono text-[10px] text-muted-foreground ml-1.5">
                      {d.district_code}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-muted-foreground">{d.division}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="font-semibold text-foreground">{d.active_projects_count}</span>
                    {d.delayed_projects_count > 0 && (
                      <span className="text-red-500 font-bold ml-1 text-[10px]">
                        ({d.delayed_projects_count} delayed)
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center text-muted-foreground">
                    {d.active_schemes_count}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <div className="w-12 bg-muted rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            d.target_achievement_pct >= 90
                              ? "bg-emerald-500"
                              : d.target_achievement_pct >= 75
                              ? "bg-primary"
                              : "bg-red-500"
                          }`}
                          style={{ width: `${d.target_achievement_pct}%` }}
                        />
                      </div>
                      <span className="font-bold text-foreground">
                        {d.target_achievement_pct.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-medium text-foreground">
                    ₹{d.budget_spend_cr.toFixed(1)} Cr
                  </td>
                  <td className="py-2.5 px-3 text-center text-muted-foreground">
                    {d.pending_tasks_count}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <StatusBadge status={d.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
