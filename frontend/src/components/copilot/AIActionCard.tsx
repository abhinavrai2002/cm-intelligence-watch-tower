"use client";

import React, { useState } from "react";
import { CheckCircle2, XCircle, AlertCircle, ExternalLink, ArrowRight, ShieldCheck } from "lucide-react";
import { AIActionProposal } from "@/services/aiIntelligenceService";
import { useGlobalAI } from "@/context/GlobalAIContext";

export function AIActionCard({ proposal }: { proposal: AIActionProposal }) {
  const { confirmAction } = useGlobalAI();
  const [acting, setActing] = useState(false);

  const handleConfirm = async (confirmed: boolean) => {
    setActing(true);
    await confirmAction(proposal.proposal_id, confirmed);
    setActing(false);
  };

  const isPending = proposal.status === "PENDING";
  const isExecuted = proposal.status === "EXECUTED";
  const isCancelled = proposal.status === "CANCELLED";

  return (
    <div className="mt-2.5 p-3 rounded-xl border border-amber-300 bg-gradient-to-br from-amber-50/90 to-orange-50/60 shadow-xs space-y-2 text-slate-800">
      <div className="flex items-center justify-between border-b border-amber-200/80 pb-1.5">
        <div className="flex items-center gap-1.5">
          <span className="p-1 rounded-md bg-[#D34E17] text-white">
            <ShieldCheck className="w-3.5 h-3.5" />
          </span>
          <div>
            <div className="text-[11px] font-black text-slate-900 tracking-wide flex items-center gap-1.5">
              <span>कार्रवाई प्रस्ताव • Consequential Action</span>
              <span className="text-[9px] font-mono bg-white px-1.5 py-0.2 rounded border border-amber-300 text-amber-800 font-bold">
                {proposal.action_type}
              </span>
            </div>
            <div className="text-[9.5px] text-slate-600">{proposal.explanation}</div>
          </div>
        </div>

        {isExecuted && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            स्वीकृत • Executed
          </span>
        )}

        {isCancelled && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded-full">
            <XCircle className="w-3 h-3 text-slate-500" />
            रद्द • Cancelled
          </span>
        )}
      </div>

      {/* Action Parameters Table */}
      {proposal.parameters && Object.keys(proposal.parameters).length > 0 && (
        <div className="bg-white/90 rounded-lg p-2 border border-amber-200 text-[10px] space-y-1">
          <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
            प्रस्तावित विवरण (Parameters):
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1">
            {Object.entries(proposal.parameters).map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-1">
                <span className="text-slate-500 font-semibold">{k}:</span>
                <span className="font-bold text-slate-900 truncate">
                  {Array.isArray(v) ? v.join(", ") : String(v)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Confirmation Actions */}
      {isPending && (
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            disabled={acting}
            onClick={() => handleConfirm(false)}
            className="text-[11px] font-semibold text-slate-600 hover:text-slate-800 bg-white hover:bg-slate-100 px-3 py-1 rounded-lg border border-slate-300 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
          >
            अस्वीकार • Dismiss
          </button>
          <button
            disabled={acting}
            onClick={() => handleConfirm(true)}
            className="text-[11px] font-bold text-white bg-[#0A1D37] hover:bg-[#122A4E] px-3.5 py-1 rounded-lg shadow-xs transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>स्वीकृति दें • Confirm & Execute</span>
          </button>
        </div>
      )}
    </div>
  );
}
