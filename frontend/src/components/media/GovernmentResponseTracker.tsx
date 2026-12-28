"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Plus,
  Building2,
  Calendar,
  ExternalLink,
  FileCheck,
  Send,
  X,
} from "lucide-react";
import {
  GovernmentResponseItem,
  GovernmentResponseCreateRequest,
} from "@/types/mediaIntelligence";

interface GovernmentResponseTrackerProps {
  responses: GovernmentResponseItem[];
  onLogResponseSubmit: (data: GovernmentResponseCreateRequest) => Promise<void>;
}

export const GovernmentResponseTracker: React.FC<GovernmentResponseTrackerProps> = ({
  responses,
  onLogResponseSubmit,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [relatedIssueId, setRelatedIssueId] = useState("ISS-2026-001");
  const [departmentCode, setDepartmentCode] = useState("REV");
  const [departmentName, setDepartmentName] = useState("Revenue and Land Reforms");
  const [description, setDescription] = useState("");
  const [responseType, setResponseType] = useState("Official Statement");
  const [actionType, setActionType] = useState("COMMUNICATION");
  const [source, setSource] = useState("District Administration Press Release");
  const [evidence, setEvidence] = useState("");
  const [remarks, setRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description) return;
    setIsSubmitting(true);
    try {
      await onLogResponseSubmit({
        related_issue_id: relatedIssueId,
        department_code: departmentCode,
        department_name: departmentName,
        response_description: description,
        response_type: responseType,
        action_type: actionType,
        response_source: source,
        evidence: evidence || undefined,
        remarks: remarks || undefined,
      });
      setShowModal(false);
      setDescription("");
      setEvidence("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Header Toolbar */}
      <div className="rounded-xl border border-border bg-card p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              Government Response & Remedial Action Tracker
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Logs official statements, press notes, field visits, and verified administrative resolutions. Distinguishes communication responses from field completions.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Log Official Response
        </button>
      </div>

      {/* 2. Responses Grid */}
      <div className="space-y-3">
        {responses.map((resp) => (
          <div
            key={resp.response_id}
            className="rounded-xl border border-border bg-card p-4 hover:border-emerald-500/50 transition-all space-y-2.5"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60">
                  {resp.response_id}
                </span>
                <span className="text-xs font-semibold text-foreground">
                  Linked Issue: <strong>{resp.related_issue_id}</strong>
                </span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs font-medium text-foreground flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                  {resp.department_name}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
                  {resp.response_type}
                </span>
                <span className="text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {resp.response_date}
                </span>
              </div>
            </div>

            <p className="text-xs text-foreground/90 leading-relaxed bg-muted/20 p-3 rounded-lg border border-border/50">
              {resp.response_description}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground pt-1 border-t border-border/40">
              <div className="flex items-center gap-3">
                <span>Source: <strong>{resp.response_source}</strong></span>
                <span>•</span>
                <span>Action: <strong>{resp.action_type}</strong></span>
                {resp.evidence && (
                  <>
                    <span>•</span>
                    <span>Evidence: {resp.evidence}</span>
                  </>
                )}
              </div>
              <span className="text-emerald-600 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {resp.response_status}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Log Response Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <h3 className="text-base font-bold text-foreground">
                Log Government Response / Rebuttal
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 rounded text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Related Public Issue ID *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ISS-2026-001"
                  value={relatedIssueId}
                  onChange={(e) => setRelatedIssueId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Response Type
                  </label>
                  <select
                    value={responseType}
                    onChange={(e) => setResponseType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                  >
                    <option value="Official Statement">Official Statement</option>
                    <option value="Press Release">Press Release</option>
                    <option value="Administrative Action">Administrative Action</option>
                    <option value="Investigation">Investigation</option>
                    <option value="Field Visit">Field Visit</option>
                    <option value="Service Restoration">Service Restoration</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Action Type
                  </label>
                  <select
                    value={actionType}
                    onChange={(e) => setActionType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                  >
                    <option value="COMMUNICATION">Communication Only</option>
                    <option value="ADMINISTRATIVE_ACTION">Administrative Action</option>
                    <option value="VERIFIED_RESOLUTION">Verified Resolution</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Department Name
                </label>
                <input
                  type="text"
                  required
                  value={departmentName}
                  onChange={(e) => setDepartmentName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Response Description *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Detailed administrative statement or action taken..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Response Source
                  </label>
                  <input
                    type="text"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Evidence / Order No.
                  </label>
                  <input
                    type="text"
                    placeholder="Memo #412/LA/2026"
                    value={evidence}
                    onChange={(e) => setEvidence(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border mt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-border text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmitting ? "Logging..." : "Log Response"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
