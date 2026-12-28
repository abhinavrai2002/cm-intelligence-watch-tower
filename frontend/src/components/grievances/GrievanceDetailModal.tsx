"use client";

import React, { useState } from "react";
import {
  X,
  Clock,
  MapPin,
  Building,
  CheckCircle2,
  AlertTriangle,
  Flame,
  RotateCcw,
  ShieldCheck,
  Users,
  Send,
  FileCheck2,
  Star,
  ExternalLink,
} from "lucide-react";
import {
  GrievanceRecordItem,
  GrievanceDetailResponse,
} from "@/types/grievanceIntelligence";

interface GrievanceDetailModalProps {
  grievance: GrievanceRecordItem | null;
  detail: GrievanceDetailResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onAssign?: (assignedOfficer: string, office: string) => Promise<void>;
  onResolve?: (summary: string, action: string) => Promise<void>;
  onVerify?: (status: string, remarks: string) => Promise<void>;
  onReopen?: (reason: string) => Promise<void>;
  onEscalate?: (level: number, reason: string, role: string) => Promise<void>;
  onFeedback?: (rating: number, comment: string) => Promise<void>;
}

export function GrievanceDetailModal({
  grievance,
  detail,
  isOpen,
  onClose,
  onAssign,
  onResolve,
  onVerify,
  onReopen,
  onEscalate,
  onFeedback,
}: GrievanceDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "timeline" | "resolution" | "feedback" | "escalation">("overview");

  // Form states
  const [assignedOfficer, setAssignedOfficer] = useState("");
  const [responsibleOffice, setResponsibleOffice] = useState("");
  const [resolveSummary, setResolveSummary] = useState("");
  const [resolveAction, setResolveAction] = useState("");
  const [verifyStatus, setVerifyStatus] = useState("VERIFIED_SATISFACTORY");
  const [verifyRemarks, setVerifyRemarks] = useState("");
  const [reopenReason, setReopenReason] = useState("");
  const [escLevel, setEscLevel] = useState(2);
  const [escReason, setEscReason] = useState("SLA_BREACHED");
  const [escRole, setEscRole] = useState("District Magistrate");
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !grievance) return null;

  const timeline = detail?.timeline || [];
  const escalations = detail?.escalations || [];
  const cluster = detail?.recurring_cluster;

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAssign || !assignedOfficer) return;
    setSubmitting(true);
    await onAssign(assignedOfficer, responsibleOffice || grievance.responsible_office);
    setSubmitting(false);
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onResolve || !resolveSummary || !resolveAction) return;
    setSubmitting(true);
    await onResolve(resolveSummary, resolveAction);
    setSubmitting(false);
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onVerify || !verifyRemarks) return;
    setSubmitting(true);
    await onVerify(verifyStatus, verifyRemarks);
    setSubmitting(false);
  };

  const handleReopenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onReopen || !reopenReason) return;
    setSubmitting(true);
    await onReopen(reopenReason);
    setSubmitting(false);
  };

  const handleEscalateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onEscalate) return;
    setSubmitting(true);
    await onEscalate(escLevel, escReason, escRole);
    setSubmitting(false);
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onFeedback) return;
    setSubmitting(true);
    await onFeedback(rating, feedbackComment);
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-card border border-border rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-border flex items-start justify-between bg-muted/30">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 font-semibold">
                {grievance.grievance_id}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                  grievance.priority === "CRITICAL"
                    ? "bg-rose-500/15 text-rose-600 border-rose-500/30"
                    : grievance.priority === "HIGH"
                    ? "bg-amber-500/15 text-amber-600 border-amber-500/30"
                    : "bg-blue-500/15 text-blue-600 border-blue-500/30"
                }`}
              >
                {grievance.priority} PRIORITY
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
                {grievance.source_channel.replace(/_/g, " ")}
              </span>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded border ${
                  grievance.status === "VERIFIED"
                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                    : grievance.status === "ESCALATED"
                    ? "bg-purple-500/10 text-purple-600 border-purple-500/20"
                    : "bg-blue-500/10 text-blue-600 border-blue-500/20"
                }`}
              >
                {grievance.status.replace(/_/g, " ")}
              </span>
              {grievance.is_overdue && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-600 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> SLA BREACHED
                </span>
              )}
            </div>

            <h2 className="text-lg font-bold text-foreground">
              {grievance.subject}
            </h2>

            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
              <span className="font-semibold text-foreground">
                Citizen: {grievance.citizen_name_masked} ({grievance.citizen_mobile_masked})
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {grievance.location_address}, {grievance.district_name}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-4 border-b border-border bg-card">
          <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
            <div className="text-[10px] uppercase font-semibold text-muted-foreground">Category</div>
            <div className="text-xs font-bold text-foreground truncate">{grievance.category_name}</div>
            <div className="text-[10px] text-muted-foreground">{grievance.subcategory || "General"}</div>
          </div>

          <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
            <div className="text-[10px] uppercase font-semibold text-muted-foreground">Nodal Department</div>
            <div className="text-xs font-bold text-foreground truncate">{grievance.department_name}</div>
            <div className="text-[10px] text-muted-foreground">{grievance.responsible_office}</div>
          </div>

          <div className={`p-2.5 rounded-lg border ${grievance.is_overdue ? "bg-rose-500/5 border-rose-500/30" : "bg-emerald-500/5 border-emerald-500/30"}`}>
            <div className={`text-[10px] uppercase font-semibold ${grievance.is_overdue ? "text-rose-600" : "text-emerald-600"}`}>
              SLA Deadline
            </div>
            <div className={`text-xs font-bold ${grievance.is_overdue ? "text-rose-600" : "text-emerald-600"}`}>
              {grievance.sla_deadline_date}
            </div>
            <div className="text-[10px] text-muted-foreground">
              {grievance.is_overdue ? "Overdue for action" : `${grievance.sla_deadline_days} days statutory`}
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-purple-500/5 border border-purple-500/20">
            <div className="text-[10px] uppercase font-semibold text-purple-600">Verification</div>
            <div className="text-xs font-bold text-purple-600 truncate">
              {grievance.verification_status.replace(/_/g, " ")}
            </div>
            <div className="text-[10px] text-purple-600/80">
              {grievance.citizen_satisfaction_rating ? `${grievance.citizen_satisfaction_rating}/5 Stars` : "Pending rating"}
            </div>
          </div>
        </div>

        {/* Tabs Nav */}
        <div className="flex items-center gap-1 px-5 border-b border-border bg-muted/20 overflow-x-auto">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "overview"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Overview & Action
          </button>
          <button
            onClick={() => setActiveTab("timeline")}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "timeline"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Audit Timeline
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-muted font-semibold">
              {timeline.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("resolution")}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "resolution"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Resolution & Verification
          </button>
          <button
            onClick={() => setActiveTab("feedback")}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === "feedback"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Citizen Feedback
          </button>
          <button
            onClick={() => setActiveTab("escalation")}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "escalation"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Escalation Radar
            {escalations.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500/15 text-rose-600 font-semibold">
                {escalations.length}
              </span>
            )}
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-lg border border-border bg-card space-y-2">
                <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                  Citizen Complaint Description
                </h4>
                <p className="text-xs text-foreground/90 leading-relaxed">
                  {grievance.description}
                </p>
              </div>

              {/* Assignment Form */}
              <div className="p-3.5 rounded-lg border border-border/80 bg-muted/20 space-y-3">
                <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-primary" />
                  Officer Assignment & Accountability
                </h4>
                <div className="text-xs text-muted-foreground">
                  Current Assigned Officer:{" "}
                  <strong className="text-foreground">{grievance.assigned_officer || "Unassigned"}</strong>
                </div>

                {onAssign && (
                  <form onSubmit={handleAssignSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Officer Name / Designation"
                      value={assignedOfficer}
                      onChange={(e) => setAssignedOfficer(e.target.value)}
                      className="text-xs rounded border border-border p-2 bg-background text-foreground"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Responsible Office / Sub-Division"
                      value={responsibleOffice}
                      onChange={(e) => setResponsibleOffice(e.target.value)}
                      className="text-xs rounded border border-border p-2 bg-background text-foreground"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-3 py-2 text-xs rounded bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50"
                    >
                      {submitting ? "Assigning..." : "Assign Officer"}
                    </button>
                  </form>
                )}
              </div>

              {/* Cross-Module Links */}
              {(grievance.related_announcement_id || grievance.related_project_id || cluster) && (
                <div className="p-3.5 rounded-lg border border-primary/20 bg-primary/5 space-y-2">
                  <h4 className="text-xs font-semibold text-primary uppercase tracking-wider">
                    Cross-Module Intelligence Linkages
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {grievance.related_announcement_id && (
                      <div className="p-2 rounded bg-background border border-border/50">
                        <span className="text-muted-foreground">CM Announcement: </span>
                        <span className="font-semibold text-foreground">{grievance.related_announcement_id}</span>
                      </div>
                    )}
                    {cluster && (
                      <div className="p-2 rounded bg-background border border-border/50">
                        <span className="text-muted-foreground">Recurring Cluster: </span>
                        <span className="font-semibold text-foreground">{cluster.title}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "timeline" && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Full Audit Trail ({timeline.length} events)
              </h4>
              <div className="border-l-2 border-primary/30 pl-4 ml-2 space-y-4 py-2">
                {timeline.map((evt) => (
                  <div key={evt.id} className="relative">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-primary" />
                    <div className="text-xs font-semibold text-foreground flex items-center gap-2">
                      <span>{evt.event_type.replace(/_/g, " ")}</span>
                      {evt.to_status && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-muted text-muted-foreground">
                          {evt.to_status}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-foreground/90 mt-0.5">{evt.remarks}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      By {evt.action_by} • {evt.event_date}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "resolution" && (
            <div className="space-y-4">
              {grievance.resolution_summary ? (
                <div className="p-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-600 uppercase tracking-wider">
                      Submitted Resolution
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      Date: {grievance.resolution_date || "N/A"}
                    </span>
                  </div>
                  <p className="text-foreground leading-relaxed">
                    <strong>Summary: </strong> {grievance.resolution_summary}
                  </p>
                  <p className="text-foreground leading-relaxed">
                    <strong>Action Taken: </strong> {grievance.action_taken}
                  </p>
                  {grievance.verification_remarks && (
                    <div className="p-2.5 rounded bg-background border border-border text-[11px] mt-2">
                      <span className="font-semibold text-purple-600">Verification Remark: </span>
                      {grievance.verification_remarks} ({grievance.verified_by})
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-muted-foreground p-3 bg-muted/30 rounded-lg">
                  No resolution submitted yet for this grievance.
                </div>
              )}

              {/* Form to submit resolution */}
              {onResolve && grievance.status !== "VERIFIED" && grievance.status !== "CLOSED" && (
                <form onSubmit={handleResolveSubmit} className="p-3.5 border border-border rounded-lg space-y-3 bg-muted/20">
                  <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Submit Resolution (Officer Action)
                  </h4>
                  <input
                    type="text"
                    placeholder="Brief resolution summary (e.g. Transformer replaced and commissioned)"
                    value={resolveSummary}
                    onChange={(e) => setResolveSummary(e.target.value)}
                    className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                    required
                  />
                  <textarea
                    rows={2}
                    placeholder="Detailed action taken..."
                    value={resolveAction}
                    onChange={(e) => setResolveAction(e.target.value)}
                    className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                    required
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-3 py-1.5 text-xs rounded bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Resolution for Verification"}
                  </button>
                </form>
              )}

              {/* Verification Form */}
              {onVerify && grievance.status === "PENDING_VERIFICATION" && (
                <form onSubmit={handleVerifySubmit} className="p-3.5 border border-purple-500/30 rounded-lg space-y-3 bg-purple-500/5">
                  <h4 className="text-xs font-semibold text-purple-600 uppercase tracking-wider">
                    Independent Quality Verification
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={verifyStatus}
                      onChange={(e) => setVerifyStatus(e.target.value)}
                      className="text-xs rounded border border-border p-2 bg-background text-foreground"
                    >
                      <option value="VERIFIED_SATISFACTORY">VERIFIED SATISFACTORY (Close)</option>
                      <option value="VERIFIED_UNSATISFACTORY">VERIFIED UNSATISFACTORY (Reopen)</option>
                      <option value="NEEDS_REOPENING">NEEDS REOPENING</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Verification audit remarks"
                      value={verifyRemarks}
                      onChange={(e) => setVerifyRemarks(e.target.value)}
                      className="text-xs rounded border border-border p-2 bg-background text-foreground"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-3 py-1.5 text-xs rounded bg-purple-600 text-white font-medium hover:bg-purple-700 disabled:opacity-50"
                  >
                    {submitting ? "Recording..." : "Record Verification Decision"}
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === "feedback" && (
            <div className="space-y-4">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Citizen Satisfaction Feedback
              </h4>

              {grievance.citizen_satisfaction_rating ? (
                <div className="p-4 rounded-lg border border-border bg-card space-y-2 text-xs">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < (grievance.citizen_satisfaction_rating || 0)
                            ? "text-amber-400 fill-amber-400"
                            : "text-muted-foreground"
                        }`}
                      />
                    ))}
                    <span className="font-bold text-foreground ml-2">
                      {grievance.citizen_satisfaction_rating} / 5 Stars
                    </span>
                  </div>
                  {grievance.citizen_feedback_comment && (
                    <p className="text-muted-foreground italic">
                      "{grievance.citizen_feedback_comment}"
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-xs text-muted-foreground p-3 bg-muted/30 rounded-lg">
                  Citizen feedback has not yet been logged for this ticket.
                </div>
              )}

              {onFeedback && (
                <form onSubmit={handleFeedbackSubmit} className="p-3.5 border border-border rounded-lg space-y-3 bg-muted/20">
                  <div className="text-xs font-semibold text-foreground">Record Citizen Feedback</div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Rating:</span>
                    <select
                      value={rating}
                      onChange={(e) => setRating(parseInt(e.target.value, 10))}
                      className="text-xs rounded border border-border p-1.5 bg-background text-foreground"
                    >
                      <option value={5}>5 - Very Satisfied</option>
                      <option value={4}>4 - Satisfied</option>
                      <option value={3}>3 - Neutral</option>
                      <option value={2}>2 - Dissatisfied</option>
                      <option value={1}>1 - Very Dissatisfied</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Citizen comments / telephone audit response..."
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-3 py-1.5 text-xs rounded bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50"
                  >
                    {submitting ? "Saving..." : "Save Citizen Rating"}
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === "escalation" && (
            <div className="space-y-4">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Administrative Escalation Records ({escalations.length})
              </h4>

              {escalations.length === 0 ? (
                <div className="p-4 rounded-lg border border-border bg-card text-xs text-muted-foreground text-center">
                  No escalation recorded. Grievance is being handled at the initial office tier.
                </div>
              ) : (
                escalations.map((esc) => (
                  <div key={esc.escalation_id} className="p-3 rounded-lg border border-purple-500/30 bg-purple-500/5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-purple-600">
                        Level {esc.escalation_level} Escalation ({esc.escalation_id})
                      </span>
                      <span className="text-[10px] px-2 py-0.2 rounded bg-muted text-muted-foreground">
                        {esc.escalation_date}
                      </span>
                    </div>
                    <div className="text-foreground">
                      <strong>Target Authority: </strong> {esc.escalated_to_role}
                    </div>
                    <div className="text-muted-foreground">
                      <strong>Trigger: </strong> {esc.trigger_reason}
                    </div>
                    {esc.action_taken && (
                      <div className="text-foreground pt-1 border-t border-border/40">
                        <strong>Action Ordered: </strong> {esc.action_taken}
                      </div>
                    )}
                  </div>
                ))
              )}

              {onEscalate && (
                <form onSubmit={handleEscalateSubmit} className="p-3.5 border border-rose-500/30 rounded-lg space-y-3 bg-rose-500/5">
                  <h4 className="text-xs font-semibold text-rose-600 uppercase tracking-wider">
                    Escalate to Higher Authority
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={escLevel}
                      onChange={(e) => setEscLevel(parseInt(e.target.value, 10))}
                      className="text-xs rounded border border-border p-2 bg-background text-foreground"
                    >
                      <option value={2}>Level 2 - Superintending Engineer / Dept Supervisor</option>
                      <option value={3}>Level 3 - District Magistrate</option>
                      <option value={4}>Level 4 - Principal Secretary / Chief Secretary</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Escalate to role (e.g. DM Patna)"
                      value={escRole}
                      onChange={(e) => setEscRole(e.target.value)}
                      className="text-xs rounded border border-border p-2 bg-background text-foreground"
                      required
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-3 py-1.5 text-xs rounded bg-rose-600 text-white font-medium hover:bg-rose-700 disabled:opacity-50"
                    >
                      {submitting ? "Escalating..." : "Trigger Escalation"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-muted/20 flex items-center justify-between">
          <div className="text-[11px] text-muted-foreground">
            {grievance.is_demo ? "PROVISIONAL / DEMO DATA (BPGRA SIMULATED)" : "OFFICIAL BPGRA RECORD"}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-border hover:bg-muted text-foreground transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
