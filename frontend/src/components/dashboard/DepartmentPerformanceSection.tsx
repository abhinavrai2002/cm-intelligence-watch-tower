"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  DepartmentPerformanceResponse,
  DepartmentPerformanceItem,
} from "@/types/dashboard";
import { DashboardSectionHeader } from "./DashboardSectionHeader";
import {
  Search,
  Filter,
  ArrowUpDown,
  Building2,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface DepartmentPerformanceSectionProps {
  data: DepartmentPerformanceResponse;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; badgeClass: string; rowBg: string }
> = {
  ON_TRACK: {
    label: "On Track",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rowBg: "hover:bg-emerald-50/20",
  },
  ATTENTION: {
    label: "Needs Attention",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    rowBg: "hover:bg-amber-50/20",
  },
  CRITICAL: {
    label: "Critical Concern",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    rowBg: "hover:bg-rose-50/20",
  },
};

export const DepartmentPerformanceSection: React.FC<
  DepartmentPerformanceSectionProps
> = ({ data }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sortField, setSortField] = useState<
    "completion" | "score" | "spend" | "delayed"
  >("score");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Filtering & sorting
  const filteredDepartments = useMemo(() => {
    let list = [...(data.departments || [])];

    if (statusFilter !== "ALL") {
      list = list.filter((dept) => dept.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (dept) =>
          dept.department_name.toLowerCase().includes(q) ||
          dept.department_code.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      let valA = 0;
      let valB = 0;
      if (sortField === "completion") {
        valA = a.completion_rate_pct;
        valB = b.completion_rate_pct;
      } else if (sortField === "score") {
        valA = a.performance_score;
        valB = b.performance_score;
      } else if (sortField === "spend") {
        valA = a.utilization_rate_pct;
        valB = b.utilization_rate_pct;
      } else if (sortField === "delayed") {
        valA = a.delayed_tasks;
        valB = b.delayed_tasks;
      }
      return sortOrder === "asc" ? valA - valB : valB - valA;
    });

    return list;
  }, [data.departments, statusFilter, searchQuery, sortField, sortOrder]);

  const toggleSort = (
    field: "completion" | "score" | "spend" | "delayed"
  ) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6 mb-6">
      <DashboardSectionHeader
        title="Departmental Performance & Initiative Delivery"
        subtitle="Comparative assessment of state departments across initiative completion, task delays, and budget utilization"
        badge="State Departments"
        badgeVariant="saffron"
        actionLabel="Departmental Intelligence"
        actionHref="/departments"
      />

      {/* High-level counters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide">
            Tracked Departments
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {data.total_departments}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Key secretariats</div>
        </div>

        <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg">
          <div className="text-xs text-blue-800 font-semibold uppercase tracking-wide">
            Avg Completion Rate
          </div>
          <div className="text-2xl font-bold text-blue-800 mt-1">
            {data.average_completion_rate_pct}%
          </div>
          <div className="text-xs text-blue-700 mt-0.5">Across active tasks</div>
        </div>

        <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg">
          <div className="text-xs text-emerald-800 font-semibold uppercase tracking-wide flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
            High Performing
          </div>
          <div className="text-2xl font-bold text-emerald-800 mt-1">
            {data.high_performing_count}
          </div>
          <div className="text-xs text-emerald-700 mt-0.5">Rating A+ / A</div>
        </div>

        <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg">
          <div className="text-xs text-amber-800 font-semibold uppercase tracking-wide flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            Attention Required
          </div>
          <div className="text-2xl font-bold text-amber-800 mt-1">
            {data.attention_required_count}
          </div>
          <div className="text-xs text-amber-700 mt-0.5">Behind schedule</div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search department by name or code (e.g. RWD, Education)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-navy focus:border-navy text-slate-800 placeholder-slate-400"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          {[
            { key: "ALL", label: "All Departments" },
            { key: "ON_TRACK", label: "On Track" },
            { key: "ATTENTION", label: "Needs Attention" },
          ].map((pill) => (
            <button
              key={pill.key}
              onClick={() => setStatusFilter(pill.key)}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors whitespace-nowrap ${
                statusFilter === pill.key
                  ? "bg-navy text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Departments Table */}
      <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200 font-semibold z-10">
              <tr>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Active Initiatives</th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                  onClick={() => toggleSort("completion")}
                >
                  <div className="flex items-center gap-1">
                    Completion %
                    {sortField === "completion" &&
                      (sortOrder === "asc" ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      ))}
                  </div>
                </th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                  onClick={() => toggleSort("delayed")}
                >
                  <div className="flex items-center gap-1">
                    Delayed Tasks
                    {sortField === "delayed" &&
                      (sortOrder === "asc" ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      ))}
                  </div>
                </th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                  onClick={() => toggleSort("spend")}
                >
                  <div className="flex items-center gap-1">
                    Budget Spend
                    {sortField === "spend" &&
                      (sortOrder === "asc" ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      ))}
                  </div>
                </th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                  onClick={() => toggleSort("score")}
                >
                  <div className="flex items-center gap-1">
                    Score
                    {sortField === "score" &&
                      (sortOrder === "asc" ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      ))}
                  </div>
                </th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredDepartments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No departments match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredDepartments.map((dept) => {
                  const statusInfo =
                    STATUS_CONFIG[dept.status] || STATUS_CONFIG.ATTENTION;

                  return (
                    <tr
                      key={dept.department_code}
                      className={`transition-colors ${statusInfo.rowBg}`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <div>
                            <div className="font-semibold text-slate-900">
                              {dept.department_name}
                            </div>
                            <div className="text-[10px] font-mono text-slate-400">
                              {dept.department_code}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        {dept.active_initiatives}
                      </td>
                      <td className="py-2.5 px-3 w-32">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-bold text-slate-800">
                            {dept.completion_rate_pct}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
                              dept.completion_rate_pct >= 80
                                ? "bg-emerald-600"
                                : dept.completion_rate_pct >= 65
                                ? "bg-blue-600"
                                : "bg-amber-500"
                            }`}
                            style={{ width: `${dept.completion_rate_pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        {dept.delayed_tasks > 0 ? (
                          <span className="font-bold text-rose-600">
                            {dept.delayed_tasks}
                          </span>
                        ) : (
                          <span className="text-slate-400">0</span>
                        )}
                        <span className="text-[10px] text-slate-400 ml-1">
                          / {dept.pending_tasks + dept.delayed_tasks}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-mono text-[11px] font-medium text-slate-800">
                          {dept.utilization_rate_pct}%
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          ₹{dept.budget_utilized_cr} / ₹{dept.budget_allocated_cr} Cr
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-baseline gap-1">
                          <span className="font-bold text-slate-900 text-sm">
                            {dept.performance_score}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500">
                            ({dept.performance_grade})
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${statusInfo.badgeClass}`}
                        >
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <Link
                          href={`/departments`}
                          className="inline-flex items-center gap-1 text-navy hover:text-navy-light font-medium text-xs px-2 py-1 rounded hover:bg-slate-100 transition-colors"
                        >
                          Inspect
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="py-2 px-3 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
          <span>
            Showing {filteredDepartments.length} of {data.total_departments}{" "}
            departments
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            [SIMULATED PERFORMANCE BENCHMARKS]
          </span>
        </div>
      </div>
    </div>
  );
};
