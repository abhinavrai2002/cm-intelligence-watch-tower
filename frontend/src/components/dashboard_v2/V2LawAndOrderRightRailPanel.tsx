"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldAlert,
  ChevronRight,
  RefreshCw,
  Clock,
  Radio,
  Zap,
  PhoneCall,
  Siren,
  MapPin,
  ExternalLink,
} from "lucide-react";
import {
  LawAndOrderService,
  FALLBACK_CRIME_BREAKING_NEWS,
  FALLBACK_LIVE_TELEMETRY,
} from "@/services/lawAndOrderService";
import {
  LiveTelemetryResponse,
  CrimeBreakingNewsItem,
} from "@/types/lawAndOrder";

export function V2LawAndOrderRightRailPanel({ isFullHeight = true }: { isFullHeight?: boolean } = {}) {
  const [telemetry, setTelemetry] = useState<LiveTelemetryResponse>(FALLBACK_LIVE_TELEMETRY);
  const [crimeNews, setCrimeNews] = useState<CrimeBreakingNewsItem[]>(FALLBACK_CRIME_BREAKING_NEWS);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(60);
  const [activeFilter, setActiveFilter] = useState<string>("ALL");

  const fetchData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const [telemetryRes, newsRes] = await Promise.all([
        LawAndOrderService.getLiveTelemetry(),
        LawAndOrderService.getCrimeBreakingNews(isManual),
      ]);

      if (telemetryRes.data) {
        setTelemetry(telemetryRes.data);
      }
      if (newsRes.data && newsRes.data.items && newsRes.data.items.length > 0) {
        setCrimeNews(newsRes.data.items);
      }
    } catch {
      // Fallbacks already in place
    } finally {
      setRefreshing(false);
      setLoading(false);
      setCountdown(60);
    }
  }, []);

  useEffect(() => {
    fetchData();

    // 1-minute auto sync timer
    const syncInterval = setInterval(() => {
      fetchData();
    }, 60000);

    // 1-second countdown
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 60));
    }, 1000);

    const handleGlobalRefresh = () => {
      fetchData(true);
    };
    window.addEventListener("cm-watchtower-global-refresh", handleGlobalRefresh);

    return () => {
      clearInterval(syncInterval);
      clearInterval(countdownInterval);
      window.removeEventListener("cm-watchtower-global-refresh", handleGlobalRefresh);
    };
  }, [fetchData]);

  const kpis = telemetry.kpis || FALLBACK_LIVE_TELEMETRY.kpis;
  const quickStats = telemetry.district_quick_stats || FALLBACK_LIVE_TELEMETRY.district_quick_stats;

  const filteredNews = crimeNews.filter((item) => {
    if (activeFilter === "ALL") return true;
    if (activeFilter === "ENCOUNTER") return item.category === "ENCOUNTER";
    if (activeFilter === "TRANSFER") return item.category === "TRANSFER_POSTING";
    if (activeFilter === "SUSPENSION") return item.category === "SUSPENSION_ACTION";
    if (activeFilter === "NOTIF") return item.category === "POLICE_NOTIFICATION";
    return true;
  });

  const stats = [
    {
      label: "गंभीर संवेदनशील",
      value: `${quickStats?.critical || kpis?.active_critical_alerts || 3}`,
      sub: "रेड अलर्ट",
      color: "text-rose-600",
      bg: "bg-rose-50",
      dot: "bg-rose-600",
    },
    {
      label: "निगरानी अधीन",
      value: `${quickStats?.watch || 10}`,
      sub: "सक्रिय निगरानी",
      color: "text-amber-600",
      bg: "bg-amber-50",
      dot: "bg-amber-500",
    },
    {
      label: "सामान्य स्थिति",
      value: `${quickStats?.normal || 25}`,
      sub: "नियंत्रित जिले",
      color: "text-emerald-700",
      bg: "bg-emerald-50",
      dot: "bg-emerald-500",
    },
    {
      label: "डायल-112 वाहन",
      value: `${(kpis?.active_patrol_vehicles || 1486).toLocaleString()}+`,
      sub: "सड़क पर गश्त",
      color: "text-sky-700",
      bg: "bg-sky-50",
      dot: "bg-sky-500",
    },
    {
      label: "24h निस्तारण",
      value: `${kpis?.resolved_cases_pct || 95.42}%`,
      sub: "सफलता दर",
      color: "text-teal-700",
      bg: "bg-teal-50",
      dot: "bg-teal-500",
    },
    {
      label: "औसत रिस्पॉन्स",
      value: `${kpis?.avg_police_response_min || 11.18}m`,
      sub: "डायल-112 समय",
      color: "text-purple-700",
      bg: "bg-purple-50",
      dot: "bg-purple-500",
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between h-full">
      {/* Header: Bihar Police Themed */}
      <div className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white px-2.5 py-1 flex items-center justify-between border-b border-orange-500/30">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="w-5 h-5 rounded-full overflow-hidden bg-white/10 p-0.5 shrink-0 border border-amber-400/50 flex items-center justify-center">
            <Image
              src="/images/bihar_police_logo.png"
              alt="Bihar Police Logo"
              width={18}
              height={18}
              className="object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <h3 className="text-[11px] font-bold tracking-wide text-white truncate">
                विधि-व्यवस्था वॉचटावर
              </h3>
              <span className="bg-orange-500 text-white text-[7px] font-black px-1 py-0.2 rounded shrink-0">
                LIVE
              </span>
            </div>
            <span className="text-[7.5px] text-amber-300/90 font-medium block leading-none">
              Bihar Police Command & Dial-112
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Sync button */}
          <button
            type="button"
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="p-1 rounded bg-white/10 hover:bg-white/20 text-amber-200 hover:text-white transition-all cursor-pointer flex items-center gap-0.5"
            title="क्राइम डाटा रिफ्रेश करें"
          >
            <RefreshCw className={`w-2.5 h-2.5 ${refreshing ? "animate-spin text-white" : ""}`} />
            <span className="text-[7.5px] font-bold hidden sm:inline">सिंक</span>
          </button>

          {/* Full Watchtower Link */}
          <Link
            href="/law-and-order"
            className="text-[8.5px] text-amber-200 hover:text-white flex items-center gap-0.5 font-bold cursor-pointer bg-white/10 px-1.5 py-0.5 rounded border border-amber-400/30 hover:bg-white/20 transition-colors"
            title="पूर्ण विधि-व्यवस्था वॉचटावर देखें"
          >
            <span>वॉचटावर</span>
            <ChevronRight className="w-2.5 h-2.5" />
          </Link>
        </div>
      </div>

      {/* Police Telemetry Sub-bar */}
      <div className="bg-slate-900 text-slate-200 px-2 py-0.5 border-b border-slate-800 flex items-center justify-between text-[7px] font-mono shrink-0">
        <div className="flex items-center gap-1 text-amber-300">
          <Zap className="w-2 h-2 text-amber-400 animate-pulse shrink-0" />
          <span>38 जिले सक्रिय निगरानी • CCTNS & 112</span>
        </div>
        <div className="flex items-center gap-1 text-slate-300 shrink-0">
          <Clock className="w-2 h-2 text-orange-400 shrink-0" />
          <span>सिंक: {countdown}s</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-1.5 space-y-1.5 flex-1 flex flex-col justify-between">
        {/* Crime Breaking News Marquee (Light Orange Theme) */}
        <div className="bg-gradient-to-r from-orange-100 via-amber-100 to-orange-100 border border-orange-300 text-amber-950 px-1.5 py-0.5 rounded-md text-[7px] flex items-center gap-1 overflow-hidden shadow-2xs">
          <span className="font-black text-white bg-[#EA580C] px-1 py-0.2 rounded shrink-0 flex items-center gap-0.5 text-[6.5px] shadow-2xs">
            <span className="w-1 h-1 rounded-full bg-amber-200 animate-ping shrink-0" />
            क्राइम ब्रेकिंग
          </span>
          <div className="overflow-hidden whitespace-nowrap flex-1">
            <span className="animate-ticker-marquee text-slate-800 font-bold inline-block">
              {crimeNews.map((c) => `🚨 [${c.district}] ${c.title}`).join("   •   ")}
            </span>
          </div>
        </div>

        {/* 6 Key Law & Order Indicators (Compact 3x2 Grid) */}
        <div className="grid grid-cols-3 gap-1">
          {stats.map((stat, i) => (
            <div
              key={i}
              className={`${stat.bg} border border-slate-200/80 rounded-md p-1 flex flex-col justify-between`}
            >
              <div className="flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${stat.dot} shrink-0`} />
                <span className="text-[7.5px] font-bold text-slate-700 truncate">
                  {stat.label}
                </span>
              </div>
              <div className="flex items-baseline justify-between mt-0.5">
                <span className={`text-[11px] font-black font-mono leading-none ${stat.color}`}>
                  {stat.value}
                </span>
                <span className="text-[6.5px] text-slate-500 font-medium">{stat.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Category Quick Filter Pills: Encounter, Transfer, Suspension, Notification */}
        <div className="bg-slate-100/90 px-1 py-0.5 rounded border border-slate-200 flex items-center gap-1 text-[7px] font-bold shrink-0 overflow-x-auto scrollbar-none">
          {[
            { id: "ALL", label: "सभी" },
            { id: "ENCOUNTER", label: "⚡ एनकाउंटर" },
            { id: "TRANSFER", label: "🔄 तबादला" },
            { id: "SUSPENSION", label: "🛑 निलंबन" },
            { id: "NOTIF", label: "📋 अधिसूचना" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`px-1.5 py-0.2 rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeFilter === tab.id
                  ? "bg-[#EA580C] text-white"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Police Field Telemetry Bar (Full-Height Exclusive) */}
        {isFullHeight && (
          <div className="bg-slate-900 text-slate-200 px-1.5 py-0.5 rounded border border-slate-700 flex items-center justify-between text-[7px] font-mono shrink-0">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>गश्ती वाहन: {kpis.active_patrol_vehicles || 1488} GPS लाइव</span>
            </span>
            <span className="text-amber-300 font-bold">
              औसत रिस्पॉन्स: {kpis.avg_police_response_min || 10.6}m
            </span>
          </div>
        )}

        {/* Live Police Incidents List (Up to 8 items in Full-Height mode) */}
        <div
          className={
            isFullHeight
              ? "space-y-1.5 flex-1 overflow-y-auto max-h-[380px] sm:max-h-[430px] pr-0.5 scrollbar-thin"
              : "space-y-1 flex-1 flex flex-col justify-around"
          }
        >
          {filteredNews.slice(0, isFullHeight ? 8 : 3).map((item) => (
            <div
              key={item.id}
              className="bg-white border border-orange-200/80 hover:border-orange-400 rounded-lg p-1.5 transition-all shadow-2xs hover:shadow-xs group"
            >
              <div className="flex items-center justify-between gap-1 mb-0.5">
                <span
                  className={`text-[7px] font-black px-1.5 py-0.2 rounded border ${
                    item.category === "ENCOUNTER"
                      ? "bg-rose-100 text-rose-800 border-rose-300"
                      : item.category === "TRANSFER_POSTING"
                      ? "bg-sky-100 text-sky-800 border-sky-300"
                      : item.category === "SUSPENSION_ACTION"
                      ? "bg-orange-100 text-orange-900 border-orange-400"
                      : item.category === "POLICE_NOTIFICATION"
                      ? "bg-purple-100 text-purple-800 border-purple-300"
                      : "bg-emerald-100 text-emerald-800 border-emerald-300"
                  }`}
                >
                  {item.category_label_hi}
                </span>
                <div className="flex items-center gap-1 text-[7px] text-slate-500 font-mono">
                  <span className="text-orange-700 font-bold">{item.district}</span>
                  <span>•</span>
                  <span>{item.relative_time}</span>
                </div>
              </div>
              <p className="text-[9px] sm:text-[9.5px] font-bold text-slate-900 group-hover:text-orange-800 transition-colors line-clamp-2 leading-snug">
                {item.title}
              </p>
              {item.source && (
                <div className="flex items-center justify-between text-[7px] text-slate-400 mt-1 font-medium">
                  <span className="truncate">{item.source}</span>
                  {item.fir_or_dispatch_ref && (
                    <span className="font-mono text-orange-700 font-bold shrink-0">{item.fir_or_dispatch_ref}</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer: Dial-112 Live Counts & Full Watchtower Link */}
      <div className="bg-slate-50 px-2 py-1 border-t border-slate-200 flex items-center justify-between text-[7.5px] text-slate-600 shrink-0 font-medium">
        <div className="flex items-center gap-1.5">
          <PhoneCall className="w-2.5 h-2.5 text-emerald-600 shrink-0 animate-pulse" />
          <span>
            डायल-112 कॉल्स: <strong className="text-slate-900 font-mono">{(kpis.dial_112_calls_today || 8542).toLocaleString()}</strong>
          </span>
        </div>
        <Link
          href="/law-and-order"
          className="text-orange-700 hover:text-orange-900 font-bold flex items-center gap-0.5 bg-orange-50 hover:bg-orange-100 px-1.5 py-0.5 rounded border border-orange-200 transition-colors"
        >
          <span>पूर्ण वॉचटावर ↗</span>
          <ChevronRight className="w-2.5 h-2.5" />
        </Link>
      </div>
    </div>
  );
}
