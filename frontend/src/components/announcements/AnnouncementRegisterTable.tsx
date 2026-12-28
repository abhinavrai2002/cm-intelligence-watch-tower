"use client";

import React, { useState } from "react";
import {
  AnnouncementItem,
  CategoryItem,
  AnnouncementStatus,
  AnnouncementPriority,
  RiskLevel,
} from "@/types/announcement";
import {
  Search,
  Filter,
  Download,
  Eye,
  PlusCircle,
  FileCheck2,
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle2,
  AlertOctagon,
  Building,
  User,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  HelpCircle,
  FileText,
} from "lucide-react";

interface AnnouncementRegisterTableProps {
  announcements: AnnouncementItem[];
  categories: CategoryItem[];
  departments?: { department_code?: string; department_name?: string; code?: string; name?: string }[];
  total: number;
  filtered: number;
  page: number;
  pageSize: number;
  totalPages: number;
  isLoading?: boolean;
  searchQuery: string;
  selectedCategory: string;
  selectedStatus: string;
  selectedDepartment: string;
  selectedPriority: string;
  selectedRisk: string;
  onSearchChange: (q: string) => void;
  onCategoryChange: (cat: string) => void;
  onStatusChange: (status: string) => void;
  onDepartmentChange: (dept: string) => void;
  onPriorityChange: (prio: string) => void;
  onRiskChange: (risk: string) => void;
  onPageChange: (p: number) => void;
  onSelectAnnouncement: (announcement: AnnouncementItem) => void;
  onOpenProgressModal: (announcement: AnnouncementItem) => void;
  onOpenEvidenceModal: (announcement: AnnouncementItem) => void;
  onExportCsv: () => void;
  onResetFilters: () => void;
}

export const AnnouncementRegisterTable: React.FC<AnnouncementRegisterTableProps> = ({
  announcements,
  categories,
  departments = [],
  total,
  filtered,
  page,
  pageSize,
  totalPages,
  isLoading,
  searchQuery,
  selectedCategory,
  selectedStatus,
  selectedDepartment,
  selectedPriority,
  selectedRisk,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onDepartmentChange,
  onPriorityChange,
  onRiskChange,
  onPageChange,
  onSelectAnnouncement,
  onOpenProgressModal,
  onOpenEvidenceModal,
  onExportCsv,
  onResetFilters,
}) => {
  const getStatusBadge = (status: AnnouncementStatus, isVerifiedCompletion: boolean) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Completed {isVerifiedCompletion && "✓"}
          </span>
        );
      case "IN_PROGRESS":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <Clock className="w-3 h-3 text-blue-600" />
            In Progress
          </span>
        );
      case "AWAITING_REVIEW":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-purple-800 border border-purple-200">
            <FileCheck2 className="w-3 h-3 text-purple-600" />
            Awaiting Review
          </span>
        );
      case "DELAYED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-800 border border-red-200">
            <AlertOctagon className="w-3 h-3 text-red-600" />
            Delayed
          </span>
        );
      case "NOT_STARTED":
      case "IDENTIFIED":
      case "ASSIGNED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" />
            {status}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-800">
            {status}
          </span>
        );
    }
  };

  const getPriorityBadge = (priority: AnnouncementPriority) => {
    switch (priority) {
      case "CRITICAL":
        return (
          <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-rose-100 text-rose-800 border border-rose-200">
            CRITICAL
          </span>
        );
      case "HIGH":
        return (
          <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-amber-800 border border-amber-200">
            HIGH
          </span>
        );
      case "MEDIUM":
        return (
          <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-blue-50 text-blue-700 border border-blue-200">
            MEDIUM
          </span>
        );
      case "LOW":
        return (
          <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-600">
            LOW
          </span>
        );
    }
  };

  const getRiskBadge = (risk: RiskLevel) => {
    switch (risk) {
      case "CRITICAL":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white animate-pulse">
            <ShieldAlert className="w-3 h-3" />
            CRITICAL
          </span>
        );
      case "HIGH":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-200">
            <AlertTriangle className="w-3 h-3 text-orange-600" />
            HIGH
          </span>
        );
      case "MEDIUM":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
            MEDIUM
          </span>
        );
      case "LOW":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700">
            LOW
          </span>
        );
    }
  };

  const hasActiveFilters =
    searchQuery ||
    selectedCategory !== "ALL" ||
    selectedStatus !== "ALL" ||
    selectedDepartment !== "ALL" ||
    selectedPriority !== "ALL" ||
    selectedRisk !== "ALL";

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Table Header & Controls Bar */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-base">
                CM Announcement & Commitment Register
              </h3>
              <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-200 text-slate-800 rounded-full">
                {filtered} of {total} Records
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Filterable ledger of public declarations, departmental assignments, and verified milestone progress.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
              title="Export Current Register to CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
          {/* Search */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search announcement, officer, ID..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy"
            />
          </div>

          {/* Department Filter (All 44 Bihar Departments) */}
          <div>
            <select
              value={selectedDepartment}
              onChange={(e) => onDepartmentChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy text-slate-700"
            >
              <option value="ALL">All Departments (44 Depts)</option>
              {departments.map((d) => {
                const code = d.department_code || d.code || "";
                const name = d.department_name || d.name || code;
                return (
                  <option key={code} value={code}>
                    {name}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy text-slate-700"
            >
              <option value="ALL">All 18 Categories</option>
              {categories.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => onStatusChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="AWAITING_REVIEW">Awaiting Review</option>
              <option value="DELAYED">Delayed / Overdue</option>
              <option value="NOT_STARTED">Not Started</option>
              <option value="IDENTIFIED">Identified</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={selectedPriority}
              onChange={(e) => onPriorityChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy text-slate-700"
            >
              <option value="ALL">All Priorities</option>
              <option value="CRITICAL">Critical Priority</option>
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="LOW">Low Priority</option>
            </select>
          </div>

          {/* Risk Filter */}
          <div>
            <select
              value={selectedRisk}
              onChange={(e) => onRiskChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy text-slate-700"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="CRITICAL">Critical Risk</option>
              <option value="HIGH">High Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="LOW">Low Risk</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
            <span>Filtering applied ({filtered} results found)</span>
            <button
              onClick={onResetFilters}
              className="text-xs text-navy font-semibold hover:underline"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3">ID & Priority</th>
              <th className="py-2.5 px-3 min-w-[220px]">Commitment & Source</th>
              <th className="py-2.5 px-3 min-w-[150px]">Department & Officer</th>
              <th className="py-2.5 px-3 min-w-[120px]">District & Scope</th>
              <th className="py-2.5 px-3 min-w-[120px]">Target Deadline</th>
              <th className="py-2.5 px-3 min-w-[130px]">Progress</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Risk</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-400">
                  <div className="inline-flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                    <span>Loading announcement registry...</span>
                  </div>
                </td>
              </tr>
            ) : announcements.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-500">
                  <p className="font-semibold text-slate-700">No matching commitments found</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Try adjusting your search keywords or filter criteria.
                  </p>
                  <button
                    onClick={onResetFilters}
                    className="mt-3 px-3 py-1.5 text-xs font-semibold text-navy border border-navy/30 rounded-lg hover:bg-navy/5"
                  >
                    Clear Filters
                  </button>
                </td>
              </tr>
            ) : (
              announcements.map((a) => (
                <tr
                  key={a.announcement_id}
                  className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                  onClick={() => onSelectAnnouncement(a)}
                >
                  {/* ID & Priority */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <div className="font-mono text-slate-900 font-bold text-[11px]">
                      {a.announcement_id}
                    </div>
                    <div className="mt-1">{getPriorityBadge(a.priority)}</div>
                    {a.auto_ingested && (
                      <div className="mt-1.5">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          ऑटो-सिंक्ड (LIVE)
                        </span>
                      </div>
                    )}
                  </td>

                  {/* Title & Source */}
                  <td className="py-3 px-3 align-top">
                    <div className="font-bold text-slate-900 text-xs group-hover:text-navy transition-colors line-clamp-2">
                      {a.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                      <span className="font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                        {a.category.replace(/_/g, " ")}
                      </span>
                      <span>•</span>
                      {a.source_url ? (
                        <a
                          href={a.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="truncate max-w-[180px] text-blue-600 hover:text-blue-800 hover:underline font-medium inline-flex items-center gap-0.5"
                          title={`${a.source_name} - Open Source Gazette / Link`}
                        >
                          <span>{a.source_name}</span>
                          <span className="text-[9px]">↗</span>
                        </a>
                      ) : (
                        <span className="truncate max-w-[150px]" title={a.source_name}>
                          {a.source_name}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Department & Officer */}
                  <td className="py-3 px-3 align-top">
                    <div className="font-semibold text-slate-800 text-[11px] flex items-center gap-1">
                      <Building className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate max-w-[140px]" title={a.department}>
                        {a.department}
                      </span>
                    </div>
                    {a.responsible_officer ? (
                      <div className="mt-1 text-[10px] text-slate-500 flex items-center gap-1 truncate max-w-[140px]" title={`${a.responsible_officer} (${a.responsible_designation || ""})`}>
                        <User className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{a.responsible_officer}</span>
                      </div>
                    ) : (
                      <div className="mt-1 text-[10px] text-amber-600 italic">
                        Unassigned
                      </div>
                    )}
                  </td>

                  {/* District & Scope */}
                  <td className="py-3 px-3 align-top">
                    <div className="font-semibold text-slate-800 text-[11px]">
                      {a.district}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {a.division ? `${a.division} Div.` : "Statewide"}
                    </div>
                  </td>

                  {/* Target Deadline */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <div className="font-mono text-slate-700 text-[11px]">
                      {a.deadline}
                    </div>
                    <div className="mt-1">
                      {a.status === "COMPLETED" ? (
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                          Delivered
                        </span>
                      ) : a.days_overdue && a.days_overdue > 0 ? (
                        <span className="text-[10px] font-bold text-red-700 bg-red-100 px-1.5 py-0.5 rounded">
                          +{a.days_overdue}d overdue
                        </span>
                      ) : a.days_remaining !== undefined && a.days_remaining !== null ? (
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                          a.days_remaining <= 30
                            ? "bg-orange-100 text-orange-800"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {a.days_remaining}d left
                        </span>
                      ) : null}
                    </div>
                  </td>

                  {/* Progress % */}
                  <td className="py-3 px-3 align-top">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-800 mb-1">
                      <span>{a.progress_pct}%</span>
                      {a.estimated_budget_cr ? (
                        <span className="text-[9px] text-slate-400 font-normal">
                          ₹{a.estimated_budget_cr} Cr
                        </span>
                      ) : null}
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          a.progress_pct === 100
                            ? "bg-emerald-500"
                            : a.progress_pct >= 60
                            ? "bg-blue-600"
                            : a.progress_pct >= 30
                            ? "bg-amber-500"
                            : "bg-rose-500"
                        }`}
                        style={{ width: `${a.progress_pct}%` }}
                      />
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    {getStatusBadge(a.status, a.is_verified_completion)}
                  </td>

                  {/* Risk */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    {getRiskBadge(a.risk_level)}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-3 align-top text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onSelectAnnouncement(a)}
                        title="View Full Profile & Timeline"
                        className="p-1 rounded text-slate-600 hover:text-navy hover:bg-slate-100 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onOpenProgressModal(a)}
                        title="Submit Progress Milestone"
                        className="p-1 rounded text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onOpenEvidenceModal(a)}
                        title="Attach Verification Evidence"
                        className="p-1 rounded text-slate-600 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div>
          Showing page <span className="font-bold text-slate-900">{page}</span> of{" "}
          <span className="font-bold text-slate-900">{totalPages}</span> (
          {filtered} total matching announcements)
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-slate-300 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>
          <div className="flex items-center gap-1 px-2">
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => onPageChange(p)}
                  className={`w-6 h-6 rounded text-xs font-semibold flex items-center justify-center transition-colors ${
                    p === page
                      ? "bg-navy text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-slate-300 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
