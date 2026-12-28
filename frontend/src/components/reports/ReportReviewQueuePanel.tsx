"use client";

import React, { useState } from "react";
import {
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Eye,
  Send,
  Shield,
  FileText,
  Filter,
} from "lucide-react";
import { ReportItem, ReportReviewCreateRequest } from "@/types/reports";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface ReportReviewQueuePanelProps {
  pendingReports: ReportItem[];
  isLoading?: boolean;
  onViewReport: (reportId: string) => void;
  onSubmitReview: (reportId: string, payload: ReportReviewCreateRequest) => Promise<void>;
  onRefresh?: () => void;
}

export const ReportReviewQueuePanel: React.FC<ReportReviewQueuePanelProps> = ({
  pendingReports,
  isLoading = false,
  onViewReport,
  onSubmitReview,
  onRefresh,
}) => {
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [decision, setDecision] = useState<"APPROVED" | "REJECTED" | "REVISION_REQUESTED">("APPROVED");
  const [reviewerName, setReviewerName] = useState("Chief Secretary / Review Officer");
  const [reviewerRole, setReviewerRole] = useState("Cabinet Executive Officer");
  const [comments, setComments] = useState("");
  const [revisions, setRevisions] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleOpenReview = (report: ReportItem) => {
    setActiveReportId(report.report_id);
    setComments(`Executive review conducted for ${report.title}. Findings verified.`);
    setSuccessMsg(null);
  };

  const handleCloseReview = () => {
    setActiveReportId(null);
    setComments("");
    setRevisions("");
    setSuccessMsg(null);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReportId) return;

    setIsSubmitting(true);
    try {
      await onSubmitReview(activeReportId, {
        reviewer_name: reviewerName,
        reviewer_role: reviewerRole,
        review_status: decision,
        review_comments: comments || "Sign-off recorded.",
        recommended_revisions: revisions || undefined,
      });
      setSuccessMsg("Decision recorded in official governance audit trail.");
      setTimeout(() => {
        handleCloseReview();
        if (onRefresh) onRefresh();
      }, 1200);
    } catch {
      // Handled
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-500" />
            Executive Review & Sign-Off Queue
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Dossiers requiring formal administrative endorsement prior to Cabinet distribution.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="warning" className="text-xs font-bold px-2 py-0.5">
            {pendingReports.length} Pending Sign-Off
          </Badge>
        </div>
      </div>

      {/* Review list */}
      {isLoading ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Loading review queue...
        </div>
      ) : pendingReports.length === 0 ? (
        <div className="py-8 text-center space-y-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          <CheckCircle className="h-6 w-6 text-emerald-500 mx-auto" />
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            All Executive Reports are Reviewed & Cleared
          </div>
          <p className="text-[11px] text-slate-400">
            No dossiers currently require executive sign-off.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pendingReports.map((item) => (
            <div
              key={item.report_id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-200">
                    {item.report_id}
                  </span>
                  <Badge variant="navy" className="text-[10px]">
                    {item.category}
                  </Badge>
                  <Badge variant="warning" className="text-[10px]">
                    PENDING SIGN-OFF
                  </Badge>
                  <span className="text-[10px] text-slate-400">
                    v{item.version}.0 • {item.reporting_period}
                  </span>
                </div>

                <div className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                  {item.title}
                </div>

                <p className="text-[11px] text-slate-500 line-clamp-1">
                  {item.description || "Comprehensive governance intelligence synthesis."}
                </p>

                <div className="text-[10px] text-slate-400 flex items-center gap-3">
                  <span>Author: {item.generated_by}</span>
                  <span>Span: {item.start_date} to {item.end_date}</span>
                  <span className="text-emerald-600 font-semibold">{item.data_coverage_pct}% Data Coverage</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewReport(item.report_id)}
                  className="h-8 text-xs gap-1"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Inspect
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenReview(item)}
                  className="h-8 text-xs gap-1 font-semibold bg-amber-600 hover:bg-amber-700 border-amber-600"
                >
                  <Send className="h-3.5 w-3.5" />
                  Sign-Off
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Sign-off Dialog / Overlay */}
      {activeReportId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-lg shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-primary" />
                Sign-Off Decision for {activeReportId}
              </h4>
              <button
                onClick={handleCloseReview}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            {successMsg && (
              <div className="p-2.5 rounded bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Executive Determination
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "APPROVED", label: "Approve", color: "text-emerald-700 border-emerald-400 bg-emerald-50 dark:bg-emerald-950/20" },
                    { id: "REVISION_REQUESTED", label: "Request Revision", color: "text-amber-700 border-amber-400 bg-amber-50 dark:bg-amber-950/20" },
                    { id: "REJECTED", label: "Reject", color: "text-red-700 border-red-400 bg-red-50 dark:bg-red-950/20" },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDecision(d.id as any)}
                      className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                        decision === d.id
                          ? `${d.color} ring-2 ring-primary/40`
                          : "border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Signatory Name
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
                    Role / Title
                  </label>
                  <input
                    type="text"
                    value={reviewerRole}
                    onChange={(e) => setReviewerRole(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Executive Endorsement Remarks
                </label>
                <textarea
                  rows={2}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                  placeholder="Official comments on data validity, departmental commitments, or Cabinet agenda inclusion..."
                />
              </div>

              {decision === "REVISION_REQUESTED" && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Requested Amendments
                  </label>
                  <input
                    type="text"
                    value={revisions}
                    onChange={(e) => setRevisions(e.target.value)}
                    placeholder="Specific metrics to verify or annexures required..."
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={handleCloseReview}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={isSubmitting}
                  className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 border-emerald-600"
                >
                  {isSubmitting ? "Recording..." : "Record Official Sign-Off"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
