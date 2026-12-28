"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import {
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  AlertTriangle,
  Layers,
} from "lucide-react";
import { DirectiveAnalyticsResponse } from "@/types/cmDirectives";
import { SectionCard } from "@/components/shared/SectionCard";

interface DirectiveChartsSectionProps {
  analytics: DirectiveAnalyticsResponse;
}

export const DirectiveChartsSection: React.FC<DirectiveChartsSectionProps> = ({ analytics }) => {
  const [activeTab, setActiveTab] = useState<"trends" | "departments" | "priority" | "escalations">("trends");

  return (
    <SectionCard
      title="Executive Directives Analytics & Compliance Intelligence"
      description="Multi-dimensional execution velocity, departmental accountability, priority spread, and escalation analysis"
      action={
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-xs">
          <button
            onClick={() => setActiveTab("trends")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === "trends"
                ? "bg-white dark:bg-slate-700 text-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            Completion Velocity
          </button>
          <button
            onClick={() => setActiveTab("departments")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === "departments"
                ? "bg-white dark:bg-slate-700 text-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Dept Compliance
          </button>
          <button
            onClick={() => setActiveTab("priority")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === "priority"
                ? "bg-white dark:bg-slate-700 text-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <PieIcon className="h-3.5 w-3.5" />
            Priority Spread
          </button>
          <button
            onClick={() => setActiveTab("escalations")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === "escalations"
                ? "bg-white dark:bg-slate-700 text-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
            Escalation Matrix
          </button>
        </div>
      }
    >
      <div className="mt-4">
        {/* 1. Completion Velocity Tab */}
        {activeTab === "trends" && (
          <div className="space-y-3">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.completion_trends} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.95)",
                      borderRadius: "8px",
                      border: "none",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
                  <Bar dataKey="target" name="Target Directives" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" name="Fully Verified & Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="escalated" name="Escalated to CS / CM" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-xs text-muted-foreground text-center">
              Historical monthly velocity tracks directive intake, verification sign-offs, and critical escalations.
            </div>
          </div>
        )}

        {/* 2. Department Compliance Tab */}
        {activeTab === "departments" && (
          <div className="space-y-3">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.department_performance}
                  layout="vertical"
                  margin={{ top: 10, right: 30, left: 40, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="department" type="category" tick={{ fontSize: 11 }} width={140} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.95)",
                      borderRadius: "8px",
                      border: "none",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                    formatter={(val: any, name: string) => [
                      name === "compliance_rate" ? `${val}%` : val,
                      name === "compliance_rate"
                        ? "Compliance Score"
                        : name === "completed"
                        ? "Completed Mandates"
                        : "Total Mandates",
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="total" name="Total Mandates" fill="#cbd5e1" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="completed" name="Completed" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
              {analytics.department_performance.map((dept, i) => (
                <div key={i} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center">
                  <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate">
                    {dept.department}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {dept.compliance_rate}%
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {dept.completed}/{dept.total} closed
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Priority Spread Tab */}
        {activeTab === "priority" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.priority_distribution}
                    dataKey="count"
                    nameKey="priority"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={4}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {analytics.priority_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.95)",
                      borderRadius: "8px",
                      border: "none",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Priority Breakdown & SLA Thresholds
              </h4>
              {analytics.priority_distribution.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs font-semibold">{item.priority}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground font-mono">
                      {item.priority === "CRITICAL"
                        ? "SLA 15d"
                        : item.priority === "HIGH"
                        ? "SLA 30d"
                        : item.priority === "MEDIUM"
                        ? "SLA 60d"
                        : "SLA 90d"}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {item.count} Mandates
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Escalation Matrix Tab */}
        {activeTab === "escalations" && (
          <div className="space-y-3">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.escalation_trend} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.95)",
                      borderRadius: "8px",
                      border: "none",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="level_1" name="Level 1: Dept Head Review" fill="#fbbf24" stackId="a" />
                  <Bar dataKey="level_2" name="Level 2: Chief Secretary Review" fill="#f97316" stackId="a" />
                  <Bar dataKey="level_3" name="Level 3: CM Secretariat Review" fill="#ef4444" stackId="a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-xs text-muted-foreground text-center">
              Multi-tiered administrative escalation triggers: Level 1 (SLA &gt; 80%), Level 2 (Deadline Exceeded), Level 3 (CM Review Escalation).
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  );
};
