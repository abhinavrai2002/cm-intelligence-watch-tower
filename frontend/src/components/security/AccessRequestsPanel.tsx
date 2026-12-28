"use client";

import React, { useState } from "react";
import {
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Shield,
  Send,
  Plus,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import {
  AccessRequestItem,
  AccessRequestCreateRequest,
  AccessRequestReviewRequest,
} from "@/types/securityAdmin";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface AccessRequestsPanelProps {
  requests: AccessRequestItem[];
  isLoading?: boolean;
  onSubmitRequest: (payload: AccessRequestCreateRequest) => Promise<void>;
  onReviewRequest: (requestId: string, payload: AccessRequestReviewRequest) => Promise<void>;
  onRefresh?: () => void;
}

export const AccessRequestsPanel: React.FC<AccessRequestsPanelProps> = ({
  requests,
  isLoading = false,
  onSubmitRequest,
  onReviewRequest,
  onRefresh,
}) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeReviewId, setActiveReviewId] = useState<string | null>(null);
  const [decision, setDecision] = useState<"APPROVED" | "REJECTED">("APPROVED");
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewerName, setReviewerName] = useState("Dr. S. Siddhartha, IAS");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // New request form state
  const [requestType, setRequestType] = useState("TEMPORARY_PERMISSION");
  const [reason, setReason] = useState("");
  const [durationDays, setDurationDays] = useState(14);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReviewId) return;

    setIsSubmittingReview(true);
    try {
      await onReviewRequest(activeReviewId, {
        decision,
        review_notes: reviewNotes || "Administrative verification concluded.",
        reviewer_name: reviewerName,
      });
      setActiveReviewId(null);
      setReviewNotes("");
      if (onRefresh) onRefresh();
    } catch {
      // Handled
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingRequest(true);
    try {
      await onSubmitRequest({
        request_type: requestType,
        reason,
        duration_days: durationDays,
      });
      setIsCreateModalOpen(false);
      setReason("");
      if (onRefresh) onRefresh();
    } catch {
      // Handled
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Clock className="h-4 w-4 text-sky-600" />
            Access Request & Elevation Approval Workflow
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Formal governance workflow for requesting temporary role elevations, cross-district audits, and departmental permissions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh} className="h-8 px-2">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            className="text-xs h-8 px-3 gap-1.5 font-bold"
          >
            <Plus className="h-3.5 w-3.5" />
            Request Elevation
          </Button>
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Loading access requests...
          </div>
        ) : requests.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            No access requests pending.
          </div>
        ) : (
          requests.map((r) => (
            <div
              key={r.request_id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-200">
                    {r.request_id}
                  </span>
                  <Badge
                    variant={
                      r.status === "APPROVED"
                        ? "success"
                        : r.status === "REJECTED"
                        ? "danger"
                        : "warning"
                    }
                    className="text-[10px]"
                  >
                    {r.status}
                  </Badge>
                  <span className="text-[10px] text-slate-400">
                    {r.request_type} • Requested by {r.full_name} (@{r.username})
                  </span>
                </div>

                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {r.requested_role_name || r.request_type}
                </div>

                <p className="text-[11px] text-slate-500 line-clamp-1">
                  {r.reason}
                </p>

                {r.review_notes && (
                  <div className="text-[10px] text-slate-600 dark:text-slate-400 italic">
                    Reviewer Notes: &quot;{r.review_notes}&quot; by {r.reviewed_by}
                  </div>
                )}
              </div>

              {/* Review button if pending */}
              {r.status === "PENDING" && (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveReviewId(r.request_id)}
                    className="h-7 text-xs font-semibold gap-1 bg-sky-600 hover:bg-sky-700 border-sky-600"
                  >
                    <Send className="h-3 w-3" />
                    Review & Decide
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Review Dialog */}
      {activeReviewId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-primary" />
                Decide Access Request: {activeReviewId}
              </h4>
              <button onClick={() => setActiveReviewId(null)} className="text-slate-400">
                ✕
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Determination
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDecision("APPROVED")}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      decision === "APPROVED"
                        ? "bg-emerald-500 text-white border-emerald-500"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    APPROVE ACCESS
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecision("REJECTED")}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      decision === "REJECTED"
                        ? "bg-rose-500 text-white border-rose-500"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    REJECT REQUEST
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Reviewing Officer
                </label>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Official Justification / Conditions
                </label>
                <textarea
                  rows={2}
                  value={reviewNotes}
                  placeholder="Record scope limits, duration caveats, or reason for rejection..."
                  onChange={(e) => setReviewNotes(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="sm" type="button" onClick={() => setActiveReviewId(null)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={isSubmittingReview} className="font-bold">
                  {isSubmittingReview ? "Recording..." : "Submit Determination"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Request Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Send className="h-4 w-4 text-sky-600" />
                Submit Access Elevation Request
              </h4>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Elevation Type
                </label>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                >
                  <option value="TEMPORARY_PERMISSION">Temporary Elevated Action</option>
                  <option value="DISTRICT_ACCESS">Adjacent District Jurisdiction</option>
                  <option value="DEPARTMENT_ACCESS">Inter-Department Data Access</option>
                  <option value="ROLE_ELEVATION">Role Hierarchy Elevation</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Requested Validity (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={durationDays}
                  onChange={(e) => setDurationDays(parseInt(e.target.value) || 14)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Official Administrative Justification *
                </label>
                <textarea
                  rows={3}
                  required
                  value={reason}
                  placeholder="Detail the audit, emergency, or departmental assignment requiring elevated clearance..."
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={isSubmittingRequest} className="font-bold">
                  {isSubmittingRequest ? "Submitting..." : "Submit to Secretariat"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
