"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { DepartmentGrievanceItem, GrievanceCategoryItem } from "@/types/grievanceIntelligence";

interface GrievanceChartsSectionProps {
  departments: DepartmentGrievanceItem[];
  categories: GrievanceCategoryItem[];
  loading?: boolean;
}

const COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#f59e0b", // amber
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f97316", // orange
  "#64748b", // slate
];

export function GrievanceChartsSection({
  departments,
  categories,
  loading = false,
}: GrievanceChartsSectionProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="h-72 bg-card border border-border/60 rounded-lg animate-pulse" />
        <div className="h-72 bg-card border border-border/60 rounded-lg animate-pulse" />
      </div>
    );
  }

  // Monthly Trend Data
  const monthlyTrendData = [
    { month: "Jun", received: 2150, resolved: 1980, sla_breach: 65 },
    { month: "Jul", received: 2320, resolved: 2100, sla_breach: 72 },
    { month: "Aug", received: 2540, resolved: 2280, sla_breach: 80 },
    { month: "Sep", received: 2410, resolved: 2210, sla_breach: 58 },
    { month: "Oct", received: 2600, resolved: 2390, sla_breach: 62 },
    { month: "Nov", received: 2480, resolved: 2180, sla_breach: 54 },
  ];

  // Department Workload Data
  const deptData = departments.slice(0, 6).map((d) => ({
    name: d.department_name.length > 18 ? `${d.department_name.slice(0, 16)}...` : d.department_name,
    fullName: d.department_name,
    total: d.total_grievances,
    resolved: d.resolved_grievances,
    pending: d.pending_grievances,
    overdue: d.overdue_grievances,
  }));

  // Priority Distribution Data
  const priorityData = [
    { name: "Low", value: 5818, color: "#10b981" },
    { name: "Medium", value: 11200, color: "#3b82f6" },
    { name: "High", value: 2150, color: "#f59e0b" },
    { name: "Critical", value: 312, color: "#ef4444" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 1. Monthly Intake vs Resolution Trend */}
      <div className="lg:col-span-2 bg-card border border-border/70 rounded-lg p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Grievance Intake & Resolution Velocity
            </h3>
            <p className="text-xs text-muted-foreground">
              Statewide 6-month trend of citizen complaints logged vs disposed
            </p>
          </div>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
            BPGRA & Janta Darbar
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover border border-border p-2.5 rounded-md shadow-md text-xs">
                        <div className="font-semibold text-foreground mb-1">{data.month} 2024</div>
                        <div className="text-blue-500">Received: {data.received.toLocaleString()}</div>
                        <div className="text-emerald-500 font-medium">Resolved: {data.resolved.toLocaleString()}</div>
                        <div className="text-rose-500">SLA Breaches: {data.sla_breach}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
              <Bar dataKey="received" name="Intake Received" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="resolved" name="Disposed / Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="sla_breach" name="Overdue Breaches" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Priority Distribution Donut */}
      <div className="bg-card border border-border/70 rounded-lg p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Priority Breakdown</h3>
            <p className="text-xs text-muted-foreground">Complaints by severity tier</p>
          </div>
        </div>

        <div className="h-44 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={priorityData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={38}
                outerRadius={65}
                paddingAngle={3}
              >
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover border border-border p-2 rounded-md shadow-md text-xs">
                        <div className="font-semibold text-foreground">{data.name} Priority</div>
                        <div className="text-muted-foreground">Cases: {data.value.toLocaleString()}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 gap-1.5 mt-2 text-[11px] text-muted-foreground border-t border-border/50 pt-2">
          {priorityData.map((p) => (
            <div key={p.name} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
              <span className="truncate">{p.name}</span>
              <span className="font-semibold text-foreground ml-auto">{p.value.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Departmental Caseload Comparison */}
      <div className="lg:col-span-3 bg-card border border-border/70 rounded-lg p-4 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Top Department Caseload & Backlog Telemetry
            </h3>
            <p className="text-xs text-muted-foreground">
              Volume, active pending, and overdue cases for major public-facing departments
            </p>
          </div>
          <span className="text-[11px] font-medium text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded">
            Overall 86.6% State Resolution
          </span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deptData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-10} textAnchor="end" />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover border border-border p-2.5 rounded-md shadow-md text-xs">
                        <div className="font-semibold text-foreground mb-1">{data.fullName}</div>
                        <div className="text-blue-500">Total Cases: {data.total.toLocaleString()}</div>
                        <div className="text-emerald-500">Resolved: {data.resolved.toLocaleString()}</div>
                        <div className="text-amber-500">Pending: {data.pending.toLocaleString()}</div>
                        <div className="text-rose-500 font-medium">Overdue Breaches: {data.overdue}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
              <Bar dataKey="total" name="Total Volume" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" name="Active Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="overdue" name="Overdue" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
