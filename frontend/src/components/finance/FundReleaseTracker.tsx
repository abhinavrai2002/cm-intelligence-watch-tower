"use client";

import React, { useState } from "react";
import {
  Layers,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Plus,
  Building2,
  Calendar,
  FileText,
  ArrowRight,
} from "lucide-react";
import { FundReleaseItem, FundReleaseCreateRequest } from "@/types/financialIntelligence";
import { financialIntelligenceService } from "@/services/financialIntelligenceService";

interface FundReleaseTrackerProps {
  releases: FundReleaseItem[];
  onReleaseCreated?: (release: FundReleaseItem) => void;
  onRefresh?: () => void;
}

export const FundReleaseTracker: React.FC<FundReleaseTrackerProps> = ({
  releases,
  onReleaseCreated,
  onRefresh,
}) => {
  const [deptFilter, setDeptFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<FundReleaseCreateRequest>({
    financial_year: "2025-26",
    department_code: "RWD",
    department_name: "Rural Works Department",
    scheme_id: "RWD-SCH-01",
    scheme_name: "PMGSY Bihar Rural Connectivity",
    sanction_order_number: `FD-SAN-2025-${Math.floor(1000 + Math.random() * 9000)}`,
    allocated_amount_cr: 3000,
    released_amount_cr: 1200,
    release_date: new Date().toISOString().split("T")[0],
    release_stage: "Tranche 2",
    status: "Released",
    days_delayed: 0,
    delay_reason: "",
  });

  const filtered = releases.filter((r) => {
    if (deptFilter !== "all" && r.department_code !== deptFilter) return false;
    if (statusFilter !== "all" && r.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
    return true;
  });

  const totalAllocated = filtered.reduce((acc, curr) => acc + curr.allocated_amount_cr, 0);
  const totalReleased = filtered.reduce((acc, curr) => acc + curr.released_amount_cr, 0);
  const totalPending = filtered.reduce((acc, curr) => acc + curr.pending_release_cr, 0);
  const delayedCount = filtered.filter((r) => r.status.toLowerCase() === "delayed").length;

  const handleCreateSanction = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await financialIntelligenceService.createFundRelease(formData);
      if (onReleaseCreated) onReleaseCreated(created);
      setIsModalOpen(false);
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "released":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "pending":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      case "delayed":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      default:
        return "bg-zinc-500/10 text-zinc-400 border-zinc-500/30";
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Tranche Fund Release & Sanction Order Tracker
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Stage-wise fund sanctioning, tranche disbursement status, and Utilization Certificate (UC) bottleneck tracking
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Issue Sanction Order</span>
          </button>
        </div>
      </div>

      {/* Aggregate Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Total Sanctioned Outlay</p>
          <p className="text-xl font-bold font-mono text-foreground">
            ₹{totalAllocated.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
          </p>
          <p className="text-[11px] text-muted-foreground">{filtered.length} Monitored Tranches</p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Disbursed to Date</p>
          <p className="text-xl font-bold font-mono text-emerald-400">
            ₹{totalReleased.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
          </p>
          <p className="text-[11px] text-emerald-400/80 font-medium">
            {totalAllocated > 0 ? ((totalReleased / totalAllocated) * 100).toFixed(1) : 0}% Disbursal Ratio
          </p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Pending Disbursals</p>
          <p className="text-xl font-bold font-mono text-amber-400">
            ₹{totalPending.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr
          </p>
          <p className="text-[11px] text-muted-foreground">Awaiting Milestone Audits</p>
        </div>

        <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Delayed Releases</p>
          <p className={`text-xl font-bold font-mono ${delayedCount > 0 ? "text-rose-400" : "text-emerald-400"}`}>
            {delayedCount} Releases
          </p>
          <p className="text-[11px] text-muted-foreground">UC Bottleneck Alerts</p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Departments</option>
          <option value="EDU">Education (EDU)</option>
          <option value="HLT">Health (HLT)</option>
          <option value="RWD">Rural Works (RWD)</option>
          <option value="ENG">Energy (ENG)</option>
          <option value="RCD">Road Construction (RCD)</option>
          <option value="SWD">Social Welfare (SWD)</option>
          <option value="WRD">Water Resources (WRD)</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-border/70 bg-secondary/30 px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Disbursal Statuses</option>
          <option value="Released">Released</option>
          <option value="Pending">Pending</option>
          <option value="Delayed">Delayed</option>
        </select>
      </div>

      {/* Tranche Table */}
      <div className="overflow-x-auto rounded-lg border border-border/60">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border/60 bg-secondary/40 font-semibold text-muted-foreground">
              <th className="py-2.5 px-3">Sanction Order</th>
              <th className="py-2.5 px-3">Scheme & Department</th>
              <th className="py-2.5 px-3">Stage</th>
              <th className="py-2.5 px-3 text-right">Allocated (₹ Cr)</th>
              <th className="py-2.5 px-3 text-right">Disbursed (₹ Cr)</th>
              <th className="py-2.5 px-3 text-right">Pending (₹ Cr)</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3">Bottleneck / Delay Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-secondary/20 transition-colors">
                <td className="py-2.5 px-3 whitespace-nowrap">
                  <div className="font-mono font-medium text-foreground">{item.sanction_order_number}</div>
                  <div className="text-[11px] text-muted-foreground font-mono">{item.release_date}</div>
                </td>

                <td className="py-2.5 px-3 max-w-[220px]">
                  <div className="font-medium text-foreground truncate">{item.scheme_name || item.department_name}</div>
                  <div className="text-[11px] text-muted-foreground">{item.department_name}</div>
                </td>

                <td className="py-2.5 px-3 whitespace-nowrap">
                  <span className="font-mono font-medium text-foreground px-2 py-0.5 rounded bg-secondary/50">
                    {item.release_stage}
                  </span>
                </td>

                <td className="py-2.5 px-3 text-right font-mono text-muted-foreground whitespace-nowrap">
                  ₹{item.allocated_amount_cr.toLocaleString("en-IN")}
                </td>

                <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                  ₹{item.released_amount_cr.toLocaleString("en-IN")}
                </td>

                <td className="py-2.5 px-3 text-right font-mono text-amber-400 whitespace-nowrap">
                  ₹{item.pending_release_cr.toLocaleString("en-IN")}
                </td>

                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border ${getStatusBadge(item.status)}`}>
                    {item.status}
                  </span>
                </td>

                <td className="py-2.5 px-3 max-w-[240px]">
                  {item.days_delayed > 0 ? (
                    <div className="text-rose-400 font-medium">
                      <span className="font-bold">{item.days_delayed} days delayed:</span>{" "}
                      <span className="text-muted-foreground text-[11px]">{item.delay_reason || "Verification pending"}</span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground text-[11px]">Disbursed on schedule</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal for creating sanction */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border/80 bg-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-foreground">Issue Sanction Order</h3>
            <form onSubmit={handleCreateSanction} className="space-y-3 text-xs">
              <div>
                <label className="text-muted-foreground block mb-1">Sanction Order Number</label>
                <input
                  type="text"
                  value={formData.sanction_order_number}
                  onChange={(e) => setFormData({ ...formData, sanction_order_number: e.target.value })}
                  className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 font-mono text-foreground"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground block mb-1">Department</label>
                  <input
                    type="text"
                    value={formData.department_name}
                    onChange={(e) => setFormData({ ...formData, department_name: e.target.value })}
                    className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                    required
                  />
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Tranche Stage</label>
                  <select
                    value={formData.release_stage}
                    onChange={(e) => setFormData({ ...formData, release_stage: e.target.value })}
                    className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                  >
                    <option value="Tranche 1">Tranche 1</option>
                    <option value="Tranche 2">Tranche 2</option>
                    <option value="Tranche 3">Tranche 3</option>
                    <option value="Final Settlement">Final Settlement</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground block mb-1">Allocated (₹ Cr)</label>
                  <input
                    type="number"
                    value={formData.allocated_amount_cr}
                    onChange={(e) => setFormData({ ...formData, allocated_amount_cr: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 font-mono text-foreground"
                    required
                  />
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Disbursed (₹ Cr)</label>
                  <input
                    type="number"
                    value={formData.released_amount_cr}
                    onChange={(e) => setFormData({ ...formData, released_amount_cr: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 font-mono text-foreground"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded px-3 py-1.5 border border-border/80 text-muted-foreground hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded bg-primary px-3 py-1.5 text-primary-foreground font-semibold hover:bg-primary/90"
                >
                  {submitting ? "Sanctioning..." : "Issue Sanction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
