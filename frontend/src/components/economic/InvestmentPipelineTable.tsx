"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  Building,
  MapPin,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  Layers,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import {
  InvestmentProposalItem,
  PipelineStage,
  ProjectStatus,
} from "@/types/economicIntelligence";

interface InvestmentPipelineTableProps {
  investments: InvestmentProposalItem[];
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (newPage: number) => void;
  onSelectInvestment: (inv: InvestmentProposalItem) => void;
  onAddInvestment?: () => void;
  onExportCsv?: () => void;
  onFilterChange: (filters: {
    sector?: string;
    district?: string;
    stage?: string;
    status?: string;
    search?: string;
  }) => void;
  loading?: boolean;
}

export function InvestmentPipelineTable({
  investments,
  total,
  page,
  pageSize,
  onPageChange,
  onSelectInvestment,
  onAddInvestment,
  onExportCsv,
  onFilterChange,
  loading = false,
}: InvestmentPipelineTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSector, setSelectedSector] = useState("ALL");
  const [selectedDistrict, setSelectedDistrict] = useState("ALL");
  const [selectedStage, setSelectedStage] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({
      search: searchTerm,
      sector: selectedSector,
      district: selectedDistrict,
      stage: selectedStage,
      status: selectedStatus,
    });
  };

  const handleFilterChange = (
    key: "sector" | "district" | "stage" | "status",
    val: string
  ) => {
    if (key === "sector") setSelectedSector(val);
    if (key === "district") setSelectedDistrict(val);
    if (key === "stage") setSelectedStage(val);
    if (key === "status") setSelectedStatus(val);

    onFilterChange({
      search: searchTerm,
      sector: key === "sector" ? val : selectedSector,
      district: key === "district" ? val : selectedDistrict,
      stage: key === "stage" ? val : selectedStage,
      status: key === "status" ? val : selectedStatus,
    });
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const getStageBadge = (stage: PipelineStage) => {
    switch (stage) {
      case "OPERATIONAL":
      case "COMPLETED":
        return "bg-emerald-500/15 text-emerald-600 border-emerald-500/30";
      case "IMPLEMENTATION":
        return "bg-blue-500/15 text-blue-600 border-blue-500/30";
      case "INFRASTRUCTURE_READY":
      case "SITE_IDENTIFIED":
        return "bg-cyan-500/15 text-cyan-600 border-cyan-500/30";
      case "APPROVED":
        return "bg-indigo-500/15 text-indigo-600 border-indigo-500/30";
      case "UNDER_EVALUATION":
      case "PROPOSAL_RECEIVED":
        return "bg-amber-500/15 text-amber-600 border-amber-500/30";
      case "ON_HOLD":
        return "bg-orange-500/15 text-orange-600 border-orange-500/30";
      case "CANCELLED":
        return "bg-rose-500/15 text-rose-600 border-rose-500/30";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
      case "COMPLETED":
        return "bg-emerald-500/15 text-emerald-600 border-emerald-500/30";
      case "ON_TRACK":
        return "bg-blue-500/15 text-blue-600 border-blue-500/30";
      case "FAST_TRACKED":
        return "bg-purple-500/15 text-purple-600 border-purple-500/30";
      case "DELAYED":
        return "bg-rose-500/15 text-rose-600 border-rose-500/30";
      case "AT_RISK":
        return "bg-amber-500/15 text-amber-600 border-amber-500/30";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="bg-card border border-border/70 rounded-lg p-4 space-y-4 shadow-xs">
      {/* Header controls & actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Building className="w-4 h-4 text-primary" />
            Bihar Industrial Investment Pipeline
          </h3>
          <p className="text-xs text-muted-foreground">
            Single window cleared & tracking proposals across all 38 districts ({total} total)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onExportCsv && (
            <button
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-border bg-card hover:bg-muted text-foreground transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          )}

          {onAddInvestment && (
            <button
              onClick={onAddInvestment}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              New Proposal
            </button>
          )}
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 bg-muted/40 p-2.5 rounded-lg border border-border/50">
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search project, investor, ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
          />
        </form>

        <select
          value={selectedSector}
          onChange={(e) => handleFilterChange("sector", e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Sectors</option>
          <option value="Agro-Processing & Ethanol">Agro-Processing & Ethanol</option>
          <option value="Textile & Apparel">Textile & Apparel</option>
          <option value="IT & Electronics ESDM">IT & Electronics ESDM</option>
          <option value="Renewable Energy">Renewable Energy</option>
          <option value="General Manufacturing">General Manufacturing</option>
          <option value="Pharmaceuticals & Healthcare">Pharmaceuticals & Healthcare</option>
          <option value="Logistics & Warehousing">Logistics & Warehousing</option>
        </select>

        <select
          value={selectedDistrict}
          onChange={(e) => handleFilterChange("district", e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Districts</option>
          <option value="BR-PAT">Patna</option>
          <option value="BR-MUZ">Muzaffarpur</option>
          <option value="BR-PUR">Purnia</option>
          <option value="BR-BEG">Begusarai</option>
          <option value="BR-BHA">Bhagalpur</option>
          <option value="BR-GAY">Gaya</option>
          <option value="BR-BUX">Buxar</option>
          <option value="BR-SAM">Samastipur</option>
          <option value="BR-NAL">Nalanda</option>
        </select>

        <select
          value={selectedStage}
          onChange={(e) => handleFilterChange("stage", e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Pipeline Stages</option>
          <option value="OPERATIONAL">Operational</option>
          <option value="IMPLEMENTATION">Under Implementation</option>
          <option value="INFRASTRUCTURE_READY">Infrastructure Ready</option>
          <option value="SITE_IDENTIFIED">Site Identified</option>
          <option value="APPROVED">SIPB Approved</option>
          <option value="UNDER_EVALUATION">Under Evaluation</option>
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => handleFilterChange("status", e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Project Statuses</option>
          <option value="ON_TRACK">On Track</option>
          <option value="DELAYED">Delayed</option>
          <option value="FAST_TRACKED">Fast Tracked</option>
          <option value="COMPLETED">Completed</option>
          <option value="AT_RISK">At Risk</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-border/70 rounded-md">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
            <tr>
              <th className="py-2.5 px-3">Project & Investor</th>
              <th className="py-2.5 px-3">Sector & District</th>
              <th className="py-2.5 px-3">Capex (₹ Cr)</th>
              <th className="py-2.5 px-3">Realization Progress</th>
              <th className="py-2.5 px-3">Employment</th>
              <th className="py-2.5 px-3">Stage</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={8} className="py-4 px-3 bg-muted/20" />
                </tr>
              ))
            ) : investments.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-muted-foreground">
                  No investment proposals found matching current filters.
                </td>
              </tr>
            ) : (
              investments.map((inv) => {
                const realizationPct = inv.investment_approved_cr > 0
                  ? Math.min(100, Math.round((inv.investment_realized_cr / inv.investment_approved_cr) * 100))
                  : 0;

                return (
                  <tr
                    key={inv.investment_id}
                    onClick={() => onSelectInvestment(inv)}
                    className="hover:bg-muted/40 cursor-pointer transition-colors group"
                  >
                    <td className="py-3 px-3">
                      <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {inv.project_name}
                      </div>
                      <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <span className="font-medium text-foreground/80">{inv.investor_name}</span>
                        <span>•</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-muted">
                          {inv.investment_id}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-medium text-foreground">{inv.sector}</div>
                      <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-muted-foreground" />
                        {inv.district_name}
                      </div>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-semibold text-foreground">
                        ₹{inv.investment_proposed_cr.toLocaleString("en-IN")} Cr
                      </div>
                      <div className="text-[11px] text-emerald-600 font-medium">
                        ₹{inv.investment_realized_cr.toLocaleString("en-IN")} Cr realized
                      </div>
                    </td>

                    <td className="py-3 px-3 min-w-[130px]">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-medium text-foreground">{inv.progress_pct}%</span>
                        <span className="text-muted-foreground">{realizationPct}% Capex</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            inv.project_status === "DELAYED"
                              ? "bg-rose-500"
                              : inv.progress_pct === 100
                              ? "bg-emerald-500"
                              : "bg-primary"
                          }`}
                          style={{ width: `${inv.progress_pct}%` }}
                        />
                      </div>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium text-foreground">
                        {inv.actual_employment.toLocaleString("en-IN")}{" "}
                        <span className="text-muted-foreground font-normal">
                          / {inv.expected_employment.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="text-[10px] text-muted-foreground">direct jobs</div>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium border ${getStageBadge(
                          inv.pipeline_stage
                        )}`}
                      >
                        {inv.pipeline_stage.replace(/_/g, " ")}
                      </span>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium border ${getStatusBadge(
                          inv.project_status
                        )}`}
                      >
                        {inv.project_status.replace(/_/g, " ")}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectInvestment(inv);
                        }}
                        className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs"
                        title="View details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline text-[11px]">Details</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
        <div>
          Showing {Math.min(total, (page - 1) * pageSize + 1)} to{" "}
          {Math.min(total, page * pageSize)} of {total} proposals
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-1 rounded border border-border disabled:opacity-40 hover:bg-muted"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 font-medium text-foreground">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-1 rounded border border-border disabled:opacity-40 hover:bg-muted"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
