"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Plus,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Building2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { PublicIssueItem } from "@/types/mediaIntelligence";

interface PublicIssueRegisterTableProps {
  issues: PublicIssueItem[];
  total: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSelectIssue: (issueId: string) => void;
  onOpenCreateModal: () => void;
  onStatusChangeClick: (issue: PublicIssueItem) => void;
  onSearchChange: (search: string) => void;
  onStatusFilter: (status: string) => void;
  onSeverityFilter: (severity: string) => void;
  onDistrictFilter: (district: string) => void;
  selectedStatus?: string;
  selectedSeverity?: string;
  selectedDistrict?: string;
}

export const PublicIssueRegisterTable: React.FC<PublicIssueRegisterTableProps> = ({
  issues,
  total,
  currentPage,
  totalPages,
  onPageChange,
  onSelectIssue,
  onOpenCreateModal,
  onStatusChangeClick,
  onSearchChange,
  onStatusFilter,
  onSeverityFilter,
  onDistrictFilter,
  selectedStatus = "",
  selectedSeverity = "",
  selectedDistrict = "",
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchChange(searchQuery);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Newly Identified":
        return "text-blue-700 bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400";
      case "Under Review":
        return "text-indigo-700 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400";
      case "Verified":
        return "text-purple-700 bg-purple-50 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400";
      case "Monitoring":
        return "text-cyan-700 bg-cyan-50 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-400";
      case "Escalating":
        return "text-rose-700 bg-rose-50 border-rose-300 dark:bg-rose-950/60 dark:text-rose-400 font-bold";
      case "Response Required":
        return "text-amber-700 bg-amber-50 border-amber-300 dark:bg-amber-950/60 dark:text-amber-400 font-semibold";
      case "Response in Progress":
        return "text-orange-700 bg-orange-50 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400";
      case "Resolved":
        return "text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400";
      default:
        return "text-slate-700 bg-slate-50 border-slate-200";
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev.toUpperCase()) {
      case "CRITICAL":
        return "bg-red-500 text-white";
      case "HIGH":
        return "bg-orange-500 text-white";
      case "MODERATE":
        return "bg-amber-500 text-white";
      default:
        return "bg-emerald-500 text-white";
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-4">
      {/* 1. Toolbar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            Public Issues Register
            <span className="text-xs font-normal text-muted-foreground px-2 py-0.5 rounded-full bg-muted">
              {total} Issues Tracked
            </span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Administrative lifecycle, cross-module linkages, and response accountability
          </p>
        </div>
        <button
          onClick={onOpenCreateModal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium transition-colors self-end md:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Public Issue
        </button>
      </div>

      {/* 2. Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
        <form onSubmit={handleSearch} className="relative md:col-span-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search issue title, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </form>

        <select
          value={selectedStatus}
          onChange={(e) => onStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">All Lifecycle Statuses</option>
          <option value="Newly Identified">Newly Identified</option>
          <option value="Under Review">Under Review</option>
          <option value="Monitoring">Monitoring</option>
          <option value="Escalating">Escalating</option>
          <option value="Response Required">Response Required</option>
          <option value="Response in Progress">Response in Progress</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          value={selectedSeverity}
          onChange={(e) => onSeverityFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">All Severity Tiers</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MODERATE">Moderate</option>
          <option value="LOW">Low</option>
        </select>

        <select
          value={selectedDistrict}
          onChange={(e) => onDistrictFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">All Districts</option>
          <option value="PAT">Patna</option>
          <option value="PUR">Purnia</option>
          <option value="MUZ">Muzaffarpur</option>
          <option value="BHG">Bhagalpur</option>
          <option value="GAY">Gaya</option>
          <option value="NAL">Nalanda</option>
          <option value="ROH">Rohtas</option>
          <option value="WCH">Pashchim Champaran</option>
        </select>
      </div>

      {/* 3. Table */}
      <div className="overflow-x-auto rounded-lg border border-border/80">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/50 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
            <tr>
              <th className="p-3">Issue ID</th>
              <th className="p-3">Title & Origin</th>
              <th className="p-3">Location & Dept</th>
              <th className="p-3">Priority Score</th>
              <th className="p-3">Status</th>
              <th className="p-3">Response Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {issues.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-muted-foreground">
                  No public issues found matching the criteria.
                </td>
              </tr>
            ) : (
              issues.map((iss) => (
                <tr
                  key={iss.issue_id}
                  onClick={() => onSelectIssue(iss.issue_id)}
                  className="hover:bg-muted/40 cursor-pointer transition-colors"
                >
                  <td className="p-3 align-top whitespace-nowrap">
                    <span className="font-mono font-bold text-foreground">
                      {iss.issue_id}
                    </span>
                    {iss.is_emerging && (
                      <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-100 dark:bg-orange-950/60 px-1.5 py-0.5 rounded w-fit">
                        <Flame className="w-3 h-3 text-orange-500" />
                        Emerging
                      </div>
                    )}
                  </td>

                  <td className="p-3 align-top max-w-sm">
                    <h4 className="font-semibold text-foreground line-clamp-1 hover:text-primary transition-colors">
                      {iss.issue_title}
                    </h4>
                    <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                      {iss.issue_description}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                      <span>Category: {iss.issue_category}</span>
                      <span>•</span>
                      <span>Articles: {iss.articles_count}</span>
                    </div>
                  </td>

                  <td className="p-3 align-top whitespace-nowrap">
                    <div className="flex items-center gap-1 font-medium text-foreground">
                      <MapPin className="w-3 h-3 text-muted-foreground" />
                      {iss.district_name}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                      <Building2 className="w-3 h-3" />
                      {iss.department_name}
                    </div>
                  </td>

                  <td className="p-3 align-top whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${getSeverityBadge(
                          iss.severity
                        )}`}
                      >
                        {iss.severity}
                      </span>
                      <span className="font-bold text-foreground">
                        {iss.priority_score.toFixed(1)}
                      </span>
                    </div>
                    <div className="w-20 bg-muted rounded-full h-1.5 mt-1 overflow-hidden">
                      <div
                        className="bg-primary h-1.5 rounded-full"
                        style={{ width: `${Math.min(100, iss.priority_score)}%` }}
                      />
                    </div>
                  </td>

                  <td className="p-3 align-top whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusBadge(
                        iss.status
                      )}`}
                    >
                      {iss.status}
                    </span>
                  </td>

                  <td className="p-3 align-top whitespace-nowrap">
                    <span className="text-[11px] font-medium text-foreground">
                      {iss.response_status}
                    </span>
                  </td>

                  <td className="p-3 align-top text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStatusChangeClick(iss);
                      }}
                      className="px-2 py-1 rounded bg-secondary hover:bg-secondary/80 text-[11px] font-medium text-secondary-foreground transition-colors mr-1"
                    >
                      Update
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectIssue(iss.issue_id);
                      }}
                      className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground inline-block align-middle"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 4. Pagination */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="p-1.5 rounded border border-border disabled:opacity-40 hover:bg-muted"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="p-1.5 rounded border border-border disabled:opacity-40 hover:bg-muted"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
