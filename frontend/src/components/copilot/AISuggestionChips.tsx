"use client";

import React from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { useGlobalAI } from "@/context/GlobalAIContext";

export function AISuggestionChips() {
  const { pageContextSummary, sendMessage, sending } = useGlobalAI();

  if (!pageContextSummary || !pageContextSummary.suggested_prompts || pageContextSummary.suggested_prompts.length === 0) {
    return null;
  }

  return (
    <div className="px-3 py-1.5 border-t border-slate-100 bg-slate-50/70">
      <div className="flex items-center gap-1 mb-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
        <Sparkles className="w-3 h-3 text-[#D34E17]" />
        <span>सुझाए गए प्रश्न • Context Prompts:</span>
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {pageContextSummary.suggested_prompts.map((prompt, idx) => (
          <button
            key={idx}
            disabled={sending}
            onClick={() => sendMessage(prompt)}
            className="shrink-0 text-left text-[10.5px] font-medium bg-white hover:bg-amber-50 text-slate-700 hover:text-[#D34E17] px-2.5 py-1 rounded-full border border-slate-200 hover:border-amber-300 shadow-2xs transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <span className="truncate max-w-[260px]">{prompt}</span>
            <ArrowRight className="w-2.5 h-2.5 text-slate-400 shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
}
