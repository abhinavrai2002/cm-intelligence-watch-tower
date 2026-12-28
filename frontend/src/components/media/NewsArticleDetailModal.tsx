"use client";

import React from "react";
import {
  X,
  ExternalLink,
  Calendar,
  Building2,
  MapPin,
  ShieldCheck,
  MessageCircle,
  FileText,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { MediaDetailResponse } from "@/types/mediaIntelligence";

interface NewsArticleDetailModalProps {
  detail: MediaDetailResponse | null;
  onClose: () => void;
  onSelectIssue?: (issueId: string) => void;
}

export const NewsArticleDetailModal: React.FC<NewsArticleDetailModalProps> = ({
  detail,
  onClose,
  onSelectIssue,
}) => {
  if (!detail) return null;

  const { article, related_issue, verifications, responses } = detail;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-border/70">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                {article.article_id}
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                {article.source_name} ({article.source_type})
              </span>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {article.publication_date} {article.publication_time}
              </span>
            </div>
            <h2 className="text-lg font-bold text-foreground leading-snug">
              {article.headline}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Badges & Jurisdictions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 my-4 p-3 rounded-xl bg-muted/40 text-xs">
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
              District
            </span>
            <div className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              {article.district_name}
            </div>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
              Department
            </span>
            <div className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
              {article.department_name || "General Administration"}
            </div>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
              Category & Severity
            </span>
            <div className="font-semibold text-foreground mt-0.5">
              {article.news_category} ({article.severity})
            </div>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
              Sentiment & Verification
            </span>
            <div className="font-semibold text-foreground mt-0.5">
              {article.sentiment} • {article.verification_status}
            </div>
          </div>
        </div>

        {/* Summary & Content */}
        <div className="space-y-3 mb-5">
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
              Summary
            </h4>
            <p className="text-xs text-foreground/90 leading-relaxed bg-muted/20 p-3 rounded-lg border border-border/50">
              {article.summary}
            </p>
          </div>

          {article.content && article.content !== article.summary && (
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                Full Reporting Notes
              </h4>
              <p className="text-xs text-foreground/80 leading-relaxed p-3 rounded-lg bg-background border border-border/50">
                {article.content}
              </p>
            </div>
          )}

          {article.source_url && (
            <div className="pt-1">
              <a
                href={article.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
              >
                Open original published link <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* Linked Public Issue Section */}
        {related_issue ? (
          <div className="p-3.5 rounded-xl border border-primary/30 bg-primary/5 mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-primary flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4" />
                Linked Public Issue ({related_issue.issue_id})
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                {related_issue.status}
              </span>
            </div>
            <h4 className="text-xs font-bold text-foreground">
              {related_issue.issue_title}
            </h4>
            <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
              {related_issue.issue_description}
            </p>
            {onSelectIssue && (
              <button
                onClick={() => {
                  onClose();
                  onSelectIssue(related_issue.issue_id);
                }}
                className="mt-2 text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
              >
                Inspect Issue Command View →
              </button>
            )}
          </div>
        ) : (
          <div className="p-3 rounded-xl border border-border bg-muted/30 text-xs text-muted-foreground mb-4">
            No public issue currently linked to this news article.
          </div>
        )}

        {/* Documented Responses */}
        {responses && responses.length > 0 && (
          <div className="mb-4">
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Documented Government Responses ({responses.length})
            </h4>
            <div className="space-y-2">
              {responses.map((resp) => (
                <div
                  key={resp.response_id}
                  className="p-3 rounded-lg border border-emerald-300 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 text-xs"
                >
                  <div className="flex items-center justify-between font-semibold text-emerald-800 dark:text-emerald-400 mb-1">
                    <span>
                      {resp.response_type} ({resp.department_name})
                    </span>
                    <span className="text-[10px] text-muted-foreground font-normal">
                      {resp.response_date}
                    </span>
                  </div>
                  <p className="text-xs text-foreground/90">{resp.response_description}</p>
                  <div className="mt-1 text-[10px] text-muted-foreground">
                    Source: {resp.response_source} • Action Type: {resp.action_type}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fact-Check / Verification */}
        {verifications && verifications.length > 0 && (
          <div className="mb-2">
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              Evidence & Verification Reviews ({verifications.length})
            </h4>
            <div className="space-y-2">
              {verifications.map((v) => (
                <div
                  key={v.verification_id}
                  className="p-3 rounded-lg border border-border bg-muted/30 text-xs"
                >
                  <div className="flex items-center justify-between font-semibold text-foreground mb-1">
                    <span className="text-indigo-600 dark:text-indigo-400">
                      Claim: {v.claim_text}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-muted">
                      {v.review_status}
                    </span>
                  </div>
                  {v.evidence_text && (
                    <p className="text-xs text-foreground/80 mt-1">
                      <strong>Evidence:</strong> {v.evidence_text}
                    </p>
                  )}
                  {v.contradictory_points && (
                    <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                      <strong>Refutation:</strong> {v.contradictory_points}
                    </p>
                  )}
                  <div className="text-[10px] text-muted-foreground mt-1">
                    Reviewer: {v.reviewer_name} • Date: {v.review_date}
                  </div>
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
            Close Detail View
          </button>
        </div>
      </div>
    </div>
  );
};
