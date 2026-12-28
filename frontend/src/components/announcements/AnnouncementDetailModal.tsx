"use client";

import React, { useState } from "react";
import {
  AnnouncementItem,
  TimelineEventItem,
  ProgressUpdateItem,
  EvidenceItem,
  AnnouncementRiskItem,
  AnnouncementDetailResponse,
} from "@/types/announcement";
import {
  X,
  Building,
  User,
  Calendar,
  IndianRupee,
  ShieldAlert,
  CheckCircle2,
  Clock,
  FileText,
  ExternalLink,
  Award,
  Layers,
  MapPin,
  AlertTriangle,
  History,
  FileCheck2,
  PlusCircle,
  Share2,
} from "lucide-react";

interface AnnouncementDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  detail: AnnouncementDetailResponse | null;
  isLoading?: boolean;
  onOpenProgressModal: (announcement: AnnouncementItem) => void;
  onOpenEvidenceModal: (announcement: AnnouncementItem) => void;
  onVerifyAction?: (announcementId: string, type: "SOURCE" | "COMPLETION", status: "VERIFIED" | "REJECTED") => void;
}

export const AnnouncementDetailModal: React.FC<AnnouncementDetailModalProps> = ({
  isOpen,
  onClose,
  detail,
  isLoading,
  onOpenProgressModal,
  onOpenEvidenceModal,
  onVerifyAction,
}) => {
  const [activeTab, setActiveTab] = useState<
    "overview" | "timeline" | "progress" | "evidence" | "risks"
  >("overview");

  if (!isOpen || !detail) return null;

  const a = detail.announcement;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-900 text-white flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold text-saffron bg-slate-800 px-2 py-0.5 rounded">
                {a.announcement_id}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-900/80 text-blue-200 border border-blue-700/50">
                {a.category.replace(/_/g, " ")}
              </span>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  a.priority === "CRITICAL"
                    ? "bg-rose-950 text-rose-300 border border-rose-800"
                    : a.priority === "HIGH"
                    ? "bg-amber-950 text-amber-300 border border-amber-800"
                    : "bg-slate-800 text-slate-300"
                }`}
              >
                {a.priority} Priority
              </span>
              <span className="text-[10px] font-semibold text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">
                DEMO DATA
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white line-clamp-2">
              {a.title}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2">
              <div className="flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span>{a.department}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{a.district} ({a.division || "Statewide"})</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Announced: {a.announced_date}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 sm:px-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab("overview")}
            className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "overview"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            Executive Overview
          </button>
          <button
            onClick={() => setActiveTab("timeline")}
            className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === "timeline"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Timeline</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 text-slate-700">
              {detail.timeline.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("progress")}
            className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === "progress"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Progress Milestones</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 text-slate-700">
              {detail.progress_history.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("evidence")}
            className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === "evidence"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Evidence Repository</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 text-slate-700">
              {detail.evidence.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("risks")}
            className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === "risks"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Risk Engine</span>
            {detail.risks.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-100 text-rose-800 font-bold">
                {detail.risks.length}
              </span>
            )}
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === "overview" && (
            <div className="space-y-5">
              {/* Original Statement Banner */}
              {a.original_statement && (
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
                  <div className="text-[10px] font-bold text-amber-900 uppercase tracking-wider mb-1">
                    Original Chief Minister Pronouncement / Mandate (Bilingual)
                  </div>
                  <p className="text-xs font-medium text-amber-950 italic leading-relaxed">
                    "{a.original_statement}"
                  </p>
                </div>
              )}

              {/* Status and Progress Summary Card */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Physical Progress
                  </div>
                  <div className="text-2xl font-black text-slate-900 mt-1">
                    {a.progress_pct}%
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div
                      className="bg-navy h-full rounded-full"
                      style={{ width: `${a.progress_pct}%` }}
                    />
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Target Deadline
                  </div>
                  <div className="text-sm font-black font-mono text-slate-900 mt-1">
                    {a.deadline}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">
                    {a.days_overdue && a.days_overdue > 0 ? (
                      <span className="text-red-600 font-bold">
                        {a.days_overdue} days overdue
                      </span>
                    ) : a.days_remaining !== undefined && a.days_remaining !== null ? (
                      <span>{a.days_remaining} days remaining</span>
                    ) : (
                      "Target passed"
                    )}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Estimated Budget
                  </div>
                  <div className="text-lg font-black text-slate-900 mt-1">
                    {a.estimated_budget_cr ? `₹${a.estimated_budget_cr} Cr` : "N/A"}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Actual: ₹{a.actual_expenditure_cr || 0} Cr
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Source Audit
                  </div>
                  <div className="text-xs font-bold text-emerald-700 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{a.source_verification_status}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">
                    {a.source_name}
                  </div>
                </div>
              </div>

              {/* Accountability & Nodal Officers */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-navy" />
                  <span>Accountability & Departmental Execution</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-slate-500 text-[11px]">Lead Department</div>
                    <div className="font-semibold text-slate-900 mt-0.5">
                      {a.department} ({a.department_code})
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-[11px]">Nodal Officer</div>
                    <div className="font-semibold text-slate-900 mt-0.5">
                      {a.responsible_officer || "Not assigned"}
                    </div>
                    {a.responsible_designation && (
                      <div className="text-slate-500 text-[10px]">
                        {a.responsible_designation}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="text-slate-500 text-[11px]">Supporting Departments</div>
                    <div className="text-slate-800 mt-0.5">
                      {a.supporting_departments?.join(", ") || "None specified"}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-[11px]">Verified Delivered</div>
                    <div className="mt-0.5">
                      {a.is_verified_completion ? (
                        <span className="text-emerald-700 font-bold">
                          Yes — Audited by {a.completion_verifier || "State Cell"} (
                          {a.completion_verified_date})
                        </span>
                      ) : (
                        <span className="text-slate-600">Pending final audit</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Taken Summary */}
              {a.action_taken_summary && (
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-1.5">
                    Latest Executive Field Review
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {a.action_taken_summary}
                  </p>
                  {a.notes && (
                    <p className="text-[11px] text-slate-500 mt-2 border-t border-slate-200/80 pt-1.5">
                      <span className="font-semibold">Notes:</span> {a.notes}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === "timeline" && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Chronological record of government actions, Cabinet resolutions, field progress, and verification checkpoints.
              </p>
              <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {detail.timeline.map((evt, idx) => (
                  <div key={evt.event_id || idx} className="relative">
                    <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-navy ring-4 ring-white" />
                    <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]">
                        <span className="font-bold text-slate-900">{evt.title}</span>
                        <span className="font-mono text-slate-400 text-[10px]">
                          {evt.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{evt.description}</p>
                      <div className="text-[10px] text-slate-500 mt-1.5 flex items-center gap-1">
                        <span className="font-semibold">Actor:</span>
                        <span>{evt.actor}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "progress" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  History of milestone updates submitted by executing engineers and nodal officers.
                </p>
                <button
                  onClick={() => onOpenProgressModal(a)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-navy text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Update Progress</span>
                </button>
              </div>

              {detail.progress_history.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">
                  No progress updates logged yet. Click "Update Progress" to record the first milestone.
                </div>
              ) : (
                <div className="space-y-3">
                  {detail.progress_history.map((upd) => (
                    <div
                      key={upd.update_id}
                      className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-slate-900">
                            {upd.new_progress_pct}%
                          </span>
                          <span className="text-[10px] text-slate-400">
                            (was {upd.previous_progress_pct}%)
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            {upd.milestone_title}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">
                          {upd.update_date}
                        </span>
                      </div>
                      {upd.notes && (
                        <p className="text-xs text-slate-600">{upd.notes}</p>
                      )}
                      <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-100 pt-1.5">
                        <span>Submitted by: {upd.updated_by}</span>
                        <span className="font-semibold text-emerald-700">
                          {upd.verification_status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "evidence" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  Verification repository: physical inspection reports, geo-stamped photos, and certificates.
                </p>
                <button
                  onClick={() => onOpenEvidenceModal(a)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Attach Evidence</span>
                </button>
              </div>

              {detail.evidence.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">
                  No evidence uploaded yet. Attach ground verification records to certify completion.
                </div>
              ) : (
                <div className="space-y-3">
                  {detail.evidence.map((ev) => (
                    <div
                      key={ev.evidence_id}
                      className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                              {ev.evidence_type}
                            </span>
                            <span className="font-bold text-slate-900 text-xs">
                              {ev.title}
                            </span>
                          </div>
                          {ev.description && (
                            <p className="text-xs text-slate-600 mt-1">
                              {ev.description}
                            </p>
                          )}
                        </div>
                        <a
                          href={ev.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy hover:underline shrink-0"
                        >
                          <span>Open Doc</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-500 border-t border-slate-100 pt-2 mt-2 gap-2">
                        <span>Submitted by: {ev.submitted_by} ({ev.submitted_date})</span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-emerald-700">
                            {ev.verification_status}
                          </span>
                          {ev.verified_by && (
                            <span className="text-slate-400">
                              by {ev.verified_by}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "risks" && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Automated rules engine risk detection assessing deadline bottlenecks and land/utility blockages.
              </p>

              {detail.risks.length === 0 ? (
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>No critical risks detected. Implementation trajectory is on schedule.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {detail.risks.map((r) => (
                    <div
                      key={r.risk_id}
                      className={`p-4 rounded-xl border ${
                        r.risk_level === "CRITICAL"
                          ? "bg-rose-50/70 border-rose-200 text-rose-950"
                          : "bg-amber-50/70 border-amber-200 text-amber-950"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            r.risk_level === "CRITICAL"
                              ? "bg-rose-600 text-white"
                              : "bg-amber-600 text-white"
                          }`}
                        >
                          {r.risk_level} RISK
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">
                          Rule: {r.triggering_rule}
                        </span>
                      </div>
                      <div className="text-xs font-bold mt-1">
                        {r.risk_reason}
                      </div>
                      <div className="mt-2.5 p-2.5 bg-white/80 rounded-lg text-xs border border-slate-200">
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                          Recommended Executive Intervention
                        </div>
                        <p className="text-slate-800 font-medium leading-relaxed">
                          {r.recommended_action}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Action Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Watchtower Status:</span>
            <span className="font-mono text-slate-900">{a.status}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenProgressModal(a)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors shadow-2xs"
            >
              <PlusCircle className="w-3.5 h-3.5 text-blue-600" />
              <span>Update Progress</span>
            </button>
            <button
              onClick={() => onOpenEvidenceModal(a)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors shadow-2xs"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-purple-600" />
              <span>Attach Evidence</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-xs"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
