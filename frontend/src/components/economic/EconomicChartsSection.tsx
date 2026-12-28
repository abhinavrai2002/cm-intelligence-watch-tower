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
} from "recharts";
import { SectorSummaryItem, PipelineStage } from "@/types/economicIntelligence";

interface EconomicChartsSectionProps {
  sectors: SectorSummaryItem[];
  pipelineData?: { stage: string; count: number; value_cr: number }[];
  loading?: boolean;
}

const COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#f59e0b", // amber
  "#8b5cf6", // violet
  "#06b6d4", // cyan
  "#ec4899", // pink
  "#64748b", // slate
];

export function EconomicChartsSection({
  sectors,
  pipelineData,
  loading = false,
}: EconomicChartsSectionProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="h-72 bg-card border border-border/60 rounded-lg animate-pulse" />
        <div className="h-72 bg-card border border-border/60 rounded-lg animate-pulse" />
      </div>
    );
  }

  // Format sector capex comparison data
  const sectorCapexData = sectors.slice(0, 6).map((s) => ({
    name: s.sector_name.length > 18 ? `${s.sector_name.slice(0, 16)}...` : s.sector_name,
    fullName: s.sector_name,
    proposed: s.proposed_cr,
    approved: s.approved_cr,
    realized: s.realized_cr,
  }));

  // Format employment data
  const employmentData = sectors.slice(0, 5).map((s) => ({
    name: s.sector_name.length > 15 ? `${s.sector_name.slice(0, 14)}..` : s.sector_name,
    fullName: s.sector_name,
    committed: s.employment_potential,
    realized: s.employment_realized,
  }));

  // Fallback pipeline stage data if none provided
  const stageData = pipelineData || [
    { stage: "Operational", count: 2, value_cr: 425 },
    { stage: "Implementation", count: 4, value_cr: 1470 },
    { stage: "Infra Ready", count: 2, value_cr: 460 },
    { stage: "Approved", count: 2, value_cr: 390 },
    { stage: "Under Eval", count: 2, value_cr: 400 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 1. Sector Capex Comparison */}
      <div className="lg:col-span-2 bg-card border border-border/70 rounded-lg p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Sector Capex Realization (₹ Crores)
            </h3>
            <p className="text-xs text-muted-foreground">
              Proposed vs Approved vs Realized Capex by top industrial sectors
            </p>
          </div>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
            SIPB MIS Telemetry
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sectorCapexData} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11 }}
                interval={0}
                angle={-15}
                textAnchor="end"
              />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover border border-border p-2.5 rounded-md shadow-md text-xs">
                        <div className="font-semibold text-foreground mb-1">{data.fullName}</div>
                        <div className="text-blue-500">Proposed: ₹{data.proposed} Cr</div>
                        <div className="text-amber-500">Approved: ₹{data.approved} Cr</div>
                        <div className="text-emerald-500 font-medium">Realized: ₹{data.realized} Cr</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
              <Bar dataKey="proposed" name="Proposed (₹ Cr)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="approved" name="Approved (₹ Cr)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="realized" name="Realized (₹ Cr)" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Pipeline Funnel Distribution */}
      <div className="bg-card border border-border/70 rounded-lg p-4 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Pipeline Stages Funnel
            </h3>
            <p className="text-xs text-muted-foreground">
              Projects by execution readiness stage
            </p>
          </div>
        </div>

        <div className="h-44 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stageData}
                dataKey="count"
                nameKey="stage"
                cx="50%"
                cy="50%"
                innerRadius={38}
                outerRadius={65}
                paddingAngle={3}
              >
                {stageData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover border border-border p-2 rounded-md shadow-md text-xs">
                        <div className="font-semibold text-foreground">{data.stage}</div>
                        <div className="text-muted-foreground">Projects: {data.count}</div>
                        <div className="text-primary font-medium">Value: ₹{data.value_cr} Cr</div>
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
          {stageData.map((s, idx) => (
            <div key={s.stage} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: COLORS[idx % COLORS.length] }}
              />
              <span className="truncate">{s.stage}</span>
              <span className="font-semibold text-foreground ml-auto">{s.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Employment Realization Comparison */}
      <div className="lg:col-span-3 bg-card border border-border/70 rounded-lg p-4 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Direct Employment Generation: Committed vs Realized
            </h3>
            <p className="text-xs text-muted-foreground">
              Comparison of investor projected employment vs verified jobs on ground
            </p>
          </div>
          <span className="text-[11px] font-medium text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded">
            Overall 60.8% Realization
          </span>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={employmentData} margin={{ top: 10, right: 10, left: 0, bottom: 15 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    const pct = ((data.realized / (data.committed || 1)) * 100).toFixed(1);
                    return (
                      <div className="bg-popover border border-border p-2.5 rounded-md shadow-md text-xs">
                        <div className="font-semibold text-foreground mb-1">{data.fullName}</div>
                        <div className="text-purple-500">Committed: {data.committed.toLocaleString()} jobs</div>
                        <div className="text-teal-500 font-medium">Realized: {data.realized.toLocaleString()} jobs ({pct}%)</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 5 }} />
              <Bar dataKey="committed" name="Committed Employment" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="realized" name="Realized Employment" fill="#14b8a6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
