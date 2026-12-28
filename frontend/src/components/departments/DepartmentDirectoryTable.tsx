"use client";

import React, { useState } from "react";
import {
  Building2,
  Search,
  Filter,
  Download,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Award,
  Layers,
  IndianRupee,
} from "lucide-react";
import { DepartmentOverviewItem } from "@/types/departmentIntelligence";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatCurrencyCr } from "@/lib/utils";

interface DepartmentDirectoryTableProps {
  departments: DepartmentOverviewItem[];
  totalCount: number;
  filteredCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectDepartment: (dept: DepartmentOverviewItem) => void;
  onExportCsv: () => void;
  loading?: boolean;
}

export function DepartmentDirectoryTable({
  departments,
  totalCount,
  filteredCount,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  selectedCategory,
  onSelectCategory,
  selectedStatus,
  onSelectStatus,
  searchQuery,
  onSearchChange,
  onSelectDepartment,
  onExportCsv,
  loading = false,
}: DepartmentDirectoryTableProps) {
  const [sortField, setSortField] = useState<string>("performance_score");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const categories = [
    { value: "ALL", label: "All Categories" },
    { value: "INFRASTRUCTURE", label: "Infrastructure" },
    { value: "SOCIAL_SECTOR", label: "Social Sector" },
    { value: "GOVERNANCE", label: "Governance" },
    { value: "AGRICULTURE", label: "Agriculture" },
    { value: "ECONOMIC", label: "Economic & Industry" },
  ];

  const statuses = [
    { value: "ALL", label: "All Statuses" },
    { value: "EXCELLENT", label: "Excellent" },
    { value: "ON_TRACK", label: "On Track" },
    { value: "NEEDS_ATTENTION", label: "Needs Attention" },
    { value: "CRITICAL_DELAY", label: "Critical Delay" },
  ];

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const sortedDepartments = [...departments].sort((a, b) => {
    let aVal = (a as any)[sortField];
    let bVal = (b as any)[sortField];
    if (typeof aVal === "string") {
      return sortDirection === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
  });

  return (
    <div className="bg-card border border-border/80 rounded-xl shadow-sm overflow-hidden">
      {/* Table Toolbar */}
      <div className="p-4 border-b border-border/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-muted/20">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-foreground">
              Government Department Directory
            </h3>
            <p className="text-xs text-muted-foreground">
              Showing {filteredCount} of {totalCount} administrative departments
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input */}
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search department, minister, code..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border/70 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => onSelectCategory(e.target.value)}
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
            value={selectedStatus}
            onChange={(e) => onSelectStatus(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-border/70 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {statuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          {/* CSV Export */}
          <button
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-border/70 bg-background hover:bg-muted text-foreground transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Table Component */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border/60 bg-muted/40 text-muted-foreground font-medium uppercase tracking-wider text-[11px]">
              <th
                onClick={() => handleSort("name")}
                className="py-3 px-3 cursor-pointer hover:text-foreground"
              >
                Department / Code
              </th>
              <th
                onClick={() => handleSort("category")}
                className="py-3 px-3 cursor-pointer hover:text-foreground"
              >
                Category
              </th>
              <th
                onClick={() => handleSort("performance_score")}
                className="py-3 px-3 cursor-pointer hover:text-foreground text-center"
              >
                Score / Grade
              </th>
              <th
                onClick={() => handleSort("budget_allocated_cr")}
                className="py-3 px-3 cursor-pointer hover:text-foreground text-right"
              >
                Budget Allocated
              </th>
              <th
                onClick={() => handleSort("utilization_percentage")}
                className="py-3 px-3 cursor-pointer hover:text-foreground text-center"
              >
                Utilization %
              </th>
              <th
                onClick={() => handleSort("active_projects_count")}
                className="py-3 px-3 cursor-pointer hover:text-foreground text-center"
              >
                Projects (Act/Del)
              </th>
              <th
                onClick={() => handleSort("active_cm_commitments_count")}
                className="py-3 px-3 cursor-pointer hover:text-foreground text-center"
              >
                CM Commitments
              </th>
              <th className="py-3 px-3 text-center">Status</th>
              <th className="py-3 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={9} className="py-4 px-3 bg-muted/10 h-10" />
                </tr>
              ))
            ) : sortedDepartments.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-muted-foreground">
                  No departments found matching the filter criteria.
                </td>
              </tr>
            ) : (
              sortedDepartments.map((dept) => {
                const isNeedsAttention =
                  dept.performance_status === "NEEDS_ATTENTION" ||
                  dept.performance_status === "CRITICAL_DELAY";

                return (
                  <tr
                    key={dept.code}
                    onClick={() => onSelectDepartment(dept)}
                    className="hover:bg-muted/40 cursor-pointer transition-colors group"
                  >
                    {/* Department Name & Code */}
                    <td className="py-3 px-3">
                      <div className="font-semibold text-foreground group-hover:text-primary transition-colors flex items-center gap-1.5">
                        <span>{dept.name}</span>
                        {dept.critical_alerts_count > 0 && (
                          <span
                            title={`${dept.critical_alerts_count} critical alerts`}
                            className="inline-flex items-center text-[10px] bg-red-500/10 text-red-500 px-1 rounded font-medium"
                          >
                            <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />
                            {dept.critical_alerts_count}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center gap-2 mt-0.5">
                        <span className="font-mono bg-muted px-1 rounded">
                          {dept.code}
                        </span>
                        <span>•</span>
                        <span>{dept.minister_in_charge || "N/A"}</span>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-3">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground">
                        {dept.category.replace(/_/g, " ")}
                      </span>
                    </td>

                    {/* Score / Grade */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="font-bold text-foreground">
                          {dept.performance_score.toFixed(1)}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-primary/10 text-primary">
                          {dept.performance_grade}
                        </span>
                      </div>
                    </td>

                    {/* Budget Allocated */}
                    <td className="py-3 px-3 text-right font-medium text-foreground">
                      ₹{dept.budget_allocated_cr.toLocaleString()} Cr
                    </td>

                    {/* Utilization % */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <div className="w-12 bg-muted rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              dept.utilization_percentage >= 80
                                ? "bg-emerald-500"
                                : dept.utilization_percentage >= 70
                                ? "bg-amber-500"
                                : "bg-red-500"
                            }`}
                            style={{ width: `${Math.min(100, dept.utilization_percentage)}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-muted-foreground">
                          {dept.utilization_percentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>

                    {/* Projects Act/Del */}
                    <td className="py-3 px-3 text-center">
                      <span className="font-medium text-foreground">
                        {dept.active_projects_count}
                      </span>
                      {dept.delayed_projects_count > 0 && (
                        <span className="text-red-500 font-semibold ml-1 text-[11px]">
                          ({dept.delayed_projects_count} delayed)
                        </span>
                      )}
                    </td>

                    {/* CM Commitments */}
                    <td className="py-3 px-3 text-center">
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 font-medium text-[11px]">
                        <Award className="w-3 h-3" />
                        <span>{dept.active_cm_commitments_count}</span>
                        {dept.overdue_cm_commitments_count > 0 && (
                          <span className="text-rose-600 font-bold">
                            ({dept.overdue_cm_commitments_count} overdue)
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3 text-center">
                      <StatusBadge status={dept.performance_status} />
                    </td>

                    {/* Action */}
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectDepartment(dept);
                        }}
                        className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="View Department Profile"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="p-3 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground bg-muted/10">
          <div>
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-2.5 py-1 rounded border border-border/60 hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx + 1}
                onClick={() => onPageChange(idx + 1)}
                className={`w-7 h-7 rounded text-xs font-medium transition-colors ${
                  currentPage === idx + 1
                    ? "bg-primary text-primary-foreground font-bold"
                    : "border border-border/60 hover:bg-muted"
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="px-2.5 py-1 rounded border border-border/60 hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
