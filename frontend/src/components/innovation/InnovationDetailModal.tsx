"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Lightbulb,
  MapPin,
  Building2,
  Calendar,
  ShieldCheck,
  TrendingUp,
  FileText,
  Rocket,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { InnovationItem } from "@/types/otherStatesIntelligence";
import { otherStatesIntelligenceService } from "@/services/otherStatesIntelligenceService";

interface InnovationDetailModalProps {
  innovationId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenAiAnalysis?: (innovationId: string) => void;
}

export const InnovationDetailModal: React.FC<InnovationDetailModalProps> = ({
  innovationId,
  isOpen,
  onClose,
  onOpenAiAnalysis,
}) => {
  const [detail, setDetail] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "assessments" | "plans" | "pilots" | "evidence">("overview");

  useEffect(() => {
    if (isOpen && innovationId) {
      setLoading(true);
      otherStatesIntelligenceService
        .getInnovationDetail(innovationId)
        .then((data) => setDetail(data))
        .finally(() => setLoading(false));
    } else {
      setDetail(null);
    }
  }, [isOpen, innovationId]);

  if (!isOpen || !innovationId) return null;

  const inn: InnovationItem = detail?.innovation;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pilot in Progress":
      case "Pilot Approved":
        return "bg-purple-500/10 text-purple-400 border-purple-500/30";
      case "Adaptation Recommended":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "Under Evaluation":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      case "Implemented":
        return "bg-teal-500/10 text-teal-400 border-teal-500/30";
      default:
        return "bg-zinc-500/10 text-zinc-400 border-zinc-500/30";
    }
  };

  const getRelevanceBadge = (level: string) => {
    switch (level) {
      case "CRITICAL":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      case "HIGH":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      default:
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border/60 p-5 bg-secondary/30">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                {inn?.innovation_id || innovationId}
              </span>
              {inn && (
                <>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded border ${getStatusBadge(inn.evaluation_status)}`}>
                    {inn.evaluation_status}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${getRelevanceBadge(inn.bihar_relevance_level)}`}>
                    Bihar Relevance: {inn.bihar_relevance_score}% ({inn.bihar_relevance_level})
                  </span>
                  <span className="text-xs font-medium px-2 py-0.5 rounded bg-secondary text-muted-foreground border border-border/60">
                    {inn.verification_status}
                  </span>
                </>
              )}
            </div>
            <h3 className="text-lg font-bold text-foreground">
              {inn?.title || "Loading Innovation Profile..."}
            </h3>
            {inn && (
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <span>{inn.origin_state_name} ({inn.origin_state_code})</span>
                <span>•</span>
                <span>{inn.origin_department}</span>
                <span>•</span>
                <span>Sector: {inn.sector_name}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onOpenAiAnalysis && (
              <button
                onClick={() => onOpenAiAnalysis(innovationId)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 border border-primary/30 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>AI Synthesis</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Sub-nav tabs */}
        <div className="flex items-center gap-1 px-5 border-b border-border/50 bg-secondary/15 text-xs">
          <button
            onClick={() => setActiveTab("overview")}
            className={`py-2 px-3 border-b-2 font-medium transition-all ${
              activeTab === "overview"
                ? "border-primary text-foreground font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Model Overview
          </button>
          <button
            onClick={() => setActiveTab("assessments")}
            className={`py-2 px-3 border-b-2 font-medium transition-all ${
              activeTab === "assessments"
                ? "border-primary text-foreground font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Relevance Scrutiny ({detail?.assessments?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("plans")}
            className={`py-2 px-3 border-b-2 font-medium transition-all ${
              activeTab === "plans"
                ? "border-primary text-foreground font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Adaptation Plans ({detail?.adaptation_plans?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("pilots")}
            className={`py-2 px-3 border-b-2 font-medium transition-all ${
              activeTab === "pilots"
                ? "border-primary text-foreground font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Bihar Pilots ({detail?.pilots?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("evidence")}
            className={`py-2 px-3 border-b-2 font-medium transition-all ${
              activeTab === "evidence"
                ? "border-primary text-foreground font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Sources & Evidence ({detail?.evidence?.length || 0})
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[72vh] overflow-y-auto">
          {loading || !inn ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              Retrieving verified innovation dossier...
            </div>
          ) : (
            <>
              {activeTab === "overview" && (
                <div className="space-y-4 text-xs">
                  {/* Problem & Solution Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-2">
                      <h4 className="font-semibold text-foreground flex items-center gap-1.5 border-b border-border/40 pb-2">
                        <AlertTriangle className="h-4 w-4 text-amber-400" />
                        Underlying Governance Problem Addressed
                      </h4>
                      <p className="text-muted-foreground leading-relaxed">
                        {inn.problem_addressed}
                      </p>
                    </div>

                    <div className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-2">
                      <h4 className="font-semibold text-foreground flex items-center gap-1.5 border-b border-border/40 pb-2">
                        <Lightbulb className="h-4 w-4 text-primary" />
                        Implementation Model & Solution Architecture
                      </h4>
                      <p className="text-muted-foreground leading-relaxed">
                        {inn.implementation_model}
                      </p>
                    </div>
                  </div>

                  {/* Beneficiaries & Outcomes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-2">
                      <h4 className="font-semibold text-foreground">Target Beneficiaries & Scale</h4>
                      <p className="text-muted-foreground leading-relaxed">{inn.target_beneficiaries}</p>
                    </div>

                    <div className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-2">
                      <h4 className="font-semibold text-foreground">Verified Outcomes & Impact</h4>
                      <p className="text-muted-foreground leading-relaxed">{inn.key_outcomes}</p>
                    </div>
                  </div>

                  {/* Evidence & Cost */}
                  <div className="rounded-xl border border-border/60 bg-secondary/15 p-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Empirical Evidence of Results</span>
                        <p className="text-foreground mt-0.5">{inn.evidence_of_results}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Cost Information / Outlay</span>
                        <p className="text-foreground mt-0.5">{inn.cost_information || "State budget allocation"}</p>
                      </div>
                    </div>

                    {inn.lessons_learned && (
                      <div className="pt-2 border-t border-border/40">
                        <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Lessons Learned & Implementation Challenges</span>
                        <p className="text-muted-foreground mt-0.5 italic">{inn.lessons_learned}</p>
                      </div>
                    )}

                    {inn.scalability_assessment && (
                      <div className="pt-2 border-t border-border/40">
                        <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Scalability & Bihar Transferability Assessment</span>
                        <p className="text-muted-foreground mt-0.5">{inn.scalability_assessment}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "assessments" && (
                <div className="space-y-4">
                  {detail.assessments.length === 0 ? (
                    <div className="py-8 text-center text-xs text-muted-foreground">
                      No statutory evaluations recorded for this innovation yet.
                    </div>
                  ) : (
                    detail.assessments.map((asm: any) => (
                      <div key={asm.assessment_id} className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3 text-xs">
                        <div className="flex items-center justify-between border-b border-border/40 pb-2">
                          <div>
                            <span className="font-mono text-[10px] text-primary">{asm.assessment_id}</span>
                            <h4 className="font-semibold text-foreground">{asm.evaluator_name} ({asm.evaluator_role})</h4>
                          </div>
                          <span className="font-mono text-sm font-bold text-emerald-400">
                            Score: {asm.composite_relevance_score}/100
                          </span>
                        </div>

                        {/* Criteria Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                          <div className="rounded p-2 bg-secondary/30">
                            <span className="text-[10px] text-muted-foreground block">Priority Relevance</span>
                            <span className="font-mono font-bold text-foreground">{asm.relevance_to_priorities}/10</span>
                          </div>
                          <div className="rounded p-2 bg-secondary/30">
                            <span className="text-[10px] text-muted-foreground block">Problem Similarity</span>
                            <span className="font-mono font-bold text-foreground">{asm.problem_similarity}/10</span>
                          </div>
                          <div className="rounded p-2 bg-secondary/30">
                            <span className="text-[10px] text-muted-foreground block">Admin Feasibility</span>
                            <span className="font-mono font-bold text-foreground">{asm.administrative_feasibility}/10</span>
                          </div>
                          <div className="rounded p-2 bg-secondary/30">
                            <span className="text-[10px] text-muted-foreground block">Financial Feasibility</span>
                            <span className="font-mono font-bold text-foreground">{asm.financial_feasibility}/10</span>
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <p><strong className="text-foreground">Rationale:</strong> <span className="text-muted-foreground">{asm.supporting_rationale}</span></p>
                          <p><strong className="text-foreground">Local Customization:</strong> <span className="text-muted-foreground">{asm.local_adaptation_requirements}</span></p>
                          <p><strong className="text-foreground">Risks:</strong> <span className="text-amber-400/90">{asm.implementation_risks}</span></p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "plans" && (
                <div className="space-y-4">
                  {detail.adaptation_plans.length === 0 ? (
                    <div className="py-8 text-center text-xs text-muted-foreground">
                      No operational adaptation plans drafted yet for this practice.
                    </div>
                  ) : (
                    detail.adaptation_plans.map((p: any) => (
                      <div key={p.plan_id} className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3 text-xs">
                        <div className="flex items-start justify-between border-b border-border/40 pb-2">
                          <div>
                            <span className="font-mono text-[10px] text-primary">{p.plan_id}</span>
                            <h4 className="font-semibold text-foreground text-sm">{p.title}</h4>
                            <p className="text-muted-foreground">{p.bihar_department_name} • Pilot District: {p.pilot_district_name}</p>
                          </div>
                          <span className="rounded-full bg-emerald-500/10 text-emerald-400 px-2 py-0.5 text-[10px] font-medium border border-emerald-500/20">
                            {p.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <span className="text-muted-foreground text-[10px] block">Estimated Outlay</span>
                            <span className="font-mono font-bold text-foreground">₹{p.estimated_budget_cr} Cr</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground text-[10px] block">Timeline</span>
                            <span className="font-mono font-bold text-foreground">{p.timeline_months} Months</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground text-[10px] block">Target Cohort</span>
                            <span className="font-mono font-bold text-foreground">{p.target_beneficiaries_count.toLocaleString()} Citizens</span>
                          </div>
                        </div>

                        <p><strong className="text-foreground">Adaptation Objectives:</strong> <span className="text-muted-foreground">{p.adaptation_objectives}</span></p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "pilots" && (
                <div className="space-y-4">
                  {detail.pilots.length === 0 ? (
                    <div className="py-8 text-center text-xs text-muted-foreground">
                      No district pilots currently active in Bihar for this model.
                    </div>
                  ) : (
                    detail.pilots.map((plt: any) => (
                      <div key={plt.pilot_id} className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3 text-xs">
                        <div className="flex items-start justify-between border-b border-border/40 pb-2">
                          <div>
                            <span className="font-mono text-[10px] text-purple-400">{plt.pilot_id}</span>
                            <h4 className="font-semibold text-foreground text-sm">{plt.pilot_title}</h4>
                            <p className="text-muted-foreground">Location: {plt.district_name} ({plt.district_code}) • {plt.department_name}</p>
                          </div>
                          <span className="rounded-full bg-purple-500/10 text-purple-400 px-2 py-0.5 text-[10px] font-medium border border-purple-500/20">
                            {plt.pilot_status}
                          </span>
                        </div>

                        {/* Progress */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-muted-foreground">Milestones: {plt.milestones_completed} of {plt.milestones_total} Completed</span>
                            <span className="font-mono font-bold text-foreground">{plt.progress_pct}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500 rounded-full" style={{ width: `${plt.progress_pct}%` }} />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1 text-muted-foreground">
                          <div>Budget: <strong className="text-foreground font-mono">₹{plt.allocated_budget_cr} Cr</strong></div>
                          <div>Expenditure: <strong className="text-foreground font-mono">₹{plt.expenditure_cr} Cr</strong></div>
                          <div>Beneficiaries: <strong className="text-foreground font-mono">{plt.beneficiaries_reached.toLocaleString()}</strong></div>
                        </div>

                        <p className="pt-1 border-t border-border/40">
                          <strong className="text-foreground">Key Field Findings:</strong> <span className="text-muted-foreground">{plt.key_findings}</span>
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "evidence" && (
                <div className="space-y-4 text-xs">
                  {detail.evidence.map((ev: any) => (
                    <div key={ev.evidence_id} className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-foreground">{ev.evidence_type}</span>
                        <span className="rounded bg-emerald-500/10 text-emerald-400 px-2 py-0.5 text-[10px] border border-emerald-500/20">
                          {ev.verification_status}
                        </span>
                      </div>
                      <p className="text-muted-foreground"><strong className="text-foreground">Reference:</strong> {ev.source_reference}</p>
                      <p className="text-muted-foreground"><strong className="text-foreground">Audit Outcome:</strong> {ev.outcome_evidence}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border/60 p-4 bg-secondary/30">
          <span className="text-xs text-muted-foreground">
            Authoritative Dossier via NITI Aayog Best Practice Framework
          </span>
          <button
            onClick={onClose}
            className="rounded-lg bg-secondary px-4 py-2 text-xs font-medium text-foreground hover:bg-secondary/80 transition-colors"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
