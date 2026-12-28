"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Download,
  Plus,
  RefreshCw,
  Eye,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { FinancialRecordItem, FinancialRecordListResponse } from "@/types/financialIntelligence";
import { financialIntelligenceService } from "@/services/financialIntelligenceService";

interface FinancialRegistryTableProps {
  recordsData: FinancialRecordListResponse;
  loading: boolean;
  onRefresh: () => void;
  onRecordSelect: (record: FinancialRecordItem) => void;
  onOpenCreateModal: () => void;
  onFilterChange: (filters: {
    financial_year?: string;
    department?: string;
    verification_status?: string;
    reporting_period?: string;
    search?: string;
    page?: number;
  }) => void;
}

export const FinancialRegistryTable: React.FC<FinancialRegistryTableProps> = ({
  recordsData,
  loading,
  onRefresh,
  onRecordSelect,
  onOpenCreateModal,
  onFilterChange,
}) => {
  const [search, setSearch] = useState("");
  const [fy, setFy] = useState<string>("all");
  const [dept, setDept] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [period, setPeriod] = useState<string>("all");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({
      search: search.trim() || undefined,
      financial_year: fy !== "all" ? fy : undefined,
      department: dept !== "all" ? dept : undefined,
      verification_status: status !== "all" ? status : undefined,
      reporting_period: period !== "all" ? period : undefined,
      page: 1,
    });
  };

  const handleFilterUpdate = (newFy?: string, newDept?: string, newStatus?: string, newPeriod?: string) => {
    const nextFy = newFy !== undefined ? newFy : fy;
    const nextDept = newDept !== undefined ? newDept : dept;
    const nextStatus = newStatus !== undefined ? newStatus : status;
    const nextPeriod = newPeriod !== undefined ? newPeriod : period;

    if (newFy !== undefined) setFy(newFy);
    if (newDept !== undefined) setDept(newDept);
    if (newStatus !== undefined) setStatus(newStatus);
    if (newPeriod !== undefined) setPeriod(newPeriod);

    onFilterChange({
      search: search.trim() || undefined,
      financial_year: nextFy !== "all" ? nextFy : undefined,
      department: nextDept !== "all" ? nextDept : undefined,
      verification_status: nextStatus !== "all" ? nextStatus : undefined,
      reporting_period: nextPeriod !== "all" ? nextPeriod : undefined,
      page: 1,
    });
  };

  const handlePageChange = (newPage: number) => {
    onFilterChange({
      search: search.trim() || undefined,
      financial_year: fy !== "all" ? fy : undefined,
      department: dept !== "all" ? dept : undefined,
      verification_status: status !== "all" ? status : undefined,
      reporting_period: period !== "all" ? period : undefined,
      page: newPage,
    });
  };

  const handleDownloadCsv = () => {
    window.open(financialIntelligenceService.getExportCsvUrl(), "_blank");
  };

  const getStatusBadge = (verificationStatus: string) => {
    switch (verificationStatus.toLowerCase()) {
      case "verified":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "provisional":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      case "under audit":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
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
              Financial Registry & Outlay Ledger
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Comprehensive ledger of sanctioned budget allocations, treasury tranche releases, and audited expenditures
          </p>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-auto flex-wrap">
          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-secondary/40 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
            title="Download CSV Ledger"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Allocation</span>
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
            placeholder="Search Record ID, Scheme, Dept, Head..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border/70 bg-secondary/30 pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </form>

        <select
          value={fy}
          onChange={(e) => handleFilterUpdate(e.target.value, undefined, undefined, undefined)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Fiscal Years</option>
          <option value="2025-26">FY 2025-26</option>
          <option value="2024-25">FY 2024-25</option>
        </select>

        <select
          value={dept}
          onChange={(e) => handleFilterUpdate(undefined, e.target.value, undefined, undefined)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Departments</option>
          <option value="EDU">Education (EDU)</option>
          <option value="HLT">Health (HLT)</option>
          <option value="RWD">Rural Works (RWD)</option>
          <option value="ENG">Energy (ENG)</option>
          <option value="RCD">Road Construction (RCD)</option>
          <option value="SWD">Social Welfare (SWD)</option>
          <option value="WRD">Water Resources (WRD)</option>
          <option value="IND">Industries (IND)</option>
          <option value="DIS">Disaster Mgmt (DIS)</option>
        </select>

        <select
          value={status}
          onChange={(e) => handleFilterUpdate(undefined, undefined, e.target.value, undefined)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Audit Statuses</option>
          <option value="Verified">Verified</option>
          <option value="Provisional">Provisional</option>
          <option value="Under Audit">Under Audit</option>
        </select>
      </div>

      {/* Ledger Table */}
      <div className="overflow-x-auto rounded-lg border border-border/60">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border/60 bg-secondary/40 font-semibold text-muted-foreground">
              <th className="py-2.5 px-3">Voucher / ID</th>
              <th className="py-2.5 px-3">Department & FY</th>
              <th className="py-2.5 px-3">Scheme / Budget Head</th>
              <th className="py-2.5 px-3 text-right">Allocation (₹ Cr)</th>
              <th className="py-2.5 px-3 text-right">Released (₹ Cr)</th>
              <th className="py-2.5 px-3 text-right">Expenditure (₹ Cr)</th>
              <th className="py-2.5 px-3 text-center">Utilization</th>
              <th className="py-2.5 px-3 text-center">Audit Status</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {recordsData.items.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-muted-foreground">
                  No financial records matching the specified filters.
                </td>
              </tr>
            ) : (
              recordsData.items.map((record) => {
                const util =
                  record.budget_allocation_cr > 0
                    ? Math.round((record.expenditure_cr / record.budget_allocation_cr) * 100)
                    : 0;

                return (
                  <tr
                    key={record.id}
                    className="hover:bg-secondary/20 transition-colors group cursor-pointer"
                    onClick={() => onRecordSelect(record)}
                  >
                    <td className="py-2.5 px-3 font-mono font-medium text-foreground whitespace-nowrap">
                      {record.record_id}
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-medium text-foreground">{record.department_code}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {record.financial_year} • {record.reporting_period}
                      </div>
                    </td>

                    <td className="py-2.5 px-3 max-w-[240px]">
                      <div className="font-medium text-foreground truncate">
                        {record.scheme_name || record.budget_head}
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono truncate">
                        {record.budget_head}
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-right font-mono font-medium text-emerald-400 whitespace-nowrap">
                      ₹{record.budget_allocation_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })}
                    </td>

                    <td className="py-2.5 px-3 text-right font-mono text-blue-400 whitespace-nowrap">
                      ₹{record.funds_released_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })}
                    </td>

                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-foreground whitespace-nowrap">
                      ₹{record.expenditure_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })}
                    </td>

                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <span
                          className={`font-mono font-semibold ${
                            util >= 70
                              ? "text-emerald-400"
                              : util >= 45
                              ? "text-blue-400"
                              : "text-amber-400"
                          }`}
                        >
                          {util}%
                        </span>
                        <div className="w-12 h-1.5 rounded-full bg-secondary overflow-hidden hidden sm:block">
                          <div
                            className={`h-full ${
                              util >= 70
                                ? "bg-emerald-500"
                                : util >= 45
                                ? "bg-blue-500"
                                : "bg-amber-500"
                            }`}
                            style={{ width: `${Math.min(100, util)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border ${getStatusBadge(
                          record.verification_status
                        )}`}
                      >
                        {record.verification_status}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRecordSelect(record);
                        }}
                        className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        title="Audit Breakdown"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
        <span>
          Showing{" "}
          <strong className="text-foreground">{recordsData.items.length}</strong> of{" "}
          <strong className="text-foreground">{recordsData.total}</strong> financial records
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageChange(Math.max(1, recordsData.page - 1))}
            disabled={recordsData.page <= 1}
            className="inline-flex items-center gap-1 rounded border border-border/70 px-2 py-1 text-xs hover:bg-secondary disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <span className="font-mono text-foreground">
            {recordsData.page} / {recordsData.total_pages || 1}
          </span>
          <button
            onClick={() => handlePageChange(Math.min(recordsData.total_pages, recordsData.page + 1))}
            disabled={recordsData.page >= recordsData.total_pages}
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
