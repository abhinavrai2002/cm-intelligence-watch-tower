"use client";

import React, { useState } from "react";
import {
  NationalIndexDetailResponse,
  NationalIndexItem,
} from "@/types/nationalRanking";
import {
  Trophy,
  Building2,
  Calendar,
  Layers,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  Minus,
  Sparkles,
  TrendingUp,
  TrendingDown,
  FileText,
  ShieldCheck,
  ArrowRight,
  Info,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface RankingDetailModalProps {
  detail: NationalIndexDetailResponse | null;
  loading: boolean;
  onClose: () => void;
  onSelectCompare?: (index: NationalIndexItem) => void;
}

export const RankingDetailModal: React.FC<RankingDetailModalProps> = ({
  detail,
  loading,
  onClose,
  onSelectCompare,
}) => {
  const [activeTab, setActiveTab] = useState<
    "overview" | "indicators" | "trajectory" | "peer_states" | "opportunities"
  >("overview");

  if (!detail && !loading) return null;

  const idx = detail?.index;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 z-50 animate-in fade-in duration-150">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="bg-gradient-to-r from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA] text-slate-900 px-5 py-4 flex items-center justify-between shrink-0 border-b border-orange-300">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded bg-orange-200/90 text-orange-700 border border-orange-300">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-orange-950 font-bold">
                  {idx?.index_id}
                </span>
                <span className="text-[10px] bg-orange-100 text-orange-950 px-1.5 py-0.2 rounded border border-orange-300 font-semibold">
                  {idx?.category}
                </span>
                {idx?.verification_status === "VERIFIED" ? (
                  <span className="text-[10px] bg-emerald-100 text-emerald-900 px-1.5 py-0.2 rounded border border-emerald-300 font-bold">
                    Verified
                  </span>
                ) : (
                  <span className="text-[10px] bg-amber-100 text-amber-950 px-1.5 py-0.2 rounded border border-amber-300 font-mono font-bold">
                    Demo Dataset
                  </span>
                )}
              </div>
              <h2 className="text-sm sm:text-base font-bold text-orange-950 mt-0.5 line-clamp-1">
                {idx?.name}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-orange-950 hover:bg-orange-200/70 text-2xl font-black p-1 rounded-md leading-none transition-colors"
          >
            &times;
          </button>
        </div>

        {/* Tab Navigation Strip */}
        <div className="flex items-center gap-1 px-5 pt-2.5 border-b border-slate-200 bg-slate-50/70 overflow-x-auto shrink-0">
          {[
            { key: "overview", label: "Executive Overview" },
            {
              key: "indicators",
              label: `Sub-Indicators (${detail?.indicators.length || 0})`,
            },
            {
              key: "trajectory",
              label: `Multi-Year Trajectory (${detail?.history.length || 0})`,
            },
            {
              key: "peer_states",
              label: `Peer State Benchmarks (${detail?.peer_states.length || 0})`,
            },
            {
              key: "opportunities",
              label: `Policy Opportunities (${detail?.opportunities.length || 0})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.key
                  ? "border-navy text-navy bg-white"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Body Container */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5 text-slate-700">
          {loading ? (
            <div className="py-16 text-center text-slate-400 text-xs animate-pulse">
              Loading national ranking dossier...
            </div>
          ) : !idx ? (
            <div className="py-16 text-center text-slate-400 text-xs">
              No index data available.
            </div>
          ) : (
            <>
              {/* TAB 1: EXECUTIVE OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-4">
                  {/* Metric Ribbon */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500 uppercase">
                        Current Bihar Rank
                      </div>
                      <div className="text-2xl font-extrabold text-navy mt-1">
                        #{idx.bihar_rank}
                        <span className="text-xs font-normal text-slate-400 ml-1">
                          / {idx.total_states}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Assessment Year: {idx.assessment_year}
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500 uppercase">
                        Score / Scale
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">
                        {idx.bihar_score}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Scale: {idx.score_scale}
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500 uppercase">
                        Previous Rank & Shift
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">
                        {idx.previous_rank ? `#${idx.previous_rank}` : "N/A"}
                      </div>
                      <div
                        className={`text-[11px] font-semibold mt-0.5 ${
                          idx.rank_change > 0
                            ? "text-emerald-700"
                            : idx.rank_change < 0
                            ? "text-rose-700"
                            : "text-slate-500"
                        }`}
                      >
                        {idx.rank_change > 0
                          ? `+${idx.rank_change} Ranks Improved`
                          : idx.rank_change < 0
                          ? `${idx.rank_change} Ranks Slipped`
                          : "No Rank Change"}
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500 uppercase">
                        Publishing Body
                      </div>
                      <div className="text-sm font-bold text-slate-900 mt-1.5 truncate">
                        {idx.publisher}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 font-mono truncate">
                        {idx.publication_date || "Annual Release"}
                      </div>
                    </div>
                  </div>

                  {/* What it measures & Performance summary */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                      <div className="font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-navy" />
                        What This Index Measures
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        {idx.description ||
                          "Multi-parameter assessment of state governance and developmental capacity."}
                      </p>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                      <div className="font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Trophy className="w-3.5 h-3.5 text-saffron" />
                        Bihar Performance Appraisal
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        {idx.performance_summary ||
                          "Official assessment metrics under comparative evaluation."}
                      </p>
                    </div>
                  </div>

                  {/* Responsible Department Mapping */}
                  <div className="p-3.5 bg-white rounded-lg border border-slate-200 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-navy" />
                        Departmental Ownership & Secretariat Mapping
                      </span>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
                        PROVISIONAL MAPPING
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <div className="text-[11px] text-slate-400 font-semibold uppercase">
                          Lead Nodal Secretariat
                        </div>
                        <div className="font-bold text-navy text-sm mt-0.5">
                          {idx.lead_department} ({idx.lead_department_code})
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400 font-semibold uppercase">
                          Supporting Line Departments
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {idx.supporting_departments?.map((dept) => (
                            <span
                              key={dept}
                              className="px-2 py-0.5 bg-slate-100 rounded text-[11px] text-slate-700 font-medium border border-slate-200"
                            >
                              {dept}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Source Metadata */}
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-700">Data Source:</span>{" "}
                      <span className="text-slate-600">{idx.data_source}</span>
                    </div>
                    {idx.source_url && (
                      <a
                        href={idx.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-navy hover:text-navy-light font-semibold"
                      >
                        Official Reference Portal
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: SUB-INDICATORS */}
              {activeTab === "indicators" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Sub-Indicator Level Decomposition
                      </h4>
                      <p className="text-xs text-slate-500">
                        Detailed sub-metrics, benchmarks, and potential policy interventions
                      </p>
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                        <tr>
                          <th className="py-2 px-3">Indicator Name</th>
                          <th className="py-2 px-3">Category</th>
                          <th className="py-2 px-3">Bihar Score</th>
                          <th className="py-2 px-3">Benchmark</th>
                          <th className="py-2 px-3">Status</th>
                          <th className="py-2 px-3">Responsible Dept</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {detail.indicators.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-slate-400">
                              No sub-indicator breakdown published for this index yet.
                            </td>
                          </tr>
                        ) : (
                          detail.indicators.map((ind) => {
                            const isStrong = ind.performance_status === "STRONG";
                            const isWeak = ind.performance_status === "WEAK";

                            return (
                              <tr
                                key={ind.indicator_code}
                                className="hover:bg-slate-50/80 transition-colors"
                              >
                                <td className="py-2.5 px-3 max-w-[200px]">
                                  <div className="font-semibold text-slate-900">
                                    {ind.indicator_name}
                                  </div>
                                  <div className="text-[10px] font-mono text-slate-400">
                                    {ind.indicator_code} • Weight: {ind.weight_pct}%
                                  </div>
                                  {ind.potential_intervention && (
                                    <div className="text-[11px] text-slate-500 mt-1 italic">
                                      Fix: {ind.potential_intervention}
                                    </div>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-slate-600">
                                  {ind.category}
                                </td>
                                <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                                  {ind.bihar_score} {ind.unit}
                                </td>
                                <td className="py-2.5 px-3 font-mono text-slate-600">
                                  {ind.benchmark_score} {ind.unit}
                                </td>
                                <td className="py-2.5 px-3 whitespace-nowrap">
                                  {isStrong ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      <CheckCircle className="w-3 h-3" />
                                      Strong
                                    </span>
                                  ) : isWeak ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                                      <AlertTriangle className="w-3 h-3" />
                                      Weak
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                      Normal
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-slate-600">
                                  {ind.responsible_department}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: MULTI-YEAR TRAJECTORY */}
              {activeTab === "trajectory" && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Historical Performance Trajectory
                    </h4>
                    <p className="text-xs text-slate-500">
                      Multi-year progression of Bihar score vs National Average and Rank
                    </p>
                  </div>

                  {detail.history.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs">
                      No historical rounds recorded for this index.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Score Chart */}
                      <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="text-xs font-bold text-slate-700 mb-2 uppercase">
                          Score Trend (Higher is Better)
                        </div>
                        <div className="h-56 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={detail.history}>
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
                                name="National Avg"
                                stroke="#94a3b8"
                                strokeDasharray="3 3"
                                dot={false}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Rank Chart (inverted Y-axis because #1 is best) */}
                      <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="text-xs font-bold text-slate-700 mb-2 uppercase">
                          Rank Trajectory (Inverted: Top is Better)
                        </div>
                        <div className="h-56 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={detail.history}>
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
                              <Line
                                type="monotone"
                                dataKey="rank"
                                name="Bihar Rank"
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
              )}

              {/* TAB 4: PEER STATES */}
              {activeTab === "peer_states" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Peer State Comparative Benchmarking
                      </h4>
                      <p className="text-xs text-slate-500">
                        Comparison against neighboring and national benchmark states
                      </p>
                    </div>

                    {onSelectCompare && (
                      <button
                        onClick={() => {
                          onClose();
                          onSelectCompare(idx);
                        }}
                        className="px-3 py-1.5 text-xs font-bold rounded bg-orange-100 hover:bg-orange-200 text-orange-950 border border-orange-300 flex items-center gap-1.5 shadow-xs"
                      >
                        Open Full Comparison Matrix
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {detail.peer_states.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs">
                      No peer state comparison data recorded for this index.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      {/* Bar Chart */}
                      <div className="md:col-span-7 p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="text-xs font-bold text-slate-700 mb-2 uppercase">
                          Score Comparison Bar Chart
                        </div>
                        <div className="h-60 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={detail.peer_states}
                              margin={{ top: 5, right: 10, left: -10, bottom: 20 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                              <XAxis
                                dataKey="state_code"
                                tick={{ fontSize: 11 }}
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
                                {detail.peer_states.map((entry, index) => (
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

                      {/* State Table */}
                      <div className="md:col-span-5 border border-slate-200 rounded-lg overflow-hidden bg-white max-h-72 overflow-y-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200 font-semibold">
                            <tr>
                              <th className="py-2 px-2.5">State</th>
                              <th className="py-2 px-2.5">Rank</th>
                              <th className="py-2 px-2.5">Score</th>
                              <th className="py-2 px-2.5">Diff vs BR</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            {detail.peer_states.map((st) => (
                              <tr
                                key={st.state_code}
                                className={st.is_bihar ? "bg-amber-50/60 font-semibold" : ""}
                              >
                                <td className="py-2 px-2.5">
                                  {st.state_name}
                                </td>
                                <td className="py-2 px-2.5 font-mono">
                                  #{st.rank}
                                </td>
                                <td className="py-2 px-2.5 font-mono">
                                  {st.score}
                                </td>
                                <td className="py-2 px-2.5 font-mono">
                                  {st.is_bihar ? (
                                    <span className="text-slate-400">—</span>
                                  ) : st.score_difference_vs_bihar > 0 ? (
                                    <span className="text-emerald-700">
                                      +{st.score_difference_vs_bihar}
                                    </span>
                                  ) : (
                                    <span className="text-rose-700">
                                      {st.score_difference_vs_bihar}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: OPPORTUNITIES */}
              {activeTab === "opportunities" && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Policy Intervention Roadmap
                    </h4>
                    <p className="text-xs text-slate-500">
                      Deterministic, rules-based gap analyses to accelerate ranking performance
                    </p>
                  </div>

                  {detail.opportunities.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs">
                      No automated opportunities identified for this index.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {detail.opportunities.map((opp) => (
                        <div
                          key={opp.id}
                          className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900 text-sm">
                              {opp.title}
                            </span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${
                                opp.severity === "CRITICAL"
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : "bg-amber-50 text-amber-800 border-amber-200"
                              }`}
                            >
                              Priority: {opp.severity}
                            </span>
                          </div>

                          <div className="text-slate-600 leading-relaxed">
                            <strong>Gap:</strong> {opp.gap_description}
                          </div>

                          <div className="text-slate-700 leading-relaxed bg-white p-2.5 rounded border border-slate-200">
                            <strong>Recommended Policy Action:</strong> {opp.recommended_action}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                            <span>
                              Primary Department:{" "}
                              <strong className="text-slate-800">{opp.primary_department}</strong>
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              [RULE: {opp.rule_trigger}]
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-between shrink-0 text-xs text-slate-500">
          <span className="font-mono text-[10px]">
            PROVISIONAL NATIONAL BENCHMARKS • NOT OFFICIAL AUDIT
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold rounded bg-slate-200 hover:bg-slate-300 text-slate-800 transition-colors"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
