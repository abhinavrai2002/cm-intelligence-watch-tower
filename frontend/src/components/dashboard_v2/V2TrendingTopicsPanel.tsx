"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ChevronRight,
  RefreshCw,
  Clock,
  Sparkles,
  Radio,
  X,
  Share2,
  TrendingUp,
  ExternalLink,
  Flame,
  Globe,
  Tv,
  Newspaper,
  ShieldCheck,
  Zap,
  Search,
  Filter,
} from "lucide-react";
import { mediaIntelligenceService } from "@/services/mediaIntelligenceService";
import { TrendingTopicItem, TrendingTopicsResponse } from "@/types/mediaIntelligence";
import { FALLBACK_TRENDING_TOPICS } from "@/config/fallbackMediaIntelligenceData";

export function V2TrendingTopicsPanel({ isWide = false }: { isWide?: boolean } = {}) {
  const [data, setData] = useState<TrendingTopicsResponse>(FALLBACK_TRENDING_TOPICS);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedTopic, setSelectedTopic] = useState<TrendingTopicItem | null>(null);
  const [showAllNewsModal, setShowAllNewsModal] = useState<boolean>(false);
  const [modalSearch, setModalSearch] = useState<string>("");
  const [modalPlatformFilter, setModalPlatformFilter] = useState<string>("ALL");
  const [activePlatformFilter, setActivePlatformFilter] = useState<string>("ALL");
  const [countdown, setCountdown] = useState<number>(30);
  const [lastSyncTime, setLastSyncTime] = useState<string>(() =>
    new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  );
  const [activeFlashIdx, setActiveFlashIdx] = useState<number>(0);
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(true);

  const fetchBreakingData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await mediaIntelligenceService.getTrendingTopics(isManual);
      if (res && res.items && res.items.length > 0) {
        setData(res);
        setLastSyncTime(
          new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
      }
    } catch (err) {
      console.warn("Using fallback breaking news stream:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setCountdown(30);
    }
  }, []);

  // Automated 30-second live polling and 1-second countdown
  useEffect(() => {
    fetchBreakingData();

    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchBreakingData(false);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    const handleGlobalRefresh = () => {
      fetchBreakingData(true);
    };

    window.addEventListener("cm-watchtower-global-refresh", handleGlobalRefresh);

    return () => {
      clearInterval(countdownInterval);
      window.removeEventListener("cm-watchtower-global-refresh", handleGlobalRefresh);
    };
  }, [fetchBreakingData]);

  // Automated rotating flash story every 4 seconds
  useEffect(() => {
    if (!isAutoRotating) return;
    const rotateTimer = setInterval(() => {
      setActiveFlashIdx((prev) => (prev + 1) % 8);
    }, 4000);
    return () => clearInterval(rotateTimer);
  }, [isAutoRotating]);

  // Filter items for main widget based on selected platform tab
  const filteredTopics = useMemo(() => {
    if (activePlatformFilter === "ALL") return data.items;
    if (activePlatformFilter === "TWITTER") {
      return data.items.filter((t) => t.platform_type === "TWITTER" || t.platform.includes("Twitter") || t.platform.includes("𝕏"));
    }
    if (activePlatformFilter === "VIDEO") {
      return data.items.filter((t) => t.platform_type === "YOUTUBE" || t.platform_type === "TV" || t.platform.includes("YouTube") || t.platform.includes("Aaj Tak"));
    }
    if (activePlatformFilter === "PRESS") {
      return data.items.filter((t) => t.platform_type === "PRESS" || t.platform.includes("Jagran") || t.platform.includes("Hindustan") || t.platform.includes("Prabhat") || t.platform.includes("Bhaskar"));
    }
    return data.items;
  }, [data.items, activePlatformFilter]);

  // Show Top 8 in Wide mode or Top 5 in Compact mode
  const displayTopics = (filteredTopics.length > 0 ? filteredTopics : data.items).slice(
    0,
    isWide ? 8 : 5
  );

  // Filter items inside the All-News Explorer Modal
  const modalFilteredTopics = useMemo(() => {
    let list = data.items;
    if (modalPlatformFilter !== "ALL") {
      if (modalPlatformFilter === "TWITTER") {
        list = list.filter((t) => t.platform_type === "TWITTER" || t.platform.includes("Twitter") || t.platform.includes("𝕏"));
      } else if (modalPlatformFilter === "VIDEO") {
        list = list.filter((t) => t.platform_type === "YOUTUBE" || t.platform_type === "TV" || t.platform.includes("YouTube") || t.platform.includes("Aaj Tak"));
      } else if (modalPlatformFilter === "PRESS") {
        list = list.filter((t) => t.platform_type === "PRESS" || t.platform.includes("Jagran") || t.platform.includes("Hindustan") || t.platform.includes("Prabhat") || t.platform.includes("Amar"));
      } else if (modalPlatformFilter === "GOV") {
        list = list.filter((t) => t.platform_type === "GOV" || t.platform.includes("PIB") || t.platform.includes("IPRD") || t.platform.includes("Cabinet"));
      }
    }
    if (modalSearch.trim()) {
      const q = modalSearch.toLowerCase();
      list = list.filter((t) => t.title.toLowerCase().includes(q) || (t.department && t.department.toLowerCase().includes(q)) || (t.platform && t.platform.toLowerCase().includes(q)));
    }
    return list;
  }, [data.items, modalPlatformFilter, modalSearch]);

  const getPlatformBadge = (topic: TrendingTopicItem) => {
    const pt = topic.platform_type || "";
    const p = topic.platform || "";

    if (pt === "TWITTER" || p.includes("𝕏") || p.includes("Twitter")) {
      return (
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[7.5px] font-black bg-black text-white border border-slate-700 shrink-0">
          <span>𝕏</span>
          <span className="hidden sm:inline">Twitter</span>
        </span>
      );
    }
    if (pt === "YOUTUBE" || p.includes("YouTube")) {
      return (
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[7.5px] font-black bg-red-600 text-white shrink-0">
          <span>▶</span>
          <span>YouTube</span>
        </span>
      );
    }
    if (pt === "TV" || p.includes("Aaj Tak") || p.includes("News18") || p.includes("BBC")) {
      return (
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[7.5px] font-black bg-purple-700 text-white shrink-0">
          <Tv className="w-2.5 h-2.5" />
          <span>{p.split(" ")[0]}</span>
        </span>
      );
    }
    if (pt === "GOV" || p.includes("PIB") || p.includes("IPRD") || p.includes("Cabinet")) {
      return (
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[7.5px] font-black bg-emerald-700 text-white shrink-0">
          <ShieldCheck className="w-2.5 h-2.5" />
          <span>PIB/IPRD</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[7.5px] font-bold bg-amber-100 text-amber-900 border border-amber-300 shrink-0">
        <Newspaper className="w-2.5 h-2.5" />
        <span className="truncate max-w-[85px]">{p.split("/")[0].trim()}</span>
      </span>
    );
  };

  return (
    <div className="bg-white rounded-xl border-2 border-red-200/90 overflow-hidden shadow-xs flex flex-col justify-between h-full min-w-0">
      {/* Red/Crimson Breaking News Header with Live Radar Indicator */}
      <div className="bg-gradient-to-r from-[#C81E1E] via-[#B91C1C] to-[#991B1B] text-white px-2.5 py-1.5 flex items-center justify-between gap-1 shadow-xs shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="relative flex items-center justify-center shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-ping absolute" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-200 relative" />
          </div>
          <h3 className="text-[11px] sm:text-[11.5px] font-black tracking-wide truncate flex items-center gap-1.5">
            <span>बिहार लाइव ब्रेकिंग न्यूज़</span>
            <span className="text-[8px] font-bold bg-black/40 text-amber-200 px-1.5 py-0.2 rounded border border-amber-300/30">
              LIVE AUTOMATED
            </span>
          </h3>
          <span className="inline-flex items-center gap-1 bg-emerald-950/80 text-emerald-300 text-[7px] font-black px-1.5 py-0.2 rounded-full border border-emerald-400/50 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            ऑटो-सिंक: चालू (30s)
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Force Live Sync Refresh Button */}
          <button
            type="button"
            onClick={() => fetchBreakingData(true)}
            disabled={refreshing}
            className="px-2 py-0.5 rounded bg-black/35 hover:bg-black/55 text-amber-200 hover:text-white transition-all cursor-pointer flex items-center gap-1 text-[8px] font-bold border border-amber-300/30"
            title="लाइव न्यूज़ स्ट्रीम तुरंत रिफ्रेश करें"
          >
            <RefreshCw className={`w-2.5 h-2.5 ${refreshing ? "animate-spin text-white" : ""}`} />
            <span>त्वरित सिंक</span>
          </button>

          {/* View All on Platforms Modal Trigger */}
          <button
            type="button"
            onClick={() => setShowAllNewsModal(true)}
            className="text-[8.5px] text-amber-200 hover:text-white flex items-center gap-0.5 font-bold cursor-pointer bg-black/35 px-2 py-0.5 rounded border border-amber-300/30 hover:bg-black/55"
            title="सभी ख़बरें देखें"
          >
            <span>सभी {data.items?.length || 24} ख़बरें</span>
            <ChevronRight className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      {/* Multi-Platform Live Monitoring & Real-time Auto-Sync Telemetry Bar */}
      <div className="bg-slate-900 text-slate-200 px-2 py-0.5 border-b border-slate-700 flex items-center justify-between text-[7px] font-mono shrink-0">
        <div className="flex items-center gap-1.5 truncate text-amber-300">
          <Zap className="w-2.5 h-2.5 text-amber-400 shrink-0 animate-pulse" />
          <span className="truncate">
            प्लेटफॉर्म्स: 𝕏 • YouTube • Jagran • Hindustan • TV • PIB
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-300 shrink-0 ml-1">
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>लाइव ऑटो-स्ट्रीम</span>
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-amber-200">सिंक: {lastSyncTime}</span>
          <span className="text-slate-400">|</span>
          <span className="text-rose-400 font-bold bg-black/40 px-1 py-0.2 rounded border border-rose-500/40">
            अगला: {countdown}s
          </span>
        </div>
      </div>

      {/* LIVE AUTOMATED ROTATING BREAKING NEWS FLASH CAROUSEL */}
      {displayTopics.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-amber-500/5 border-b border-amber-200 px-2 py-1 flex items-center justify-between gap-1.5 shrink-0 text-[8.5px]">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <span className="bg-[#DC2626] text-white px-1.5 py-0.2 rounded font-black text-[7.5px] shrink-0 animate-pulse flex items-center gap-0.5">
              <Flame className="w-2.5 h-2.5" />
              <span>ताज़ा ब्रेकिंग फ्लैश</span>
            </span>
            <span className="font-mono text-[7.5px] text-slate-500 shrink-0">
              [{activeFlashIdx + 1}/{displayTopics.length}]
            </span>
            <span
              className="font-bold text-slate-900 truncate hover:text-red-700 cursor-pointer transition-colors"
              onClick={() => setSelectedTopic(displayTopics[activeFlashIdx])}
              title="पूरा विवरण देखें"
            >
              {displayTopics[activeFlashIdx]?.title}
            </span>
            <span className="text-red-700 font-extrabold text-[7.5px] shrink-0 hidden sm:inline">
              • {displayTopics[activeFlashIdx]?.pub_time}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setActiveFlashIdx((p) => (p > 0 ? p - 1 : displayTopics.length - 1))}
              className="w-4 h-4 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center text-[9px] font-bold cursor-pointer"
              title="पिछली खबर"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => setIsAutoRotating((r) => !r)}
              className="px-1 py-0.2 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 text-[7px] font-mono cursor-pointer"
              title={isAutoRotating ? "ऑटो-रोटेशन रोकें" : "ऑटो-रोटेशन चालू करें"}
            >
              {isAutoRotating ? "⏸" : "▶"}
            </button>
            <button
              type="button"
              onClick={() => setActiveFlashIdx((p) => (p + 1) % displayTopics.length)}
              className="w-4 h-4 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center text-[9px] font-bold cursor-pointer"
              title="अगली खबर"
            >
              ›
            </button>
          </div>
        </div>
      )}

      {/* Platform Filter Quick Pills */}
      <div className="bg-slate-100/90 px-1.5 py-0.5 border-b border-slate-200 flex items-center gap-1 text-[7.5px] font-bold shrink-0 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActivePlatformFilter("ALL")}
          className={`px-1.5 py-0.2 rounded transition-colors whitespace-nowrap cursor-pointer ${
            activePlatformFilter === "ALL"
              ? "bg-[#B91C1C] text-white"
              : "text-slate-600 hover:bg-slate-200"
          }`}
        >
          {isWide ? "सभी लाइव ख़बरें (All)" : "टॉप 5 (Top 5)"}
        </button>
        <button
          type="button"
          onClick={() => setActivePlatformFilter("TWITTER")}
          className={`px-1.5 py-0.2 rounded transition-colors whitespace-nowrap cursor-pointer flex items-center gap-0.5 ${
            activePlatformFilter === "TWITTER"
              ? "bg-black text-white"
              : "text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span>𝕏 ट्रेंड</span>
        </button>
        <button
          type="button"
          onClick={() => setActivePlatformFilter("VIDEO")}
          className={`px-1.5 py-0.2 rounded transition-colors whitespace-nowrap cursor-pointer flex items-center gap-0.5 ${
            activePlatformFilter === "VIDEO"
              ? "bg-red-700 text-white"
              : "text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span>YouTube / TV</span>
        </button>
        <button
          type="button"
          onClick={() => setActivePlatformFilter("PRESS")}
          className={`px-1.5 py-0.2 rounded transition-colors whitespace-nowrap cursor-pointer flex items-center gap-0.5 ${
            activePlatformFilter === "PRESS"
              ? "bg-blue-800 text-white"
              : "text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span>अखबार (Press)</span>
        </button>
      </div>

      {/* Breaking News Items List (2-col grid when Wide, single-col when compact) */}
      <div
        className={
          isWide
            ? "p-1.5 grid grid-cols-1 md:grid-cols-2 gap-1.5 flex-1 min-w-0 overflow-y-auto max-h-[220px] scrollbar-thin"
            : "p-1 space-y-1 flex-1 flex flex-col justify-around min-w-0"
        }
      >
        {displayTopics.map((t) => (
          <div
            key={t.id}
            onClick={() => setSelectedTopic(t)}
            className={`flex items-center justify-between gap-1 p-1 rounded-lg hover:bg-red-50/70 transition-all cursor-pointer group border ${
              isWide
                ? "bg-slate-50/60 hover:bg-red-50/80 border-slate-200/90 hover:border-red-300 shadow-2xs"
                : "border-transparent hover:border-red-200"
            }`}
            title="लाइव विस्तृत खबर और स्रोत देखने के लिए क्लिक करें"
          >
            {/* Rank / Breaking Indicator + Title + Platform */}
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span
                className={`w-4 h-4 rounded-full text-white text-[8.5px] font-black flex items-center justify-center shrink-0 shadow-2xs ${
                  t.rank === 1
                    ? "bg-[#DC2626] ring-1 ring-red-400"
                    : t.rank === 2
                    ? "bg-[#EA580C]"
                    : t.rank === 3
                    ? "bg-[#7C3AED]"
                    : "bg-slate-700"
                }`}
              >
                {t.rank}
              </span>
              <div className="flex flex-col min-w-0 truncate">
                <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-800 truncate group-hover:text-[#B91C1C] transition-colors leading-tight">
                  {t.title}
                </span>
                <span className="text-[7.5px] text-slate-500 truncate flex items-center gap-1 leading-tight mt-0.5">
                  {getPlatformBadge(t)}
                  <span className="text-slate-400">•</span>
                  <span className="text-red-700 font-bold">
                    {t.pub_time || "अभी-अभी"}
                  </span>
                  <span className="text-slate-400 hidden sm:inline">•</span>
                  <span className="truncate hidden sm:inline text-slate-500">
                    {t.category}
                  </span>
                </span>
              </div>
            </div>

            {/* Velocity & Status */}
            <div className="flex items-center gap-1 shrink-0 pl-1">
              <span className="text-[8px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded border border-emerald-200">
                {t.velocity}
              </span>
              <ArrowUp className="w-2.5 h-2.5 text-[#16A34A] shrink-0 group-hover:translate-y-[-1px] transition-transform" />
            </div>
          </div>
        ))}
      </div>

      {/* Direct Platform Links Gateway & "Get All News on Platform" Bar */}
      <div className="px-1.5 py-1 bg-slate-50/95 border-t border-slate-200 flex items-center justify-between gap-1 text-[7.5px] shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none min-w-0 flex-1">
          <span className="text-slate-600 font-bold shrink-0 hidden sm:inline">हब:</span>
          <a
            href="https://twitter.com/search?q=BiharNews"
            target="_blank"
            rel="noopener noreferrer"
            className="px-1 py-0.2 rounded bg-black text-white font-bold hover:bg-slate-800 transition-colors shrink-0"
            title="एक्स (Twitter) पर बिहार समाचार"
          >
            𝕏 ↗
          </a>
          <a
            href="https://www.youtube.com/results?search_query=bihar+breaking+news+live"
            target="_blank"
            rel="noopener noreferrer"
            className="px-1 py-0.2 rounded bg-red-600 text-white font-bold hover:bg-red-700 transition-colors shrink-0"
            title="YouTube Live वीडियो"
          >
            YouTube ↗
          </a>
          <a
            href="https://news.google.com/search?q=Bihar+breaking+news"
            target="_blank"
            rel="noopener noreferrer"
            className="px-1 py-0.2 rounded bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors shrink-0"
            title="Google News"
          >
            Google ↗
          </a>
          <a
            href="https://www.jagran.com/bihar"
            target="_blank"
            rel="noopener noreferrer"
            className="px-1 py-0.2 rounded bg-amber-600 text-white font-bold hover:bg-amber-700 transition-colors shrink-0"
            title="दैनिक जागरण"
          >
            जागरण ↗
          </a>
          <a
            href="https://www.livehindustan.com/bihar"
            target="_blank"
            rel="noopener noreferrer"
            className="px-1 py-0.2 rounded bg-orange-600 text-white font-bold hover:bg-orange-700 transition-colors shrink-0"
            title="लाइव हिन्दुस्तान"
          >
            हिन्दुस्तान ↗
          </a>
        </div>

        {/* View All Multi-Platform News Modal Button */}
        <button
          type="button"
          onClick={() => setShowAllNewsModal(true)}
          className="px-1.5 py-0.5 rounded bg-[#B91C1C] hover:bg-[#991B1B] text-white font-black text-[7.5px] transition-all flex items-center gap-0.5 shrink-0 shadow-2xs cursor-pointer"
          title="समस्त 20+ लाइव ख़बरें एवं विस्तृत प्लेटफॉर्म पोर्टल खोलें"
        >
          <span>समस्त {data.items.length || 24} ख़बरें ↗</span>
        </button>
      </div>

      {/* Multi-Platform All News Explorer Hub Modal (IF WE WANT WE CAN GET ALL NEWS ON THEIR PLATFORM) */}
      {showAllNewsModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in duration-150">
          <div className="bg-white rounded-xl border-2 border-red-500 w-full max-w-3xl max-h-[85vh] overflow-hidden shadow-2xl flex flex-col text-slate-800 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#B91C1C] via-[#A81818] to-[#881313] p-3 text-white flex items-center justify-between shrink-0 shadow-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="bg-white text-red-700 text-[10px] font-black px-2 py-0.5 rounded shadow-xs shrink-0 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping" />
                  <span>🔴 लाइव न्यूज़ हब</span>
                </span>
                <div className="truncate">
                  <h4 className="text-sm font-black truncate">
                    समस्त प्लेटफॉर्म्स की लाइव ब्रेकिंग न्यूज़ (All Multi-Platform News)
                  </h4>
                  <p className="text-[10px] text-amber-200">
                    कुल {data.items.length} सत्यापित खबरें • सीधे मूल प्लेटफॉर्म पर पढ़ने की सुविधा
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAllNewsModal(false)}
                className="p-1 rounded hover:bg-black/30 text-white cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Direct Platform Links Gateway Strip Inside Modal */}
            <div className="bg-slate-900 p-2.5 border-b border-slate-700 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <span className="text-[10px] font-black text-amber-300 flex items-center gap-1">
                <span>🌐 प्लेटफॉर्म पोर्टल पर सीधे जाएं:</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <a
                  href="https://twitter.com/search?q=BiharNews"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded bg-black text-white text-[9.5px] font-bold hover:bg-slate-800 transition-colors flex items-center gap-1"
                >
                  <span>𝕏 (Twitter) बिहार</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
                <a
                  href="https://www.youtube.com/results?search_query=bihar+breaking+news+live"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded bg-red-600 text-white text-[9.5px] font-bold hover:bg-red-700 transition-colors flex items-center gap-1"
                >
                  <span>YouTube Live टीवी</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
                <a
                  href="https://news.google.com/search?q=Bihar+breaking+news"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded bg-blue-600 text-white text-[9.5px] font-bold hover:bg-blue-700 transition-colors flex items-center gap-1"
                >
                  <span>Google News बिहार</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
                <a
                  href="https://www.jagran.com/bihar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded bg-amber-600 text-white text-[9.5px] font-bold hover:bg-amber-700 transition-colors flex items-center gap-1"
                >
                  <span>दैनिक जागरण</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
                <a
                  href="https://www.livehindustan.com/bihar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded bg-orange-600 text-white text-[9.5px] font-bold hover:bg-orange-700 transition-colors flex items-center gap-1"
                >
                  <span>लाइव हिन्दुस्तान</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
                <a
                  href="https://state.bihar.gov.in/prdbihar/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded bg-emerald-700 text-white text-[9.5px] font-bold hover:bg-emerald-800 transition-colors flex items-center gap-1"
                >
                  <span>PIB / IPRD बिहार</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setModalPlatformFilter("ALL")}
                  className={`px-2 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                    modalPlatformFilter === "ALL" ? "bg-[#B91C1C] text-white" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  सभी खबरें ({data.items.length})
                </button>
                <button
                  type="button"
                  onClick={() => setModalPlatformFilter("TWITTER")}
                  className={`px-2 py-1 rounded text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    modalPlatformFilter === "TWITTER" ? "bg-black text-white" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>𝕏 Twitter</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalPlatformFilter("VIDEO")}
                  className={`px-2 py-1 rounded text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    modalPlatformFilter === "VIDEO" ? "bg-red-700 text-white" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>YouTube / TV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalPlatformFilter("PRESS")}
                  className={`px-2 py-1 rounded text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    modalPlatformFilter === "PRESS" ? "bg-blue-800 text-white" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>समाचार पत्र (Press)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalPlatformFilter("GOV")}
                  className={`px-2 py-1 rounded text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    modalPlatformFilter === "GOV" ? "bg-emerald-800 text-white" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>सरकारी प्रेस</span>
                </button>
              </div>

              {/* Search input */}
              <div className="relative w-full sm:w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  placeholder="खबर, विभाग या विषय खोजें..."
                  className="w-full pl-8 pr-3 py-1 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
            </div>

            {/* Scrollable News Items Grid */}
            <div className="p-3 overflow-y-auto space-y-2 flex-1 max-h-[50vh] custom-scrollbar">
              {modalFilteredTopics.length === 0 ? (
                <div className="py-10 text-center text-slate-400 text-xs">
                  कोई खबर उपलब्ध नहीं है।
                </div>
              ) : (
                modalFilteredTopics.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-2.5 rounded-lg border border-slate-200 hover:border-red-300 bg-white hover:bg-red-50/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs"
                  >
                    <div className="flex items-start gap-2 min-w-0 flex-1">
                      <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[9px] font-black flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-slate-900 leading-snug">
                          {item.title}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 text-[9px] text-slate-500 mt-1">
                          {getPlatformBadge(item)}
                          <span className="text-slate-400">•</span>
                          <span className="text-red-700 font-bold">{item.pub_time || "अभी-अभी"}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-600">{item.department || item.category}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-emerald-700 font-mono font-bold">{item.velocity}</span>
                        </div>
                      </div>
                    </div>

                    {/* Direct Outgoing Button to Open on that Platform */}
                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTopic(item);
                        }}
                        className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-colors cursor-pointer"
                      >
                        विवरण
                      </button>
                      <a
                        href={item.source_url || item.href || "https://news.google.com"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[10px] font-bold transition-colors shadow-2xs"
                      >
                        <span>प्लेटफॉर्म पर खोलें</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-2.5 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs shrink-0">
              <Link
                href="/media"
                onClick={() => setShowAllNewsModal(false)}
                className="text-[#B91C1C] font-bold hover:underline flex items-center gap-1 text-xs"
              >
                <span>मीडिया एवं जन मुद्दे मॉड्यूल पर जाएं</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setShowAllNewsModal(false)}
                className="px-3 py-1 rounded-lg bg-slate-300 text-slate-800 font-bold hover:bg-slate-400 transition-colors cursor-pointer text-xs"
              >
                बंद करें
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Detail Modal on Click with Real Link */}
      {selectedTopic && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in duration-150">
          <div className="bg-white rounded-xl border-2 border-red-400 w-full max-w-lg overflow-hidden shadow-2xl flex flex-col text-slate-800 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#B91C1C] to-[#991B1B] p-3 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <span className="bg-white text-red-700 text-[10px] font-black px-1.5 py-0.5 rounded shadow-xs shrink-0">
                  🔴 BREAKING #{selectedTopic.rank}
                </span>
                <div className="truncate">
                  <span className="text-[9px] text-amber-200 font-bold block">
                    लाइव स्रोत: {selectedTopic.platform}
                  </span>
                  <h4 className="text-xs sm:text-sm font-black truncate">
                    {selectedTopic.title}
                  </h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTopic(null)}
                className="p-1 rounded hover:bg-black/30 text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-3.5 space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                  <span className="text-slate-500 font-semibold block">लाइव प्रसारण समय</span>
                  <span className="text-xs font-black text-red-700 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3 text-red-600" />
                    {selectedTopic.pub_time || "अभी-अभी • Just Now"}
                  </span>
                </div>
                <div className="bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                  <span className="text-emerald-700 font-semibold block">चर्चा वेग (Velocity)</span>
                  <span className="text-xs font-black font-mono text-emerald-800 flex items-center gap-1 mt-0.5">
                    <ArrowUp className="w-3 h-3" />
                    {selectedTopic.velocity} ({selectedTopic.mention_volume} उल्लेख)
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1.5 text-[10.5px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">प्रसारण प्लेटफॉर्म (Platform):</span>
                  <div className="font-bold text-slate-900">{getPlatformBadge(selectedTopic)}</div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">संबद्ध विभाग (Department):</span>
                  <span className="font-bold text-slate-800">{selectedTopic.department || "समस्त विभाग"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">कवर किया गया क्षेत्र (District):</span>
                  <span className="font-bold text-slate-800">{selectedTopic.district || "समस्त 38 जिले"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">जनभावना एवं विश्लेषण:</span>
                  <span className="font-bold text-emerald-700">
                    {selectedTopic.sentiment} ({Math.round(selectedTopic.sentiment_score * 100)}% अनुकूल)
                  </span>
                </div>
              </div>

              {selectedTopic.summary && (
                <div className="bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-[11px] leading-relaxed text-amber-950">
                  <span className="font-bold block text-red-700 mb-0.5 flex items-center gap-1">
                    <span>⚡ ताज़ा लाइव सारांश (Live Summary):</span>
                  </span>
                  <p>{selectedTopic.summary}</p>
                </div>
              )}

              {/* Action Buttons with Direct Platform Link */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                {selectedTopic.source_url ? (
                  <a
                    href={selectedTopic.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#B91C1C] text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-[#991B1B] transition-colors shadow-xs"
                  >
                    <span>मूल प्लेटफॉर्म पर पूरी खबर पढ़ें</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link
                    href={selectedTopic.href || "/media"}
                    className="inline-flex items-center gap-1.5 bg-[#B91C1C] text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-[#991B1B] transition-colors shadow-xs"
                  >
                    <span>मीडिया सर्विलांस पर विस्तार देखें</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedTopic(null)}
                  className="bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-300 transition-colors cursor-pointer"
                >
                  बंद करें
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Moving Live Ticker Strip */}
      <div className="bg-[#450505] text-white px-2 py-0.5 flex items-center gap-1.5 text-[8px] font-bold border-t border-red-600/50 shrink-0 overflow-hidden">
        <span className="bg-[#DC2626] text-white px-1.5 py-0.2 rounded text-[7px] font-black shrink-0 animate-pulse flex items-center gap-1 shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
          <span>🔴 ब्रेकिंग न्यूज़</span>
        </span>
        <div className="overflow-hidden whitespace-nowrap flex-1 relative">
          <div className="animate-ticker-marquee text-amber-200">
            <span className="pr-12">
              {displayTopics.map((t) => `⚡ [${t.platform.split(" ")[0]}] ${t.title} (${t.pub_time || "लाइव"})`).join(" • ")}
            </span>
            <span className="pr-12">
              {displayTopics.map((t) => `⚡ [${t.platform.split(" ")[0]}] ${t.title} (${t.pub_time || "लाइव"})`).join(" • ")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
