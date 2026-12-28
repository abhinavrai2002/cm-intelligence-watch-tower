"use client";

import React, { useState } from "react";
import {
  FileCheck2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  Star,
  Eye,
  Clock,
} from "lucide-react";
import { GrievanceRecordItem } from "@/types/grievanceIntelligence";

interface ResolutionVerificationPanelProps {
  grievances: GrievanceRecordItem[];
  onSelectGrievance: (grv: GrievanceRecordItem) => void;
  onVerifyResolution?: (grievanceId: string, status: string, remarks: string) => Promise<void>;
  loading?: boolean;
}

export function ResolutionVerificationPanel({
  grievances,
  onSelectGrievance,
  onVerifyResolution,
  loading = false,
}: ResolutionVerificationPanelProps) {
  const [selectedGrievance, setSelectedGrievance] = useState<GrievanceRecordItem | null>(null);
  const [verificationRemarks, setVerificationRemarks] = useState("");
  const [decision, setDecision] = useState("VERIFIED_SATISFACTORY");
  const [submitting, setSubmitting] = useState(false);

  // Filter cases awaiting verification or recently verified
  const pendingQueue = grievances.filter(
    (g) => g.status === "PENDING_VERIFICATION" || g.verification_status === "PENDING_VERIFICATION"
  );
  const verifiedCases = grievances.filter(
    (g) => g.status === "VERIFIED" || g.verification_status === "VERIFIED_SATISFACTORY"
  );

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGrievance || !onVerifyResolution || !verificationRemarks) return;
    setSubmitting(true);
    await onVerifyResolution(selectedGrievance.grievance_id, decision, verificationRemarks);
    setSelectedGrievance(null);
    setVerificationRemarks("");
    setSubmitting(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-primary" />
            Independent Resolution Quality & Citizen Verification
          </h3>
          <p className="text-xs text-muted-foreground">
            Two-stage validation to prevent false closure: departmental resolution audit and telephonic citizen verification
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-600 font-semibold border border-amber-500/20">
            {pendingQueue.length} Awaiting Verification
          </span>
          <span className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-600 font-semibold border border-emerald-500/20">
            {verifiedCases.length} Verified Closed
          </span>
        </div>
      </div>

      {/* Verification Queue Table */}
      <div className="bg-card border border-border/70 rounded-lg p-4 space-y-3">
        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-amber-500" />
          Pending Verification Queue
        </h4>

        <div className="overflow-x-auto border border-border/60 rounded-md">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] border-b border-border">
              <tr>
                <th className="py-2.5 px-3">Grievance ID</th>
                <th className="py-2.5 px-3">Citizen & Location</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Department Resolution Summary</th>
                <th className="py-2.5 px-3">Resolution Date</th>
                <th className="py-2.5 px-3 text-right">Audit Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {pendingQueue.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-muted-foreground">
                    Verification queue is clear. All reported resolutions have been verified.
                  </td>
                </tr>
              ) : (
                pendingQueue.map((g) => (
                  <tr key={g.grievance_id} className="hover:bg-muted/30">
                    <td className="py-2.5 px-3 font-mono font-semibold text-primary">
                      {g.grievance_id}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-foreground">{g.citizen_name_masked}</div>
                      <div className="text-[10px] text-muted-foreground">{g.district_name}</div>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-foreground">{g.category_name}</td>
                    <td className="py-2.5 px-3 max-w-[260px] truncate text-foreground/90">
                      {g.resolution_summary || g.action_taken || "Action reported by officer"}
                    </td>
                    <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                      {g.resolution_date || g.sla_deadline_date}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedGrievance(g)}
                        className="px-2.5 py-1 rounded bg-primary text-primary-foreground font-medium text-[11px] hover:bg-primary/90 mr-1.5"
                      >
                        Audit / Verify
                      </button>
                      <button
                        onClick={() => onSelectGrievance(g)}
                        className="p-1 rounded text-muted-foreground hover:text-foreground inline-flex items-center"
                        title="View Full Profile"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verification Audit Modal */}
      {selectedGrievance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl p-5 w-full max-w-lg space-y-4 shadow-xl">
            <h4 className="text-sm font-bold text-foreground">
              Audit & Verify Resolution: {selectedGrievance.grievance_id}
            </h4>
            <div className="text-xs text-muted-foreground">
              {selectedGrievance.subject} ({selectedGrievance.district_name})
            </div>

            <div className="p-3 bg-muted/30 rounded border border-border/50 text-xs space-y-1">
              <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                Department Claimed Action:
              </span>
              <p className="text-foreground leading-relaxed">
                {selectedGrievance.resolution_summary || selectedGrievance.action_taken}
              </p>
            </div>

            <form onSubmit={handleVerifySubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-medium text-foreground block mb-1">
                  Verification Decision
                </label>
                <select
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                  className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                >
                  <option value="VERIFIED_SATISFACTORY">
                    VERIFIED SATISFACTORY (Close Grievance)
                  </option>
                  <option value="VERIFIED_UNSATISFACTORY">
                    VERIFIED UNSATISFACTORY (Reopen with Notice)
                  </option>
                  <option value="NEEDS_REOPENING">
                    NEEDS REOPENING (Citizen Dispute / Quality Flaw)
                  </option>
                </select>
              </div>

              <div>
                <label className="font-medium text-foreground block mb-1">
                  Verification Findings & Telephonic Notes *
                </label>
                <textarea
                  rows={3}
                  placeholder="Record citizen confirmation or field auditor observation..."
                  value={verificationRemarks}
                  onChange={(e) => setVerificationRemarks(e.target.value)}
                  className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setSelectedGrievance(null)}
                  className="px-3 py-1.5 text-xs rounded border border-border text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3 py-1.5 text-xs rounded bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Confirm Verification"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
