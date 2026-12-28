"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  GrievanceOverviewResponse,
  RecentGrievanceCase,
} from "@/types/dashboard";
import { DashboardSectionHeader } from "./DashboardSectionHeader";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  AlertCircle,
  ShieldAlert,
  ArrowRight,
  Filter,
  Building2,
  MapPin,
  Calendar,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface GrievanceOverviewSectionProps {
  data: GrievanceOverviewResponse;
}

const STATUS_BADGES: Record<
  string,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  RESOLVED: {
    label: "Resolved",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  PENDING: {
    label: "Pending",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Clock,
  },
  ESCALATED: {
    label: "Escalated to Secy",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200 font-medium",
    icon: AlertTriangle,
  },
  SLA_OVERDUE: {
    label: "SLA Overdue",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200 font-bold",
    icon: AlertCircle,
  },
};

const PRIORITY_BADGES: Record<string, { label: string; badgeClass: string }> = {
  CRITICAL: {
    label: "Critical",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
  HIGH: {
    label: "High",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  MEDIUM: {
    label: "Medium",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export const GrievanceOverviewSection: React.FC<
  GrievanceOverviewSectionProps
> = ({ data }) => {
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  const filteredCases = (data.recent_cases || []).filter((c) => {
    if (filterStatus === "ALL") return true;
    return c.status === filterStatus;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6 mb-6">
      <DashboardSectionHeader
        title="Public Grievances & Citizen Redressal (CPGRAMS / Bihar Lok Shikayat)"
        subtitle="Citizen grievance resolution speed, SLA compliance monitoring, and escalation bottlenecks"
        badge="Citizen Redressal"
        badgeVariant="saffron"
        actionLabel="Grievance Intelligence"
        actionHref="/grievances"
      />

      {/* High-Level Counter Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide">
            Total Grievances
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {data.total_grievances.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Year to date</div>
        </div>

        <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg">
          <div className="flex items-center gap-1 text-xs text-emerald-800 font-semibold uppercase tracking-wide">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Resolved
          </div>
          <div className="text-2xl font-bold text-emerald-800 mt-1">
            {data.resolved_grievances.toLocaleString()}
          </div>
          <div className="text-xs text-emerald-700 mt-0.5">
            {data.resolution_rate_pct}% resolved
          </div>
        </div>

        <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-1 text-xs text-blue-800 font-semibold uppercase tracking-wide">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            Pending
          </div>
          <div className="text-2xl font-bold text-blue-800 mt-1">
            {data.pending_grievances.toLocaleString()}
          </div>
          <div className="text-xs text-blue-700 mt-0.5">Within SLA window</div>
        </div>

        <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg">
          <div className="flex items-center gap-1 text-xs text-amber-800 font-semibold uppercase tracking-wide">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            Escalated
          </div>
          <div className="text-2xl font-bold text-amber-800 mt-1">
            {data.escalated_grievances.toLocaleString()}
          </div>
          <div className="text-xs text-amber-700 mt-0.5">Appeals at Secy level</div>
        </div>

        <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-lg">
          <div className="flex items-center gap-1 text-xs text-rose-800 font-semibold uppercase tracking-wide">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            SLA Overdue
          </div>
          <div className="text-2xl font-bold text-rose-800 mt-1">
            {data.sla_overdue_grievances.toLocaleString()}
          </div>
          <div className="text-xs text-rose-700 mt-0.5">Requires intervention</div>
        </div>

        <div className="p-3 bg-slate-100 border border-slate-200 rounded-lg">
          <div className="text-xs text-slate-600 font-semibold uppercase tracking-wide">
            Avg Resolution
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {data.average_resolution_days}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Calendar days</div>
        </div>
      </div>

      {/* Main Grid: Visual Breakdowns + Sanitized Cases List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recharts Bar Chart Breakdown */}
        <div className="lg:col-span-5 bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Resolution Distribution & Priorities
              </h4>
              <span className="text-[10px] text-slate-500 font-mono">
                {data.resolution_rate_pct}% State Rate
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Case breakdown by resolution pipeline status
            </p>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.status_breakdown || []}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 40, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} />
                  <YAxis
                    type="category"
                    dataKey="status"
                    tick={{ fontSize: 10, fill: "#334155" }}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      color: "#f8fafc",
                      borderRadius: "6px",
                      fontSize: "12px",
                      border: "none",
                    }}
                    formatter={(val: number) => [`${val.toLocaleString()} cases`]}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {(data.status_breakdown || []).map((entry, index) => (
                      <Cell key={`bar-${index}`} fill={entry.color || "#3b82f6"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Priority Distribution Chips */}
            <div className="mt-4 pt-3 border-t border-slate-200">
              <div className="text-[11px] font-semibold text-slate-600 mb-2 uppercase tracking-wide">
                Volume by Priority Classification
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(data.priority_breakdown || []).map((p) => (
                  <div
                    key={p.priority}
                    className="p-2 bg-white rounded border border-slate-200 text-center"
                  >
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">
                      {p.priority}
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      {p.count.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {p.percentage}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-2 text-[10px] text-slate-400 flex items-center justify-between font-mono">
            <span>NO PERSONAL CITIZEN DATA EXPOSED</span>
            <span>PRIVACY COMPLIANT</span>
          </div>
        </div>

        {/* Right: Sanitized Recent Grievances Feed */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Recent Sanitized Grievance Inflow
            </h4>
            {/* Filter Pills */}
            <div className="flex items-center gap-1">
              {[
                { key: "ALL", label: "All" },
                { key: "SLA_OVERDUE", label: "Overdue" },
                { key: "ESCALATED", label: "Escalated" },
                { key: "PENDING", label: "Pending" },
              ].map((pill) => (
                <button
                  key={pill.key}
                  onClick={() => setFilterStatus(pill.key)}
                  className={`px-2 py-0.5 text-[11px] rounded font-medium transition-colors ${
                    filterStatus === pill.key
                      ? "bg-navy text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden flex-1 bg-white">
            <div className="divide-y divide-slate-100 max-h-[350px] overflow-y-auto">
              {filteredCases.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No grievances match this filter.
                </div>
              ) : (
                filteredCases.map((item) => {
                  const statusInfo =
                    STATUS_BADGES[item.status] || STATUS_BADGES.PENDING;
                  const priorityInfo =
                    PRIORITY_BADGES[item.priority] || PRIORITY_BADGES.MEDIUM;
                  const StatusIcon = statusInfo.icon;

                  return (
                    <div
                      key={item.case_id}
                      className="p-3 hover:bg-slate-50/80 transition-colors text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {item.case_id}
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded border font-semibold ${priorityInfo.badgeClass}`}
                          >
                            {priorityInfo.label}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {item.category}
                          </span>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded border whitespace-nowrap ${statusInfo.badgeClass}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {statusInfo.label}
                        </span>
                      </div>

                      <div className="text-slate-900 font-medium mt-1">
                        {item.subject}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          {item.department}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {item.district}
                        </span>
                        <span className="flex items-center gap-1 font-mono text-[10px]">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          Registered: {item.registered_date}
                        </span>
                        <span className="text-slate-400">
                          Open:{" "}
                          <strong className="text-slate-700">
                            {item.days_open} days
                          </strong>
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">
                Showing {filteredCases.length} prioritized grievances
              </span>
              <Link
                href="/grievances"
                className="text-navy hover:text-navy-light font-semibold inline-flex items-center gap-1"
              >
                Access Full Grievance Redressal Portal
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
