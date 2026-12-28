"use client";

import React, { useState } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Filter,
  Search,
  Building2,
  FileText,
  UserCheck,
  Send,
} from "lucide-react";
import { FinancialRiskItem, FinancialRiskUpdateRequest } from "@/types/financialIntelligence";
import { financialIntelligenceService } from "@/services/financialIntelligenceService";

interface FinancialRiskBottleneckPanelProps {
  risks: FinancialRiskItem[];
  onRiskUpdated?: (updated: FinancialRiskItem) => void;
}

export const FinancialRiskBottleneckPanel: React.FC<FinancialRiskBottleneckPanelProps> = ({
  risks,
  onRiskUpdated,
}) => {
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRisk, setSelectedRisk] = useState<FinancialRiskItem | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [newStatus, setNewStatus] = useState("Under Review");
  const [reviewer, setReviewer] = useState("Finance Secretary / Joint Secretary");
  const [updating, setUpdating] = useState(false);

  const filtered = risks.filter((r) => {
    if (severityFilter !== "all" && r.risk_severity !== severityFilter) return false;
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    return true;
  });

  const handleOpenReview = (risk: FinancialRiskItem) => {
    setSelectedRisk(risk);
    setReviewNotes(risk.review_notes || "");
    setNewStatus(risk.status);
    setReviewer(risk.assigned_reviewer || "Finance Secretary / Joint Secretary");
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRisk) return;

    setUpdating(true);
    try {
      const payload: FinancialRiskUpdateRequest = {
        status: newStatus,
        review_notes: reviewNotes,
        assigned_reviewer: reviewer,
      };
      const res = await financialIntelligenceService.updateRisk(selectedRisk.risk_id, payload);
      if (res && onRiskUpdated) {
        onRiskUpdated(res);
      }
      setSelectedRisk(null);
    } catch {
      // handled
    } finally {
      setUpdating(false);
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity.toUpperCase()) {
      case "CRITICAL":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      case "HIGH":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "MODERATE":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "resolved":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "under review":
      case "acknowledged":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      case "new":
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
            <ShieldAlert className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Automated Financial Risk & Bottleneck Detection Engine
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Rule-based algorithmic surveillance identifying delayed releases, pending UCs, fund parking, and pacing anomalies
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Severities</option>
            <option value="CRITICAL">Critical Risk</option>
            <option value="HIGH">High Risk</option>
            <option value="MODERATE">Moderate Risk</option>
            <option value="LOW">Low Risk</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Workflow States</option>
            <option value="New">New</option>
            <option value="Under Review">Under Review</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Risk Items Grid */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No active financial risks matching the selected filters.
          </div>
        ) : (
          filtered.map((risk) => (
            <div
              key={risk.risk_id}
              className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3 hover:border-border transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-secondary text-foreground">
                    {risk.risk_id}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getSeverityBadge(risk.risk_severity)}`}>
                    {risk.risk_severity} SEVERITY
                  </span>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${getStatusBadge(risk.status)}`}>
                    {risk.status}
                  </span>
                </div>

                <div className="text-[11px] text-muted-foreground">
                  Detected: <span className="font-mono">{new Date(risk.detected_at).toLocaleDateString()}</span> via {risk.source}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground">
                  {risk.risk_type}
                </h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Department: <strong className="text-foreground">{risk.department_name}</strong>
                  {risk.scheme_name && <> • Scheme: <strong className="text-foreground">{risk.scheme_name}</strong></>}
                  {risk.district_code && <> • District: <strong className="text-foreground">{risk.district_code}</strong></>}
                </p>
              </div>

              {/* Trigger Rule & Values */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs rounded-lg border border-border/40 bg-secondary/30 p-2.5">
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Triggering Algorithmic Rule</span>
                  <span className="font-mono text-foreground text-[11px]">{risk.triggering_rule}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Empirical Evidence & Telemetry</span>
                  <span className="text-foreground text-[11px]">{risk.supporting_values}</span>
                </div>
              </div>

              {/* Reviewer / Action */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-xs">
                <div className="text-muted-foreground text-[11px]">
                  {risk.assigned_reviewer ? (
                    <span>Assigned to: <strong className="text-foreground">{risk.assigned_reviewer}</strong></span>
                  ) : (
                    <span>Unassigned mitigation workflow</span>
                  )}
                  {risk.review_notes && (
                    <span className="block italic text-foreground/80 mt-0.5 truncate max-w-[400px]">
                      "{risk.review_notes}"
                    </span>
                  )}
                </div>

                <button
                  onClick={() => handleOpenReview(risk)}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-secondary px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary/80 transition-colors"
                >
                  <UserCheck className="h-3.5 w-3.5 text-primary" />
                  <span>Review & Update Workflow</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Review Modal */}
      {selectedRisk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border/80 bg-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-primary" />
              Update Risk Mitigation Workflow: {selectedRisk.risk_id}
            </h3>

            <p className="text-xs text-muted-foreground">
              {selectedRisk.risk_type} — {selectedRisk.department_name}
            </p>

            <form onSubmit={handleSaveReview} className="space-y-3 text-xs">
              <div>
                <label className="text-muted-foreground block mb-1">Workflow Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                >
                  <option value="New">New</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Acknowledged">Acknowledged</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Dismissed">Dismissed</option>
                </select>
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">Assigned Officer / Reviewer</label>
                <input
                  type="text"
                  value={reviewer}
                  onChange={(e) => setReviewer(e.target.value)}
                  className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                  required
                />
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">Executive Directives & Mitigation Notes</label>
                <textarea
                  rows={3}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="e.g. Directive issued to executing engineer to submit UC within 7 working days or freeze next tranche release."
                  className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setSelectedRisk(null)}
                  className="rounded px-3 py-1.5 border border-border/80 text-muted-foreground hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="rounded bg-primary px-3 py-1.5 text-primary-foreground font-semibold hover:bg-primary/90"
                >
                  {updating ? "Updating..." : "Commit Mitigation Directive"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
