"use client";

import React from "react";
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  IndianRupee,
  Calendar,
  Layers,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";
import { AiInnovationAnalysisResponse } from "@/types/otherStatesIntelligence";

interface AiAnalysisModalProps {
  analysis: AiInnovationAnalysisResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onDraftPlan?: (analysis: AiInnovationAnalysisResponse) => void;
  isLoading?: boolean;
}

export function AiAnalysisModal({
  analysis,
  isOpen,
  onClose,
  onDraftPlan,
  isLoading,
}: AiAnalysisModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 rounded-lg text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  AI Decision-Support Synthesis
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300">
                  GENAI ADVISORY
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {analysis?.title ? `${analysis.origin_state}: ${analysis.title}` : "Evaluating Cross-State Model"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold"
          >
            ✕
          </button>
        </div>

        {/* Mandatory Transparency & Safety Alert */}
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-lg p-3.5 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
          <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <strong className="font-bold block uppercase tracking-wider text-[11px]">
              Notice: AI-Assisted Preliminary Decision Support
            </strong>
            <p className="text-[11px] leading-relaxed">
              {analysis?.disclaimer ||
                "This synthesis is algorithmically generated using public policy documents and model benchmarks. It constitutes decision-support intelligence and does not replace statutory administrative review, departmental feasibility studies, or cabinet approvals."}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-16 space-y-3">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
            <p className="text-xs text-slate-500">Synthesizing multi-factor Bihar adaptation feasibility...</p>
          </div>
        ) : analysis ? (
          <div className="space-y-5 text-xs">
            {/* Feasibility score bar */}
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-slate-500 font-medium block mb-0.5">
                  Adaptation Feasibility Score
                </span>
                <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                  {analysis.adaptation_feasibility_score} / 100
                </span>
              </div>
              <div className="flex items-center gap-6 text-xs">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-slate-400 block text-[10px]">Suggested Pilot District</span>
                    <strong className="text-slate-900 dark:text-white">
                      {analysis.recommended_pilot_district}
                    </strong>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <IndianRupee className="h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-slate-400 block text-[10px]">Suggested Initial Outlay</span>
                    <strong className="text-slate-900 dark:text-white">
                      ₹{analysis.estimated_budget_cr} Cr
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Problem-Solution Fit */}
            <div className="space-y-1.5">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                Problem-Solution Fit Evaluation
              </h4>
              <p className="bg-slate-50 dark:bg-slate-800/20 p-3 rounded border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed">
                {analysis.problem_solution_fit}
              </p>
            </div>

            {/* Bihar Relevance Analysis */}
            <div className="space-y-1.5">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                Relevance to Bihar Administrative Context
              </h4>
              <p className="bg-slate-50 dark:bg-slate-800/20 p-3 rounded border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed">
                {analysis.bihar_relevance_analysis}
              </p>
            </div>

            {/* Implementation Risks */}
            <div className="space-y-1.5">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> Potential Implementation Risks
              </h4>
              <div className="space-y-1">
                {analysis.implementation_risks.map((risk, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 p-2 bg-slate-50 dark:bg-slate-800/30 rounded text-slate-700 dark:text-slate-300"
                  >
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400">•</span>
                    <span>{risk}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Phased Roadmap */}
            <div className="space-y-1.5">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Recommended Phased Adaptation Roadmap
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {analysis.potential_roadmap.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                  >
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-0.5 text-[10px] uppercase tracking-wide">
                      Phase {idx + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
          <span className="text-[11px] text-slate-400">
            Synthesized: {analysis?.generated_at ? new Date(analysis.generated_at).toLocaleString() : "Provisional"}
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white text-xs font-semibold rounded hover:bg-slate-300"
            >
              Close
            </button>
            {onDraftPlan && analysis && (
              <button
                onClick={() => {
                  onDraftPlan(analysis);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded shadow transition-colors"
              >
                Draft Adaptation Plan <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
