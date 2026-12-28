"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ArrowRightLeft,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  Zap,
  Volume2,
  FileText,
  AlertCircle,
  Clock,
  Send,
  HelpCircle,
  ExternalLink,
} from "lucide-react";
import { TranslationService } from "@/services/translationService";
import {
  TranslationResponse,
  TranslationSample,
  LanguageInfo,
} from "@/types/translation";

const MAX_CHARS = 5000;

interface HistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: string;
}

export function LanguageConverterCard() {
  const [sourceText, setSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [sourceLang, setSourceLang] = useState<"en" | "hi">("en");
  const [targetLang, setTargetLang] = useState<"en" | "hi">("hi");

  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<TranslationResponse | null>(null);

  const [samples, setSamples] = useState<TranslationSample[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<"converter" | "samples" | "history">("converter");

  const sourceTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Load initial samples and history from localStorage
  useEffect(() => {
    TranslationService.getSamples().then((res) => {
      if (res && res.length > 0) setSamples(res);
    });

    try {
      const stored = localStorage.getItem("cm_translation_history");
      if (stored) {
        setHistory(JSON.parse(stored).slice(0, 5));
      }
    } catch {
      // LocalStorage error ignore
    }
  }, []);

  const handleTranslate = useCallback(async () => {
    const textToTranslate = sourceText.trim();
    if (!textToTranslate) {
      setError("कृपया अनुवाद करने के लिए कुछ टेक्स्ट लिखें (Please enter text to translate)");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await TranslationService.translate({
        text: textToTranslate,
        source_language: sourceLang,
        target_language: targetLang,
      });

      if (res.data) {
        setTranslatedText(res.data.translated_text);
        setMetadata(res.data);

        // Save to history
        const newItem: HistoryItem = {
          id: Date.now().toString(),
          sourceText: textToTranslate,
          translatedText: res.data.translated_text,
          sourceLang,
          targetLang,
          timestamp: new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        setHistory((prev) => {
          const updated = [newItem, ...prev.filter((p) => p.sourceText !== textToTranslate)].slice(0, 5);
          try {
            localStorage.setItem("cm_translation_history", JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });
      } else if (res.error) {
        setError(res.error);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Translation request failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [sourceText, sourceLang, targetLang]);

  // Handle language swapping
  const handleSwapLanguages = () => {
    setSourceLang((prev) => (prev === "en" ? "hi" : "en"));
    setTargetLang((prev) => (prev === "en" ? "hi" : "en"));

    // Also swap existing texts if translated exists
    if (translatedText) {
      const prevSource = sourceText;
      setSourceText(translatedText);
      setTranslatedText(prevSource);
    }
    setError(null);
  };

  // Copy to clipboard
  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // fallback
      const el = document.createElement("textarea");
      el.value = translatedText;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  // Clear text
  const handleClear = () => {
    setSourceText("");
    setTranslatedText("");
    setMetadata(null);
    setError(null);
    if (sourceTextareaRef.current) {
      sourceTextareaRef.current.focus();
    }
  };

  // Select sample
  const handleSelectSample = (sample: TranslationSample) => {
    if (sourceLang === "en") {
      setSourceText(sample.english);
      setTranslatedText(sample.hindi);
    } else {
      setSourceText(sample.hindi);
      setTranslatedText(sample.english);
    }
    setError(null);
    setActiveTab("converter");
  };

  // Listen to keyboard shortcut (Ctrl+Enter or Cmd+Enter)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleTranslate();
    }
  };

  const wordCount = sourceText.trim() ? sourceText.trim().split(/\s+/).length : 0;
  const translatedWordCount = translatedText.trim() ? translatedText.trim().split(/\s+/).length : 0;

  return (
    <div className="bg-white rounded-2xl border-2 border-orange-200/90 shadow-sm overflow-hidden transition-all">
      {/* Top Banner & Mode Bar */}
      <div className="bg-gradient-to-r from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA] p-4 sm:p-5 border-b border-orange-300 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-orange-500 text-white shadow-2xs">
              <ArrowRightLeft className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-orange-950 tracking-tight">
              द्विभाषी अनुवाद प्रणाली • Bilingual Language Converter
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-200 text-orange-950 border border-orange-400">
              English ⇄ हिन्दी
            </span>
          </div>
          <p className="text-xs text-orange-950/80 mt-1 font-medium">
            प्रशासनिक निर्देशों, कैबिनेट निर्णयों, आपदा अलर्ट एवं नागरिक संवाद का उच्च-सटीक द्विभाषी अनुवाद
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-1.5 self-start md:self-center">
          <button
            onClick={() => setActiveTab("converter")}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === "converter"
                ? "bg-orange-500 text-white shadow-xs"
                : "bg-white/80 hover:bg-white text-orange-950 border border-orange-200"
            }`}
          >
            अनुवादक (Translator)
          </button>
          <button
            onClick={() => setActiveTab("samples")}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === "samples"
                ? "bg-orange-500 text-white shadow-xs"
                : "bg-white/80 hover:bg-white text-orange-950 border border-orange-200"
            }`}
          >
            नमूना वाक्य (Samples)
          </button>
          {history.length > 0 && (
            <button
              onClick={() => setActiveTab("history")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "history"
                  ? "bg-orange-500 text-white shadow-xs"
                  : "bg-white/80 hover:bg-white text-orange-950 border border-orange-200"
              }`}
            >
              हालिया इतिहास ({history.length})
            </button>
          )}
        </div>
      </div>

      {/* Main Translation Interface */}
      {activeTab === "converter" && (
        <div className="p-4 sm:p-6 space-y-4">
          {/* Controls Bar: Source & Target Selectors + Swap */}
          <div className="flex items-center justify-between gap-2 p-2.5 bg-orange-50/60 rounded-xl border border-orange-200">
            {/* Source Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-orange-950 uppercase hidden sm:inline">
                स्रोत (Source):
              </span>
              <div className="relative">
                <select
                  value={sourceLang}
                  onChange={(e) => {
                    const newSource = e.target.value as "en" | "hi";
                    setSourceLang(newSource);
                    setTargetLang(newSource === "en" ? "hi" : "en");
                  }}
                  className="px-3 py-1.5 bg-white border border-orange-300 rounded-lg text-xs font-bold text-orange-950 shadow-2xs focus:outline-none focus:ring-2 focus:ring-orange-400 cursor-pointer"
                >
                  <option value="en">🇬🇧 English (अंग्रेज़ी)</option>
                  <option value="hi">🇮🇳 हिन्दी (Hindi)</option>
                </select>
              </div>
            </div>

            {/* Swap Button */}
            <button
              type="button"
              onClick={handleSwapLanguages}
              className="p-2 rounded-full bg-white hover:bg-orange-100 text-orange-900 border border-orange-300 shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title="भाषाएं बदलें (Swap Languages - Switch Direction)"
            >
              <ArrowRightLeft className="w-4 h-4 text-orange-600" />
            </button>

            {/* Target Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-orange-950 uppercase hidden sm:inline">
                लक्ष्य (Target):
              </span>
              <div className="relative">
                <select
                  value={targetLang}
                  onChange={(e) => {
                    const newTarget = e.target.value as "en" | "hi";
                    setTargetLang(newTarget);
                    setSourceLang(newTarget === "en" ? "hi" : "en");
                  }}
                  className="px-3 py-1.5 bg-white border border-orange-300 rounded-lg text-xs font-bold text-orange-950 shadow-2xs focus:outline-none focus:ring-2 focus:ring-orange-400 cursor-pointer"
                >
                  <option value="hi">🇮🇳 हिन्दी (Hindi)</option>
                  <option value="en">🇬🇧 English (अंग्रेज़ी)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Two Responsive Text Areas (Side-by-side on desktop, stacked on mobile) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* SOURCE TEXTAREA */}
            <div className="flex flex-col rounded-xl border border-orange-200 bg-white overflow-hidden shadow-2xs focus-within:ring-2 focus-within:ring-orange-400 focus-within:border-orange-400 transition-all">
              {/* Header inside box */}
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span className="font-bold flex items-center gap-1.5 text-slate-800">
                  <span>{sourceLang === "en" ? "🇬🇧 English" : "🇮🇳 हिन्दी"}</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    (Ctrl + Enter to translate)
                  </span>
                </span>
                {sourceText && (
                  <button
                    onClick={handleClear}
                    className="text-slate-400 hover:text-rose-600 text-xs font-semibold px-1.5 py-0.5 rounded hover:bg-rose-50 transition-colors"
                    title="Clear text"
                  >
                    साफ़ करें (Clear)
                  </button>
                )}
              </div>

              {/* Textarea */}
              <textarea
                ref={sourceTextareaRef}
                value={sourceText}
                onChange={(e) => {
                  if (e.target.value.length <= MAX_CHARS) {
                    setSourceText(e.target.value);
                    if (error) setError(null);
                  }
                }}
                onKeyDown={handleKeyDown}
                placeholder={
                  sourceLang === "en"
                    ? "Type, paste, or select a sample English governance text to translate..."
                    : "यहाँ अनुवाद के लिए हिन्दी टेक्स्ट टाइप करें या पेस्ट करें..."
                }
                rows={8}
                className="w-full p-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none resize-none font-sans leading-relaxed"
              />

              {/* Footer info: Character Counter & Quick Clear */}
              <div className="px-3 py-2 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>
                  {wordCount} {wordCount === 1 ? "word" : "words"}
                </span>
                <span
                  className={
                    sourceText.length >= MAX_CHARS * 0.9 ? "text-rose-600 font-bold" : ""
                  }
                >
                  {sourceText.length} / {MAX_CHARS}
                </span>
              </div>
            </div>

            {/* TRANSLATED TEXTAREA */}
            <div className="flex flex-col rounded-xl border border-orange-200 bg-orange-50/20 overflow-hidden shadow-2xs transition-all relative">
              {/* Header inside box */}
              <div className="px-3 py-2 bg-orange-50/80 border-b border-orange-100 flex items-center justify-between text-xs text-orange-950">
                <span className="font-bold flex items-center gap-1.5">
                  <span>{targetLang === "hi" ? "🇮🇳 हिन्दी (Hindi)" : "🇬🇧 English"}</span>
                  {metadata && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-1.5 py-0.2 rounded font-semibold flex items-center gap-0.5">
                      <Zap className="w-2.5 h-2.5 text-emerald-600" />
                      {metadata.latency_ms}ms
                    </span>
                  )}
                </span>

                {translatedText && (
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1 text-xs font-bold text-orange-800 bg-white hover:bg-orange-100 border border-orange-300 px-2.5 py-0.5 rounded shadow-2xs transition-all cursor-pointer"
                    title="Copy translated text to clipboard"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-black">कॉपी हो गया! (Copied)</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-orange-600" />
                        <span>कॉपी करें (Copy)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Textarea or Loading placeholder */}
              <div className="relative flex-1 min-h-[200px]">
                {loading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-2xs p-6 space-y-3 z-10">
                    <div className="w-9 h-9 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" />
                    <div className="text-center">
                      <p className="text-xs font-bold text-orange-950">
                        उच्च-सटीक अनुवाद प्रक्रिया जारी है...
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Translating via Neural Language Engine with governance glossary...
                      </p>
                    </div>
                  </div>
                ) : null}

                <textarea
                  readOnly
                  value={translatedText}
                  placeholder={
                    loading
                      ? "अनुवाद हो रहा है..."
                      : targetLang === "hi"
                      ? "अनुवादित हिन्दी परिणाम यहाँ प्रदर्शित होगा..."
                      : "Translated English text will appear here..."
                  }
                  rows={8}
                  className="w-full h-full p-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none resize-none font-sans leading-relaxed"
                />
              </div>

              {/* Footer info: Translation metadata */}
              <div className="px-3 py-2 bg-orange-50/80 border-t border-orange-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-mono">
                  {translatedWordCount} {translatedWordCount === 1 ? "word" : "words"}
                </span>
                {metadata?.engine_used && (
                  <span className="text-[10px] font-semibold text-orange-800 truncate max-w-[220px]">
                    इंजन: {metadata.engine_used}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Error Message Alert */}
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-center justify-between text-xs text-rose-900 shadow-2xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="font-semibold">{error}</span>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-rose-700 hover:text-rose-900 font-bold px-1.5"
              >
                &times;
              </button>
            </div>
          )}

          {/* Main Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              {/* Translate Button */}
              <button
                type="button"
                onClick={handleTranslate}
                disabled={loading || !sourceText.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 disabled:opacity-50 text-white font-black text-xs sm:text-sm rounded-xl shadow-xs transition-all cursor-pointer hover:shadow hover:scale-[1.01] active:scale-[0.99]"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 text-white fill-white" />
                )}
                <span>
                  {loading
                    ? "अनुवाद हो रहा है..."
                    : `अनुवाद करें (${sourceLang === "en" ? "English → हिन्दी" : "हिन्दी → English"})`}
                </span>
              </button>

              {/* Clear Button */}
              <button
                type="button"
                onClick={handleClear}
                disabled={!sourceText && !translatedText}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>साफ़ करें (Clear)</span>
              </button>
            </div>

            {/* Quick Copy Button */}
            {translatedText && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-300 transition-all shadow-2xs cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>सफलतापूर्वक कॉपी किया गया</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-emerald-600" />
                    <span>अनुवाद कॉपी करें (Copy Translation)</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* SAMPLES TAB: Quick Governance Phrases */}
      {activeTab === "samples" && (
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                शासकीय नमूना वाक्य • Bihar Governance Sample Translations
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                एक क्लिक में अनुवादक में लोड करके तत्काल अनुवाद का परीक्षण करें
              </p>
            </div>
            <button
              onClick={() => setActiveTab("converter")}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
            >
              ← वापस अनुवादक पर जाएं
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {samples.map((s) => (
              <div
                key={s.id}
                onClick={() => handleSelectSample(s)}
                className="p-3.5 rounded-xl border border-orange-200/80 bg-orange-50/30 hover:bg-orange-50 hover:border-orange-300 transition-all cursor-pointer shadow-2xs group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-orange-100 text-orange-900 border border-orange-300">
                      {s.category}
                    </span>
                    {s.department && (
                      <span className="text-[10px] text-slate-500 font-medium truncate max-w-[160px]">
                        {s.department}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-slate-900 leading-snug">
                    {s.english}
                  </p>
                  <p className="text-xs text-slate-600 mt-1.5 leading-snug font-hindi">
                    {s.hindi}
                  </p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-orange-100 flex items-center justify-between text-[11px] text-orange-600 font-bold group-hover:text-orange-700">
                  <span>लोड करें और अनुवाद करें</span>
                  <span className="text-xs">→</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HISTORY TAB: Recent Translations */}
      {activeTab === "history" && (
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                हालिया अनुवाद इतिहास • Recent Translation History
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                पिछले अनुवादों को पुनः लोड या कॉपी करने के लिए क्लिक करें
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setHistory([]);
                  localStorage.removeItem("cm_translation_history");
                }}
                className="text-xs font-medium text-slate-500 hover:text-rose-600 cursor-pointer"
              >
                इतिहास साफ़ करें
              </button>
              <button
                onClick={() => setActiveTab("converter")}
                className="text-xs font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
              >
                ← अनुवादक
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {history.map((h) => (
              <div
                key={h.id}
                onClick={() => {
                  setSourceText(h.sourceText);
                  setTranslatedText(h.translatedText);
                  setSourceLang(h.sourceLang as any);
                  setTargetLang(h.targetLang as any);
                  setActiveTab("converter");
                }}
                className="p-3 bg-white rounded-xl border border-slate-200 hover:border-orange-300 hover:bg-orange-50/30 transition-all cursor-pointer shadow-2xs"
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-1">
                  <span className="font-bold text-orange-700">
                    {h.sourceLang === "en" ? "English → हिन्दी" : "हिन्दी → English"}
                  </span>
                  <span>{h.timestamp}</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 line-clamp-1">
                  {h.sourceText}
                </p>
                <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                  {h.translatedText}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
