"use client";

import React, { useState } from "react";
import {
  X,
  FileText,
  Printer,
  Download,
  CheckCircle,
  Clock,
  AlertTriangle,
  Sparkles,
  Layers,
  History,
  ShieldCheck,
  Building2,
  Calendar,
  Send,
  DownloadCloud,
} from "lucide-react";
import {
  ReportDetailItem,
  ReportReviewCreateRequest,
} from "@/types/reports";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface ReportDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: ReportDetailItem | null;
  isLoading?: boolean;
  onExport: (reportId: string, format: string) => void;
  onSubmitReview: (reportId: string, payload: ReportReviewCreateRequest) => Promise<void>;
  onTriggerPrintView: (report: ReportDetailItem) => void;
}

export const ReportDetailModal: React.FC<ReportDetailModalProps> = ({
  isOpen,
  onClose,
  report,
  isLoading = false,
  onExport,
  onSubmitReview,
  onTriggerPrintView,
}) => {
  const [activeTab, setActiveTab] = useState<
    "overview" | "sections" | "review" | "versions" | "exports"
  >("overview");

  // Review Form state
  const [reviewStatus, setReviewStatus] = useState<
    "APPROVED" | "REJECTED" | "REVISION_REQUESTED"
  >("APPROVED");
  const [reviewerName, setReviewerName] = useState("Cabinet Secretariat Reviewer");
  const [reviewerRole, setReviewerRole] = useState("Principal Secretary / Review Officer");
  const [reviewComments, setReviewComments] = useState("");
  const [recommendedRevisions, setRecommendedRevisions] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report) return;
    setIsSubmittingReview(true);
    setReviewSuccessMsg(null);
    try {
      await onSubmitReview(report.report_id, {
        reviewer_name: reviewerName,
        reviewer_role: reviewerRole,
        review_status: reviewStatus,
        review_comments: reviewComments || "Executive review concluded and recorded.",
        recommended_revisions: recommendedRevisions || undefined,
      });
      setReviewSuccessMsg("Sign-off submitted and recorded in governance audit ledger.");
      setReviewComments("");
      setRecommendedRevisions("");
    } catch {
      // Handled
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-navy-900 text-white">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-500">
                  {report?.report_id}
                </span>
                <Badge variant="navy" className="text-[10px]">
                  {report?.classification || "RESTRICTED"}
                </Badge>
                {report?.is_demo_data && (
                  <Badge variant="warning" className="text-[10px]">
                    PROVISIONAL DATA
                  </Badge>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                {report?.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {report && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onTriggerPrintView(report)}
                  className="h-8 text-xs gap-1.5"
                  title="Print Official Dossier"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Print / PDF</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onExport(report.report_id, "CSV")}
                  className="h-8 text-xs gap-1.5"
                  title="Export Raw Data CSV"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">CSV</span>
                </Button>
              </>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium overflow-x-auto">
          {[
            { id: "overview", label: "Executive Summary & KPIs" },
            { id: "sections", label: `Sections (${report?.sections?.length ?? 0})` },
            { id: "review", label: `Review & Sign-Off (${report?.reviews?.length ?? 0})` },
            { id: "versions", label: `Version History (v${report?.version || 1}.0)` },
            { id: "exports", label: `Export Logs (${report?.export_logs?.length ?? 0})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-3 border-b-2 font-semibold transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading || !report ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              Loading report details...
            </div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-6 animate-in fade-in">
                  {/* Metadata Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Category
                      </span>
                      <div className="font-bold text-xs text-slate-800 dark:text-slate-200 mt-0.5">
                        {report.category}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Reporting Period
                      </span>
                      <div className="font-bold text-xs text-slate-800 dark:text-slate-200 mt-0.5">
                        {report.reporting_period}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Date Span
                      </span>
                      <div className="font-bold text-xs text-slate-800 dark:text-slate-200 mt-0.5">
                        {report.start_date} to {report.end_date}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Data Coverage
                      </span>
                      <div className="font-bold text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {report.data_coverage_pct}% Verified
                      </div>
                    </div>
                  </div>

                  {/* Executive Summary Section */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                        Executive Summary
                      </h4>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                      {report.summary_content || report.description || "Executive summary compiled across relevant line departments and district secretariats."}
                    </p>
                  </div>

                  {/* AI Synthesized Intelligence */}
                  {report.ai_summary_content && (
                    <div className="p-4 rounded-xl bg-gradient-to-r from-saffron-500/10 via-primary/5 to-transparent border border-saffron-500/20 space-y-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-saffron-500" />
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                          AI Executive Synthesis & Anomaly Detection
                        </h4>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {report.ai_summary_content}
                      </p>
                    </div>
                  )}

                  {/* Traceability & Audit Box */}
                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs text-slate-500">
                    <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      Data Traceability & Governance Compliance Note
                    </div>
                    <div className="text-[11px] leading-relaxed">
                      Generated by <span className="font-semibold text-slate-700 dark:text-slate-300">{report.generated_by}</span> ({report.generated_by_role || "Executive Analyst"}). Verified against CFMS Treasury records, BPGRA sub-divisional logs, and SDRF telemetry.
                    </div>
                    {report.missing_data_notes && (
                      <div className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">
                        Coverage Caveat: {report.missing_data_notes}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: SECTIONS */}
              {activeTab === "sections" && (
                <div className="space-y-4 animate-in fade-in">
                  {report.sections && report.sections.length > 0 ? (
                    report.sections.map((sec, idx) => (
                      <div
                        key={sec.section_id || idx}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[10px]">
                              {sec.section_order || idx + 1}
                            </span>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                              {sec.section_title}
                            </h4>
                          </div>
                          <Badge variant="outline" className="text-[10px]">
                            {sec.section_type}
                          </Badge>
                        </div>

                        {/* Content display */}
                        {sec.content && (
                          <div className="text-xs text-slate-600 dark:text-slate-300">
                            {typeof sec.content === "string" ? (
                              <p className="whitespace-pre-line">{sec.content}</p>
                            ) : (
                              <pre className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 text-[11px] font-mono overflow-x-auto border border-slate-200 dark:border-slate-800">
                                {JSON.stringify(sec.content, null, 2)}
                              </pre>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-slate-400 text-xs">
                      No standalone custom section blocks registered for this report.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: REVIEW & SIGN-OFF */}
              {activeTab === "review" && (
                <div className="space-y-6 animate-in fade-in">
                  {/* Current Reviews */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                      Sign-Off Ledger & Audit Comments
                    </h4>

                    {report.reviews && report.reviews.length > 0 ? (
                      <div className="space-y-2">
                        {report.reviews.map((rev) => (
                          <div
                            key={rev.review_id}
                            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 text-xs space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {rev.reviewer_name} ({rev.reviewer_role})
                              </span>
                              <Badge
                                variant={
                                  rev.review_status === "APPROVED"
                                    ? "success"
                                    : rev.review_status === "REVISION_REQUESTED"
                                    ? "warning"
                                    : "danger"
                                }
                                className="text-[10px]"
                              >
                                {rev.review_status}
                              </Badge>
                            </div>
                            <p className="text-slate-600 dark:text-slate-300">
                              {rev.review_comments}
                            </p>
                            {rev.recommended_revisions && (
                              <div className="p-2 rounded bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 text-[11px]">
                                <span className="font-semibold">Revisions:</span> {rev.recommended_revisions}
                              </div>
                            )}
                            <div className="text-[10px] text-slate-400">
                              Reviewed on {new Date(rev.reviewed_at).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
                        No official executive sign-off comments recorded yet.
                      </div>
                    )}
                  </div>

                  {/* Submit Review Form */}
                  <form
                    onSubmit={handleReviewSubmit}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
                  >
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                      Record Executive Review & Sign-Off
                    </h4>

                    {reviewSuccessMsg && (
                      <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 text-xs">
                        {reviewSuccessMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                          Reviewer Name
                        </label>
                        <input
                          type="text"
                          value={reviewerName}
                          onChange={(e) => setReviewerName(e.target.value)}
                          className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                          Official Designation
                        </label>
                        <input
                          type="text"
                          value={reviewerRole}
                          onChange={(e) => setReviewerRole(e.target.value)}
                          className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                          Decision
                        </label>
                        <select
                          value={reviewStatus}
                          onChange={(e) => setReviewStatus(e.target.value as any)}
                          className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                        >
                          <option value="APPROVED">APPROVE & RATIFY</option>
                          <option value="REVISION_REQUESTED">REQUEST REVISION</option>
                          <option value="REJECTED">REJECT REPORT</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                        Review Remarks & Executive Endorsement
                      </label>
                      <textarea
                        rows={2}
                        value={reviewComments}
                        placeholder="Add review feedback, executive ratification remarks, or Cabinet directive context..."
                        onChange={(e) => setReviewComments(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>

                    {reviewStatus === "REVISION_REQUESTED" && (
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                          Recommended Revisions
                        </label>
                        <input
                          type="text"
                          value={recommendedRevisions}
                          placeholder="Specific data reconciliations or annexures requested..."
                          onChange={(e) => setRecommendedRevisions(e.target.value)}
                          className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                        />
                      </div>
                    )}

                    <div className="pt-1 flex justify-end">
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={isSubmittingReview}
                        className="text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 border-emerald-600 font-bold"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {isSubmittingReview ? "Submitting..." : "Submit Formal Sign-Off"}
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 4: VERSIONS */}
              {activeTab === "versions" && (
                <div className="space-y-3 animate-in fade-in">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                    Immutable Version History
                  </h4>
                  {report.versions && report.versions.length > 0 ? (
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                      {report.versions.map((ver) => (
                        <div key={ver.version_id} className="p-3.5 flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                                v{ver.version_number}.0
                              </span>
                              <span className="text-slate-600 dark:text-slate-400">
                                {ver.change_summary}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              Created by {ver.created_by} on {new Date(ver.created_at).toLocaleString()}
                            </div>
                          </div>
                          <Badge variant="outline" className="text-[10px]">
                            Snapshot Saved
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-xs text-slate-400">
                      Version 1.0 initial baseline active.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: EXPORTS */}
              {activeTab === "exports" && (
                <div className="space-y-3 animate-in fade-in">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                    Export Download & Delivery Logs
                  </h4>
                  {report.export_logs && report.export_logs.length > 0 ? (
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                      {report.export_logs.map((log) => (
                        <div key={log.log_id} className="p-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <DownloadCloud className="h-4 w-4 text-sky-600" />
                            <div>
                              <div className="font-medium text-slate-800 dark:text-slate-200">
                                {log.file_name}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                Exported by {log.exported_by} • {new Date(log.exported_at).toLocaleString()}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant="navy" className="text-[10px]">
                              {log.export_format}
                            </Badge>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {log.download_count} downloads
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-xs text-slate-400">
                      No previous export downloads recorded for this report.
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-center justify-between text-xs">
          <span className="text-slate-400">
            CM Intelligence Watchtower • Phase 15 Centralized Reporting Engine
          </span>
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
