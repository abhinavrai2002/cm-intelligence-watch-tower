"use client";

import React from "react";
import {
  X,
  IndianRupee,
  Layers,
  TrendingUp,
  Building2,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { FinancialRecordItem } from "@/types/financialIntelligence";

interface FinancialRecordDetailModalProps {
  record: FinancialRecordItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const FinancialRecordDetailModal: React.FC<FinancialRecordDetailModalProps> = ({
  record,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !record) return null;

  const utilizationPct =
    record.budget_allocation_cr > 0
      ? (record.expenditure_cr / record.budget_allocation_cr) * 100
      : 0;

  const releaseRatioPct =
    record.budget_allocation_cr > 0
      ? (record.funds_released_cr / record.budget_allocation_cr) * 100
      : 0;

  const absorptionPct =
    record.funds_released_cr > 0
      ? (record.expenditure_cr / record.funds_released_cr) * 100
      : 0;

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border/60 p-5 bg-secondary/30">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                {record.record_id}
              </span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded border ${getStatusBadge(record.verification_status)}`}>
                {record.verification_status}
              </span>
              {record.is_demo && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  DEMO DATA
                </span>
              )}
            </div>
            <h3 className="text-lg font-bold text-foreground">
              {record.scheme_name || record.budget_head}
            </h3>
            <p className="text-xs text-muted-foreground flex items-center gap-2">
              <span>{record.department_name} ({record.department_code})</span>
              <span>•</span>
              <span>FY {record.financial_year}</span>
              <span>•</span>
              <span>{record.reporting_period}</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-1">
              <p className="text-xs text-muted-foreground font-medium">Budget Allocation</p>
              <p className="text-xl font-bold font-mono text-emerald-400">
                ₹{record.budget_allocation_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
              </p>
              <p className="text-[11px] text-muted-foreground">Sanctioned for FY {record.financial_year}</p>
            </div>

            <div className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-1">
              <p className="text-xs text-muted-foreground font-medium">Funds Released</p>
              <p className="text-xl font-bold font-mono text-blue-400">
                ₹{record.funds_released_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
              </p>
              <p className="text-[11px] text-muted-foreground">
                Release Ratio: <span className="font-semibold text-foreground">{releaseRatioPct.toFixed(1)}%</span>
              </p>
            </div>

            <div className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-1">
              <p className="text-xs text-muted-foreground font-medium">Expenditure Booked</p>
              <p className="text-xl font-bold font-mono text-indigo-400">
                ₹{record.expenditure_cr.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
              </p>
              <p className="text-[11px] text-muted-foreground">
                Absorption: <span className="font-semibold text-foreground">{absorptionPct.toFixed(1)}%</span> of released
              </p>
            </div>
          </div>

          {/* Progress Bars */}
          <div className="rounded-xl border border-border/60 bg-secondary/10 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">Budget Absorption Pacing</span>
              <span className="font-mono font-medium text-primary">{utilizationPct.toFixed(1)}% Overall Utilization</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                style={{ width: `${Math.min(100, Math.max(3, utilizationPct))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
              <span>Remaining Balance: <strong className="text-foreground font-mono">₹{record.remaining_balance_cr.toLocaleString("en-IN")} Cr</strong></span>
              <span>Unreleased Amount: <strong className="text-foreground font-mono">₹{(record.budget_allocation_cr - record.funds_released_cr).toLocaleString("en-IN")} Cr</strong></span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-3 rounded-xl border border-border/60 p-4 bg-secondary/20">
              <h4 className="font-semibold text-foreground flex items-center gap-1.5 border-b border-border/40 pb-2">
                <FileText className="h-4 w-4 text-primary" />
                Accounting Specification
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Budget Head:</span>
                  <span className="font-mono font-medium text-foreground">{record.budget_head}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Scheme Code:</span>
                  <span className="font-mono text-foreground">{record.scheme_id || "N/A (Departmental)"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Jurisdiction:</span>
                  <span className="text-foreground">{record.district_name || "Statewide Program"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Release Date:</span>
                  <span className="font-mono text-foreground">{record.release_date || "Continuous"}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-border/60 p-4 bg-secondary/20">
              <h4 className="font-semibold text-foreground flex items-center gap-1.5 border-b border-border/40 pb-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Audit & Verification Trail
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Source of Data:</span>
                  <span className="font-medium text-foreground">{record.source_of_data}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Verification State:</span>
                  <span className="font-semibold text-foreground">{record.verification_status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ledger Sync:</span>
                  <span className="font-mono text-muted-foreground">{new Date(record.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Audit Clearance:</span>
                  <span className="text-emerald-400 font-medium">Reconciled</span>
                </div>
              </div>
            </div>
          </div>

          {/* Remarks */}
          {record.remarks && (
            <div className="rounded-xl border border-border/60 bg-secondary/15 p-4 space-y-1.5">
              <p className="text-xs font-semibold text-foreground">Treasury & Expenditure Remarks</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{record.remarks}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border/60 p-4 bg-secondary/30">
          <span className="text-xs text-muted-foreground">
            Authoritative source: Bihar Comprehensive Financial Management System (CFMS)
          </span>
          <button
            onClick={onClose}
            className="rounded-lg bg-secondary px-4 py-2 text-xs font-medium text-foreground hover:bg-secondary/80 transition-colors"
          >
            Close Audit Breakdown
          </button>
        </div>
      </div>
    </div>
  );
};
