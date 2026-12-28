"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ChevronRight,
  Radio,
  RefreshCw,
  Clock,
  Car,
  CheckCircle2,
  AlertTriangle,
  Waves,
  Sparkles,
} from "lucide-react";
import { Bihar3DLawAndOrderMap } from "./Bihar3DLawAndOrderMap";
import { Bihar3DRiversDisasterMap } from "./Bihar3DRiversDisasterMap";
import { BiharAiThemeZoomModal } from "./BiharAiThemeZoomModal";
import { BiharPoliceLogo } from "../common/BiharPoliceLogo";
import {
  LawAndOrderService,
  FALLBACK_LIVE_TELEMETRY,
} from "@/services/lawAndOrderService";
import { LiveTelemetryResponse } from "@/types/lawAndOrder";
import { emergencyIntelligenceService } from "@/services/emergencyIntelligenceService";
import { FALLBACK_EMERGENCY_KPIS } from "@/config/fallbackEmergencyIntelligenceData";
import { EmergencyOverviewKpis } from "@/types/emergencyIntelligence";

export function V2LawAndOrderPanel() {
  const [activeTab, setActiveTab] = useState<"lawAndOrder" | "flood">("lawAndOrder");
  const [viewMode, setViewMode] = useState<"split" | "wideMap">("split");
  const [telemetry, setTelemetry] = useState<LiveTelemetryResponse>(FALLBACK_LIVE_TELEMETRY);
  const [emergencyKpis, setEmergencyKpis] = useState<EmergencyOverviewKpis>(FALLBACK_EMERGENCY_KPIS);
  const [countdown, setCountdown] = useState<number>(60);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(true);
  const [lastSyncTime, setLastSyncTime] = useState<string>("");
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);

  // Auto-fetch real-time telemetry periodically every 1 minute (60s)
  useEffect(() => {
    let isMounted = true;
    const fetchLiveTelemetry = async () => {
      setIsSyncing(true);
      try {
        const [lawRes, emergRes] = await Promise.all([
          LawAndOrderService.getLiveTelemetry(),
          emergencyIntelligenceService.getOverview(),
        ]);
        if (isMounted) {
          if (lawRes.data) setTelemetry(lawRes.data);
          if (emergRes) setEmergencyKpis(emergRes);
          setLastSyncTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
        }
      } catch {
        // Fallbacks are already in initial state
      } finally {
        if (isMounted) {
          setIsSyncing(false);
          setCountdown(60);
        }
      }
    };

    // Immediate initial fetch on component mount
    fetchLiveTelemetry();

    // 1-minute countdown interval
    const interval = setInterval(() => {
      if (!autoSyncEnabled) return;
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchLiveTelemetry();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    const handleGlobalRefresh = () => {
      handleManualSync();
    };

    window.addEventListener("cm-watchtower-global-refresh", handleGlobalRefresh);

    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener("cm-watchtower-global-refresh", handleGlobalRefresh);
    };
  }, [autoSyncEnabled]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    await LawAndOrderService.triggerSync();
    const [lawRes, emergRes] = await Promise.all([
      LawAndOrderService.getLiveTelemetry(),
      emergencyIntelligenceService.getOverview(),
    ]);
    if (lawRes.data) setTelemetry(lawRes.data);
    if (emergRes) setEmergencyKpis(emergRes);
    setLastSyncTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    setCountdown(60);
    setIsSyncing(false);
  };

  const kpis = telemetry.kpis;

  // Law & Order 6 metrics
  const policeStats = [
    {
      label: "गंभीर संवेदनशील",
      value: `${telemetry.district_quick_stats.critical}`,
      color: "text-rose-600",
      dot: "bg-rose-600",
    },
    {
      label: "निगरानी अधीन",
      value: `${telemetry.district_quick_stats.watch}`,
      color: "text-orange-600",
      dot: "bg-orange-500",
    },
    {
      label: "सामान्य स्थिति",
      value: `${telemetry.district_quick_stats.normal}`,
      color: "text-emerald-700",
      dot: "bg-emerald-600",
    },
    {
      label: "डायल-112 गश्ती",
      value: `${kpis.active_patrol_vehicles} वाहन`,
      color: "text-blue-700",
      dot: "bg-blue-600",
    },
    {
      label: "24h निस्तारण",
      value: `${kpis.resolved_cases_pct}%`,
      color: "text-slate-800",
      dot: "bg-slate-500",
    },
    {
      label: "औसत रिस्पॉन्स",
      value: `${kpis.avg_police_response_min} min`,
      color: "text-amber-700",
      dot: "bg-amber-600",
    },
  ];

  // Flood & Disaster 6 metrics (matching Image 1)
  const floodStats = [
    {
      label: "गंभीर प्रभावित",
      value: `${emergencyKpis.severely_affected_districts || 12}`,
      color: "text-rose-600",
      dot: "bg-rose-600",
    },
    {
      label: "प्रभावित जिले",
      value: `${emergencyKpis.total_affected_districts || 25}`,
      color: "text-orange-600",
      dot: "bg-orange-500",
    },
    {
      label: "अति प्रभावित",
      value: `${emergencyKpis.total_affected_blocks || 214}`,
      color: "text-amber-600",
      dot: "bg-amber-500",
    },
    {
      label: "प्रभावित परिवार",
      value: emergencyKpis.affected_families_count || "3.42 लाख",
      color: "text-slate-800",
      dot: "bg-slate-500",
    },
    {
      label: "राहत शिविर",
      value: `${emergencyKpis.total_relief_camps || 486}`,
      color: "text-emerald-700",
      dot: "bg-emerald-600",
    },
    {
      label: "पशु राहत कैंप",
      value: `${(emergencyKpis.total_animal_camps || 12826).toLocaleString("en-IN")}`,
      color: "text-blue-700",
      dot: "bg-blue-600",
    },
  ];

  const currentStats = activeTab === "lawAndOrder" ? policeStats : floodStats;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between h-full">
      {/* 1. Header with Dark Navy/Orange Gradient & Official Bihar Police Logo / DMD Badge */}
      <div className={`text-white px-2 py-1 flex items-center justify-between gap-1 border-b shadow-xs transition-colors ${
        activeTab === "lawAndOrder"
          ? "bg-gradient-to-r from-[#07152B] via-[#0E2445] to-[#18396D] border-amber-500/70"
          : "bg-gradient-to-r from-[#D94E1B] via-[#C84210] to-[#BE3B08] border-amber-400/70"
      }`}>
        <div className="flex items-center gap-1 min-w-0 shrink">
          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded bg-slate-900 border border-amber-400/80 flex items-center justify-center shrink-0 p-0.5 shadow-xs">
            {activeTab === "lawAndOrder" ? (
              <BiharPoliceLogo size={16} />
            ) : (
              <Waves className="w-3 h-3 text-cyan-300" />
            )}
          </div>
          
          {/* Main Domain Switcher Tabs */}
          <div className="flex items-center bg-black/50 p-0.5 rounded border border-amber-400/30 text-[7.5px] font-bold shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("lawAndOrder")}
              className={`px-1.5 py-0.2 rounded transition-all cursor-pointer ${
                activeTab === "lawAndOrder"
                  ? "bg-amber-400 text-slate-950 font-black shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              🚔 कानून-व्यवस्था
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("flood")}
              className={`px-1.5 py-0.2 rounded transition-all cursor-pointer ${
                activeTab === "flood"
                  ? "bg-cyan-400 text-slate-950 font-black shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              🌊 बाढ़ व नदियां
            </button>
          </div>

          {activeTab === "lawAndOrder" ? (
            <span className="hidden lg:inline-flex items-center gap-1 bg-black/40 text-cyan-300 text-[7px] font-bold px-1 py-0.2 rounded-full border border-cyan-400/40 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping shrink-0" />
              सैटेलाइट
            </span>
          ) : (
            <span className="hidden lg:inline-flex items-center gap-1 bg-black/30 text-amber-300 text-[7px] font-bold px-1 py-0.2 rounded-full border border-amber-300/40 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" />
              3D नदियां
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* AI Theme Animated Zoom (Globe -> India -> Complete Bihar) Button */}
          <button
            type="button"
            onClick={() => setAiModalOpen(true)}
            className="px-1.5 py-0.5 rounded bg-gradient-to-r from-cyan-500 via-blue-600 to-amber-500 text-slate-950 font-black text-[7px] shadow-xs cursor-pointer hover:brightness-110 flex items-center gap-0.5 shrink-0"
            title="AI थीम ज़ूम: ग्लोब से भारत फिर संपूर्ण बिहार (GIF व मल्टी-स्टेज एक्सप्लोरर)"
          >
            <Sparkles className="w-2 h-2 text-amber-300 shrink-0" />
            <span>AI ज़ूम</span>
          </button>

          {/* Quick Toggle: Split View vs Wide 3D Map */}
          <div className="flex items-center bg-black/40 rounded p-0.5 border border-amber-300/30 text-[7px] font-bold">
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={`px-1 py-0.2 rounded transition-all cursor-pointer ${
                viewMode === "split"
                  ? "bg-amber-400 text-slate-950 font-black shadow-2xs"
                  : "text-slate-200 hover:text-white"
              }`}
              title="नक्शा एवं 6 आंकड़े (पोस्टर लेआउट)"
            >
              स्प्लिट
            </button>
            <button
              type="button"
              onClick={() => setViewMode("wideMap")}
              className={`px-1 py-0.2 rounded transition-all cursor-pointer ${
                viewMode === "wideMap"
                  ? "bg-amber-400 text-slate-950 font-black shadow-2xs"
                  : "text-slate-200 hover:text-white"
              }`}
              title="विस्तृत 3D नक्शा"
            >
              3D मैप
            </button>
          </div>

          {/* Quick Sync Button */}
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="p-0.5 rounded bg-black/30 hover:bg-black/50 text-amber-300 transition-colors cursor-pointer"
            title="त्वरित लाइव टेलीमेट्री सिंक"
          >
            <RefreshCw className={`w-2.5 h-2.5 ${isSyncing ? "animate-spin" : ""}`} />
          </button>

          <Link
            href={activeTab === "lawAndOrder" ? "/law-and-order" : "/emergency"}
            className="text-[8.5px] text-amber-300 hover:text-white flex items-center gap-0.5 font-bold shrink-0"
          >
            <span>विस्तार</span>
            <ChevronRight className="w-2.5 h-2.5" />
          </Link>
        </div>
      </div>

      {/* 2. Main Content: 3D Tactical Map alongside 6 High-Contrast KPIs */}
      {viewMode === "split" ? (
        <div className="p-1 grid grid-cols-12 gap-1 flex-1 items-stretch min-h-[290px]">
          {/* Left: 3D Moving Live Bihar Police / Rivers & 38 Districts Map (7 cols / 58%) */}
          <div className="col-span-12 sm:col-span-7 flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-slate-200 sm:pr-1 rounded-lg overflow-hidden bg-slate-950">
            {activeTab === "lawAndOrder" ? (
              <Bihar3DLawAndOrderMap />
            ) : (
              <Bihar3DRiversDisasterMap />
            )}
          </div>

          {/* Right: 6 Metrics matching Reference Image Layout (5 cols / 42%) */}
          <div className="col-span-12 sm:col-span-5 flex flex-col justify-between py-0.5 sm:pl-1">
            <div className="space-y-1">
              {currentStats.map((s, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs leading-none bg-slate-50/90 px-1.5 py-1 rounded border border-slate-100 hover:bg-slate-100/90 transition-colors"
                >
                  <div className="flex items-center gap-1 min-w-0">
                    <span className={`w-1.5 h-1.5 rounded-full ${s.dot} shrink-0`} />
                    <span className="text-[9px] sm:text-[9.5px] font-bold text-slate-700 whitespace-nowrap shrink-0">
                      {s.label}
                    </span>
                  </div>
                  <span className={`text-[9px] sm:text-[10px] font-black font-mono shrink-0 ml-1 ${s.color} whitespace-nowrap`}>
                    {s.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Live Telemetry Capsule matching Active Tab */}
            {activeTab === "lawAndOrder" ? (
              /* Police Telemetry Capsule */
              <div className="mt-1 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200 p-1 text-[8px] text-amber-950 leading-tight space-y-0.5">
                <div className="flex items-center justify-between font-bold text-[#D34E17]">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping shrink-0" />
                    38 जिले लाइव • 1 मिनट सिंक चक्र
                  </span>
                  <span className="font-mono text-[7px] text-slate-700 flex items-center gap-1">
                    <span className="text-cyan-700 font-bold">⚡ {kpis.live_latency_ms || 38}ms</span>
                    <span>•</span>
                    <span className="font-black text-amber-800 bg-amber-200/70 px-1 rounded">सिंक: {countdown}s</span>
                  </span>
                </div>
                <div className="flex items-center justify-between text-[7.5px] text-slate-600">
                  <span className="truncate">
                    डायल-112: {(kpis.dial_112_calls_today || 8542).toLocaleString()} कॉल्स • FIR: {(kpis.cctns_firs_today || 1284).toLocaleString()}
                  </span>
                  {lastSyncTime && (
                    <span className="font-mono text-[7px] text-emerald-800 font-bold shrink-0 ml-1">
                      अंतिम: {lastSyncTime}
                    </span>
                  )}
                </div>
                {/* Real-time Crime Breaking News Ticker in Law & Order Panel (Light Orange) */}
                <div className="bg-gradient-to-r from-orange-100 via-amber-100 to-orange-100 text-amber-950 rounded px-1.5 py-0.5 border border-orange-300 text-[7px] flex items-center gap-1 overflow-hidden shadow-2xs">
                  <span className="font-black text-white bg-[#EA580C] px-1 py-0.2 rounded shrink-0 flex items-center gap-0.5 text-[6.5px] shadow-2xs">
                    <span className="w-1 h-1 rounded-full bg-amber-200 animate-ping shrink-0" />
                    क्राइम ब्रेकिंग
                  </span>
                  <div className="overflow-hidden whitespace-nowrap flex-1">
                    <span className="animate-ticker-marquee text-slate-800 font-bold inline-block">
                      {telemetry.crime_breaking_news && telemetry.crime_breaking_news.length > 0
                        ? telemetry.crime_breaking_news.map((c) => `🚨 ${c.title}`).join("   •   ")
                        : "🚨 पटना: कंकड़बाग में लूट की योजना बना रहे 4 हथियारबंद बदमाश गिरफ्तार • मुजफ्फरपुर: ₹50,000 इनामी शूटर मुठभेड़ में दबोचा • नवादा: ₹85 लाख ऑनलाइन ठगी गिरोह गिरफ्तार"}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* Flood & Rivers Telemetry Capsule matching Image 1 */
              <div className="mt-1 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200 p-1 text-[8px] text-amber-950 leading-tight">
                <div className="flex items-center justify-between font-bold text-[#D34E17]">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping shrink-0" />
                    38 जिले लाइव कनेक्टेड
                  </span>
                  <span className="font-mono text-[7px] text-slate-700 flex items-center gap-1">
                    <span className="text-cyan-700 font-bold">⚡ 24x7 मॉनिटरिंग</span>
                    <span>•</span>
                    <span className="font-black text-amber-800 bg-amber-200/70 px-1 rounded">सिंक: {countdown}s</span>
                  </span>
                </div>
                <div className="text-[7.5px] text-slate-600 mt-0.5 leading-tight">
                  <p className="truncate">
                    गंगा, कोसी, बागमती, गंडक समेत 10 नदियों में लाइव डिस्चार्ज ट्रैकिंग सक्रिय।
                  </p>
                  <p className="text-[#C84210] font-semibold truncate mt-0.2">
                    कोसी (बीरपुर: 2.85L क्यूसेक) • बागमती (+0.85m खतरे के निशान से ऊपर)
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      ) : (
        /* Wide 3D Map View */
        <div className="p-1 flex-1 min-h-[400px] flex flex-col justify-between rounded-lg overflow-hidden bg-slate-950">
          {activeTab === "lawAndOrder" ? (
            <Bihar3DLawAndOrderMap />
          ) : (
            <Bihar3DRiversDisasterMap />
          )}
        </div>
      )}

      {/* AI Theme Animated Zoom Modal (Globe -> India -> Complete Bihar) */}
      <BiharAiThemeZoomModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
      />
    </div>
  );
}
