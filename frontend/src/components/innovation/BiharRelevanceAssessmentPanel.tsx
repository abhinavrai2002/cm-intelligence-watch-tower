"use client";

import React, { useState } from "react";
import {
  Scale,
  Plus,
  CheckCircle2,
  AlertTriangle,
  FileText,
  UserCheck,
  Send,
  Info,
  X,
} from "lucide-react";
import { InnovationAssessmentItem, InnovationAssessmentCreateRequest, InnovationItem } from "@/types/otherStatesIntelligence";
import { otherStatesIntelligenceService } from "@/services/otherStatesIntelligenceService";

interface BiharRelevanceAssessmentPanelProps {
  assessments: InnovationAssessmentItem[];
  innovations: InnovationItem[];
  onAssessmentCreated?: (item: InnovationAssessmentItem) => void;
}

export const BiharRelevanceAssessmentPanel: React.FC<BiharRelevanceAssessmentPanelProps> = ({
  assessments,
  innovations,
  onAssessmentCreated,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<InnovationAssessmentCreateRequest>({
    innovation_id: innovations[0]?.innovation_id || "INN-KL-2023-001",
    evaluator_name: "Advisor to Chief Minister",
    evaluator_role: "Senior Policy Scrutiny Cell",
    relevance_to_priorities: 9.0,
    problem_similarity: 8.5,
    demographic_fit: 8.0,
    administrative_feasibility: 8.0,
    financial_feasibility: 8.0,
    tech_readiness: 8.5,
    legal_feasibility: 9.0,
    supporting_rationale: "Aligns directly with Bihar's flagship mission priorities.",
    local_adaptation_requirements: "Requires integration with existing district field machinery.",
    implementation_risks: "Capacity training required for block-level functionaries.",
    recommendation: "PILOT_RECOMMENDED",
  });

  // Calculate live composite score
  const liveComposite = Math.round(
    (formData.relevance_to_priorities * 2.0 +
      formData.problem_similarity * 1.5 +
      formData.demographic_fit * 1.5 +
      formData.administrative_feasibility * 1.5 +
      formData.financial_feasibility * 1.5 +
      formData.tech_readiness * 1.0 +
      formData.legal_feasibility * 1.0) *
      10
  ) / 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await otherStatesIntelligenceService.createAssessment(formData);
      if (onAssessmentCreated) onAssessmentCreated(created);
      setIsModalOpen(false);
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  const getRecommendationBadge = (rec: string) => {
    switch (rec) {
      case "PILOT_RECOMMENDED":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "POLICY_STUDY":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      case "AWAIT_MORE_DATA":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      default:
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Bihar Relevance & Adaptability Multi-Criteria Assessment
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Transparent scoring framework evaluating policy alignment, administrative feasibility, and local adaptation prerequisites
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Feasibility Assessment</span>
        </button>
      </div>

      {/* Governance Notice */}
      <div className="rounded-xl border border-border/60 bg-secondary/15 p-4 text-xs text-muted-foreground flex items-start gap-2.5">
        <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-foreground">Configurable Assessment Protocol:</strong> Relevance scores reflect weighted technical scrutiny by authorized departmental evaluators. They provide structured decision support for the Chief Minister and Cabinet Secretariat and do not constitute immutable declarations.
        </p>
      </div>

      {/* Assessments Roster */}
      <div className="space-y-3.5">
        {assessments.map((asm) => (
          <div
            key={asm.assessment_id}
            className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/40 pb-2.5">
              <div>
                <span className="font-mono text-[10px] text-primary">{asm.assessment_id}</span>
                <h4 className="font-semibold text-foreground text-sm">
                  Evaluated Innovation: {asm.innovation_id}
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Evaluator: {asm.evaluator_name} ({asm.evaluator_role}) • Date: {asm.assessment_date}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-bold text-emerald-400">
                  {asm.composite_relevance_score}/100
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getRecommendationBadge(asm.recommendation)}`}>
                  {asm.recommendation.replace("_", " ")}
                </span>
              </div>
            </div>

            {/* Criteria Scores Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 text-xs pt-1">
              <div className="rounded p-2 bg-secondary/30">
                <span className="text-[9px] text-muted-foreground uppercase block font-semibold">Priority Alignment</span>
                <span className="font-mono font-bold text-foreground">{asm.relevance_to_priorities}/10</span>
              </div>
              <div className="rounded p-2 bg-secondary/30">
                <span className="text-[9px] text-muted-foreground uppercase block font-semibold">Problem Similarity</span>
                <span className="font-mono font-bold text-foreground">{asm.problem_similarity}/10</span>
              </div>
              <div className="rounded p-2 bg-secondary/30">
                <span className="text-[9px] text-muted-foreground uppercase block font-semibold">Demographic Fit</span>
                <span className="font-mono font-bold text-foreground">{asm.demographic_fit}/10</span>
              </div>
              <div className="rounded p-2 bg-secondary/30">
                <span className="text-[9px] text-muted-foreground uppercase block font-semibold">Admin Feasibility</span>
                <span className="font-mono font-bold text-foreground">{asm.administrative_feasibility}/10</span>
              </div>
              <div className="rounded p-2 bg-secondary/30">
                <span className="text-[9px] text-muted-foreground uppercase block font-semibold">Financial Viability</span>
                <span className="font-mono font-bold text-foreground">{asm.financial_feasibility}/10</span>
              </div>
              <div className="rounded p-2 bg-secondary/30">
                <span className="text-[9px] text-muted-foreground uppercase block font-semibold">Tech Readiness</span>
                <span className="font-mono font-bold text-foreground">{asm.tech_readiness}/10</span>
              </div>
              <div className="rounded p-2 bg-secondary/30">
                <span className="text-[9px] text-muted-foreground uppercase block font-semibold">Legal Feasibility</span>
                <span className="font-mono font-bold text-foreground">{asm.legal_feasibility}/10</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1 text-xs">
              <p><strong className="text-foreground">Evaluation Rationale:</strong> <span className="text-muted-foreground">{asm.supporting_rationale}</span></p>
              <p><strong className="text-foreground">Bihar Adaptation Plan:</strong> <span className="text-muted-foreground">{asm.local_adaptation_requirements}</span></p>
              <p><strong className="text-foreground">Identified Risks:</strong> <span className="text-amber-400/90">{asm.implementation_risks}</span></p>
            </div>
          </div>
        ))}
      </div>

      {/* Assessment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-border/80 bg-card p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div>
                <h3 className="text-base font-semibold text-foreground">Scrutinize Practice Feasibility for Bihar</h3>
                <p className="text-xs text-muted-foreground">Submit multi-criteria scoring against Bihar governance priorities</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground block mb-1">Target Innovation</label>
                  <select
                    value={formData.innovation_id}
                    onChange={(e) => setFormData({ ...formData, innovation_id: e.target.value })}
                    className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                  >
                    {innovations.map((i) => (
                      <option key={i.innovation_id} value={i.innovation_id}>
                        {i.innovation_id} - {i.title.slice(0, 35)}...
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-muted-foreground block mb-1">Evaluator Name & Designation</label>
                  <input
                    type="text"
                    value={formData.evaluator_name}
                    onChange={(e) => setFormData({ ...formData, evaluator_name: e.target.value })}
                    className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                    required
                  />
                </div>
              </div>

              {/* Criteria Sliders */}
              <div className="rounded-xl border border-border/60 bg-secondary/20 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">Scoring Criteria (0 to 10 Scale)</span>
                  <span className="font-mono font-bold text-primary text-sm">
                    Live Composite: {liveComposite}/100
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>Priority Alignment (20%)</span>
                      <span className="font-mono">{formData.relevance_to_priorities}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.5"
                      value={formData.relevance_to_priorities}
                      onChange={(e) => setFormData({ ...formData, relevance_to_priorities: parseFloat(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>Problem Similarity (15%)</span>
                      <span className="font-mono">{formData.problem_similarity}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.5"
                      value={formData.problem_similarity}
                      onChange={(e) => setFormData({ ...formData, problem_similarity: parseFloat(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>Demographic Fit (15%)</span>
                      <span className="font-mono">{formData.demographic_fit}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.5"
                      value={formData.demographic_fit}
                      onChange={(e) => setFormData({ ...formData, demographic_fit: parseFloat(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>Administrative Feasibility (15%)</span>
                      <span className="font-mono">{formData.administrative_feasibility}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.5"
                      value={formData.administrative_feasibility}
                      onChange={(e) => setFormData({ ...formData, administrative_feasibility: parseFloat(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>Financial Feasibility (15%)</span>
                      <span className="font-mono">{formData.financial_feasibility}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.5"
                      value={formData.financial_feasibility}
                      onChange={(e) => setFormData({ ...formData, financial_feasibility: parseFloat(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>Technology Readiness (10%)</span>
                      <span className="font-mono">{formData.tech_readiness}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.5"
                      value={formData.tech_readiness}
                      onChange={(e) => setFormData({ ...formData, tech_readiness: parseFloat(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">Supporting Rationale</label>
                <textarea
                  rows={2}
                  value={formData.supporting_rationale}
                  onChange={(e) => setFormData({ ...formData, supporting_rationale: e.target.value })}
                  className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                  required
                />
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">Local Customization Prerequisites</label>
                <textarea
                  rows={2}
                  value={formData.local_adaptation_requirements}
                  onChange={(e) => setFormData({ ...formData, local_adaptation_requirements: e.target.value })}
                  className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                  required
                />
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">Recommendation</label>
                <select
                  value={formData.recommendation}
                  onChange={(e) => setFormData({ ...formData, recommendation: e.target.value })}
                  className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                >
                  <option value="PILOT_RECOMMENDED">Pilot Recommended</option>
                  <option value="POLICY_STUDY">Policy Study Only</option>
                  <option value="AWAIT_MORE_DATA">Await More Evidence</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded px-3 py-1.5 border border-border/80 text-muted-foreground hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded bg-primary px-3 py-1.5 text-primary-foreground font-semibold hover:bg-primary/90"
                >
                  {submitting ? "Committing..." : "Commit Assessment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
