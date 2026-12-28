"use client";

import React from "react";
import { DistrictOverviewItem } from "@/types/districtIntelligence";
import {
  Search,
  Filter,
  Download,
  Eye,
  ChevronLeft,
  ChevronRight,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Building,
} from "lucide-react";

interface DistrictDirectoryTableProps {
  districts: DistrictOverviewItem[];
  total: number;
  filtered: number;
  page: number;
  pageSize: number;
  totalPages: number;
  isLoading?: boolean;
  searchQuery: string;
  selectedDivision: string;
  selectedStatus: string;
  onSearchChange: (q: string) => void;
  onDivisionChange: (div: string) => void;
  onStatusChange: (status: string) => void;
  onPageChange: (p: number) => void;
  onSelectDistrict: (district: DistrictOverviewItem) => void;
  onExportCsv: () => void;
  onResetFilters: () => void;
}

export const DistrictDirectoryTable: React.FC<DistrictDirectoryTableProps> = ({
  districts,
  total,
  filtered,
  page,
  pageSize,
  totalPages,
  isLoading,
  searchQuery,
  selectedDivision,
  selectedStatus,
  onSearchChange,
  onDivisionChange,
  onStatusChange,
  onPageChange,
  onSelectDistrict,
  onExportCsv,
  onResetFilters,
}) => {
  const divisions = [
    "Patna",
    "Tirhut",
    "Saran",
    "Darbhanga",
    "Kosi",
    "Purnia",
    "Bhagalpur",
    "Munger",
    "Magadh",
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "EXCELLENT":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Excellent
          </span>
        );
      case "NORMAL":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <Clock className="w-3 h-3 text-blue-600" />
            Normal
          </span>
        );
      case "NEEDS_ATTENTION":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            Needs Attention
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-800">
            {status}
          </span>
        );
    }
  };

  const hasActiveFilters = searchQuery || selectedDivision !== "ALL" || selectedStatus !== "ALL";

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Table Header & Controls Bar */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-base">
                Bihar District Governance Registry
              </h3>
              <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-200 text-slate-800 rounded-full">
                {filtered} of {total} Districts
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Comprehensive telemetry across all 38 districts covering composite rank, development progress, active projects, and citizen grievances.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search district, code, headquarters..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy"
            />
          </div>

          {/* Division Filter */}
          <div>
            <select
              value={selectedDivision}
              onChange={(e) => onDivisionChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700"
            >
              <option value="ALL">All 9 Administrative Divisions</option>
              {divisions.map((div) => (
                <option key={div} value={div}>
                  {div} Division
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => onStatusChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700"
            >
              <option value="ALL">All Performance Statuses</option>
              <option value="EXCELLENT">Excellent (≥80)</option>
              <option value="NORMAL">Normal (70-79)</option>
              <option value="NEEDS_ATTENTION">Needs Attention (&lt;70)</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
            <span>Filtering applied ({filtered} districts match)</span>
            <button
              onClick={onResetFilters}
              className="text-xs text-navy font-semibold hover:underline"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3">Rank & Code</th>
              <th className="py-2.5 px-3 min-w-[150px]">District & Headquarters</th>
              <th className="py-2.5 px-3">Division</th>
              <th className="py-2.5 px-3">KPI Score</th>
              <th className="py-2.5 px-3 min-w-[130px]">Progress</th>
              <th className="py-2.5 px-3 text-center">Active Works</th>
              <th className="py-2.5 px-3">Grievances</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-400">
                  <div className="inline-flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                    <span>Loading district registry...</span>
                  </div>
                </td>
              </tr>
            ) : districts.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-500">
                  <p className="font-semibold text-slate-700">No matching districts found</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Try adjusting your search query or division filter.
                  </p>
                  <button
                    onClick={onResetFilters}
                    className="mt-3 px-3 py-1.5 text-xs font-semibold text-navy border border-navy/30 rounded-lg hover:bg-navy/5"
                  >
                    Clear Filters
                  </button>
                </td>
              </tr>
            ) : (
              districts.map((d) => (
                <tr
                  key={d.code}
                  onClick={() => onSelectDistrict(d)}
                  className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                >
                  {/* Rank & Code */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-bold text-slate-900 text-sm">
                      #{d.composite_rank}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                      {d.code}
                    </div>
                  </td>

                  {/* District & HQ */}
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900 text-xs group-hover:text-navy transition-colors">
                      {d.name}
                    </div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>HQ: {d.headquarters}</span>
                    </div>
                  </td>

                  {/* Division */}
                  <td className="py-3 px-3 text-slate-700 font-medium">
                    {d.division}
                  </td>

                  {/* Score */}
                  <td className="py-3 px-3">
                    <span className="font-black text-slate-900 text-xs">
                      {d.composite_kpi_score}
                    </span>
                  </td>

                  {/* Development Progress */}
                  <td className="py-3 px-3">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-800 mb-1">
                      <span>{d.development_progress_pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          d.development_progress_pct >= 85
                            ? "bg-emerald-500"
                            : d.development_progress_pct >= 75
                            ? "bg-blue-600"
                            : "bg-amber-500"
                        }`}
                        style={{ width: `${d.development_progress_pct}%` }}
                      />
                    </div>
                  </td>

                  {/* Active Works */}
                  <td className="py-3 px-3 text-center font-bold text-slate-900">
                    {d.active_projects_count}
                  </td>

                  {/* Grievances */}
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-800">
                      {d.active_grievances} pending
                    </div>
                    <div className="text-[10px] text-emerald-700">
                      {d.grievances_resolution_rate}% resolved
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    {getStatusBadge(d.performance_status)}
                  </td>

                  {/* Action */}
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDistrict(d);
                      }}
                      className="p-1 rounded text-slate-600 hover:text-navy hover:bg-slate-100 transition-colors"
                      title="Inspect District Profile"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div>
          Showing page <span className="font-bold text-slate-900">{page}</span> of{" "}
          <span className="font-bold text-slate-900">{totalPages}</span> ({filtered} matching districts)
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-slate-300 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>
          <div className="flex items-center gap-1 px-2">
            {Array.from({ length: totalPages }, (_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => onPageChange(p)}
                  className={`w-6 h-6 rounded text-xs font-semibold flex items-center justify-center transition-colors ${
                    p === page
                      ? "bg-navy text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-slate-300 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
