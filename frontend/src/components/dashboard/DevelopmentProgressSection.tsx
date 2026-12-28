"use client";

import React, { useState } from "react";
import {
  DevelopmentProgressResponse,
  DevelopmentSectorIndicator,
} from "@/types/dashboard";
import { DashboardSectionHeader } from "./DashboardSectionHeader";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle,
  AlertCircle,
  Activity,
  Layers,
  ArrowUpRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface DevelopmentProgressSectionProps {
  data: DevelopmentProgressResponse;
}

const TREND_CONFIG: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }>; colorClass: string; bgClass: string }
> = {
  ACCELERATING: {
    label: "Accelerating",
    icon: TrendingUp,
    colorClass: "text-emerald-700",
    bgClass: "bg-emerald-50 border-emerald-200",
  },
  ON_TRACK: {
    label: "On Track",
    icon: Minus,
    colorClass: "text-blue-700",
    bgClass: "bg-blue-50 border-blue-200",
  },
  SLOWING: {
    label: "Slowing",
    icon: TrendingDown,
    colorClass: "text-amber-700",
    bgClass: "bg-amber-50 border-amber-200",
  },
};

export const DevelopmentProgressSection: React.FC<DevelopmentProgressSectionProps> = ({
  data,
}) => {
  const [selectedSector, setSelectedSector] = useState<DevelopmentSectorIndicator | null>(
    data.sectors?.[0] || null
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6 mb-6">
      <DashboardSectionHeader
        title="State Development Progress & Sector Indicators"
        subtitle="Multi-sector execution tracking, scheme delivery, infrastructure milestones, and trajectory analysis"
        badge="Sector Performance"
        badgeVariant="navy"
        actionLabel="Explore Projects"
        actionHref="/projects"
      />

      {/* Overview Top Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-slate-900 text-white rounded-xl">
          <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
            Composite Development Score
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold tracking-tight text-white">
              {data.overall_development_score}
            </span>
            <span className="text-xs text-slate-300 font-mono">/ 100</span>
          </div>
          <div className="text-xs text-slate-300 mt-2 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-saffron" />
            <span>Velocity: {data.state_execution_velocity}</span>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
            Tracked Priority Sectors
          </div>
          <div className="text-3xl font-bold text-slate-900 mt-2">
            {data.sectors?.length || 0}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            Key state departments & schemes
          </div>
        </div>

        <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl">
          <div className="text-xs uppercase tracking-wider text-emerald-800 font-semibold">
            Sectors On Target
          </div>
          <div className="text-3xl font-bold text-emerald-800 mt-2">
            {
              data.sectors?.filter(
                (s) => s.overall_progress_pct >= s.target_pct
              ).length || 0
            }
          </div>
          <div className="text-xs text-emerald-700 mt-2 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> Meeting or exceeding timeline
          </div>
        </div>

        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl">
          <div className="text-xs uppercase tracking-wider text-amber-800 font-semibold">
            Attention Required
          </div>
          <div className="text-3xl font-bold text-amber-800 mt-2">
            {
              data.sectors?.filter(
                (s) => s.overall_progress_pct < s.target_pct
              ).length || 0
            }
          </div>
          <div className="text-xs text-amber-700 mt-2 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" /> Deficit against target %
          </div>
        </div>
      </div>

      {/* Main Grid: Sector Cards + Monthly Trajectory Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Sector Indicators Grid */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Priority Sector Execution Cards
            </h4>
            <span className="text-[11px] text-slate-500">
              Click sector to inspect
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.sectors?.map((sector) => {
              const trend = TREND_CONFIG[sector.trend_direction] || TREND_CONFIG.ON_TRACK;
              const TrendIcon = trend.icon;
              const isSelected = selectedSector?.id === sector.id;
              const isBehind = sector.overall_progress_pct < sector.target_pct;

              return (
                <div
                  key={sector.id}
                  onClick={() => setSelectedSector(sector)}
                  className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? "border-navy ring-1 ring-navy bg-slate-50/90 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-slate-900 text-xs line-clamp-1">
                      {sector.sector_name}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded border whitespace-nowrap ${trend.bgClass} ${trend.colorClass}`}
                    >
                      <TrendIcon className="w-3 h-3" />
                      {trend.label}
                    </span>
                  </div>

                  {/* Progress vs Target */}
                  <div className="mt-3">
                    <div className="flex justify-between items-baseline text-xs mb-1">
                      <span className="font-bold text-slate-900 text-sm">
                        {sector.overall_progress_pct}%
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Target:{" "}
                        <span className="font-semibold text-slate-700">
                          {sector.target_pct}%
                        </span>
                      </span>
                    </div>

                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          isBehind ? "bg-amber-500" : "bg-emerald-600"
                        }`}
                        style={{ width: `${sector.overall_progress_pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Project Count & Flagship */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-600 flex justify-between items-center">
                    <span>
                      Projects:{" "}
                      <strong className="text-slate-900">
                        {sector.active_projects_count}
                      </strong>
                      {sector.delayed_projects_count > 0 && (
                        <span className="text-rose-600 font-medium ml-1">
                          ({sector.delayed_projects_count} delayed)
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]">
                      {sector.flagship_initiative}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Sector Details Box */}
          {selectedSector && (
            <div className="mt-4 p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-navy text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-saffron" />
                  {selectedSector.sector_name} — Sector Detail
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  Flagship: {selectedSector.flagship_initiative}
                </span>
              </div>
              <div className="text-slate-700 leading-relaxed">
                <strong>Key Accomplishments:</strong> {selectedSector.key_achievements}
              </div>
            </div>
          )}
        </div>

        {/* Right: Monthly Trend Recharts Chart */}
        <div className="lg:col-span-5 bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Monthly Trajectory (H1)
              </h4>
              <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono">
                Actual vs Target
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Progress trend across core infrastructure, schemes, and service delivery
            </p>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.monthly_trends || []}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <YAxis
                    domain={[60, 95]}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    unit="%"
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      color: "#f8fafc",
                      borderRadius: "6px",
                      fontSize: "12px",
                      border: "none",
                    }}
                    formatter={(val: number) => [`${val}%`]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconSize={8}
                    wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="infrastructure_pct"
                    name="Infrastructure"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="schemes_pct"
                    name="Schemes"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="service_delivery_pct"
                    name="Service Delivery"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="state_composite_target"
                    name="Target Curve"
                    stroke="#94a3b8"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span>Data refreshed daily from e-Governance nodes</span>
            <span className="font-mono text-[10px] text-slate-400">
              [SIMULATED PERFORMANCE]
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
