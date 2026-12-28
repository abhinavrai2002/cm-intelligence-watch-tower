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
  MapPin,
  Layers,
  Rocket,
  Info,
} from "lucide-react";
import { InnovationDashboardResponse } from "@/types/otherStatesIntelligence";

interface InnovationChartsSectionProps {
  dashboard: InnovationDashboardResponse;
}

const SECTOR_COLORS = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#06b6d4", "#ec4899", "#6366f1"];

export const InnovationChartsSection: React.FC<InnovationChartsSectionProps> = ({
  dashboard,
}) => {
  const [chartMode, setChartMode] = useState<"states" | "sectors" | "pipeline">("states");

  const stateData = dashboard.state_activity.map((s) => ({
    name: s.state_code,
    fullName: s.state_name,
    Innovations: s.innovations_count,
    ActivePilots: s.active_pilots,
    GovernanceScore: s.governance_score,
  }));

  const sectorData = dashboard.sector_distribution.map((sec, idx) => ({
    name: sec.sector_name.length > 18 ? sec.sector_name.substring(0, 16) + "..." : sec.sector_name,
    count: sec.count,
    priority: sec.priority,
    color: SECTOR_COLORS[idx % SECTOR_COLORS.length],
  }));

  const pipelineData = [
    { stage: "Discovered", count: dashboard.kpis.innovations_tracked_count, fill: "#64748b" },
    { stage: "Under Evaluation", count: dashboard.kpis.under_evaluation_count, fill: "#3b82f6" },
    { stage: "Adaptable", count: dashboard.kpis.adaptable_count, fill: "#10b981" },
    { stage: "Pilot in Progress", count: dashboard.kpis.in_pilot_count, fill: "#8b5cf6" },
    { stage: "Implemented / Scaled", count: dashboard.kpis.implemented_count, fill: "#06b6d4" },
  ];

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Inter-State Innovation & Sector Transferability Analytics
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Geographic innovation density, sectoral distribution, and Bihar adaptation pipeline progression
          </p>
        </div>

        <div className="flex items-center bg-secondary/60 p-1 rounded-lg border border-border/60 self-start sm:self-auto">
          <button
            onClick={() => setChartMode("states")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              chartMode === "states"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            State Activity
          </button>
          <button
            onClick={() => setChartMode("sectors")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              chartMode === "sectors"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Sector Density
          </button>
          <button
            onClick={() => setChartMode("pipeline")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              chartMode === "pipeline"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Adaptation Funnel
          </button>
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="h-[300px] w-full pt-1">
        {chartMode === "states" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stateData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} />
              <YAxis stroke="#888888" fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  borderColor: "#27272a",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(val: any, name: any, item: any) => [
                  val,
                  name === "Innovations"
                    ? `Innovations (${item.payload.fullName})`
                    : "Active Bihar Pilots",
                ]}
              />
              <Legend verticalAlign="top" height={36} />
              <Bar dataKey="Innovations" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Tracked Innovations" />
              <Bar dataKey="ActivePilots" fill="#10b981" radius={[4, 4, 0, 0]} name="Pilots Underway in Bihar" />
            </BarChart>
          </ResponsiveContainer>
        )}

        {chartMode === "sectors" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sectorData} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis type="number" stroke="#888888" fontSize={11} />
              <YAxis dataKey="name" type="category" stroke="#888888" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  borderColor: "#27272a",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(val: any) => [`${val} Innovations`, "Volume"]}
              />
              <Legend verticalAlign="top" height={36} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="Available Best Practices" />
            </BarChart>
          </ResponsiveContainer>
        )}

        {chartMode === "pipeline" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full items-center">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={pipelineData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="stage" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    borderColor: "#27272a",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {pipelineData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            <div className="space-y-3 px-4">
              <h4 className="text-sm font-semibold text-foreground">Policy Transfer Funnel</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Tracks the systematic transition of innovations through technical feasibility scrutiny, pilot district testing in Bihar, and full-scale statewide rollout.
              </p>
              <div className="space-y-2 pt-2 text-xs">
                {pipelineData.map((p) => (
                  <div key={p.stage} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.fill }} />
                      <span className="text-foreground">{p.stage}</span>
                    </div>
                    <span className="font-mono font-bold text-foreground">{p.count} Models</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer info */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/40 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-primary" />
          <span>Top performing origin states: <strong>Kerala, Maharashtra, Odisha, Andhra Pradesh</strong></span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            2 Active Bihar District Pilots
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            NITI Aayog Portal: Connected
          </span>
        </div>
      </div>
    </div>
  );
};
