"use client";

import React, { useState } from "react";
import { AnnouncementItem, EvidenceItem, VerificationQueueData } from "@/types/announcement";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
  AlertCircle,
  Clock,
  ExternalLink,
  Award,
} from "lucide-react";

interface AnnouncementVerificationQueuePanelProps {
  queue: VerificationQueueData | null;
  isLoading?: boolean;
  onVerifySource: (announcementId: string, status: "VERIFIED" | "REJECTED", notes: string) => Promise<void>;
  onVerifyCompletion: (announcementId: string, status: "VERIFIED" | "REJECTED", notes: string) => Promise<void>;
  onVerifyEvidence: (announcementId: string, evidenceId: string, status: "VERIFIED" | "REJECTED", notes: string) => Promise<void>;
  onSelectAnnouncement: (announcement: AnnouncementItem) => void;
}

export const AnnouncementVerificationQueuePanel: React.FC<AnnouncementVerificationQueuePanelProps> = ({
  queue,
  isLoading,
  onVerifySource,
  onVerifyCompletion,
  onVerifyEvidence,
  onSelectAnnouncement,
}) => {
  const [activeQueueTab, setActiveQueueTab] = useState<"sources" | "completions" | "evidence">("sources");
  const [actionNotes, setActionNotes] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  if (isLoading || !queue) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
        <div className="inline-flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
          <span>Loading verification queue...</span>
        </div>
      </div>
    );
  }

  const handleSourceAction = async (announcementId: string, status: "VERIFIED" | "REJECTED") => {
    setSubmittingId(announcementId);
    try {
      const notes = actionNotes[announcementId] || `Source authenticated by CMO audit cell (${status})`;
      await onVerifySource(announcementId, status, notes);
    } finally {
      setSubmittingId(null);
    }
  };

  const handleCompletionAction = async (announcementId: string, status: "VERIFIED" | "REJECTED") => {
    setSubmittingId(announcementId);
    try {
      const notes = actionNotes[announcementId] || `Field audit verified 100% delivery (${status})`;
      await onVerifyCompletion(announcementId, status, notes);
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Panel Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600/10 border border-emerald-600/30 flex items-center justify-center text-emerald-700">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Cabinet Secretariat Verification & Audit Queue
            </h3>
            <p className="text-xs text-slate-500">
              Audit checkpoints ensuring only authentic announcements and ground-verified completions receive official state certification.
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-slate-200/70 p-0.5 rounded-lg text-xs font-semibold self-start sm:self-auto">
          <button
            onClick={() => setActiveQueueTab("sources")}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              activeQueueTab === "sources"
                ? "bg-white text-navy shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Source Ingestion</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
              {queue.source_verification_pending.length}
            </span>
          </button>
          <button
            onClick={() => setActiveQueueTab("completions")}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              activeQueueTab === "completions"
                ? "bg-white text-navy shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>100% Completion Audits</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-100 text-purple-800 font-bold">
              {queue.completion_audit_pending.length}
            </span>
          </button>
        </div>
      </div>

      {/* Tab 1: Source Ingestion Verification */}
      {activeQueueTab === "sources" && (
        <div className="p-4 space-y-3">
          {queue.source_verification_pending.length === 0 ? (
            <div className="py-8 text-center text-xs text-emerald-700 font-semibold flex flex-col items-center gap-1">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>All recorded announcements have been authenticated against official state sources.</span>
            </div>
          ) : (
            queue.source_verification_pending.map((a) => (
              <div
                key={a.announcement_id}
                className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[11px] text-slate-800">
                      {a.announcement_id}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                      {a.source_verification_status}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-[11px] text-slate-500 font-medium">
                      Source: {a.source_name} ({a.source_type})
                    </span>
                  </div>
                  <div
                    onClick={() => onSelectAnnouncement(a)}
                    className="font-bold text-slate-900 hover:text-navy cursor-pointer"
                  >
                    {a.title}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Department: {a.department} • Announced: {a.announced_date}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => handleSourceAction(a.announcement_id, "VERIFIED")}
                    disabled={submittingId === a.announcement_id}
                    className="inline-flex items-center gap-1 px-3 py-1.5 font-bold text-xs bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-2xs disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Authenticate</span>
                  </button>
                  <button
                    onClick={() => handleSourceAction(a.announcement_id, "REJECTED")}
                    disabled={submittingId === a.announcement_id}
                    className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-xs bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: 100% Completion Audits */}
      {activeQueueTab === "completions" && (
        <div className="p-4 space-y-3">
          {queue.completion_audit_pending.length === 0 ? (
            <div className="py-8 text-center text-xs text-emerald-700 font-semibold flex flex-col items-center gap-1">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>No completed commitments awaiting physical third-party audit verification.</span>
            </div>
          ) : (
            queue.completion_audit_pending.map((a) => (
              <div
                key={a.announcement_id}
                className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[11px] text-slate-800">
                      {a.announcement_id}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">
                      Claimed 100% Complete
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-[11px] text-slate-500 font-medium">
                      Executing Nodal Officer: {a.responsible_officer || a.department}
                    </span>
                  </div>
                  <div
                    onClick={() => onSelectAnnouncement(a)}
                    className="font-bold text-slate-900 hover:text-navy cursor-pointer"
                  >
                    {a.title}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Expenditure: ₹{a.actual_expenditure_cr || 0} Cr / ₹{a.estimated_budget_cr || 0} Cr • Delivery Location: {a.district}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => handleCompletionAction(a.announcement_id, "VERIFIED")}
                    disabled={submittingId === a.announcement_id}
                    className="inline-flex items-center gap-1 px-3 py-1.5 font-bold text-xs bg-purple-700 text-white rounded-lg hover:bg-purple-800 transition-colors shadow-2xs disabled:opacity-50"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Certify Delivered</span>
                  </button>
                  <button
                    onClick={() => handleCompletionAction(a.announcement_id, "REJECTED")}
                    disabled={submittingId === a.announcement_id}
                    className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-xs bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 transition-colors disabled:opacity-50"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Request Audit</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
