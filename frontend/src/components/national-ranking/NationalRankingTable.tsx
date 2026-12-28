"use client";

import React, { useState } from "react";
import { NationalIndexItem } from "@/types/nationalRanking";
import {
  Search,
  Filter,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Download,
  Building2,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  Minus,
  Sparkles,
  BarChart2,
  FileSpreadsheet,
} from "lucide-react";

interface NationalRankingTableProps {
  indices: NationalIndexItem[];
  total: number;
  filtered: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: string[];
  publishers: string[];
  years: string[];
  searchQuery: string;
  selectedCategory: string;
  selectedPublisher: string;
  selectedYear: string;
  selectedTrend: string;
  selectedVerification: string;
  sortBy: string;
  sortOrder: string;
  onSearchChange: (q: string) => void;
  onCategoryChange: (cat: string) => void;
  onPublisherChange: (pub: string) => void;
  onYearChange: (yr: string) => void;
  onTrendChange: (tr: string) => void;
  onVerificationChange: (ver: string) => void;
  onSortChange: (field: string) => void;
  onPageChange: (newPage: number) => void;
  onInspectIndex: (index: NationalIndexItem) => void;
  onCompareIndex: (index: NationalIndexItem) => void;
  onExportCsv: () => void;
}

const TREND_CONFIG: Record<
  string,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  IMPROVING: {
    label: "Improving",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: ChevronUp,
  },
  DECLINING: {
    label: "Declining",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200 font-semibold",
    icon: ChevronDown,
  },
  STABLE: {
    label: "Stable",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    icon: Minus,
  },
  NEW: {
    label: "Baseline",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Sparkles,
  },
};

export const NationalRankingTable: React.FC<NationalRankingTableProps> = ({
  indices,
  total,
  filtered,
  page,
  pageSize,
  totalPages,
  categories,
  publishers,
  years,
  searchQuery,
  selectedCategory,
  selectedPublisher,
  selectedYear,
  selectedTrend,
  selectedVerification,
  sortBy,
  sortOrder,
  onSearchChange,
  onCategoryChange,
  onPublisherChange,
  onYearChange,
  onTrendChange,
  onVerificationChange,
  onSortChange,
  onPageChange,
  onInspectIndex,
  onCompareIndex,
  onExportCsv,
}) => {
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 mb-6">
      {/* Top Controls Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">
            National Performance Indices Registry
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Multi-sector rankings evaluating Bihar against all 28 states and 8 union territories
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border flex items-center gap-1.5 transition-colors ${
              showFilters ||
              selectedCategory !== "ALL" ||
              selectedPublisher !== "ALL" ||
              selectedYear !== "ALL" ||
              selectedTrend !== "ALL"
                ? "bg-orange-100 text-orange-950 border-orange-300 shadow-xs"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            Filters
            {(selectedCategory !== "ALL" ||
              selectedPublisher !== "ALL" ||
              selectedYear !== "ALL" ||
              selectedTrend !== "ALL") && (
              <span className="w-2 h-2 rounded-full bg-saffron" />
            )}
          </button>

          <button
            onClick={onExportCsv}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
            title="Download CSV export with current filters"
          >
            <Download className="w-3.5 h-3.5 text-navy" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Search & Quick Trend Filter Bar */}
      <div className="py-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by index name, publisher, category, ID, or lead department..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-navy focus:border-navy text-slate-800 placeholder-slate-400"
          />
        </div>

        {/* Quick Trend Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-[11px] font-semibold text-slate-400 mr-1 whitespace-nowrap">
            Trend:
          </span>
          {[
            { key: "ALL", label: "All" },
            { key: "LIVE_MOVERS", label: "Live Movers ⚡" },
            { key: "IMPROVING", label: "Improving" },
            { key: "DECLINING", label: "Declining" },
            { key: "STABLE", label: "Stable" },
          ].map((pill) => (
            <button
              key={pill.key}
              onClick={() => onTrendChange(pill.key)}
              className={`px-2.5 py-1 text-xs rounded-md font-bold transition-colors whitespace-nowrap ${
                selectedTrend === pill.key
                  ? "bg-[#FFEDD5] text-orange-950 border border-orange-400 shadow-xs ring-1 ring-orange-300/40"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Collapsible Advanced Filters Drawer */}
      {showFilters && (
        <div className="p-3.5 mb-4 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          {/* Category */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-navy focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Publisher */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
              Publishing Body
            </label>
            <select
              value={selectedPublisher}
              onChange={(e) => onPublisherChange(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-navy focus:outline-none"
            >
              <option value="ALL">All Publishers</option>
              {publishers.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Assessment Year */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
              Assessment Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-navy focus:outline-none"
            >
              <option value="ALL">All Years</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Verification Status */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
              Data Verification
            </label>
            <select
              value={selectedVerification}
              onChange={(e) => onVerificationChange(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-800 text-xs focus:ring-1 focus:ring-navy focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="VERIFIED">Verified Only</option>
              <option value="DEMO_DATA">Demonstration Records</option>
            </select>
          </div>
        </div>
      )}

      {/* Main Rankings Table */}
      <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto max-h-[520px] overflow-y-auto custom-scrollbar">
          <table className="min-w-[860px] w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200 font-semibold z-10">
              <tr>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                  onClick={() => onSortChange("name")}
                >
                  <div className="flex items-center gap-1">
                    Index Name & ID
                    {sortBy === "name" &&
                      (sortOrder === "asc" ? (
                        <ChevronUp className="w-3 h-3 text-navy" />
                      ) : (
                        <ChevronDown className="w-3 h-3 text-navy" />
                      ))}
                  </div>
                </th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Publisher</th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                  onClick={() => onSortChange("year")}
                >
                  <div className="flex items-center gap-1">
                    Year
                    {sortBy === "year" &&
                      (sortOrder === "asc" ? (
                        <ChevronUp className="w-3 h-3 text-navy" />
                      ) : (
                        <ChevronDown className="w-3 h-3 text-navy" />
                      ))}
                  </div>
                </th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                  onClick={() => onSortChange("rank")}
                >
                  <div className="flex items-center gap-1">
                    Bihar Rank
                    {sortBy === "rank" &&
                      (sortOrder === "asc" ? (
                        <ChevronUp className="w-3 h-3 text-navy" />
                      ) : (
                        <ChevronDown className="w-3 h-3 text-navy" />
                      ))}
                  </div>
                </th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                  onClick={() => onSortChange("score")}
                >
                  <div className="flex items-center gap-1">
                    Score
                    {sortBy === "score" &&
                      (sortOrder === "asc" ? (
                        <ChevronUp className="w-3 h-3 text-navy" />
                      ) : (
                        <ChevronDown className="w-3 h-3 text-navy" />
                      ))}
                  </div>
                </th>
                <th
                  className="py-2.5 px-3 cursor-pointer hover:bg-slate-100"
                  onClick={() => onSortChange("rank_change")}
                >
                  <div className="flex items-center gap-1">
                    Previous & Shift
                    {sortBy === "rank_change" &&
                      (sortOrder === "asc" ? (
                        <ChevronUp className="w-3 h-3 text-navy" />
                      ) : (
                        <ChevronDown className="w-3 h-3 text-navy" />
                      ))}
                  </div>
                </th>
                <th className="py-2.5 px-3">Trend</th>
                <th className="py-2.5 px-3">Lead Department</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {indices.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    No national ranking indices match your search and filter criteria.
                  </td>
                </tr>
              ) : (
                indices.map((idx) => {
                  const trendInfo =
                    TREND_CONFIG[idx.trend] || TREND_CONFIG.STABLE;
                  const TrendIcon = trendInfo.icon;
                  const isTopPerformer = idx.bihar_rank <= 10;
                  const isBehind = idx.bihar_rank >= 18;

                  return (
                    <tr
                      key={idx.index_id}
                      onClick={() => onInspectIndex(idx)}
                      className="hover:bg-amber-50/60 transition-colors cursor-pointer group"
                      title="पूरा विवरण डॉसियर देखने के लिए क्लिक करें (Click to view full dossier)"
                    >
                      {/* Name & ID */}
                      <td className="py-2.5 px-3 max-w-[220px]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-[10px] text-slate-400">
                            {idx.index_id}
                          </span>
                          {idx.is_live_updated && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-extrabold flex items-center gap-0.5 animate-pulse shadow-2xs">
                              <Sparkles className="w-2.5 h-2.5 text-amber-600 fill-amber-600" />
                              LIVE UPDATED
                            </span>
                          )}
                          {idx.verification_status === "VERIFIED" ? (
                            <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                              Verified
                            </span>
                          ) : (
                            <span className="text-[9px] px-1 py-0.2 rounded bg-slate-100 text-slate-500 border border-slate-200 font-mono">
                              Demo
                            </span>
                          )}
                        </div>
                        <div className="text-slate-900 font-semibold line-clamp-1 mt-0.5" title={idx.name}>
                          {idx.short_name || idx.name}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-2.5 px-3 text-slate-600 max-w-[120px] truncate">
                        {idx.category}
                      </td>

                      {/* Publisher */}
                      <td className="py-2.5 px-3 text-slate-500 max-w-[120px] truncate">
                        {idx.publisher}
                      </td>

                      {/* Year */}
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {idx.assessment_year}
                      </td>

                      {/* Bihar Rank */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="flex items-baseline gap-1">
                          <span
                            className={`text-sm font-extrabold ${
                              isTopPerformer
                                ? "text-emerald-700"
                                : isBehind
                                ? "text-rose-700"
                                : "text-slate-900"
                            }`}
                          >
                            #{idx.bihar_rank}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            / {idx.total_states}
                          </span>
                        </div>
                      </td>

                      {/* Score */}
                      <td className="py-2.5 px-3 whitespace-nowrap font-mono">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-800">
                            {idx.bihar_score}
                          </span>
                          {idx.score_change !== 0 && (
                            <span
                              className={`text-[9px] px-1 py-0.2 rounded font-bold ${
                                idx.score_change > 0
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-rose-50 text-rose-700"
                              }`}
                            >
                              {idx.score_change > 0 ? `+${idx.score_change}` : idx.score_change}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          scale: {idx.score_scale}
                        </div>
                      </td>

                      {/* Previous & Change */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="text-[11px] text-slate-600">
                          {idx.previous_rank ? (
                            <>
                              Prev: <span className="font-mono">#{idx.previous_rank}</span>
                            </>
                          ) : (
                            <span className="text-slate-400 font-mono">N/A</span>
                          )}
                        </div>
                        {idx.rank_change !== 0 ? (
                          <div
                            className={`text-[10px] font-bold inline-flex items-center gap-0.5 ${
                              idx.rank_change > 0 ? "text-emerald-700" : "text-rose-700"
                            }`}
                          >
                            {idx.rank_change > 0 ? `+${idx.rank_change} Ranks` : `${idx.rank_change} Ranks`}
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400">No change</div>
                        )}
                      </td>

                      {/* Trend Badge */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${trendInfo.badgeClass}`}
                        >
                          <TrendIcon className="w-3 h-3" />
                          {trendInfo.label}
                        </span>
                      </td>

                      {/* Lead Department */}
                      <td className="py-2.5 px-3 text-slate-600 max-w-[130px] truncate">
                        <div className="flex items-center gap-1" title={idx.lead_department}>
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{idx.lead_department}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onCompareIndex(idx);
                            }}
                            className="text-slate-600 hover:text-navy text-xs px-2 py-1 rounded hover:bg-slate-100 transition-colors flex items-center gap-1"
                            title="Compare against peer states"
                          >
                            <BarChart2 className="w-3 h-3 text-slate-400" />
                            Compare
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onInspectIndex(idx);
                            }}
                            className="bg-orange-100 hover:bg-orange-200 text-orange-950 border border-orange-300 text-xs px-2.5 py-1 rounded font-bold transition-colors shadow-2xs cursor-pointer"
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer: Pagination & Demo Label */}
        <div className="py-2.5 px-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span>
              Showing {indices.length > 0 ? (page - 1) * pageSize + 1 : 0} to{" "}
              {Math.min(page * pageSize, filtered)} of {filtered} matching indices
              {filtered !== total && ` (total: ${total})`}
            </span>
            <span className="font-mono text-[10px] text-slate-400 border-l border-slate-300 pl-2">
              [SIMULATED POLICY BENCHMARKS]
            </span>
          </div>

          {/* Pagination Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              className="px-2.5 py-1 rounded border border-slate-200 bg-white text-xs font-medium text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100"
            >
              Previous
            </button>
            <span className="text-xs font-mono text-slate-600 px-1">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="px-2.5 py-1 rounded border border-slate-200 bg-white text-xs font-medium text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
