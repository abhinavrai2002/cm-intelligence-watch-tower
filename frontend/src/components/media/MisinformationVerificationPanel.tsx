"use client";

import React, { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Plus,
  AlertTriangle,
  FileText,
  Calendar,
  Send,
  X,
} from "lucide-react";
import {
  ClaimVerificationItem,
  ClaimVerificationCreateRequest,
} from "@/types/mediaIntelligence";

interface MisinformationVerificationPanelProps {
  verifications: ClaimVerificationItem[];
  onSubmitVerification: (data: ClaimVerificationCreateRequest) => Promise<void>;
}

export const MisinformationVerificationPanel: React.FC<MisinformationVerificationPanelProps> = ({
  verifications,
  onSubmitVerification,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [claimText, setClaimText] = useState("");
  const [claimSource, setClaimSource] = useState("Social Media / WhatsApp Viral");
  const [reviewStatus, setReviewStatus] = useState("Under Review");
  const [evidenceText, setEvidenceText] = useState("");
  const [contradictoryPoints, setContradictoryPoints] = useState("");
  const [reviewerName, setReviewerName] = useState("State Fact-Check Cell");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimText) return;
    setIsSubmitting(true);
    try {
      await onSubmitVerification({
        claim_text: claimText,
        claim_source: claimSource,
        review_status: reviewStatus,
        evidence_text: evidenceText || undefined,
        contradictory_points: contradictoryPoints || undefined,
        reviewer_name: reviewerName,
      });
      setShowModal(false);
      setClaimText("");
      setEvidenceText("");
      setContradictoryPoints("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Verified":
        return "text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400";
      case "Contradicted by Evidence":
        return "text-rose-700 bg-rose-50 border-rose-300 dark:bg-rose-950/60 dark:text-rose-400 font-bold";
      case "Partially Verified":
        return "text-amber-700 bg-amber-50 border-amber-300 dark:bg-amber-950/40 dark:text-amber-400";
      default:
        return "text-indigo-700 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400";
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Header & Principles */}
      <div className="rounded-xl border border-border bg-card p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              Fact-Check, Evidence Review & Counter-Misinformation Desk
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Auditable fact verification workflow. Unverified content is never arbitrarily labeled as fake without corroborating official records and forensic verification.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Submit Claim for Verification
        </button>
      </div>

      {/* 2. Verifications List */}
      <div className="space-y-3">
        {verifications.map((v) => (
          <div
            key={v.verification_id}
            className="rounded-xl border border-border bg-card p-4 hover:border-indigo-500/50 transition-all space-y-2.5"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60">
                  {v.verification_id}
                </span>
                <span className="text-xs text-muted-foreground">
                  Source: <strong>{v.claim_source}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusBadge(
                    v.review_status
                  )}`}
                >
                  {v.review_status}
                </span>
                <span className="text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {v.review_date}
                </span>
              </div>
            </div>

            {/* Claim Title */}
            <div>
              <span className="text-[10px] uppercase font-semibold text-muted-foreground block mb-0.5">
                Investigated Claim:
              </span>
              <h4 className="text-xs font-bold text-foreground">
                &ldquo;{v.claim_text}&rdquo;
              </h4>
            </div>

            {/* Evidence & Refutation */}
            {v.evidence_text && (
              <div className="p-2.5 rounded-lg bg-muted/20 border border-border/60 text-xs space-y-1">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase block">
                  Documented Evidence / Forensic Verification:
                </span>
                <p className="text-foreground/90">{v.evidence_text}</p>
                {v.evidence_source && (
                  <span className="text-[10px] text-muted-foreground block">
                    Source: {v.evidence_source}
                  </span>
                )}
              </div>
            )}

            {v.contradictory_points && (
              <div className="p-2.5 rounded-lg bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-400 space-y-1">
                <span className="text-[10px] font-semibold uppercase block">
                  Contradictory Findings:
                </span>
                <p>{v.contradictory_points}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[10px] text-muted-foreground">
              <span>Reviewed By: {v.reviewer_name}</span>
              {v.review_notes && <span>Notes: {v.review_notes}</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Submit Verification Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <h3 className="text-base font-bold text-foreground">
                Submit Claim for Fact Verification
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
                  Claim Text *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. सोशल मीडिया दावा: राजगीर रोपवे में पर्यटक हवा में लटके रहे..."
                  value={claimText}
                  onChange={(e) => setClaimText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Claim Origin / Channel
                  </label>
                  <input
                    type="text"
                    value={claimSource}
                    onChange={(e) => setClaimSource(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Review Status
                  </label>
                  <select
                    value={reviewStatus}
                    onChange={(e) => setReviewStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                  >
                    <option value="Under Review">Under Review</option>
                    <option value="Verified">Verified</option>
                    <option value="Partially Verified">Partially Verified</option>
                    <option value="Contradicted by Evidence">Contradicted by Evidence</option>
                    <option value="Needs Further Investigation">Needs Further Investigation</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Corroborating Evidence / Inspection
                </label>
                <textarea
                  rows={2}
                  placeholder="Official logs, technical test reports, drone footage verification..."
                  value={evidenceText}
                  onChange={(e) => setEvidenceText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Contradictory Points (if refuting)
                </label>
                <input
                  type="text"
                  placeholder="Why the claim is false or an old drill video..."
                  value={contradictoryPoints}
                  onChange={(e) => setContradictoryPoints(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                />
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
                  {isSubmitting ? "Submitting..." : "Submit Claim"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
