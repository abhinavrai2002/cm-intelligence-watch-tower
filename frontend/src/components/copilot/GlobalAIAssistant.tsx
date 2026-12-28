"use client";

import React, { useState } from "react";
import { Mic, Volume2, Sparkles } from "lucide-react";
import { useGlobalAI } from "@/context/GlobalAIContext";
import { AIChatPanel } from "./AIChatPanel";

export function GlobalAIAssistant() {
  const { isOpen, toggleOpen, pageContextSummary, isListening, isSpeaking } = useGlobalAI();
  const [hovered, setHovered] = useState(false);

  return (
    <>
      {/* Floating Trigger Button (Visible when Copilot panel is closed) */}
      {!isOpen && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 select-none">
          {/* Tooltip on Hover */}
          {hovered && (
            <div className="hidden sm:flex items-center gap-2 bg-[#0A1D37] text-white px-3 py-1.5 rounded-xl shadow-xl border border-amber-400/60 text-xs font-semibold animate-in fade-in slide-in-from-right-3 duration-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <div className="flex flex-col">
                <span className="font-bold text-amber-200">
                  श्री सम्राट चौधरी AI वॉयस कोपायलट
                </span>
                <span className="text-[10px] text-slate-300">
                  बोलें या पूछें • Voice Governance Assistant
                </span>
              </div>
              {pageContextSummary && (
                <span className="bg-[#D34E17] text-white text-[9.5px] font-bold px-1.5 py-0.5 rounded font-mono ml-1">
                  {pageContextSummary.context_badge}
                </span>
              )}
            </div>
          )}

          {/* Glowing Circular Button with Cartoon Avatar of CM Samrat Choudhary */}
          <button
            type="button"
            onClick={toggleOpen}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            aria-label="Open CM Samrat Choudhary AI Voice Copilot"
            className="group relative flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-[#0A1D37] via-[#122A4E] to-[#D34E17] text-white shadow-2xl border-[2.5px] border-amber-400 hover:scale-105 active:scale-95 transition-all cursor-pointer focus:outline-hidden"
          >
            {/* Outer Pulsing Glow */}
            <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-amber-400 via-[#D34E17] to-amber-500 opacity-70 blur-xs group-hover:opacity-95 animate-pulse transition-opacity" />

            {/* Cartoon Avatar Image */}
            <div className="relative w-full h-full rounded-full overflow-hidden p-0.5">
              <img
                src="/images/cm_cartoon_avatar.png"
                alt="CM Samrat Choudhary AI Voice Assistant"
                className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-300"
                onError={(e) => {
                  // Fallback to jpg if png not available
                  (e.target as HTMLImageElement).src = "/images/cm_cartoon_avatar.jpg";
                }}
              />
            </div>

            {/* Small Voice Microphone Badge at bottom right of avatar */}
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#0A1D37] border-2 border-amber-400 text-amber-300 flex items-center justify-center shadow-md">
              {isListening ? (
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              ) : isSpeaking ? (
                <Volume2 className="w-3 h-3 text-emerald-400 animate-pulse" />
              ) : (
                <Mic className="w-3 h-3 text-amber-300" />
              )}
            </span>

            {/* Live Context Green Status Dot at top right */}
            <span className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            </span>
          </button>
        </div>
      )}

      {/* Persistent Chat Modal Panel */}
      <AIChatPanel />
    </>
  );
}
