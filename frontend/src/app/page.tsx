"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { RefreshCw, Sparkles, ShieldCheck, Maximize, Minimize } from "lucide-react";

// V2 Dashboard Components matching the uploaded image exactly
import { V2TopHeader } from "@/components/dashboard_v2/V2TopHeader";
import { V2NavigationSidebar } from "@/components/dashboard_v2/V2NavigationSidebar";
import { V2LeaderCard } from "@/components/dashboard_v2/V2LeaderCard";
import { V2KpiCardsRow } from "@/components/dashboard_v2/V2KpiCardsRow";
import { V2DepartmentPerformance } from "@/components/dashboard_v2/V2DepartmentPerformance";
import { V2FloodEmergencyPanel } from "@/components/dashboard_v2/V2FloodEmergencyPanel";
import { V2LawAndOrderRightRailPanel } from "@/components/dashboard_v2/V2LawAndOrderRightRailPanel";
import { V2FiscalStatusPanel } from "@/components/dashboard_v2/V2FiscalStatusPanel";
import { V2DistrictGrowthPanels } from "@/components/dashboard_v2/V2DistrictGrowthPanels";
import { V2TrendingTopicsPanel } from "@/components/dashboard_v2/V2TrendingTopicsPanel";
import { V2SocialMediaWatchtower } from "@/components/dashboard_v2/V2SocialMediaWatchtower";
import { V2LatestCmAnnouncementsPanel } from "@/components/dashboard_v2/V2LatestCmAnnouncementsPanel";
import { UpcomingGovtEventsSection } from "@/components/events/UpcomingGovtEventsSection";
import { LawAndOrderWatchtowerSection } from "@/components/law-and-order/LawAndOrderWatchtowerSection";

// V1 Strategic Dashboard Component matching the 10-Modules Poster
import { V1StrategicDashboard } from "@/components/dashboard/V1StrategicDashboard";

import { DashboardService } from "@/services/dashboardService";
import { ExecutiveDashboardSummary } from "@/types";
import { FALLBACK_DASHBOARD_DATA } from "@/config/fallbackData";

export default function ExecutiveOverviewDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeView, setActiveView] = useState<"operational" | "strategic">("operational");
  const [data, setData] = useState<ExecutiveDashboardSummary | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string>(() =>
    new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [centerBottomTab, setCenterBottomTab] = useState<"breakingNews" | "fiscalGrowth" | "split">("breakingNews");

  const fetchDashboardData = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const nowStr = new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setLastSyncTime(nowStr);

      // Broadcast global refresh event to all dashboard child components
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("cm-watchtower-global-refresh", {
            detail: { timestamp: Date.now(), isManual: isManualRefresh },
          })
        );
      }

      const dashResult = await DashboardService.getSummary();
      if (dashResult.data) {
        setData(dashResult.data);
      } else {
        setData(FALLBACK_DASHBOARD_DATA);
      }
    } catch (err: unknown) {
      console.warn("FastAPI unreachable, activating demonstration telemetry:", err);
      setData(FALLBACK_DASHBOARD_DATA);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    fetchDashboardData();

    // Periodic 60-second synchronized refresh
    const autoInterval = setInterval(() => {
      fetchDashboardData(false);
    }, 60000);

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      clearInterval(autoInterval);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [fetchDashboardData]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.warn("Fullscreen error or blocked:", err);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch((err) => {
          console.warn("Exit fullscreen error:", err);
        });
      }
    }
  };

  return (
    <div
      className={`w-full max-w-full bg-[#ECE7DF] flex flex-col items-center select-none overflow-x-hidden font-sans ${
        isFullscreen
          ? "h-screen max-h-screen p-1 justify-between overflow-hidden"
          : "min-h-screen py-1 px-1 sm:px-1.5 md:px-2 justify-start"
      }`}
    >
      {/* Top Controls & Status Bar */}
      <div className="w-full max-w-[1600px] flex flex-wrap items-center justify-between text-xs text-slate-600 mb-1 px-1 gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300 shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            LIVE TELEMETRY
          </span>
          <span className="text-[10px] font-mono text-slate-500 truncate">
            अंतिम सिंक: {lastSyncTime ? `${lastSyncTime} IST` : "लाइव सक्रिय"}
          </span>
        </div>

        {/* Dual-View Poster Switcher matching both uploaded reference posters */}
        <div className="flex items-center bg-slate-200/90 p-0.5 rounded-lg border border-slate-300 shadow-inner shrink-0">
          <button
            type="button"
            onClick={() => setActiveView("operational")}
            className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-md transition-all cursor-pointer ${
              activeView === "operational"
                ? "bg-[#D34E17] text-white shadow-xs border border-amber-300/40"
                : "text-slate-700 hover:text-slate-900"
            }`}
          >
            <span>🚨</span>
            <span>व्यू 2: ऑपरेशन्स वॉचटावर (Image 2)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView("strategic")}
            className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-md transition-all cursor-pointer ${
              activeView === "strategic"
                ? "bg-[#0A1D37] text-white shadow-xs border border-amber-400/30"
                : "text-slate-700 hover:text-slate-900"
            }`}
          >
            <span>📊</span>
            <span>व्यू 1: नीति एवं 10 मॉड्यूल (Image 1)</span>
          </button>
        </div>

        {/* Action Controls including Full Screen Kiosk Mode */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Full Screen Mode Toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded shadow-2xs transition-all cursor-pointer ${
              isFullscreen
                ? "bg-amber-600 hover:bg-amber-700 text-white border border-amber-300"
                : "bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-500/50"
            }`}
            title="पूर्ण स्क्रीन मोड में देखें (Full Screen View - No Scroll)"
          >
            {isFullscreen ? (
              <Minimize className="w-3 h-3 text-amber-200" />
            ) : (
              <Maximize className="w-3 h-3 text-amber-200" />
            )}
            <span>{isFullscreen ? "सामान्य स्क्रीन" : "⛶ फुल स्क्रीन"}</span>
          </button>

          <button
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
            className="flex items-center gap-1 text-[11px] font-semibold bg-white px-2 py-0.5 rounded border border-slate-300 hover:border-slate-400 text-slate-700 shadow-2xs cursor-pointer"
          >
            <RefreshCw
              className={`w-3 h-3 text-[#D34E17] ${refreshing ? "animate-spin" : ""}`}
            />
            <span>{refreshing ? "सिंक जारी..." : "डेटा रिफ्रेश"}</span>
          </button>
          <Link
            href="/ai-assistant"
            className="flex items-center gap-1 text-[11px] font-semibold bg-[#0A1D37] text-white px-2.5 py-0.5 rounded shadow-2xs hover:bg-[#122A4E]"
          >
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>AI असिस्टेंट</span>
          </Link>
          <Link
            href="/security-admin"
            className="flex items-center gap-1 text-[11px] font-semibold bg-slate-800 text-white px-2 py-0.5 rounded shadow-2xs hover:bg-slate-700"
          >
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>एडमिन</span>
          </Link>
        </div>
      </div>

      {/* Conditionally render View 1 (Strategic Poster) or View 2 (Operational Poster) */}
      {activeView === "strategic" ? (
        <V1StrategicDashboard />
      ) : (
        /* Main Executive Poster Frame matching the uploaded image */
        <div
          className={`w-full max-w-[1600px] bg-[#FFFDF9] rounded-2xl border-[3px] border-[#C2843A] shadow-2xl text-slate-800 overflow-hidden min-w-0 ${
            isFullscreen
              ? "flex-1 min-h-0 flex flex-col justify-between p-1 space-y-1"
              : "p-1 sm:p-1.5 md:p-2 space-y-1.5"
          }`}
        >
          {/* 1. TOP HEADER */}
          <div className="shrink-0 min-w-0">
            <V2TopHeader />
          </div>

          {/* 2. MAIN 3-SECTION WORKSPACE */}
          <div className="grid grid-cols-12 gap-1 sm:gap-1.5 items-stretch min-w-0">
            {/* Section A: Left Columns (Navigation Rail + Leader Card) -> 3 Cols on XL */}
            <div className="col-span-12 lg:col-span-4 xl:col-span-3 flex gap-1 sm:gap-1.5 items-stretch min-w-0">
              {/* Left Nav Rail (compact fluid width, full height) */}
              <div className="w-28 sm:w-32 xl:w-36 shrink-0 flex flex-col justify-between min-w-0 h-full">
                <V2NavigationSidebar />
              </div>

              {/* Leader Card of CM Shri Samrat Choudhary + Latest CM Announcements (Within 2 Days) */}
              <div className="flex-1 min-w-0 flex flex-col justify-between gap-1 sm:gap-1.5">
                <V2LeaderCard />
                <V2LatestCmAnnouncementsPanel />
              </div>
            </div>

            {/* Section B: Center Area (KPIs, Depts, Flood 3D Map, Fiscal, Growth) -> 6 Cols on XL */}
            <div className="col-span-12 lg:col-span-8 xl:col-span-6 space-y-1 sm:space-y-1.5 flex flex-col justify-between min-w-0">
              {/* B1: 5 KPI Cards (512, 428, 329, 78, 32) */}
              <div className="min-w-0">
                <V2KpiCardsRow />
              </div>

              {/* B2: Middle Row (Department Performance + Flood Emergency 3D Moving Rivers Map) */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-1 sm:gap-1.5 flex-1 items-stretch min-w-0">
                <div className="md:col-span-5 h-full min-w-0">
                  <V2DepartmentPerformance />
                </div>
                <div className="md:col-span-7 h-full min-w-0">
                  <V2FloodEmergencyPanel />
                </div>
              </div>

              {/* B3: Lower Row - Bihar Live Breaking News (Placed in this field with increased size) + Fiscal/Growth tabs */}
              <div className="flex-1 min-w-0 flex flex-col justify-between space-y-1">
                {/* Mode Selector Tabs */}
                <div className="flex items-center justify-between bg-amber-50/90 px-2 py-0.5 rounded-lg border border-amber-200/90 text-[8px] font-bold shrink-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-slate-800 font-extrabold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                      लाइव डेस्क:
                    </span>
                    <button
                      type="button"
                      onClick={() => setCenterBottomTab("breakingNews")}
                      className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                        centerBottomTab === "breakingNews"
                          ? "bg-[#C81E1E] text-white shadow-2xs font-black"
                          : "text-slate-700 hover:bg-amber-100"
                      }`}
                    >
                      🔴 बिहार लाइव ब्रेकिंग (Live Breaking News)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCenterBottomTab("fiscalGrowth")}
                      className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                        centerBottomTab === "fiscalGrowth"
                          ? "bg-[#9A3412] text-white shadow-2xs font-black"
                          : "text-slate-700 hover:bg-amber-100"
                      }`}
                    >
                      📊 वित्तीय स्थिति व जिला ग्रोथ
                    </button>
                    <button
                      type="button"
                      onClick={() => setCenterBottomTab("split")}
                      className={`px-2 py-0.5 rounded-md transition-all cursor-pointer hidden xl:inline-block ${
                        centerBottomTab === "split"
                          ? "bg-slate-900 text-white shadow-2xs font-black"
                          : "text-slate-700 hover:bg-amber-100"
                      }`}
                    >
                      ⚏ स्प्लिट व्यू (Split)
                    </button>
                  </div>
                  <span className="text-[7.5px] text-slate-500 font-mono hidden md:inline">
                    रियल-टाइम मल्टी-प्लेटफॉर्म
                  </span>
                </div>

                {/* Content based on tab */}
                {centerBottomTab === "breakingNews" && (
                  <div className="flex-1 min-w-0 h-full">
                    <V2TrendingTopicsPanel isWide={true} />
                  </div>
                )}

                {centerBottomTab === "fiscalGrowth" && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-1 sm:gap-1.5 flex-1 items-stretch min-w-0">
                    <div className="md:col-span-5 h-full min-w-0">
                      <V2FiscalStatusPanel />
                    </div>
                    <div className="md:col-span-7 h-full min-w-0">
                      <V2DistrictGrowthPanels />
                    </div>
                  </div>
                )}

                {centerBottomTab === "split" && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-1 sm:gap-1.5 flex-1 items-stretch min-w-0">
                    <div className="md:col-span-6 h-full min-w-0">
                      <V2TrendingTopicsPanel isWide={false} />
                    </div>
                    <div className="md:col-span-6 h-full min-w-0 flex flex-col justify-between gap-1">
                      <V2FiscalStatusPanel />
                      <V2DistrictGrowthPanels />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Section C: Right Column Rail (FULL SCREEN OF RIGHT - BIHAR LAW & ORDER WATCHTOWER) */}
            <div className="col-span-12 lg:col-span-12 xl:col-span-3 flex flex-col justify-between min-w-0 h-full">
              <V2LawAndOrderRightRailPanel isFullHeight={true} />
            </div>
          </div>

          {/* 2.4 DEDICATED LAW & ORDER WATCHTOWER COMMAND SECTION */}
          <div className="shrink-0 min-w-0">
            <LawAndOrderWatchtowerSection />
          </div>

          {/* 2.5 UPCOMING BIHAR GOVERNMENT EVENTS & PROGRAMS SPOTLIGHT */}
          <div className="shrink-0 min-w-0">
            <UpcomingGovtEventsSection />
          </div>

          {/* 3. BOTTOM FULL-WIDTH SOCIAL MEDIA WATCHTOWER STRIP (4 Horizontal Columns) */}
          <div className="shrink-0 min-w-0">
            <V2SocialMediaWatchtower />
          </div>
        </div>
      )}
    </div>
  );
}
