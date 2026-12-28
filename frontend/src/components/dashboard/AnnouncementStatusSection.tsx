"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  AnnouncementOverviewResponse,
  AnnouncementItem,
} from "@/types/dashboard";
import { DashboardSectionHeader } from "./DashboardSectionHeader";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileText,
  Building2,
  MapPin,
  Calendar,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend,
} from "recharts";

interface AnnouncementStatusSectionProps {
  data: AnnouncementOverviewResponse;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; badgeClass: string; bgClass: string; textClass: string }
> = {
  COMPLETED: {
    label: "Completed",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    bgClass: "bg-emerald-500",
    textClass: "text-emerald-700",
  },
  IN_PROGRESS: {
    label: "In Progress",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    bgClass: "bg-blue-500",
    textClass: "text-blue-700",
  },
  DELAYED: {
    label: "Delayed",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    bgClass: "bg-rose-500",
    textClass: "text-rose-700",
  },
  NOT_STARTED: {
    label: "Not Started",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    bgClass: "bg-slate-400",
    textClass: "text-slate-600",
  },
};

const PRIORITY_CONFIG: Record<string, { label: string; badgeClass: string }> = {
  CRITICAL: {
    label: "Critical",
    badgeClass: "bg-red-50 text-red-700 border-red-200 font-semibold",
  },
  HIGH: {
    label: "High",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  MEDIUM: {
    label: "Medium",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  LOW: {
    label: "Low",
    badgeClass: "bg-slate-50 text-slate-500 border-slate-200",
  },
};

const PIE_COLORS: Record<string, string> = {
  COMPLETED: "#10b981",
  IN_PROGRESS: "#2563eb",
  DELAYED: "#f43f5e",
  NOT_STARTED: "#94a3b8",
};

export const AnnouncementStatusSection: React.FC<AnnouncementStatusSectionProps> = ({
  data,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<AnnouncementItem | null>(null);
  const [sortField, setSortField] = useState<"deadline" | "progress" | "title">(
    "deadline"
  );
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Filter & Sort announcements
  const filteredAnnouncements = useMemo(() => {
    let list = [...(data.announcements || [])];

    if (statusFilter !== "ALL") {
      list = list.filter((a) => a.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (a) =>
          a.announcement_id.toLowerCase().includes(q) ||
          a.title.toLowerCase().includes(q) ||
          a.department.toLowerCase().includes(q) ||
          a.district_coverage.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      if (sortField === "progress") {
        return sortDirection === "asc"
          ? a.progress_pct - b.progress_pct
          : b.progress_pct - a.progress_pct;
      }
      if (sortField === "deadline") {
        return sortDirection === "asc"
          ? a.deadline.localeCompare(b.deadline)
          : b.deadline.localeCompare(a.deadline);
      }
      return sortDirection === "asc"
        ? a.title.localeCompare(b.title)
        : b.title.localeCompare(a.title);
    });

    return list;
  }, [data.announcements, statusFilter, searchQuery, sortField, sortDirection]);

  // Chart data from status distribution
  const chartData = useMemo(() => {
    return (data.status_distribution || []).map((item) => ({
      name: item.label,
      value: item.count,
      percentage: item.percentage,
      color: PIE_COLORS[item.status] || item.color || "#64748b",
      statusKey: item.status,
    }));
  }, [data.status_distribution]);

  const toggleSort = (field: "deadline" | "progress" | "title") => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6 mb-6">
      <DashboardSectionHeader
        title="Announcement Implementation & Directives Tracking"
        subtitle="Tracking executive announcements, cabinet directives, and commitments across Bihar departments"
        badge="CM Directives"
        badgeVariant="saffron"
        actionLabel="View All Announcements"
        actionHref="/announcements"
      />

      {/* Metric Highlights Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Total Directives
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {data.total_announcements}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">CM commitments</div>
        </div>

        <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 uppercase tracking-wide">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Completed
          </div>
          <div className="text-2xl font-bold text-emerald-800 mt-1">
            {data.completed_count}
          </div>
          <div className="text-xs text-emerald-700 mt-0.5">
            {data.completion_percentage}% of total
          </div>
        </div>

        <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-800 uppercase tracking-wide">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            In Progress
          </div>
          <div className="text-2xl font-bold text-blue-800 mt-1">
            {data.in_progress_count}
          </div>
          <div className="text-xs text-blue-700 mt-0.5">Active execution</div>
        </div>

        <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-lg">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800 uppercase tracking-wide">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            Delayed
          </div>
          <div className="text-2xl font-bold text-rose-800 mt-1">
            {data.delayed_count}
          </div>
          <div className="text-xs text-rose-700 mt-0.5">Exceeded target timeline</div>
        </div>

        <div className="p-3 bg-slate-100 border border-slate-200 rounded-lg">
          <div className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
            Completion Rate
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {data.completion_percentage}%
          </div>
          <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
            <div
              className="bg-emerald-500 h-1.5 rounded-full"
              style={{ width: `${Math.min(100, data.completion_percentage)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Distribution Chart + Controls & Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recharts Status Distribution Donut */}
        <div className="lg:col-span-4 bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Status Breakdown
          </h4>
          <p className="text-xs text-slate-500 mb-3">
            Distribution of {data.total_announcements} tracked announcements
          </p>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  formatter={(val: number, name: string) => [
                    `${val} announcements`,
                    name,
                  ]}
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    color: "#f8fafc",
                    borderRadius: "6px",
                    fontSize: "12px",
                    border: "none",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconSize={8}
                  wrapperStyle={{ fontSize: "11px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200 grid grid-cols-2 gap-2 text-xs">
            {chartData.map((entry) => (
              <div
                key={entry.name}
                className="flex items-center justify-between p-1.5 bg-white rounded border border-slate-100"
              >
                <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}
                </span>
                <span className="font-bold text-slate-800">
                  {entry.value} ({entry.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Search, Filter, and Announcements Table */}
        <div className="lg:col-span-8 flex flex-col">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by ID, title, department, or district..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-navy focus:border-navy text-slate-800 placeholder-slate-400"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Status:
              </span>
              {[
                { key: "ALL", label: "All" },
                { key: "COMPLETED", label: "Completed" },
                { key: "IN_PROGRESS", label: "In Progress" },
                { key: "DELAYED", label: "Delayed" },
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

          {/* Announcements Table */}
          <div className="border border-slate-200 rounded-lg overflow-hidden flex-1 bg-white">
            <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200 font-semibold z-10">
                  <tr>
                    <th className="py-2.5 px-3">ID & Title</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Coverage</th>
                    <th
                      className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                      onClick={() => toggleSort("deadline")}
                    >
                      <div className="flex items-center gap-1">
                        Deadline
                        {sortField === "deadline" &&
                          (sortDirection === "asc" ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          ))}
                      </div>
                    </th>
                    <th
                      className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                      onClick={() => toggleSort("progress")}
                    >
                      <div className="flex items-center gap-1">
                        Progress
                        {sortField === "progress" &&
                          (sortDirection === "asc" ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          ))}
                      </div>
                    </th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredAnnouncements.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No announcements found matching your filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredAnnouncements.map((ann) => {
                      const statusInfo =
                        STATUS_CONFIG[ann.status] || STATUS_CONFIG.NOT_STARTED;
                      const priorityInfo =
                        PRIORITY_CONFIG[ann.priority] || PRIORITY_CONFIG.MEDIUM;

                      return (
                        <tr
                          key={ann.announcement_id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="py-2.5 px-3 font-medium max-w-[220px]">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[10px] text-slate-400">
                                {ann.announcement_id}
                              </span>
                              <span
                                className={`text-[9px] px-1.5 py-0.2 rounded border ${priorityInfo.badgeClass}`}
                              >
                                {priorityInfo.label}
                              </span>
                            </div>
                            <div className="text-slate-900 font-semibold line-clamp-1 mt-0.5">
                              {ann.title}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 max-w-[140px] truncate">
                            {ann.department}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 max-w-[100px] truncate">
                            {ann.district_coverage}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {ann.deadline}
                          </td>
                          <td className="py-2.5 px-3 w-28">
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="font-semibold text-slate-800">
                                {ann.progress_pct}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5">
                              <div
                                className={`h-1.5 rounded-full ${statusInfo.bgClass}`}
                                style={{ width: `${ann.progress_pct}%` }}
                              />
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
                            <button
                              onClick={() => setSelectedAnnouncement(ann)}
                              className="text-navy hover:text-navy-light font-medium text-xs px-2 py-1 rounded hover:bg-slate-100 transition-colors"
                            >
                              Details
                            </button>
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
                Showing {filteredAnnouncements.length} of{" "}
                {data.total_announcements} announcements
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                [SIMULATED GOVERNANCE DATA]
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal / Drawer */}
      {selectedAnnouncement && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full border border-slate-200 overflow-hidden">
            <div className="bg-navy text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-saffron" />
                <span className="text-xs font-mono font-semibold tracking-wider text-slate-300">
                  {selectedAnnouncement.announcement_id}
                </span>
              </div>
              <button
                onClick={() => setSelectedAnnouncement(null)}
                className="text-slate-300 hover:text-white text-lg font-bold p-1 leading-none"
              >
                &times;
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {selectedAnnouncement.title}
                </h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold border ${
                      STATUS_CONFIG[selectedAnnouncement.status]?.badgeClass
                    }`}
                  >
                    {STATUS_CONFIG[selectedAnnouncement.status]?.label}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold border ${
                      PRIORITY_CONFIG[selectedAnnouncement.priority]?.badgeClass
                    }`}
                  >
                    Priority: {selectedAnnouncement.priority}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                <div>
                  <div className="text-slate-500 flex items-center gap-1 font-medium">
                    <Building2 className="w-3.5 h-3.5" /> Department
                  </div>
                  <div className="font-semibold text-slate-900 mt-0.5">
                    {selectedAnnouncement.department}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 flex items-center gap-1 font-medium">
                    <MapPin className="w-3.5 h-3.5" /> District Coverage
                  </div>
                  <div className="font-semibold text-slate-900 mt-0.5">
                    {selectedAnnouncement.district_coverage}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5" /> Target Deadline
                  </div>
                  <div className="font-semibold text-slate-900 mt-0.5 font-mono">
                    {selectedAnnouncement.deadline}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 font-medium">Nodal Officer</div>
                  <div className="font-semibold text-slate-900 mt-0.5">
                    {selectedAnnouncement.nodal_officer || "Department Head"}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 font-medium">
                    Execution Progress
                  </span>
                  <span className="font-bold text-slate-900">
                    {selectedAnnouncement.progress_pct}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      STATUS_CONFIG[selectedAnnouncement.status]?.bgClass
                    }`}
                    style={{
                      width: `${selectedAnnouncement.progress_pct}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Action Taken Summary
                </div>
                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded border border-slate-200 leading-relaxed">
                  {selectedAnnouncement.action_taken_summary}
                </p>
              </div>

              {selectedAnnouncement.budget_allocated_cr && (
                <div className="text-xs text-slate-600 flex justify-between p-2 bg-amber-50/60 rounded border border-amber-200/60">
                  <span className="font-medium text-amber-900">
                    Allocated Budget
                  </span>
                  <span className="font-bold text-amber-900 font-mono">
                    ₹{selectedAnnouncement.budget_allocated_cr} Cr
                  </span>
                </div>
              )}
            </div>

            <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex justify-end gap-2">
              <button
                onClick={() => setSelectedAnnouncement(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-100"
              >
                Close
              </button>
              <Link
                href="/announcements"
                className="px-3 py-1.5 text-xs font-medium text-white bg-navy rounded hover:bg-navy-light flex items-center gap-1.5"
              >
                Open in Announcements Module
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
