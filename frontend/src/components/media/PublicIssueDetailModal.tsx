"use client";

import React, { useState } from "react";
import {
  X,
  MapPin,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Newspaper,
  ShieldCheck,
  Send,
} from "lucide-react";
import { PublicIssueDetailResponse } from "@/types/mediaIntelligence";

interface PublicIssueDetailModalProps {
  detail: PublicIssueDetailResponse | null;
  onClose: () => void;
  onUpdateStatusSubmit?: (issueId: string, status: string, remarks: string) => Promise<void>;
  onSelectArticle?: (articleId: string) => void;
}

export const PublicIssueDetailModal: React.FC<PublicIssueDetailModalProps> = ({
  detail,
  onClose,
  onUpdateStatusSubmit,
  onSelectArticle,
}) => {
  const [newStatus, setNewStatus] = useState("Monitoring");
  const [remarks, setRemarks] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showStatusForm, setShowStatusForm] = useState(false);

  if (!detail) return null;

  const { issue, related_articles, timeline, responses, verifications } = detail;

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarks || !onUpdateStatusSubmit) return;
    setIsUpdating(true);
    try {
      await onUpdateStatusSubmit(issue.issue_id, newStatus, remarks);
      setShowStatusForm(false);
      setRemarks("");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-border/70">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                {issue.issue_id}
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-muted text-foreground">
                {issue.status}
              </span>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                First Detected: {issue.first_identified_date}
              </span>
            </div>
            <h2 className="text-lg font-bold text-foreground leading-snug">
              {issue.issue_title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Priority & Accountability Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 my-4 p-3 rounded-xl bg-muted/40 text-xs">
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
              District / Location
            </span>
            <div className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              {issue.district_name}
            </div>
            {issue.related_location && (
              <span className="text-[10px] text-muted-foreground block truncate">
                {issue.related_location}
              </span>
            )}
          </div>

          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
              Responsible Dept
            </span>
            <div className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
              {issue.department_name}
            </div>
          </div>

          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
              Priority Score
            </span>
            <div className="font-bold text-foreground text-sm mt-0.5 flex items-center gap-1.5">
              <span>{issue.priority_score.toFixed(1)} / 100</span>
              <span className="text-[10px] text-orange-600 font-semibold">
                ({issue.severity})
              </span>
            </div>
          </div>

          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
              Response Status
            </span>
            <div className="font-semibold text-foreground mt-0.5">
              {issue.response_status}
            </div>
          </div>
        </div>

        {/* Description & Evidence */}
        <div className="space-y-3 mb-5">
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
              Issue Synthesis & Description
            </h4>
            <p className="text-xs text-foreground/90 leading-relaxed bg-muted/20 p-3 rounded-lg border border-border/50">
              {issue.issue_description}
            </p>
          </div>

          {issue.emerging_reason && (
            <div className="p-2.5 rounded-lg border border-amber-300 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 text-xs text-amber-800 dark:text-amber-400">
              <strong>Emerging Trigger Signal:</strong> {issue.emerging_reason}
            </div>
          )}

          {/* Cross Module Links */}
          {(issue.related_grievance_ids || issue.related_announcement_ids || issue.related_project_ids) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[11px] font-semibold text-muted-foreground">Cross-Module Links:</span>
              {issue.related_grievance_ids && (
                <span className="px-2 py-0.5 rounded bg-muted text-foreground font-mono text-[11px]">
                  Grievance: {issue.related_grievance_ids}
                </span>
              )}
              {issue.related_announcement_ids && (
                <span className="px-2 py-0.5 rounded bg-muted text-foreground font-mono text-[11px]">
                  Announcement: {issue.related_announcement_ids}
                </span>
              )}
              {issue.related_project_ids && (
                <span className="px-2 py-0.5 rounded bg-muted text-foreground font-mono text-[11px]">
                  Project: {issue.related_project_ids}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Status Transition Action Box */}
        {showStatusForm ? (
          <form
            onSubmit={handleStatusSubmit}
            className="p-3.5 rounded-xl border border-primary/40 bg-primary/5 mb-5 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-foreground">Update Public Issue Status</h4>
              <button
                type="button"
                onClick={() => setShowStatusForm(false)}
                className="text-muted-foreground hover:text-foreground text-[11px]"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-foreground mb-1">
                  New Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground"
                >
                  <option value="Under Review">Under Review</option>
                  <option value="Verified">Verified</option>
                  <option value="Monitoring">Monitoring</option>
                  <option value="Escalating">Escalating</option>
                  <option value="Response Required">Response Required</option>
                  <option value="Response in Progress">Response in Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-foreground mb-1">
                  Audit Remarks *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Field inspection completed by DPRO..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-foreground"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isUpdating}
                className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50"
              >
                {isUpdating ? "Updating..." : "Commit Status Change"}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/20 mb-5 text-xs">
            <span className="text-muted-foreground">
              Current Administrative Status: <strong>{issue.status}</strong>
            </span>
            <button
              onClick={() => setShowStatusForm(true)}
              className="px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground font-semibold hover:bg-secondary/80 transition-colors"
            >
              Transition Status
            </button>
          </div>
        )}

        {/* Linked Articles */}
        {related_articles && related_articles.length > 0 && (
          <div className="mb-5">
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Newspaper className="w-4 h-4 text-blue-500" />
              Related News Articles ({related_articles.length})
            </h4>
            <div className="space-y-2">
              {related_articles.map((art) => (
                <div
                  key={art.article_id}
                  onClick={() => onSelectArticle && onSelectArticle(art.article_id)}
                  className="p-2.5 rounded-lg border border-border/80 hover:border-primary/50 bg-background cursor-pointer text-xs transition-colors flex items-center justify-between"
                >
                  <div className="max-w-md">
                    <span className="font-semibold text-foreground line-clamp-1">
                      {art.headline}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {art.source_name} • {art.publication_date} • Severity: {art.severity}
                    </span>
                  </div>
                  <span className="text-[10px] text-primary font-medium">Inspect →</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timeline Event Log */}
        {timeline && timeline.length > 0 && (
          <div className="mb-4">
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-500" />
              Issue Lifecycle Audit Trail ({timeline.length} Events)
            </h4>
            <div className="space-y-2 border-l-2 border-border/60 pl-3 ml-1">
              {timeline.map((evt) => (
                <div key={evt.id} className="relative text-xs">
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <span className="font-mono text-[10px] text-primary">
                      {evt.event_type}
                    </span>
                    {evt.from_status && evt.to_status && (
                      <span className="text-[11px] text-muted-foreground font-normal">
                        ({evt.from_status} → {evt.to_status})
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {evt.remarks}
                  </p>
                  <span className="text-[10px] text-muted-foreground/80 block mt-0.5">
                    By {evt.action_by} • {evt.event_date.replace("T", " ").substring(0, 16)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-border flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium hover:bg-secondary/80 transition-colors"
          >
            Close Detail
          </button>
        </div>
      </div>
    </div>
  );
};
