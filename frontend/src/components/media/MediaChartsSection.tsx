"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { TrendingUp, PieChart as PieIcon, Radio, BarChart3 } from "lucide-react";

interface MediaChartsSectionProps {
  analyticsData?: any;
}

export const MediaChartsSection: React.FC<MediaChartsSectionProps> = ({ analyticsData }) => {
  const coverageTrend = analyticsData?.coverage_trend || [
    { date: "18 Nov", articles: 42, issues: 3 },
    { date: "19 Nov", articles: 48, issues: 4 },
    { date: "20 Nov", articles: 55, issues: 5 },
    { date: "21 Nov", articles: 50, issues: 3 },
    { date: "22 Nov", articles: 62, issues: 6 },
    { date: "23 Nov", articles: 78, issues: 7 },
    { date: "24 Nov", articles: 94, issues: 8 },
  ];

  const severityData = analyticsData?.severity_distribution || [
    { name: "CRITICAL", value: 1, color: "#ef4444" },
    { name: "HIGH", value: 4, color: "#f97316" },
    { name: "MODERATE", value: 3, color: "#eab308" },
    { name: "LOW", value: 2, color: "#22c55e" },
  ];

  const sourceData = analyticsData?.source_type_distribution || [
    { type: "Newspaper", count: 1607 },
    { type: "Digital News", count: 735 },
    { type: "Government Media", count: 726 },
    { type: "News Agency", count: 185 },
    { type: "TV News", count: 142 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 1. 7-Day Article & Public Issue Ingestion Trend */}
      <div className="lg:col-span-2 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Media Intake & Public Issue Trend
              </h3>
              <p className="text-xs text-muted-foreground">
                7-day rolling intake volume and active issue synthesis
              </p>
            </div>
          </div>
          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-900">
            Intake Surge +20.5%
          </span>
        </div>
        <div className="h-64 mt-3">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={coverageTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="articleGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="issueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(15, 23, 42, 0.9)",
                  borderColor: "rgba(51, 65, 85, 0.5)",
                  borderRadius: "8px",
                  color: "#fff",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="articles"
                name="Monitored Articles"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#articleGrad)"
              />
              <Area
                type="monotone"
                dataKey="issues"
                name="Public Issues Flagged"
                stroke="#f97316"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#issueGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Issue Severity Distribution */}
      <div className="rounded-xl border border-border bg-card p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <PieIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Public Issue Severity
              </h3>
              <p className="text-xs text-muted-foreground">
                Breakdown by administrative urgency tier
              </p>
            </div>
          </div>
        </div>
        <div className="h-52 my-auto">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={severityData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
              >
                {severityData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(15, 23, 42, 0.9)",
                  borderRadius: "8px",
                  color: "#fff",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/50 text-xs">
          {severityData.map((s: any) => (
            <div key={s.name} className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="text-muted-foreground capitalize">{s.name.toLowerCase()}</span>
              </div>
              <span className="font-semibold text-foreground">{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
