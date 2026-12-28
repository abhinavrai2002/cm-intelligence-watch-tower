"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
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
} from "recharts";
import {
  TrendingUp,
  BarChart3,
  PieChart as PieChartIcon,
  Calendar,
  Layers,
  ArrowUpRight,
  Info,
} from "lucide-react";
import { FinancialAnalyticsResponse } from "@/types/financialIntelligence";

interface FinancialChartsSectionProps {
  analytics: FinancialAnalyticsResponse;
}

const TIER_COLORS: Record<string, string> = {
  "> 80% High Absorption": "#10b981",
  "60 - 80% On Track": "#3b82f6",
  "40 - 60% Moderate": "#f59e0b",
  "< 40% Low Absorption": "#ef4444",
};

export const FinancialChartsSection: React.FC<FinancialChartsSectionProps> = ({
  analytics,
}) => {
  const [chartMode, setChartMode] = useState<"monthly" | "quarterly" | "department" | "tiers">("monthly");

  const monthlyData = analytics.monthly_trend.map((m) => ({
    name: m.month,
    Released: m.released_cr,
    Expenditure: m.expenditure_cr,
    Target: m.target_cr,
  }));

  const quarterlyData = analytics.quarterly_trend.map((q) => ({
    name: q.quarter,
    Allocation: q.allocation_cr,
    Released: q.released_cr,
    Expenditure: q.expenditure_cr,
    UtilizationRate: q.utilization_pct,
  }));

  const deptData = analytics.department_spending.map((d) => ({
    name: d.department.length > 18 ? d.department.substring(0, 16) + "..." : d.department,
    Allocation: d.allocation_cr,
    Expenditure: d.expenditure_cr,
    Utilization: d.allocation_cr > 0 ? Math.round((d.expenditure_cr / d.allocation_cr) * 100) : 0,
  }));

  const pieData = analytics.utilization_distribution.map((d) => ({
    name: d.tier,
    value: d.count,
    color: TIER_COLORS[d.tier] || "#8b5cf6",
  }));

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header with Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Fiscal Velocity & Burn Rate Analytics
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real-time CFMS cash disbursement pacing, quarterly absorption benchmarks, and department utilization
          </p>
        </div>

        <div className="flex items-center bg-secondary/60 p-1 rounded-lg border border-border/60 self-start sm:self-auto">
          <button
            onClick={() => setChartMode("monthly")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              chartMode === "monthly"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Monthly Burn Rate
          </button>
          <button
            onClick={() => setChartMode("quarterly")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              chartMode === "quarterly"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Quarterly Trajectory
          </button>
          <button
            onClick={() => setChartMode("department")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              chartMode === "department"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Department Outlay
          </button>
          <button
            onClick={() => setChartMode("tiers")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              chartMode === "tiers"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Absorption Tiers
          </button>
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="h-[320px] w-full pt-2">
        {chartMode === "monthly" && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorExpenditure" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorReleased" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k Cr`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  borderColor: "#27272a",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(val: any) => [`₹${Number(val).toLocaleString("en-IN")} Cr`, ""]}
              />
              <Legend verticalAlign="top" height={36} />
              <Area
                type="monotone"
                dataKey="Released"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorReleased)"
                name="Funds Released (₹ Cr)"
              />
              <Area
                type="monotone"
                dataKey="Expenditure"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorExpenditure)"
                name="Expenditure (₹ Cr)"
              />
              <Area
                type="monotone"
                dataKey="Target"
                stroke="#eab308"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                fill="none"
                name="Target Baseline (₹ Cr)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {chartMode === "quarterly" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={quarterlyData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k Cr`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  borderColor: "#27272a",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(val: any, name: any) => [
                  name === "UtilizationRate"
                    ? `${Number(val).toFixed(1)}%`
                    : `₹${Number(val).toLocaleString("en-IN")} Cr`,
                  name,
                ]}
              />
              <Legend verticalAlign="top" height={36} />
              <Bar dataKey="Allocation" fill="#6366f1" radius={[4, 4, 0, 0]} name="Allocation (₹ Cr)" />
              <Bar dataKey="Released" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Released (₹ Cr)" />
              <Bar dataKey="Expenditure" fill="#10b981" radius={[4, 4, 0, 0]} name="Expenditure (₹ Cr)" />
            </BarChart>
          </ResponsiveContainer>
        )}

        {chartMode === "department" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deptData} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis
                type="number"
                stroke="#888888"
                fontSize={11}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k Cr`}
              />
              <YAxis dataKey="name" type="category" stroke="#888888" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  borderColor: "#27272a",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(val: any) => [`₹${Number(val).toLocaleString("en-IN")} Cr`, ""]}
              />
              <Legend verticalAlign="top" height={36} />
              <Bar dataKey="Allocation" fill="#64748b" radius={[0, 4, 4, 0]} name="Sanctioned Outlay" />
              <Bar dataKey="Expenditure" fill="#06b6d4" radius={[0, 4, 4, 0]} name="Utilized Expenditure" />
            </BarChart>
          </ResponsiveContainer>
        )}

        {chartMode === "tiers" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full items-center">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    borderColor: "#27272a",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(val: any) => [`${val} Entities`, "Count"]}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="space-y-3 px-4">
              <h4 className="text-sm font-semibold text-foreground">Absorption Tier Classification</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Distribution of 44 departments and state directorates categorized by year-to-date expenditure pacing against proportionate targets.
              </p>
              <div className="space-y-2 pt-2">
                {pieData.map((t) => (
                  <div key={t.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: t.color }} />
                      <span className="text-foreground">{t.name}</span>
                    </div>
                    <span className="font-mono font-medium text-muted-foreground">{t.value} Entities</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Insights footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/40 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-primary" />
          <span>Q3 Expenditure pacing stands at <strong className="text-foreground">63.7%</strong> vs 75% target milestone</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Active Release Window: Dec 2025
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            CFMS Gateway: Synchronized
          </span>
        </div>
      </div>
    </div>
  );
};
