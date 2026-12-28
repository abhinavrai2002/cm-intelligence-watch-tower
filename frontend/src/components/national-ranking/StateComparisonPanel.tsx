"use client";

import React, { useState, useMemo } from "react";
import {
  NationalIndexComparisonResponse,
  NationalIndexItem,
} from "@/types/nationalRanking";
import {
  BarChart2,
  Check,
  Plus,
  X,
  AlertCircle,
  Trophy,
  ArrowUpDown,
  Building,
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
  Legend,
} from "recharts";

interface StateComparisonPanelProps {
  comparisonData: NationalIndexComparisonResponse | null;
  availableIndices: NationalIndexItem[];
  selectedIndexId: string;
  onSelectIndex: (id: string) => void;
  loading: boolean;
}

const ALL_AVAILABLE_STATES = [
  { code: "BR", name: "Bihar", default: true },
  { code: "UP", name: "Uttar Pradesh", default: true },
  { code: "JH", name: "Jharkhand", default: true },
  { code: "WB", name: "West Bengal", default: true },
  { code: "MP", name: "Madhya Pradesh", default: true },
  { code: "OD", name: "Odisha", default: true },
  { code: "KL", name: "Kerala", default: false },
  { code: "TN", name: "Tamil Nadu", default: false },
  { code: "GJ", name: "Gujarat", default: false },
  { code: "RJ", name: "Rajasthan", default: false },
  { code: "IN", name: "National Average", default: true },
];

export const StateComparisonPanel: React.FC<StateComparisonPanelProps> = ({
  comparisonData,
  availableIndices,
  selectedIndexId,
  onSelectIndex,
  loading,
}) => {
  const [selectedStates, setSelectedStates] = useState<string[]>([
    "BR",
    "UP",
    "JH",
    "WB",
    "MP",
    "OD",
    "IN",
  ]);

  const toggleState = (code: string) => {
    if (code === "BR") return; // Keep Bihar pinned
    setSelectedStates((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  // Filter comparison items based on selected states
  const filteredStates = useMemo(() => {
    if (!comparisonData?.states) return [];
    return comparisonData.states.filter((st) =>
      selectedStates.includes(st.state_code)
    );
  }, [comparisonData, selectedStates]);

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Peer State Comparative Matrix
            </h3>
            <span className="text-[10px] bg-slate-100 text-navy font-semibold px-2 py-0.5 rounded border border-slate-200">
              Cross-State Benchmarking
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare Bihar against neighbouring and high-performing benchmark states across identical methodological scales
          </p>
        </div>

        {/* Index Selector Dropdown */}
        <div className="w-full sm:w-72">
          <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">
            Selected Evaluation Index
          </label>
          <select
            value={selectedIndexId}
            onChange={(e) => onSelectIndex(e.target.value)}
            className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-medium focus:ring-1 focus:ring-navy focus:outline-none"
          >
            {availableIndices.map((idx) => (
              <option key={idx.index_id} value={idx.index_id}>
                {idx.short_name || idx.name} ({idx.assessment_year})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* State Selection Filter Pills */}
      <div className="py-3 border-b border-slate-100 flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-slate-500 mr-1.5">
          Benchmark States:
        </span>
        {ALL_AVAILABLE_STATES.map((st) => {
          const isSelected = selectedStates.includes(st.code);
          const isBihar = st.code === "BR";

          return (
            <button
              key={st.code}
              onClick={() => toggleState(st.code)}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
                isBihar
                  ? "bg-amber-100 text-amber-900 border border-amber-300 font-bold"
                  : isSelected
                  ? "bg-[#FFEDD5] text-orange-950 border border-orange-400 font-bold shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
              }`}
            >
              {isSelected ? (
                <Check className="w-3 h-3 text-current" />
              ) : (
                <Plus className="w-3 h-3 text-slate-400" />
              )}
              {st.name}
            </button>
          );
        })}
      </div>

      {/* Main Grid: Bar Chart + Comparison Table */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs animate-pulse">
          Loading state comparison metrics...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
          {/* Left: Recharts Bar Chart */}
          <div className="lg:col-span-7 bg-slate-50/60 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Comparative Score Distribution ({comparisonData?.score_scale})
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Year: {comparisonData?.assessment_year}
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={filteredStates}
                    margin={{ top: 10, right: 10, left: -10, bottom: 25 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="state_name"
                      tick={{ fontSize: 11 }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis tick={{ fontSize: 11 }} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        color: "#f8fafc",
                        borderRadius: "6px",
                        fontSize: "12px",
                        border: "none",
                      }}
                      formatter={(val: number, name: string, props: any) => [
                        `Score: ${val} (Rank #${props.payload.rank})`,
                        props.payload.state_name,
                      ]}
                    />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                      {filteredStates.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.is_bihar
                              ? "#d97706"
                              : entry.state_code === "IN"
                              ? "#94a3b8"
                              : "#1e3a8a"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-saffron" />
                  Bihar
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-navy" />
                  Peer States
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                  National Benchmark
                </span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">
                [SIMULATED COMPARISON]
              </span>
            </div>
          </div>

          {/* Right: State Comparison Table */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white flex-1">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">State</th>
                    <th className="py-2.5 px-3">Rank</th>
                    <th className="py-2.5 px-3">Score</th>
                    <th className="py-2.5 px-3">Score Diff vs Bihar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredStates.map((st) => (
                    <tr
                      key={st.state_code}
                      className={st.is_bihar ? "bg-amber-50/70 font-semibold" : "hover:bg-slate-50"}
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] text-slate-400">
                            {st.state_code}
                          </span>
                          <span className="font-medium text-slate-900">
                            {st.state_name}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                        #{st.rank}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                        {st.score}
                      </td>
                      <td className="py-2.5 px-3 font-mono">
                        {st.is_bihar ? (
                          <span className="text-amber-800 font-bold">Base (Bihar)</span>
                        ) : st.score_difference_vs_bihar > 0 ? (
                          <span className="text-emerald-700 font-bold">
                            +{st.score_difference_vs_bihar} pts
                          </span>
                        ) : (
                          <span className="text-rose-700 font-bold">
                            {st.score_difference_vs_bihar} pts
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Comparability Limitation Banner */}
            <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong>Comparability Notice:</strong> Comparison is valid under uniform Union Ministry methodology. State scores are only compared when identical weighting formulas and assessment years are applied.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
