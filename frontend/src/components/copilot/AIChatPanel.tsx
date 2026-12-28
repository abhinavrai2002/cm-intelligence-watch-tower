"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Sparkles,
  Minus,
  Maximize2,
  Minimize2,
  X,
  History,
  Send,
  Loader2,
  ShieldCheck,
  Bot,
  Layers,
  ArrowRight,
  RefreshCw,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { useGlobalAI } from "@/context/GlobalAIContext";
import { AIChatMessage } from "./AIChatMessage";
import { AISuggestionChips } from "./AISuggestionChips";
import { AIConversationSidebar } from "./AIConversationSidebar";

export function AIChatPanel() {
  const {
    isOpen,
    isMinimized,
    isFullScreen,
    toggleMinimize,
    toggleFullScreen,
    close,
    messages,
    sending,
    sendMessage,
    pageContextSummary,
    newChat,

    // Voice assistance & Google Assistant automated modes
    isListening,
    isSpeaking,
    voiceEnabled,
    voiceLanguage,
    autoSendOnSilence,
    handsFreeMode,
    toggleVoiceEnabled,
    toggleAutoSendOnSilence,
    toggleHandsFreeMode,
    setVoiceLanguage,
    startVoiceInput,
    stopVoiceInput,
    stopSpeaking,
  } = useGlobalAI();

  const [input, setInput] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleSend = useCallback(() => {
    if (!input.trim() || sending) return;
    const toSend = input.trim();
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    sendMessage(toSend);
  }, [input, sending, sendMessage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  // Google Assistant style voice activation: auto-transcribes and auto-submits on silence
  const handleMicToggle = useCallback(() => {
    if (isListening) {
      stopVoiceInput();
    } else {
      startVoiceInput(
        (transcript) => {
          setInput(transcript);
          if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
          }
        },
        (finalText) => {
          // Google Assistant automated dispatch!
          if (finalText && finalText.trim()) {
            setInput("");
            if (textareaRef.current) {
              textareaRef.current.style.height = "auto";
            }
            sendMessage(finalText.trim());
          }
        }
      );
    }
  }, [isListening, startVoiceInput, stopVoiceInput, sendMessage]);

  // Google Assistant Continuous Hands-free Loop: Auto-listen on follow-up when speech finishes
  useEffect(() => {
    const handleAutoListen = () => {
      if (isOpen && !isMinimized && handsFreeMode && !sending && !isSpeaking && !isListening) {
        handleMicToggle();
      }
    };
    window.addEventListener("ai-assistant-auto-listen", handleAutoListen);
    return () => window.removeEventListener("ai-assistant-auto-listen", handleAutoListen);
  }, [isOpen, isMinimized, handsFreeMode, sending, isSpeaking, isListening, handleMicToggle]);

  if (!isOpen) return null;

  // Handle minimize state
  if (isMinimized) {
    return (
      <div
        onClick={toggleMinimize}
        className="fixed bottom-5 right-5 z-50 bg-[#0A1D37] text-white px-3 py-2 rounded-full shadow-2xl border-2 border-amber-400 flex items-center gap-2 cursor-pointer hover:bg-[#122A4E] transition-all animate-bounce"
      >
        <div className="w-7 h-7 rounded-full overflow-hidden border border-amber-400 shrink-0">
          <img
            src="/images/cm_cartoon_avatar.png"
            alt="CM Samrat Choudhary Avatar"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/images/cm_cartoon_avatar.jpg";
            }}
          />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-black text-amber-200">
            श्री सम्राट चौधरी AI सहायक
          </span>
          <span className="text-[9px] text-slate-300">
            {isListening
              ? "🎙️ सुन रहा हूँ (बोलिए)..."
              : isSpeaking
              ? "🔊 बोल रहा हूँ..."
              : "क्लिक करके खोलें"}
          </span>
        </div>
        {pageContextSummary && (
          <span className="text-[9.5px] bg-[#D34E17] text-white px-2 py-0.5 rounded-full font-bold ml-1">
            {pageContextSummary.context_badge}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`fixed z-50 flex flex-col bg-white rounded-2xl border-2 border-amber-500 shadow-2xl overflow-hidden transition-all duration-300 ${
        isFullScreen
          ? "inset-2 sm:inset-4 md:inset-8 w-auto h-auto"
          : "bottom-5 right-5 w-[92vw] sm:w-[470px] md:w-[520px] h-[660px] max-h-[85vh]"
      }`}
    >
      {/* 1. COPILOT HEADER WITH CM CARTOON AVATAR & GOOGLE ASSISTANT CONTROLS */}
      <div className="bg-gradient-to-r from-[#0A1D37] via-[#0E2544] to-[#122A4E] text-white p-2.5 sm:p-3 flex items-center justify-between border-b border-amber-500/40 select-none">
        <div className="flex items-center gap-2 min-w-0">
          {/* Cartoon Avatar Logo of CM Samrat Choudhary */}
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border-2 border-amber-400 bg-amber-50 shadow-md shrink-0">
            <img
              src="/images/cm_cartoon_avatar.png"
              alt="CM Samrat Choudhary Cartoon Logo"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/images/cm_cartoon_avatar.jpg";
              }}
            />
            {isListening && (
              <span className="absolute inset-0 bg-rose-500/30 rounded-full animate-ping pointer-events-none" />
            )}
            {isSpeaking && (
              <span className="absolute inset-0 bg-emerald-500/30 rounded-full animate-pulse pointer-events-none" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-[13px] font-black text-amber-200 tracking-wide truncate">
                श्री सम्राट चौधरी AI वॉयस कोपायलट
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            </div>
            <div className="text-[10px] text-slate-300 flex items-center gap-1.5 truncate">
              <span className="font-bold text-amber-300">
                {pageContextSummary?.context_badge || "🏛️ समग्र बिहार अभिशासन"}
              </span>
              <span className="text-slate-400">•</span>
              <span className="truncate">
                {pageContextSummary?.context_title || "Executive Control Room"}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls & Voice Modes */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Google Assistant Hands-free Auto-Mode Toggle */}
          <button
            onClick={toggleHandsFreeMode}
            className={`px-2 py-1 rounded-lg transition-all flex items-center gap-1 text-[9.5px] font-bold ${
              handsFreeMode
                ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-xs font-black ring-1 ring-emerald-300"
                : "text-slate-300 hover:text-white hover:bg-white/10"
            }`}
            title={
              handsFreeMode
                ? "गूगल असिस्टेंट हैंड्स-फ्री मोड सक्रिय: बोलें ➔ अपने-आप उत्तर मिलेगा ➔ स्वतः आवाज में सुनाएगा"
                : "हैंड्स-फ्री ऑटो मोड चालू करें"
            }
          >
            <span>🤖</span>
            <span className="hidden sm:inline">
              {handsFreeMode ? "ऑटो-मोड ON" : "ऑटो-मोड"}
            </span>
          </button>

          {/* Auto-Voice Narration Toggle */}
          <button
            onClick={toggleVoiceEnabled}
            className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 text-[10px] font-bold ${
              voiceEnabled
                ? "bg-amber-400 text-slate-900 shadow-xs font-black"
                : "text-slate-300 hover:text-white hover:bg-white/10"
            }`}
            title={voiceEnabled ? "वॉयस वाचन सक्रिय (Auto-Voice ON)" : "वॉयस वाचन बंद (Auto-Voice OFF)"}
          >
            {voiceEnabled ? (
              <Volume2 className="w-3.5 h-3.5 animate-pulse text-slate-900" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{voiceEnabled ? "वॉयस" : "म्यूट"}</span>
          </button>

          {/* Voice Language Toggle (Hindi / English) */}
          <button
            onClick={() => setVoiceLanguage(voiceLanguage === "hi-IN" ? "en-IN" : "hi-IN")}
            className="px-1.5 py-1 rounded text-[9.5px] font-mono font-bold bg-[#122A4E] text-amber-300 border border-amber-400/40 hover:bg-[#1a3869]"
            title={`भाषा बदलें (वर्तमान: ${voiceLanguage === "hi-IN" ? "हिंदी" : "English"})`}
          >
            {voiceLanguage === "hi-IN" ? "हिं" : "EN"}
          </button>

          {/* History drawer toggle */}
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="सत्र इतिहास • Sessions"
          >
            <History className="w-3.5 h-3.5" />
          </button>

          {/* New Chat */}
          <button
            onClick={newChat}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="नया सत्र • New Chat"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {/* Minimize */}
          <button
            onClick={toggleMinimize}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="Minimize"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          {/* Full-screen */}
          <button
            onClick={toggleFullScreen}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title={isFullScreen ? "Restore" : "Full Screen"}
          >
            {isFullScreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Close */}
          <button
            onClick={close}
            className="p-1.5 rounded-lg text-slate-300 hover:text-rose-400 hover:bg-white/10 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. BODY CONTENT (SIDEBAR + TRANSCRIPT) */}
      <div className="relative flex-1 flex overflow-hidden bg-slate-50">
        {/* Sessions History Drawer */}
        {showHistory && (
          <div className="absolute inset-y-0 left-0 z-30 shadow-2xl">
            <AIConversationSidebar onClose={() => setShowHistory(false)} />
          </div>
        )}

        {/* Messages Transcript */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-3">
              {/* Large Cartoon Avatar in Center */}
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-[3px] border-amber-400 bg-amber-50 shadow-xl">
                <img
                  src="/images/cm_cartoon_avatar.png"
                  alt="CM Samrat Choudhary Cartoon Avatar"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/images/cm_cartoon_avatar.jpg";
                  }}
                />
              </div>

              <div>
                <h4 className="text-sm sm:text-base font-black text-slate-900 flex items-center justify-center gap-1.5">
                  <span>श्री सम्राट चौधरी AI वॉयस कोपायलट</span>
                  <span className="text-[9.5px] bg-[#D34E17] text-white px-2 py-0.5 rounded-full font-bold">
                    गूगल असिस्टेंट ऑटो-मोड
                  </span>
                </h4>
                <p className="text-xs text-slate-600 max-w-sm mt-1 leading-relaxed">
                  नमस्ते! मैं आपका डिजिटल शासन सहायक हूँ। <strong>बस माइक बटन दबाकर बोलिए</strong> — बोलते ही आपका सवाल <strong>अपने-आप सबमिट होगा</strong> और उत्तर <strong>स्वतः आवाज में सुनाया जाएगा</strong>। किसी भी मैन्युअल क्लिक की आवश्यकता नहीं है!
                </p>
              </div>

              {pageContextSummary && (
                <div className="w-full max-w-sm bg-white p-2.5 rounded-xl border border-amber-200 shadow-xs text-left text-xs space-y-1">
                  <div className="font-bold text-[#D34E17] flex items-center gap-1">
                    <span>वर्तमान पृष्ठ संदर्भ:</span>
                    <span className="font-mono text-slate-700">
                      {pageContextSummary.context_badge}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    {pageContextSummary.executive_summary}
                  </p>
                </div>
              )}
            </div>
          ) : (
            messages.map((msg) => (
              <AIChatMessage key={msg.message_id} message={msg} />
            ))
          )}

          {/* Thinking / Sending Indicator */}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs w-fit">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D34E17]" />
              <span className="font-semibold">
                राज्य टेलीमेट्री एवं AI विश्लेषण जारी है...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 3. DYNAMIC SUGGESTION CHIPS */}
      <AISuggestionChips />

      {/* 4. GOOGLE ASSISTANT STYLE LIVE VOICE LISTENING OVERLAY BANNER */}
      {isListening && (
        <div className="bg-gradient-to-r from-[#0A1D37] via-[#0E2544] to-[#173D70] border-t border-amber-400/50 p-2.5 text-white flex flex-col gap-1.5 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200 select-none">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {/* Google Assistant 4-Dot Pulsing Animation */}
              <div className="flex items-center gap-1 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2.5 h-2.5 rounded-full bg-red-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "450ms" }} />
              </div>

              <div className="flex flex-col min-w-0">
                <span className="text-xs font-black text-amber-200 flex items-center gap-1.5 truncate">
                  <span>गूगल असिस्टेंट ऑटो-मोड</span>
                  <span className="text-[8.5px] bg-[#D34E17] text-white px-1.5 py-0.2 rounded-full font-bold">
                    ऑटो-सेंड सक्रिय
                  </span>
                </span>
                <span className="text-[10.5px] text-slate-200 truncate font-medium">
                  {input.trim()
                    ? `सुन रहा हूँ: "${input.trim()}"`
                    : "बोलिए... आपकी आवाज रुकते ही सवाल अपने-आप भेजा जाएगा"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {input.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    stopVoiceInput();
                    handleSend();
                  }}
                  className="px-2 py-1 rounded-md bg-[#D34E17] hover:bg-[#B83E0E] text-white font-bold text-[10px] shadow-xs cursor-pointer"
                >
                  ⚡ अभी भेजें
                </button>
              )}
              <button
                type="button"
                onClick={stopVoiceInput}
                className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 font-bold text-[10px] cursor-pointer"
              >
                रद्द करें
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4B. ACTIVE SPEECH NARRATION BANNER (When Assistant is speaking aloud) */}
      {isSpeaking && (
        <div className="bg-emerald-900/90 border-t border-emerald-400/50 px-3 py-1.5 text-white flex items-center justify-between text-xs animate-in fade-in duration-200 select-none">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-emerald-300 animate-pulse shrink-0" />
            <span className="text-[11px] font-bold text-emerald-100">
              श्री सम्राट चौधरी AI उत्तर बोल रहे हैं...
            </span>
          </div>
          <button
            type="button"
            onClick={stopSpeaking}
            className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/25 text-white text-[10px] font-bold cursor-pointer"
          >
            रोकें (Stop)
          </button>
        </div>
      )}

      {/* 5. CHAT INPUT FOOTER WITH MICROPHONE BUTTON */}
      <div className="p-2 sm:p-2.5 bg-white border-t border-slate-200 flex items-end gap-1.5 sm:gap-2">
        {/* Voice Input Microphone Button */}
        <button
          type="button"
          onClick={handleMicToggle}
          className={`h-10 px-3 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
            isListening
              ? "bg-rose-600 text-white animate-pulse shadow-md border border-rose-300"
              : "bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-[#D34E17] border border-slate-300"
          }`}
          title={isListening ? "माइक बंद करें (Stop listening)" : "बोलकर पूछें (Click to speak - Auto sends on pause)"}
        >
          {isListening ? (
            <span className="flex items-center gap-1 text-[11px] font-bold">
              <MicOff className="w-4 h-4 text-white" />
              <span className="hidden sm:inline">सुन रहा हूँ</span>
            </span>
          ) : (
            <Mic className="w-4 h-4 text-slate-700 hover:text-[#D34E17]" />
          )}
        </button>

        {/* Text Input Area */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInputResize}
          onKeyDown={handleKeyDown}
          placeholder={
            isListening
              ? "आवाज सुनी जा रही है... बोलते ही स्वतः भेजा जाएगा"
              : "पूछें या बोलें... (e.g. 'शीर्ष 5 बढ़ते जिले कौन से हैं')"
          }
          rows={1}
          className="flex-1 bg-slate-50 text-slate-900 text-xs sm:text-[13px] p-2.5 rounded-xl border border-slate-300 focus:outline-hidden focus:border-[#D34E17] focus:bg-white resize-none max-h-28 placeholder:text-slate-400"
        />

        {/* Send Button */}
        <button
          disabled={!input.trim() || sending}
          onClick={handleSend}
          className="h-10 px-3.5 rounded-xl bg-[#0A1D37] hover:bg-[#122A4E] text-white flex items-center justify-center shadow-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          title="Send query"
        >
          {sending ? (
            <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
          ) : (
            <Send className="w-4 h-4 text-amber-300" />
          )}
        </button>
      </div>
    </div>
  );
}
