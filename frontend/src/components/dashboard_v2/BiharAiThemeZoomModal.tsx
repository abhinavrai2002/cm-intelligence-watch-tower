"use client";

import React, { useState, useEffect } from "react";
import {
  Globe,
  MapPin,
  Sparkles,
  Maximize2,
  X,
  Play,
  Pause,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Layers,
  Activity,
  ShieldAlert,
} from "lucide-react";

interface BiharAiThemeZoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BiharAiThemeZoomModal({ isOpen, onClose }: BiharAiThemeZoomModalProps) {
  // Current view mode: 'gif' (cinematic animated loop) or manual stage 'globe' | 'india' | 'bihar'
  const [activeStage, setActiveStage] = useState<"gif" | "globe" | "india" | "bihar">("gif");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isPlayingAuto, setIsPlayingAuto] = useState<boolean>(true);

  // Auto cycle stages if playing manual sequence
  useEffect(() => {
    if (!isOpen || activeStage === "gif" || !isPlayingAuto) return;

    const stages: Array<"globe" | "india" | "bihar"> = ["globe", "india", "bihar"];
    const interval = setInterval(() => {
      setActiveStage((prev) => {
        if (prev === "gif") return "globe";
        const idx = stages.indexOf(prev as any);
        const nextIdx = (idx + 1) % stages.length;
        return stages[nextIdx];
      });
    }, 3500);

    return () => clearInterval(interval);
  }, [isOpen, activeStage, isPlayingAuto]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-2 sm:p-4 animate-fade-in select-none">
      <div className="w-full max-w-5xl bg-gradient-to-b from-[#040C1A] via-[#071328] to-[#030914] border-2 border-cyan-500/60 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.3)] flex flex-col max-h-[92vh]">
        {/* 1. Header Bar with Cyber HUD Styling */}
        <div className="bg-slate-900/90 text-white px-3 sm:px-4 py-2 border-b border-cyan-500/40 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping shrink-0" />
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs sm:text-sm font-black text-amber-300 tracking-wide">
                बिहार AI थीम मैप • ग्लोब से भारत फिर संपूर्ण बिहार (AI Zoom)
              </h3>
            </div>
            <span className="hidden md:inline-flex text-[9px] font-mono bg-cyan-950/80 text-cyan-300 px-2 py-0.5 rounded border border-cyan-400/40 font-bold">
              ISRO • CYBERNETIC GEOSPATIAL TELEMETRY
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Zoom Controls */}
            <div className="flex items-center bg-black/60 rounded-lg p-0.5 border border-cyan-500/40 text-[9px]">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(Number((z + 0.25).toFixed(2)), 2.2))}
                className="px-2 py-0.5 hover:bg-slate-800 text-cyan-300 font-black cursor-pointer"
                title="ज़ूम इन (+)"
              >
                +
              </button>
              <span className="px-1.5 font-mono text-slate-200">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(Number((z - 0.25).toFixed(2)), 0.8))}
                className="px-2 py-0.5 hover:bg-slate-800 text-cyan-300 font-black cursor-pointer"
                title="ज़ूम आउट (-)"
              >
                -
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="px-1.5 py-0.5 hover:bg-slate-800 text-amber-300 font-bold cursor-pointer"
                title="रीसेट दृश्य (100%)"
              >
                ↺
              </button>
            </div>

            {/* Close Modal Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 hover:text-white border border-rose-600/50 transition-colors cursor-pointer"
              title="बंद करें (Close)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Interactive Navigation Ribbon: Stage Stepper */}
        <div className="bg-[#030914] px-3 py-1.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
            {/* Mode 1: Animated Loop GIF */}
            <button
              type="button"
              onClick={() => {
                setActiveStage("gif");
                setZoomLevel(1);
              }}
              className={`px-3 py-1 rounded-lg font-black transition-all flex items-center gap-1.5 cursor-pointer text-[10px] sm:text-xs ${
                activeStage === "gif"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.6)]"
                  : "bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse" />
              <span>🎞️ सिनेमैटिक AI GIF एनिमेशन (ऑटो लूप)</span>
            </button>

            {/* Stage 1: Globe */}
            <button
              type="button"
              onClick={() => {
                setActiveStage("globe");
                setZoomLevel(1);
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 cursor-pointer text-[10px] sm:text-xs ${
                activeStage === "globe"
                  ? "bg-amber-400 text-slate-950 font-black shadow-md"
                  : "bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700"
              }`}
            >
              <span>🌐 स्टेज 1: 3D AI ग्लोब</span>
            </button>

            {/* Stage 2: India Map with Bihar Spotlight */}
            <button
              type="button"
              onClick={() => {
                setActiveStage("india");
                setZoomLevel(1);
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 cursor-pointer text-[10px] sm:text-xs ${
                activeStage === "india"
                  ? "bg-amber-400 text-slate-950 font-black shadow-md"
                  : "bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700"
              }`}
            >
              <span>🇮🇳 स्टेज 2: भारत AI मैप (बिहार हाइलाइट)</span>
            </button>

            {/* Stage 3: Complete Bihar Map */}
            <button
              type="button"
              onClick={() => {
                setActiveStage("bihar");
                setZoomLevel(1);
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 cursor-pointer text-[10px] sm:text-xs ${
                activeStage === "bihar"
                  ? "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black shadow-[0_0_15px_rgba(245,158,11,0.6)]"
                  : "bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700"
              }`}
            >
              <span>📍 स्टेज 3: संपूर्ण बिहार AI मैप (38 जिले)</span>
            </button>
          </div>

          {activeStage !== "gif" && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsPlayingAuto((p) => !p)}
                className={`px-2.5 py-1 rounded-lg font-bold text-[10px] transition-colors flex items-center gap-1 cursor-pointer ${
                  isPlayingAuto
                    ? "bg-emerald-950 text-emerald-300 border border-emerald-500/50"
                    : "bg-slate-800 text-slate-400 border border-slate-700"
                }`}
              >
                {isPlayingAuto ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isPlayingAuto ? "ऑटो स्लाइडर ON" : "रुका हुआ"}</span>
              </button>
            </div>
          )}
        </div>

        {/* 3. Main Stage Canvas */}
        <div className="relative flex-1 w-full overflow-hidden flex items-center justify-center h-[420px] sm:h-[520px] bg-black">
          {/* Orbital Atmospheric Halo */}
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.15)_0%,rgba(14,165,233,0.02)_65%,transparent_100%)] z-0" />

          {/* Interactive Scaled Canvas */}
          <div
            className="relative w-full h-full flex items-center justify-center transition-transform duration-500 p-2"
            style={{ transform: `scale(${zoomLevel})` }}
          >
            {/* View 1: Animated Looping GIF (Globe -> India -> Complete Bihar) */}
            {activeStage === "gif" && (
              <div className="relative w-full h-full max-w-[940px] max-h-[500px] flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/bihar_ai_globe_zoom.gif"
                  alt="Bihar Map AI Theme Animated Zoom from Globe to India to Bihar"
                  className="w-full h-full max-h-[500px] object-contain rounded-xl drop-shadow-[0_0_35px_rgba(6,182,212,0.5)] border border-cyan-500/30"
                />
              </div>
            )}

            {/* View 2: Stage 1 Globe */}
            {activeStage === "globe" && (
              <div className="relative w-full h-full max-w-[940px] max-h-[500px] flex items-center justify-center animate-fade-in">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ai_theme_globe.jpg"
                  alt="3D Holographic Globe in AI Theme with India Spotlight"
                  className="w-full h-full max-h-[500px] object-contain rounded-xl drop-shadow-[0_0_35px_rgba(6,182,212,0.5)] border border-cyan-500/40"
                />
              </div>
            )}

            {/* View 3: Stage 2 India Map */}
            {activeStage === "india" && (
              <div className="relative w-full h-full max-w-[940px] max-h-[500px] flex items-center justify-center animate-fade-in">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ai_theme_india.jpg"
                  alt="Futuristic India Map in AI Theme with Bihar Highlighted"
                  className="w-full h-full max-h-[500px] object-contain rounded-xl drop-shadow-[0_0_35px_rgba(245,158,11,0.5)] border border-amber-500/40"
                />
              </div>
            )}

            {/* View 4: Stage 3 Complete Bihar Map */}
            {activeStage === "bihar" && (
              <div className="relative w-full h-full max-w-[940px] max-h-[500px] flex items-center justify-center animate-fade-in">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/ai_theme_bihar_complete.jpg"
                  alt="Complete Bihar Map in AI Futuristic Theme with 38 Districts and Ganga River"
                  className="w-full h-full max-h-[500px] object-contain rounded-xl drop-shadow-[0_0_40px_rgba(245,158,11,0.6)] border border-amber-400/50"
                />
              </div>
            )}
          </div>

          {/* Floating Stage Information Badge */}
          <div className="absolute bottom-3 left-3 bg-slate-950/90 border border-cyan-400/60 p-2 sm:p-2.5 rounded-xl text-white shadow-2xl backdrop-blur-md max-w-[280px] sm:max-w-[340px] z-20 text-[9px] sm:text-[10px] leading-tight space-y-1">
            <div className="flex items-center justify-between font-bold text-cyan-300 pb-1 border-b border-slate-800">
              <span className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                {activeStage === "gif"
                  ? "🎞️ स्वचालित 3-स्टेज AI ज़ूम एनिमेशन"
                  : activeStage === "globe"
                  ? "🌐 स्टेज 1: डिजिटल अंतरिक्ष ग्लोब (Earth)"
                  : activeStage === "india"
                  ? "🇮🇳 स्टेज 2: भारत 3D AI मैप (Bihar Highlight)"
                  : "📍 स्टेज 3: संपूर्ण बिहार AI मैप (Complete Map)"}
              </span>
              <span className="font-mono text-[8px] bg-cyan-950 text-cyan-300 px-1.5 py-0.2 rounded border border-cyan-500/40">
                AI HUD
              </span>
            </div>
            <p className="text-slate-300">
              {activeStage === "gif" &&
                "अंतरिक्ष से 3D डिजिटल ग्लोब ➔ भारत महाद्वीप ➔ संपूर्ण बिहार (सभी 38 जिले एवं गंगा नदी) तक सिम्युलेटेड सिनेमैटिक ज़ूम।"}
              {activeStage === "globe" &&
                "ऑर्बिटल सैटेलाइट एंगल से भारत उपमहाद्वीप को साइबर डिजिटल एलिवेशन एवं क्वांटम टेलीमेट्री ग्रिड के साथ हाइलाइट किया गया है।"}
              {activeStage === "india" &&
                "भारत के 3D होलोग्राफिक नक्शे में बिहार राज्य को चमकदार एम्बर-गोल्ड लेजर बॉर्डर और स्टेट नोडल नेटवर्क के साथ दर्शाया गया है।"}
              {activeStage === "bihar" &&
                "संपूर्ण बिहार: 38 जिलों के साइबर बॉर्डर, मध्य में बहती विद्युत-नीली गंगा नदी, पटना, गया, मुजफ्फरपुर, भागलपुर व पूर्णिया के रडार नोड्स।"}
            </p>
          </div>
        </div>

        {/* 4. Bottom Footer Ticker */}
        <div className="bg-slate-950 px-3 py-1 text-[8px] sm:text-[9px] text-slate-400 border-t border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-amber-300 font-bold truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>AI थीम विज़ुअलाइज़ेशन :</span>
            <span className="text-slate-300 font-normal">
              ग्लोब ➔ भारत ➔ संपूर्ण बिहार (GIF & हाई-रेज़ोल्यूशन मल्टी-स्टेज एक्सप्लोरर)
            </span>
          </div>
          <div className="font-mono text-cyan-400 font-bold shrink-0">
            40 फ्रेम्स • 16:9 HD • ISRO/Sentinel
          </div>
        </div>
      </div>
    </div>
  );
}
