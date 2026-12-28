"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Download,
  Plus,
  RefreshCw,
  Eye,
  Sparkles,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  MapPin,
} from "lucide-react";
import { InnovationItem, InnovationListResponse } from "@/types/otherStatesIntelligence";
import { otherStatesIntelligenceService } from "@/services/otherStatesIntelligenceService";

interface InnovationRegistryTableProps {
  innovationsData: InnovationListResponse;
  loading: boolean;
  onRefresh: () => void;
  onSelectInnovation: (innovation: InnovationItem) => void;
  onOpenCreateModal: () => void;
  onOpenAiAnalysis: (innovationId: string) => void;
  onFilterChange: (filters: {
    state_code?: string;
    sector_code?: string;
    evaluation_status?: string;
    bihar_relevance_level?: string;
    search?: string;
    page?: number;
  }) => void;
}

export const InnovationRegistryTable: React.FC<InnovationRegistryTableProps> = ({
  innovationsData,
  loading,
  onRefresh,
  onSelectInnovation,
  onOpenCreateModal,
  onOpenAiAnalysis,
  onFilterChange,
}) => {
  const [search, setSearch] = useState("");
  const [stateCode, setStateCode] = useState<string>("all");
  const [sectorCode, setSectorCode] = useState<string>("all");
  const [evalStatus, setEvalStatus] = useState<string>("all");
  const [relevanceLevel, setRelevanceLevel] = useState<string>("all");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({
      search: search.trim() || undefined,
      state_code: stateCode !== "all" ? stateCode : undefined,
      sector_code: sectorCode !== "all" ? sectorCode : undefined,
      evaluation_status: evalStatus !== "all" ? evalStatus : undefined,
      bihar_relevance_level: relevanceLevel !== "all" ? relevanceLevel : undefined,
      page: 1,
    });
  };

  const handleFilterUpdate = (newState?: string, newSector?: string, newStatus?: string, newLevel?: string) => {
    const nextState = newState !== undefined ? newState : stateCode;
    const nextSector = newSector !== undefined ? newSector : sectorCode;
    const nextStatus = newStatus !== undefined ? newStatus : evalStatus;
    const nextLevel = newLevel !== undefined ? newLevel : relevanceLevel;

    if (newState !== undefined) setStateCode(newState);
    if (newSector !== undefined) setSectorCode(newSector);
    if (newStatus !== undefined) setEvalStatus(newStatus);
    if (newLevel !== undefined) setRelevanceLevel(newLevel);

    onFilterChange({
      search: search.trim() || undefined,
      state_code: nextState !== "all" ? nextState : undefined,
      sector_code: nextSector !== "all" ? nextSector : undefined,
      evaluation_status: nextStatus !== "all" ? nextStatus : undefined,
      bihar_relevance_level: nextLevel !== "all" ? nextLevel : undefined,
      page: 1,
    });
  };

  const handlePageChange = (newPage: number) => {
    onFilterChange({
      search: search.trim() || undefined,
      state_code: stateCode !== "all" ? stateCode : undefined,
      sector_code: sectorCode !== "all" ? sectorCode : undefined,
      evaluation_status: evalStatus !== "all" ? evalStatus : undefined,
      bihar_relevance_level: relevanceLevel !== "all" ? relevanceLevel : undefined,
      page: newPage,
    });
  };

  const handleDownloadCsv = () => {
    window.open(otherStatesIntelligenceService.getExportCsvUrl(), "_blank");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pilot in Progress":
      case "Pilot Approved":
        return "bg-purple-500/10 text-purple-400 border-purple-500/30";
      case "Adaptation Recommended":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "Under Evaluation":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      case "Implemented":
        return "bg-teal-500/10 text-teal-400 border-teal-500/30";
      default:
        return "bg-zinc-500/10 text-zinc-400 border-zinc-500/30";
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-4">
      {/* Top Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Inter-State Innovation Register & Policy Transfer Repository
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Searchable registry of best practices from Indian states with Bihar relevance scores and adaptation statuses
          </p>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-auto flex-wrap">
          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-secondary/40 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
            title="Download Full Innovation CSV"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Register Practice</span>
          </button>

          <button
            onClick={onRefresh}
            disabled={loading}
            className="rounded-lg border border-border/80 bg-secondary/40 p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors disabled:opacity-50"
            title="Refresh Ledger"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-primary" : ""}`} />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1">
        <form onSubmit={handleSearchSubmit} className="lg:col-span-2 relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search Title, Problem, State, Tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border/70 bg-secondary/30 pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </form>

        <select
          value={stateCode}
          onChange={(e) => handleFilterUpdate(e.target.value, undefined, undefined, undefined)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Origin States</option>
          <option value="KL">Kerala (KL)</option>
          <option value="MH">Maharashtra (MH)</option>
          <option value="TN">Tamil Nadu (TN)</option>
          <option value="KA">Karnataka (KA)</option>
          <option value="AP">Andhra Pradesh (AP)</option>
          <option value="TS">Telangana (TS)</option>
          <option value="OD">Odisha (OD)</option>
          <option value="DL">Delhi (DL)</option>
          <option value="GJ">Gujarat (GJ)</option>
        </select>

        <select
          value={sectorCode}
          onChange={(e) => handleFilterUpdate(undefined, e.target.value, undefined, undefined)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Sectors</option>
          <option value="AGR">Agriculture & Allied</option>
          <option value="EDU">Education & Skill</option>
          <option value="HLT">Healthcare & Telemedicine</option>
          <option value="DIG">Digital Governance & IT</option>
          <option value="WCD">Women & Child Dev</option>
          <option value="PUB">Public Administration</option>
          <option value="WAT">Water & Sanitation</option>
        </select>

        <select
          value={evalStatus}
          onChange={(e) => handleFilterUpdate(undefined, undefined, e.target.value, undefined)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Pipeline Stages</option>
          <option value="Under Evaluation">Under Evaluation</option>
          <option value="Adaptation Recommended">Adaptation Recommended</option>
          <option value="Pilot in Progress">Pilot in Progress</option>
          <option value="Pilot Approved">Pilot Approved</option>
          <option value="Implemented">Implemented</option>
        </select>
      </div>

      {/* Innovations Table */}
      <div className="overflow-x-auto rounded-lg border border-border/60">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border/60 bg-secondary/40 font-semibold text-muted-foreground">
              <th className="py-2.5 px-3">Innovation ID</th>
              <th className="py-2.5 px-3">Title & Origin State</th>
              <th className="py-2.5 px-3">Sector</th>
              <th className="py-2.5 px-3 text-center">Bihar Relevance</th>
              <th className="py-2.5 px-3 text-center">Adaptability</th>
              <th className="py-2.5 px-3 text-center">Evaluation Stage</th>
              <th className="py-2.5 px-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {innovationsData.items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-muted-foreground">
                  No governance innovations matching the specified filters.
                </td>
              </tr>
            ) : (
              innovationsData.items.map((inn) => (
                <tr
                  key={inn.id}
                  className="hover:bg-secondary/20 transition-colors group cursor-pointer"
                  onClick={() => onSelectInnovation(inn)}
                >
                  <td className="py-2.5 px-3 font-mono font-medium text-foreground whitespace-nowrap">
                    {inn.innovation_id}
                  </td>

                  <td className="py-2.5 px-3 max-w-[280px]">
                    <div className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                      {inn.title}
                    </div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                      <span className="font-medium text-foreground">{inn.origin_state_name}</span>
                      <span>•</span>
                      <span className="truncate">{inn.origin_department}</span>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="font-medium text-foreground">{inn.sector_name}</span>
                    {inn.subsector && (
                      <span className="block text-[10px] text-muted-foreground truncate max-w-[140px]">
                        {inn.subsector}
                      </span>
                    )}
                  </td>

                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1.5">
                      <span
                        className={`font-mono font-bold ${
                          inn.bihar_relevance_score >= 90
                            ? "text-rose-400"
                            : inn.bihar_relevance_score >= 80
                            ? "text-emerald-400"
                            : "text-blue-400"
                        }`}
                      >
                        {inn.bihar_relevance_score}%
                      </span>
                      <div className="w-12 h-1.5 rounded-full bg-secondary overflow-hidden hidden sm:block">
                        <div
                          className={`h-full ${
                            inn.bihar_relevance_score >= 90
                              ? "bg-rose-500"
                              : inn.bihar_relevance_score >= 80
                              ? "bg-emerald-500"
                              : "bg-blue-500"
                          }`}
                          style={{ width: `${inn.bihar_relevance_score}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
                      {inn.adaptability_status.replace("_", " ")}
                    </span>
                  </td>

                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${getStatusBadge(inn.evaluation_status)}`}>
                      {inn.evaluation_status}
                    </span>
                  </td>

                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenAiAnalysis(inn.innovation_id);
                        }}
                        className="rounded p-1 text-primary hover:bg-primary/10 transition-colors"
                        title="AI Analysis & Synthesis"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectInnovation(inn);
                        }}
                        className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        title="Inspect Dossier"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
        <span>
          Showing <strong className="text-foreground">{innovationsData.items.length}</strong> of{" "}
          <strong className="text-foreground">{innovationsData.total}</strong> innovations
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageChange(Math.max(1, innovationsData.page - 1))}
            disabled={innovationsData.page <= 1}
            className="inline-flex items-center gap-1 rounded border border-border/70 px-2 py-1 text-xs hover:bg-secondary disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <span className="font-mono text-foreground">
            {innovationsData.page} / {innovationsData.total_pages || 1}
          </span>
          <button
            onClick={() => handlePageChange(Math.min(innovationsData.total_pages, innovationsData.page + 1))}
            disabled={innovationsData.page >= innovationsData.total_pages}
            className="inline-flex items-center gap-1 rounded border border-border/70 px-2 py-1 text-xs hover:bg-secondary disabled:opacity-40 disabled:pointer-events-none"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
