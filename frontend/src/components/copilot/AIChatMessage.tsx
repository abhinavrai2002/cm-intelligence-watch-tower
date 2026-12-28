"use client";

import React, { useState } from "react";
import {
  Sparkles,
  User,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Layers,
  ShieldCheck,
  CheckCircle,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AIMessage } from "@/services/aiIntelligenceService";
import { AIActionCard } from "./AIActionCard";
import { AIReportPreview } from "./AIReportPreview";
import { useGlobalAI } from "@/context/GlobalAIContext";

function formatInlineMarkdown(text: string): string {
  return text
    .replace(/^#{1,3}\s+(.*?)$/gm, '<strong class="block font-black text-slate-900 text-[12px] mt-1 mb-0.5">$1</strong>')
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
    .replace(/`([^`]+)`/g, '<code class="bg-slate-100 px-1 py-0.5 rounded text-[10px] font-mono font-semibold text-amber-900">$1</code>');
}

export function AIChatMessage({ message }: { message: AIMessage }) {
  const { submitFeedback, speakMessage, speakingMessageId, isSpeaking } = useGlobalAI();
  const [copied, setCopied] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState<"UP" | "DOWN" | null>(null);

  const isUser = message.role === "user";
  const isCurrentSpeaking = isSpeaking && speakingMessageId === message.message_id;

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRating = (rating: "THUMBS_UP" | "THUMBS_DOWN") => {
    submitFeedback(message.message_id, rating);
    setFeedbackGiven(rating === "THUMBS_UP" ? "UP" : "DOWN");
  };

  return (
    <div className={`flex gap-2.5 text-xs ${isUser ? "justify-end" : "justify-start"}`}>
      {/* Assistant Avatar: Cartoon Image of CM Samrat Choudhary */}
      {!isUser && (
        <div className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-amber-400 bg-amber-50 shadow-xs shrink-0 mt-0.5">
          <img
            src="/images/cm_cartoon_avatar.png"
            alt="CM Samrat Choudhary Avatar"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/images/cm_cartoon_avatar.jpg";
            }}
          />
          {isCurrentSpeaking && (
            <span className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping pointer-events-none" />
          )}
        </div>
      )}

      {/* Bubble */}
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[11.5px] leading-relaxed shadow-xs transition-all ${
          isUser
            ? "bg-[#0A1D37] text-white rounded-tr-xs"
            : message.is_error
            ? "bg-rose-50 text-rose-900 border border-rose-200 rounded-tl-xs"
            : isCurrentSpeaking
            ? "bg-amber-50/70 text-slate-800 border-2 border-amber-400 rounded-tl-xs shadow-md"
            : "bg-white text-slate-800 border border-slate-200 rounded-tl-xs shadow-2xs"
        }`}
      >
        {/* Role & Model Tag for Assistant */}
        {!isUser && (
          <div className="flex items-center justify-between text-[9px] text-slate-400 mb-1 pb-1 border-b border-slate-100">
            <span className="font-bold text-[#D34E17] flex items-center gap-1">
              <ShieldCheck className="w-2.5 h-2.5" />
              श्री सम्राट चौधरी AI सहायक
            </span>
            <div className="flex items-center gap-1.5 font-mono text-slate-400">
              {isCurrentSpeaking && (
                <span className="flex items-center gap-1 text-[8.5px] text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-300">
                  <Volume2 className="w-2.5 h-2.5 animate-pulse text-emerald-600" />
                  आवाज सक्रिय
                </span>
              )}
              <span>{message.model_used || "governance-core-v1"}</span>
            </div>
          </div>
        )}

        {/* Formatted Markdown Content */}
        <div className="break-words space-y-1.5 leading-relaxed">
          {message.content.split("\n\n").map((paragraph, pIdx) => {
            // Check if paragraph is a bullet list
            const lines = paragraph.split("\n");
            const isBulletList = lines.every((line) => line.trim().startsWith("- ") || line.trim().startsWith("* ") || line.trim().match(/^\d+\.\s/));

            if (isBulletList) {
              return (
                <ul key={pIdx} className="list-disc pl-4 space-y-0.5 my-1">
                  {lines.map((line, lIdx) => {
                    const cleanText = line.replace(/^[-*]\s+|\d+\.\s+/, "");
                    return (
                      <li key={lIdx} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cleanText) }} />
                    );
                  })}
                </ul>
              );
            }

            return (
              <p
                key={pIdx}
                className="whitespace-pre-wrap"
                dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(paragraph) }}
              />
            );
          })}
        </div>

        {/* Action Proposal Card if present */}
        {message.action_proposal && (
          <AIActionCard proposal={message.action_proposal} />
        )}

        {/* Report Draft Preview if present */}
        {message.report_draft && (
          <AIReportPreview report={message.report_draft} />
        )}

        {/* Grounded Source Citations */}
        {message.sources && message.sources.length > 0 && (
          <div className="mt-2.5 pt-1.5 border-t border-slate-100 space-y-1">
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Layers className="w-2.5 h-2.5 text-[#0A1D37]" />
              <span>प्रमाणित स्रोत • Verified Sources ({message.sources.length}):</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {message.sources.map((s, idx) => (
                <span
                  key={idx}
                  title={s.snippet || s.title}
                  className="inline-flex items-center gap-1 text-[9px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 hover:bg-slate-200"
                >
                  <span className="w-1 h-1 rounded-full bg-emerald-500" />
                  <span className="font-semibold">{s.module}:</span>
                  <span className="truncate max-w-[150px]">{s.title}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Assistant Bottom Utility Bar (Audio Read-Aloud + Copy + Thumbs Up/Down) */}
        {!isUser && (
          <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100 text-[9px] text-slate-400">
            <span className="font-mono text-[8.5px]">
              {new Date(message.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>

            <div className="flex items-center gap-1.5">
              {/* Voice Read Aloud Button */}
              <button
                onClick={() => speakMessage(message.message_id, message.content)}
                className={`p-1 rounded transition-colors flex items-center gap-0.5 text-[9px] ${
                  isCurrentSpeaking
                    ? "bg-[#D34E17] text-white font-bold shadow-2xs"
                    : "hover:bg-slate-100 text-slate-500 hover:text-slate-800"
                }`}
                title={isCurrentSpeaking ? "वाचन रोकें • Stop speech" : "बोलकर सुनाएं • Read aloud"}
              >
                {isCurrentSpeaking ? (
                  <>
                    <VolumeX className="w-3 h-3 text-white" />
                    <span className="text-[8px] font-bold">रोकें</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3 h-3" />
                    <span className="text-[8px]">सुनाएं</span>
                  </>
                )}
              </button>

              <button
                onClick={handleCopy}
                className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
                title="Copy response"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              </button>

              <button
                disabled={feedbackGiven !== null}
                onClick={() => handleRating("THUMBS_UP")}
                className={`p-1 rounded hover:bg-slate-100 transition-colors ${
                  feedbackGiven === "UP" ? "text-emerald-600 font-bold" : "text-slate-500"
                }`}
                title="Helpful & accurate"
              >
                <ThumbsUp className="w-3 h-3" />
              </button>

              <button
                disabled={feedbackGiven !== null}
                onClick={() => handleRating("THUMBS_DOWN")}
                className={`p-1 rounded hover:bg-slate-100 transition-colors ${
                  feedbackGiven === "DOWN" ? "text-rose-600 font-bold" : "text-slate-500"
                }`}
                title="Needs correction"
              >
                <ThumbsDown className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="w-7 h-7 rounded-full bg-[#D34E17] text-white flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <User className="w-3.5 h-3.5" />
        </div>
      )}
    </div>
  );
}
