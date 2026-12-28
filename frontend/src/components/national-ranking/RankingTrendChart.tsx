"use client";

import React, { useState } from "react";
import {
  NationalIndexHistoryPoint,
  NationalIndexItem,
} from "@/types/nationalRanking";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { TrendingUp, Calendar, Info } from "lucide-react";

interface RankingTrendChartProps {
  availableIndices: NationalIndexItem[];
  selectedIndexId: string;
  historyData: NationalIndexHistoryPoint[];
  onSelectIndex: (id: string) => void;
  loading: boolean;
}

export const RankingTrendChart: React.FC<RankingTrendChartProps> = ({
  availableIndices,
  selectedIndexId,
  historyData,
  onSelectIndex,
  loading,
}) => {
  const selectedIndex = availableIndices.find(
    (i) => i.index_id === selectedIndexId
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">
            Multi-Year Historical Trajectory Analysis
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Year-over-year score and ranking momentum across rounds. Missing historical observations are reflected with gaps.
          </p>
        </div>

        {/* Index Selector */}
        <div className="w-full sm:w-64">
          <select
            value={selectedIndexId}
            onChange={(e) => onSelectIndex(e.target.value)}
            className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-medium focus:ring-1 focus:ring-navy focus:outline-none"
          >
            {availableIndices.map((idx) => (
              <option key={idx.index_id} value={idx.index_id}>
                {idx.short_name || idx.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs animate-pulse">
          Loading historical rounds...
        </div>
      ) : historyData.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-xs">
          No multi-year historical rounds recorded for {selectedIndex?.name}.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          {/* Chart 1: Score over time */}
          <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Bihar Score Progression ({selectedIndex?.score_scale})
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                Actual vs National Avg
              </span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={historyData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={["dataMin - 5", "dataMax + 5"]} />
                  <RechartsTooltip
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
                    height={30}
                    iconSize={8}
                    wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Bihar Score"
                    stroke="#1e3a8a"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="national_average"
                    name="National Average"
                    stroke="#94a3b8"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Rank over time (inverted axis) */}
          <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Rank Position Trajectory (Inverted Axis)
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                Top of Chart = Rank #1
              </span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={historyData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis reversed tick={{ fontSize: 11 }} domain={[1, 30]} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      color: "#f8fafc",
                      borderRadius: "6px",
                      fontSize: "12px",
                      border: "none",
                    }}
                    formatter={(val: number) => [`Rank #${val}`, "Bihar Rank"]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={30}
                    iconSize={8}
                    wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rank"
                    name="Bihar State Rank"
                    stroke="#d97706"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
