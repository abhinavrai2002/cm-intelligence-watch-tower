"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Scale,
  Clock,
  FolderOpen,
  AlertTriangle,
  MapPin,
  TrendingDown,
  UserCheck,
  Calendar,
  CheckCircle2,
  X,
  ExternalLink,
  ChevronRight,
  Shield,
  FileText,
  Search,
  Filter,
  Users,
  Radio,
  ArrowRight,
  RefreshCw,
  Zap,
  Car,
  PhoneCall,
  Activity,
  Sparkles,
} from "lucide-react";
import { BiharAiThemeZoomModal } from "../dashboard_v2/BiharAiThemeZoomModal";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  FALLBACK_LAW_AND_ORDER_SUMMARY,
  FALLBACK_LIVE_TELEMETRY,
  FALLBACK_CRIME_BREAKING_NEWS,
  LawAndOrderService,
} from "@/services/lawAndOrderService";
import {
  PriorityAlertItem,
  DistrictStatusItem,
  LiveTelemetryResponse,
  CrimeBreakingNewsItem,
} from "@/types/lawAndOrder";
import { Bihar3DLawAndOrderMap } from "../dashboard_v2/Bihar3DLawAndOrderMap";
import { BiharPoliceLogo } from "../common/BiharPoliceLogo";

export const LawAndOrderWatchtowerSection: React.FC = () => {
  const [data, setData] = useState(FALLBACK_LAW_AND_ORDER_SUMMARY);
  const [telemetry, setTelemetry] = useState<LiveTelemetryResponse>(FALLBACK_LIVE_TELEMETRY);
  const [countdown, setCountdown] = useState<number>(60);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(true);
  const [lastSyncTime, setLastSyncTime] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"overview" | "matrix" | "kpiChecklist">("overview");
  const [selectedAlert, setSelectedAlert] = useState<PriorityAlertItem | null>(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<"ASSIGN_OFFICER" | "SET_DEADLINE" | "REVIEW_STATUS">("ASSIGN_OFFICER");
  const [assignedOfficerInput, setAssignedOfficerInput] = useState("");
  const [deadlineInput, setDeadlineInput] = useState("");
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [districtFilter, setDistrictFilter] = useState<string>("ALL");
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);
  const [crimeNews, setCrimeNews] = useState<CrimeBreakingNewsItem[]>(FALLBACK_CRIME_BREAKING_NEWS);
  const [crimeCategoryFilter, setCrimeCategoryFilter] = useState<string>("ALL");

  const filteredCrimeNews = useMemo(() => {
    let list = crimeNews.length > 0 ? crimeNews : (telemetry.crime_breaking_news || FALLBACK_CRIME_BREAKING_NEWS);
    if (crimeCategoryFilter !== "ALL") {
      list = list.filter((c) => c.category === crimeCategoryFilter);
    }
    return list;
  }, [crimeNews, telemetry.crime_breaking_news, crimeCategoryFilter]);

  // Autonomous real-time telemetry polling with 1-minute live data fetching cadence
  useEffect(() => {
    const fetchAllData = async () => {
      setIsSyncing(true);
      const [resTelemetry, resSummary, resCrime] = await Promise.all([
        LawAndOrderService.getLiveTelemetry(),
        LawAndOrderService.getSummary(),
        LawAndOrderService.getCrimeBreakingNews(false),
      ]);

      if (resTelemetry.data) {
        setTelemetry(resTelemetry.data);
        if (resTelemetry.data.crime_breaking_news && resTelemetry.data.crime_breaking_news.length > 0) {
          setCrimeNews(resTelemetry.data.crime_breaking_news);
        }
      }
      if (resCrime.data && resCrime.data.items && resCrime.data.items.length > 0) {
        setCrimeNews(resCrime.data.items);
      }
      if (resSummary.data) {
        setData(resSummary.data);
      }
      setLastSyncTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      setIsSyncing(false);
      setCountdown(60);
    };

    // Initial fetch on mount
    fetchAllData();

    const interval = setInterval(() => {
      if (!autoSyncEnabled) return;
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchAllData();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    const handleTrigger = () => {
      handleManualSync();
    };

    window.addEventListener("cm-law-and-order-refresh", handleTrigger);
    window.addEventListener("cm-watchtower-global-refresh", handleTrigger);

    return () => {
      clearInterval(interval);
      window.removeEventListener("cm-law-and-order-refresh", handleTrigger);
      window.removeEventListener("cm-watchtower-global-refresh", handleTrigger);
    };
  }, [autoSyncEnabled]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    await LawAndOrderService.triggerSync();
    const [resTelemetry, resSummary, resCrime] = await Promise.all([
      LawAndOrderService.getLiveTelemetry(),
      LawAndOrderService.getSummary(),
      LawAndOrderService.getCrimeBreakingNews(true),
    ]);
    if (resTelemetry.data) {
      setTelemetry(resTelemetry.data);
      if (resTelemetry.data.crime_breaking_news && resTelemetry.data.crime_breaking_news.length > 0) {
        setCrimeNews(resTelemetry.data.crime_breaking_news);
      }
    }
    if (resCrime.data && resCrime.data.items && resCrime.data.items.length > 0) {
      setCrimeNews(resCrime.data.items);
    }
    if (resSummary.data) {
      setData(resSummary.data);
    }
    setLastSyncTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    setCountdown(60);
    setIsSyncing(false);
  };



  const filteredDistricts = districtFilter === "ALL"
    ? data.district_statuses
    : data.district_statuses.filter((d) => d.status === districtFilter);

  const handleOpenAction = (type: "ASSIGN_OFFICER" | "SET_DEADLINE" | "REVIEW_STATUS", alert?: PriorityAlertItem) => {
    setActionType(type);
    const target = alert || data.priority_alerts[0];
    setSelectedAlert(target);
    setAssignedOfficerInput(target.assigned_officer || "एसएसपी / संबंधित पुलिस अधीक्षक");
    setDeadlineInput(target.deadline || "आज, 05:00 PM");
    setActionModalOpen(true);
  };

  const handleExecuteAction = async () => {
    if (!selectedAlert) return;
    const res = await LawAndOrderService.executeAction({
      alert_id: selectedAlert.id,
      action_type: actionType,
      assigned_officer: assignedOfficerInput,
      deadline: deadlineInput,
    });

    if (res.data) {
      setActionSuccessMsg(res.data.message);
      // Update local state
      setData((prev) => ({
        ...prev,
        priority_alerts: prev.priority_alerts.map((a) =>
          a.id === selectedAlert.id
            ? {
                ...a,
                assigned_officer: assignedOfficerInput,
                deadline: deadlineInput,
                status: res.data!.updated_status,
              }
            : a
        ),
      }));

      setTimeout(() => {
        setActionSuccessMsg(null);
        setActionModalOpen(false);
      }, 1800);
    }
  };

  return (
    <section className="bg-white rounded-2xl border-2 border-slate-300 shadow-xl overflow-hidden text-slate-800 space-y-3">
      {/* 1. Header Bar with Official Bihar Police Insignia */}
      <div className="bg-gradient-to-r from-[#07152B] via-[#0E2445] to-[#18396D] text-white p-3 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 border-b-4 border-amber-500 shadow-lg">
        <div className="flex items-center gap-3">
          {/* Official Bihar Police Emblem Badge */}
          <div className="w-12 h-12 rounded-xl bg-slate-950/90 border-2 border-amber-400/90 flex items-center justify-center p-1 shrink-0 shadow-xl ring-2 ring-amber-400/30">
            <BiharPoliceLogo size={42} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-amber-300 tracking-wider uppercase">
                बिहार पुलिस मुख्यालय • BIHAR POLICE HEADQUARTERS
              </span>
              <span className="text-[10px] font-mono bg-emerald-600/90 text-white font-bold px-2 py-0.2 rounded flex items-center gap-1 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                CCTNS & DIAL-112 LIVE
              </span>
            </div>
            <h2 className="text-base sm:text-xl font-black text-white tracking-wide flex items-center gap-2">
              <span>BIHAR POLICE | LAW & ORDER WATCHTOWER</span>
              <span className="text-xs font-bold text-amber-300 bg-white/10 border border-amber-300/40 px-2 py-0.5 rounded-full hidden sm:inline-block">
                विधि-व्यवस्था लाइव कमान
              </span>
            </h2>
          </div>
        </div>

        {/* View mode switcher & dedicated page link */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex items-center bg-black/50 rounded-lg p-0.5 border border-amber-400/30 text-xs shrink-0">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-2.5 py-1 font-bold rounded-md transition-all ${
                activeTab === "overview"
                  ? "bg-amber-500 text-slate-950 font-black shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              ओवरव्यू
            </button>
            <button
              onClick={() => setActiveTab("matrix")}
              className={`px-2.5 py-1 font-bold rounded-md transition-all ${
                activeTab === "matrix"
                  ? "bg-amber-500 text-slate-950 font-black shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              38-जिला मैट्रिक्स
            </button>
            <button
              onClick={() => setActiveTab("kpiChecklist")}
              className={`px-2.5 py-1 font-bold rounded-md transition-all ${
                activeTab === "kpiChecklist"
                  ? "bg-amber-500 text-slate-950 font-black shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              KPI चेकलिस्ट
            </button>
          </div>

          {/* AI Theme Animated Zoom (Globe -> India -> Complete Bihar) Button */}
          <button
            type="button"
            onClick={() => setAiModalOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-400 via-blue-500 to-amber-400 hover:from-cyan-300 hover:to-amber-300 rounded-lg transition-all shadow-md shrink-0 font-black cursor-pointer"
            title="AI थीम ज़ूम: ग्लोब से भारत फिर संपूर्ण बिहार (GIF व मल्टी-स्टेज एक्सप्लोरर)"
          >
            <Sparkles className="w-3 h-3 text-amber-200" />
            <span>AI ज़ूम</span>
          </button>

          <Link
            href="/law-and-order"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 rounded-lg transition-colors shadow-2xs shrink-0 font-black whitespace-nowrap"
          >
            <span>पूर्ण वॉचटावर →</span>
          </Link>
        </div>
      </div>

      <div className="p-3 sm:p-5 space-y-4">
        {/* Real-time Telemetry & Precise Live Caching Status Bar */}
        <div className="bg-gradient-to-r from-[#061124] via-[#0D1F3C] to-[#0A172D] text-white p-3 rounded-xl border-2 border-cyan-500/30 shadow-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-3 h-3 rounded-full bg-cyan-400 animate-ping shrink-0" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black text-cyan-300 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  रीयल-टाइम पुलिस टेलीमेट्री व लाइव डेटा कैचिंग
                </span>
                <span className="text-[9.5px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-400/50 px-2 py-0.2 rounded font-bold">
                  ⚡ लेटेंसी: {telemetry.kpis.live_latency_ms || 38}ms
                </span>
                {lastSyncTime && (
                  <span className="text-[9.5px] font-mono text-slate-400">
                    अंतिम सिंक: {lastSyncTime}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-300 mt-0.5">
                डायल-112 आज की कॉल्स: <strong className="text-white font-mono">{telemetry.kpis.dial_112_calls_today.toLocaleString()}</strong> • 
                सक्रिय गश्ती वाहन: <strong className="text-cyan-300 font-mono">{telemetry.kpis.active_patrol_vehicles} GPS यूनिट्स</strong> • 
                सीसीटीएनएस ई-प्राथमिकी: <strong className="text-amber-300 font-mono">{telemetry.kpis.cctns_firs_today || 1284}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            {/* Live Countdown Badge with 1-Minute Cadence */}
            <div className="flex items-center gap-1.5 bg-black/60 px-3 py-1.5 rounded-lg border border-cyan-400/40">
              <Clock className="w-3.5 h-3.5 text-cyan-300" />
              <span className="text-slate-300 text-[11px]">अगला स्वतः सिंक (1 मिनट चक्र):</span>
              <span className="font-mono font-black text-amber-400">{countdown}s</span>
            </div>

            {/* Toggle Auto Sync */}
            <button
              type="button"
              onClick={() => setAutoSyncEnabled((v) => !v)}
              className={`px-3 py-1.5 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                autoSyncEnabled
                  ? "bg-emerald-600/90 text-white border border-emerald-400 shadow-xs"
                  : "bg-slate-800 text-slate-400 border border-slate-700 hover:text-white"
              }`}
            >
              स्वतः सिंक: {autoSyncEnabled ? "चालू" : "बंद"}
            </button>

            {/* Instant Sync Trigger */}
            <button
              type="button"
              onClick={handleManualSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black px-3.5 py-1.5 rounded-lg text-xs transition-all shadow-md cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              <span>{isSyncing ? "कैचिंग लाइव डेटा..." : "⚡ त्वरित लाइव सिंक"}</span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* EXCLUSIVE BIHAR POLICE ACTION, ENCOUNTER, TRANSFER & SUSPENSION TRACKER   */}
        {/* ========================================================================= */}
        <div className="bg-gradient-to-r from-[#FFF7ED] via-[#FFEDD5] to-[#FFF7ED] border-2 border-orange-300 rounded-2xl p-3 sm:p-4 shadow-md text-slate-800 space-y-3">
          {/* Header & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orange-200/90 pb-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-3 h-3 rounded-full bg-orange-500 animate-ping shrink-0" />
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-orange-600 shrink-0" />
                <h3 className="text-sm sm:text-base font-black tracking-wide text-amber-950">
                  बिहार पुलिस एक्शन, एनकाउंटर, तबादला व निलंबन ट्रैकर
                </h3>
              </div>
              <span className="bg-orange-100 text-[#C2410C] border border-orange-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                🔴 केवल पुलिस कार्रवाई, एनकाउंटर, तबादला, निलंबन व अधिसूचना (Police & Home Dept Only)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-amber-900 bg-white/90 px-2 py-1 rounded border border-orange-200 shadow-2xs">
                कुल लाइव बुलेटिन: <strong className="text-amber-950 font-mono">{filteredCrimeNews.length}</strong>
              </span>
              <button
                type="button"
                onClick={() => handleManualSync()}
                disabled={isSyncing}
                className="text-[10px] bg-orange-500 hover:bg-orange-600 text-white font-bold px-2.5 py-1 rounded border border-orange-600 flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                title="पुलिस लाइव बुलेटिन रिफ्रेश करें"
              >
                <RefreshCw className={`w-3 h-3 text-orange-100 ${isSyncing ? "animate-spin" : ""}`} />
                <span>पुलिस सिंक</span>
              </button>
            </div>
          </div>

          {/* Real-time Moving Police Marquee Ticker */}
          <div className="bg-white/95 border border-orange-300 rounded-lg p-1.5 flex items-center gap-2 overflow-hidden shadow-inner">
            <div className="flex items-center gap-1 bg-[#EA580C] text-white font-black text-[10px] px-2 py-0.5 rounded shrink-0 uppercase tracking-wider shadow-xs">
              <Zap className="w-3 h-3 text-amber-200 animate-pulse" />
              <span>पुलिस टिकर</span>
            </div>
            <div className="overflow-hidden whitespace-nowrap flex-1">
              <div className="animate-ticker-marquee text-xs text-slate-800 font-medium inline-block">
                {filteredCrimeNews.map((c, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 mx-4">
                    <span className="text-[#C2410C] font-black">[{c.category_label_hi}]</span>
                    <span className="text-slate-900 font-bold">{c.title}</span>
                    <span className="text-amber-800 text-[10px] font-mono">({c.district})</span>
                    <span className="text-slate-500 text-[10px] font-mono">• {c.relative_time}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Police Category Filter Pills: Encounters, Transfers, Suspensions, Notifications */}
          <div className="flex items-center gap-1.5 flex-wrap text-xs pt-1">
            <span className="text-[10.5px] font-bold text-amber-900 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-orange-600" />
              श्रेणी:
            </span>
            {[
              { id: "ALL", label: "सभी पुलिस अपडेट्स (All)" },
              { id: "ENCOUNTER", label: "⚡ एनकाउंटर व मुठभेड़" },
              { id: "TRANSFER_POSTING", label: "🔄 तबादला व पदस्थापन" },
              { id: "SUSPENSION_ACTION", label: "🛑 निलंबन व लाइन हाजिर" },
              { id: "POLICE_NOTIFICATION", label: "📋 पुलिस अधिसूचना व आदेश" },
              { id: "POLICE_OPERATION", label: "🚔 विशेष पुलिस ऑपरेशन" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCrimeCategoryFilter(cat.id)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                  crimeCategoryFilter === cat.id
                    ? "bg-[#EA580C] text-white font-black shadow-xs border border-orange-600"
                    : "bg-white/90 text-slate-700 hover:text-amber-950 hover:bg-orange-100/80 border border-orange-200 shadow-2xs"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Interactive Police Breaking Cards Grid (Strictly Encounters, Transfers, Suspensions, Notifications) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
            {filteredCrimeNews.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="bg-white border border-orange-200/90 hover:border-orange-400 rounded-xl p-2.5 transition-all shadow-2xs hover:shadow-md flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span
                      className={`text-[9px] font-black px-2 py-0.5 rounded border ${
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
                    <span className="text-[9px] font-mono text-slate-500 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200/60">
                      {item.relative_time}
                    </span>
                  </div>

                  <h4 className="text-[11.5px] font-bold text-slate-800 group-hover:text-orange-700 transition-colors line-clamp-2 leading-snug">
                    {item.title}
                  </h4>
                </div>

                <div className="mt-2 pt-1.5 border-t border-orange-100/90 flex items-center justify-between text-[9px] text-slate-500">
                  <div className="flex items-center gap-1 font-mono text-slate-700">
                    <MapPin className="w-2.5 h-2.5 text-orange-600" />
                    <span>{item.district}</span>
                    {item.fir_or_dispatch_ref && (
                      <span className="text-slate-400">• {item.fir_or_dispatch_ref}</span>
                    )}
                  </div>
                  <span className="text-amber-800/90 truncate max-w-[120px] font-semibold text-[8.5px] bg-orange-50 px-1.5 py-0.2 rounded border border-orange-200">
                    {item.source}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Top 4 Executive KPI Cards with High Precision Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Card 1: Active Critical Alerts */}
          <div className="bg-white p-3.5 rounded-xl border-2 border-slate-200 hover:border-rose-400 shadow-2xs flex items-center justify-between transition-all">
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase block tracking-wider">
                Active Critical Alerts
              </span>
              <span className="text-2xl sm:text-3xl font-black text-rose-600 font-mono mt-0.5 block">
                {telemetry.kpis.active_critical_alerts}
              </span>
              <span className="text-[10px] font-bold text-rose-700">
                3 जिले (पटना, मुजफ्फरपुर, गया)
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0 shadow-2xs">
              <ShieldAlert className="w-7 h-7" />
            </div>
          </div>

          {/* Card 2: Major Incidents */}
          <div className="bg-white p-3.5 rounded-xl border-2 border-slate-200 hover:border-amber-400 shadow-2xs flex items-center justify-between transition-all">
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase block tracking-wider">
                Major Incidents
              </span>
              <span className="text-2xl sm:text-3xl font-black text-amber-600 font-mono mt-0.5 block">
                {telemetry.kpis.major_incidents}
              </span>
              <span className="text-[10px] font-bold text-amber-700">
                सक्रिय समीक्षा में • 100% मॉनिटर्ड
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0 shadow-2xs">
              <Scale className="w-7 h-7" />
            </div>
          </div>

          {/* Card 3: Police Response (Avg with Decimal Precision) */}
          <div className="bg-white p-3.5 rounded-xl border-2 border-slate-200 hover:border-emerald-400 shadow-2xs flex items-center justify-between transition-all">
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase block tracking-wider">
                Police Response (Avg)
              </span>
              <span className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono mt-0.5 block">
                {telemetry.kpis.avg_police_response_min} min
              </span>
              <span className="text-[9.5px] font-bold text-emerald-800 flex items-center gap-1">
                <span>शहरी: {telemetry.kpis.urban_response_min || 7.42}m</span>
                <span>•</span>
                <span>ग्रामीण: {telemetry.kpis.rural_response_min || 12.35}m</span>
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0 shadow-2xs">
              <Clock className="w-7 h-7" />
            </div>
          </div>

          {/* Card 4: Pending Investigations & Precise Resolution Rate */}
          <div className="bg-white p-3.5 rounded-xl border-2 border-slate-200 hover:border-blue-400 shadow-2xs flex items-center justify-between transition-all">
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase block tracking-wider">
                Pending Investigations
              </span>
              <span className="text-2xl sm:text-3xl font-black text-blue-700 font-mono mt-0.5 block">
                {telemetry.kpis.pending_investigations}
              </span>
              <span className="text-[10px] font-bold text-blue-700">
                निस्तारण दर: <strong className="text-emerald-700 font-mono">{telemetry.kpis.resolved_cases_pct}%</strong>
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0 shadow-2xs">
              <FolderOpen className="w-7 h-7" />
            </div>
          </div>
        </div>



        {/* 3. Main Workspace: Map & Situational Overview vs Priority Alerts */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            {/* Left: Bihar - Law & Order Status Map & Legend (7 Cols on LG) */}
            <div className="lg:col-span-7 bg-slate-50 p-4 rounded-2xl border-2 border-slate-200 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 tracking-wide flex items-center gap-1.5 flex-wrap">
                      <span>Bihar 3D Satellite View • Law & Order Telemetry</span>
                      <span className="text-[9px] bg-cyan-100 text-cyan-800 font-bold px-1.5 py-0.2 rounded border border-cyan-300 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 animate-ping" />
                        🛰️ ISRO / Sentinel-2 L2A Orbit
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      उपग्रह अवलोकन दृश्य (10m रिज़ॉल्यूशन) • 38 जिले, राष्ट्रीय राजमार्ग व डायल-112 गश्ती कॉरिडोर
                    </p>
                  </div>
                  <span className="text-[10px] font-bold bg-white border border-slate-300 px-2 py-0.5 rounded text-slate-700">
                    24x7 Real-Time Grid
                  </span>
                </div>

                {/* Legend matching Page 1 */}
                <div className="bg-white p-2.5 rounded-xl border border-slate-200 mt-2.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-1">
                    District Status
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-sm bg-emerald-600 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 block leading-tight">Normal</span>
                        <span className="text-[9px] text-slate-500 leading-none">Law & order under control</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-sm bg-amber-500 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 block leading-tight">Watch</span>
                        <span className="text-[9px] text-slate-500 leading-none">Heightened attention</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-sm bg-rose-600 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 block leading-tight">Critical</span>
                        <span className="text-[9px] text-slate-500 leading-none">Requires immediate monitoring</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3D Moving Bihar Police & 38 Districts Tactical Map */}
                <div className="mt-3 rounded-xl overflow-hidden border-2 border-slate-800 shadow-xl bg-slate-950 min-h-[440px]">
                  <Bihar3DLawAndOrderMap />
                </div>

                {/* Live Real-Time Telemetry Event Stream */}
                <div className="mt-3 bg-slate-900 text-white p-3 rounded-xl border border-slate-700 space-y-2">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                    <div className="flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
                        <span>🚨</span>
                        <span>डायल-112 व एसटीएफ क्राइम एक्शन लाइव टेलीमेट्री फीड</span>
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-rose-300 font-bold bg-rose-950/90 px-2 py-0.5 rounded border border-rose-500/50 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
                      CRIME ACTIONS LIVE
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-[145px] overflow-y-auto pr-1 text-xs">
                    {telemetry.live_events.map((evt) => (
                      <div
                        key={evt.id}
                        className="p-1.5 rounded-lg bg-slate-800/80 border border-slate-700/80 flex items-center justify-between gap-2 hover:bg-slate-700/80 transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              evt.severity === "CRITICAL"
                                ? "bg-rose-500 animate-ping"
                                : evt.severity === "WARNING"
                                ? "bg-amber-400"
                                : evt.severity === "SUCCESS"
                                ? "bg-emerald-400"
                                : "bg-cyan-400"
                            }`}
                          />
                          <div className="min-w-0">
                            <span className="text-[11px] font-bold text-slate-200 block truncate">
                              {evt.title_hi}
                            </span>
                            <span className="text-[9px] text-slate-400">
                              {evt.district} • यूनिट: {evt.patrol_unit || "DIAL-112"}
                            </span>
                          </div>
                        </div>

                        {evt.response_time_min && (
                          <div className="shrink-0 text-right">
                            <span className="text-[10.5px] font-black font-mono text-emerald-400 block">
                              {evt.response_time_min} min
                            </span>
                            <span className="text-[8px] text-slate-400 font-mono">
                              रिस्पॉन्स
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>


              {/* Bottom Row inside Left Section: Crime Trends + District Response Performance */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {/* Statewide Crime Trends (6 Months) */}
                <div className="bg-white p-3 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-black text-slate-900 tracking-wide">
                      Crime Trends (Statewide)
                    </span>
                    <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-300">
                      ↓ -18.0% vs Jun 2026
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-400 block mb-2">
                    Last 6 Months • Monthly Reported Crimes
                  </span>

                  <div className="h-28 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.crime_trends} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                        <XAxis dataKey="month" tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 9 }} domain={[1400, 2000]} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#0A1D37", color: "#FFF", borderRadius: 8, fontSize: 11 }}
                          formatter={(v: any) => [`${v} मामले`, "दर्ज अपराध"]}
                        />
                        <Line
                          type="monotone"
                          dataKey="reported_crimes"
                          stroke="#D34E17"
                          strokeWidth={2.5}
                          dot={{ r: 3, fill: "#D34E17" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* District Response Performance Bars */}
                <div className="bg-white p-3 rounded-xl border border-slate-200">
                  <span className="text-[11px] font-black text-slate-900 tracking-wide block">
                    District Response Performance
                  </span>
                  <span className="text-[9px] text-slate-400 block mb-2">
                    Avg. police response time (in minutes) • Selected
                  </span>

                  <div className="space-y-1.5">
                    {data.district_responses.map((r) => (
                      <div key={r.district} className="flex items-center gap-2 text-xs">
                        <span className="w-20 text-[10.5px] font-bold text-slate-700 truncate">
                          {r.district}
                        </span>
                        <div className="flex-1 bg-slate-100 h-3 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              r.status === "optimal"
                                ? "bg-emerald-600"
                                : r.status === "normal"
                                ? "bg-amber-500"
                                : "bg-orange-600"
                            }`}
                            style={{ width: `${Math.min(100, (r.response_min / 15) * 100)}%` }}
                          />
                        </div>
                        <span className="w-12 text-right font-mono font-bold text-slate-900 text-[10px]">
                          {r.response_min} min
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Priority Alerts & CM Action Required (5 Cols on LG) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-3">
              {/* Priority Alerts Card */}
              <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-2xs flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2">
                    <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-orange-600" />
                      <span>Priority Alerts</span>
                    </h3>
                    <span className="text-[10px] text-slate-500 font-mono">
                      (Recent • Illustrative)
                    </span>
                  </div>

                  {/* 4 Priority Alerts matching Page 1 Mockup */}
                  <div className="space-y-2">
                    {data.priority_alerts.map((alert) => {
                      const isHigh = alert.severity === "HIGH";
                      return (
                        <div
                          key={alert.id}
                          onClick={() => setSelectedAlert(alert)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            selectedAlert?.id === alert.id
                              ? "ring-2 ring-orange-500 bg-orange-50/50"
                              : isHigh
                              ? "bg-rose-50/40 border-rose-200 hover:bg-rose-50"
                              : "bg-amber-50/40 border-amber-200 hover:bg-amber-50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <span className="text-xs font-bold text-slate-900 leading-snug">
                              {alert.title}
                            </span>
                            <span
                              className={`text-[8.5px] font-black uppercase px-1.5 py-0.2 rounded shrink-0 ${
                                isHigh
                                  ? "bg-rose-600 text-white"
                                  : "bg-amber-500 text-white"
                              }`}
                            >
                              {alert.severity}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1 font-mono">
                            <span className="flex items-center gap-1 font-semibold text-slate-700">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {alert.district}
                            </span>
                            <span>{alert.timestamp}</span>
                          </div>

                          {alert.assigned_officer && (
                            <div className="mt-1 pt-1 border-t border-slate-200/60 text-[9.5px] text-slate-600 flex items-center justify-between">
                              <span className="truncate">प्रभारी: {alert.assigned_officer}</span>
                              <span className="text-emerald-700 font-bold">{alert.status}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* CM Action Required Box matching Page 1 Mockup */}
                <div className="mt-3 bg-gradient-to-br from-[#D94E1B] via-[#C84210] to-[#BE3B08] text-white p-3.5 rounded-xl shadow-md border border-orange-400">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-xs font-black uppercase tracking-wider text-amber-200">
                      ⚡ CM Action Required
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white leading-tight">
                    Review priority alerts and issue directions
                  </h4>
                  <p className="text-[10px] text-orange-100 mt-0.5 leading-relaxed">
                    Focus: Incident verification • District review • Response time • Women&apos;s safety
                  </p>

                  {/* 3 Interactive Buttons */}
                  <div className="grid grid-cols-3 gap-1.5 mt-2.5 pt-2 border-t border-orange-300/40">
                    <button
                      type="button"
                      onClick={() => handleOpenAction("ASSIGN_OFFICER")}
                      className="px-2 py-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-[10px] font-black text-white border border-white/30 transition-all flex items-center justify-center gap-1 shadow-2xs cursor-pointer"
                    >
                      <UserCheck className="w-3 h-3 text-amber-300" />
                      <span>Assign officer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenAction("SET_DEADLINE")}
                      className="px-2 py-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-[10px] font-black text-white border border-white/30 transition-all flex items-center justify-center gap-1 shadow-2xs cursor-pointer"
                    >
                      <Calendar className="w-3 h-3 text-amber-300" />
                      <span>Set deadline</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenAction("REVIEW_STATUS")}
                      className="px-2 py-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-[10px] font-black text-white border border-white/30 transition-all flex items-center justify-center gap-1 shadow-2xs cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3 text-amber-300" />
                      <span>Review status</span>
                    </button>
                  </div>
                </div>

                {/* 4-Step Escalation Workflow Bar matching Page 2 Mockup */}
                <div className="mt-3 bg-slate-900 text-white p-2.5 rounded-xl border border-slate-700 text-[10px]">
                  <span className="text-[9px] font-mono text-amber-400 font-bold block uppercase tracking-wider mb-1">
                    Escalation Workflow
                  </span>
                  <div className="grid grid-cols-4 gap-1 text-center font-bold">
                    <div className="bg-slate-800 p-1 rounded">
                      <span className="text-amber-400 block font-mono">01 Verify</span>
                      <span className="text-[8px] text-slate-300">Source</span>
                    </div>
                    <div className="bg-slate-800 p-1 rounded">
                      <span className="text-amber-400 block font-mono">02 Assign</span>
                      <span className="text-[8px] text-slate-300">District SP</span>
                    </div>
                    <div className="bg-slate-800 p-1 rounded">
                      <span className="text-amber-400 block font-mono">03 Deadline</span>
                      <span className="text-[8px] text-slate-300">Target</span>
                    </div>
                    <div className="bg-slate-800 p-1 rounded">
                      <span className="text-emerald-400 block font-mono">04 Track</span>
                      <span className="text-[8px] text-slate-300">Closure</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. Tab 2: 38-District Status Matrix matching Page 2 */}
        {activeTab === "matrix" && (
          <div className="bg-slate-50 p-4 rounded-2xl border-2 border-slate-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  38-District Status Matrix
                </h3>
                <p className="text-[11px] text-slate-500">
                  Schematic mapping of all 38 districts with live status indicators
                </p>
              </div>

              {/* Status Filter Buttons */}
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  onClick={() => setDistrictFilter("ALL")}
                  className={`px-2.5 py-1 rounded font-bold transition-all ${
                    districtFilter === "ALL"
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-700 border border-slate-300"
                  }`}
                >
                  सभी 38 जिले ({data.district_statuses.length})
                </button>
                <button
                  onClick={() => setDistrictFilter("CRITICAL")}
                  className={`px-2.5 py-1 rounded font-bold transition-all flex items-center gap-1 ${
                    districtFilter === "CRITICAL"
                      ? "bg-rose-600 text-white"
                      : "bg-white text-rose-700 border border-rose-300"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-rose-600" />
                  <span>गंभीर (3)</span>
                </button>
                <button
                  onClick={() => setDistrictFilter("WATCH")}
                  className={`px-2.5 py-1 rounded font-bold transition-all flex items-center gap-1 ${
                    districtFilter === "WATCH"
                      ? "bg-amber-500 text-white"
                      : "bg-white text-amber-700 border border-amber-300"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>निगरानी (10)</span>
                </button>
                <button
                  onClick={() => setDistrictFilter("NORMAL")}
                  className={`px-2.5 py-1 rounded font-bold transition-all flex items-center gap-1 ${
                    districtFilter === "NORMAL"
                      ? "bg-emerald-600 text-white"
                      : "bg-white text-emerald-700 border border-emerald-300"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  <span>सामान्य (25)</span>
                </button>
              </div>
            </div>

            {/* 38 Districts Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {filteredDistricts.map((d) => (
                <div
                  key={d.district_name}
                  className="bg-white p-2.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:shadow-xs transition-all flex items-center justify-between gap-1.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        d.status === "CRITICAL"
                          ? "bg-rose-600 animate-ping"
                          : d.status === "WATCH"
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                    />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-900 block truncate">
                        {d.district_name}
                      </span>
                      <span className="text-[9px] text-slate-500 truncate block">
                        SP: {d.sp_name.split(",")[0]}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-600 shrink-0">
                    {d.avg_response_min}m
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Tab 3: KPI Keyword Checklist matching Page 3 */}
        {activeTab === "kpiChecklist" && (
          <div className="bg-slate-50 p-4 rounded-2xl border-2 border-slate-200 space-y-3">
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Data Requisition & KPI Keyword Checklist
              </h3>
              <p className="text-[11px] text-slate-500">
                Official 6-category governance monitoring parameters (Bihar Police & Home Department)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Category 1 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <span className="text-[10.5px] font-mono font-black text-amber-900 bg-amber-100 px-1.5 py-0.2 rounded inline-block mb-1.5">
                  01 Crime monitoring
                </span>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  <li>Murder / attempt to murder</li>
                  <li>Robbery / dacoity / theft</li>
                  <li>Kidnapping / extortion</li>
                  <li>Sexual offences / domestic violence</li>
                  <li>Crimes against children / vulnerable groups</li>
                  <li>Cybercrime / digital fraud</li>
                  <li>Arms violations / narcotics cases</li>
                </ul>
              </div>

              {/* Category 2 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <span className="text-[10.5px] font-mono font-black text-rose-900 bg-rose-100 px-1.5 py-0.2 rounded inline-block mb-1.5">
                  02 Public order alerts
                </span>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  <li>Serious public safety incidents</li>
                  <li>Communal tension / verified clashes</li>
                  <li>Riots / unlawful violence</li>
                  <li>Crowd safety / stampede risk</li>
                  <li>Major road accidents / casualties</li>
                  <li>Threat alerts (verified / unverified)</li>
                  <li>Unexpected crime spike vs. baseline</li>
                </ul>
              </div>

              {/* Category 3 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <span className="text-[10.5px] font-mono font-black text-emerald-900 bg-emerald-100 px-1.5 py-0.2 rounded inline-block mb-1.5">
                  03 Police response
                </span>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  <li>Emergency calls received</li>
                  <li>Dispatch time / arrival time</li>
                  <li>Response SLA breaches</li>
                  <li>Unresolved emergency requests</li>
                  <li>Police station / patrol availability</li>
                  <li>Emergency service coordination</li>
                  <li>District-wise response trends</li>
                </ul>
              </div>

              {/* Category 4 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <span className="text-[10.5px] font-mono font-black text-blue-900 bg-blue-100 px-1.5 py-0.2 rounded inline-block mb-1.5">
                  04 Investigation & disposal
                </span>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  <li>FIRs registered / e-FIRs</li>
                  <li>Cases under investigation</li>
                  <li>Pending / overdue investigations</li>
                  <li>Arrests / warrants pending</li>
                  <li>Charge sheets filed / pending</li>
                  <li>Cases disposed / pendency trend</li>
                  <li>Serious case review milestones</li>
                </ul>
              </div>

              {/* Category 5 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <span className="text-[10.5px] font-mono font-black text-purple-900 bg-purple-100 px-1.5 py-0.2 rounded inline-block mb-1.5">
                  05 Public grievance & safety
                </span>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  <li>Police complaints received</li>
                  <li>Complaints resolved / pending</li>
                  <li>Grievance turnaround time</li>
                  <li>Repeat complaints / escalation</li>
                  <li>Missing persons / recovery</li>
                  <li>Women and child safety support</li>
                  <li>Victim assistance referrals</li>
                </ul>
              </div>

              {/* Category 6 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <span className="text-[10.5px] font-mono font-black text-orange-900 bg-orange-100 px-1.5 py-0.2 rounded inline-block mb-1.5">
                  06 CM action & governance
                </span>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  <li>Critical / amber / normal status</li>
                  <li>District-wise crime rate and trend</li>
                  <li>Officer assigned / next milestone</li>
                  <li>Action deadline / overdue actions</li>
                  <li>Verified source / last updated</li>
                  <li>Closure evidence / audit trail</li>
                  <li>Data freshness / coverage gaps</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 6. CM Action Interactive Modal */}
      {actionModalOpen && selectedAlert && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3"
          onClick={() => setActionModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border-2 border-orange-500 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#0A1D37] to-[#1E3A8A] text-white p-4 flex items-center justify-between border-b-2 border-orange-500">
              <div>
                <span className="text-[10px] font-mono font-bold text-amber-300 uppercase">
                  CM EXECUTIVE MANDATE
                </span>
                <h3 className="text-base font-black text-white">
                  {actionType === "ASSIGN_OFFICER"
                    ? "पुलिस पदाधिकारी को दायित्व सौंपें (Assign Officer)"
                    : actionType === "SET_DEADLINE"
                    ? "समय-सीमा निर्धारित करें (Set Resolution Deadline)"
                    : "स्थिति की मुख्यमंत्री समीक्षा (Review Status)"}
                </h3>
              </div>
              <button
                onClick={() => setActionModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-3.5 text-xs text-slate-800">
              {actionSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-900 font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{actionSuccessMsg}</span>
                </div>
              )}

              <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200">
                <span className="font-bold text-amber-950 block">अलर्ट संदर्भ:</span>
                <span className="font-bold text-slate-900">{selectedAlert.title}</span>
                <div className="text-[10.5px] text-slate-600 mt-1 flex items-center gap-2">
                  <span>जिला: {selectedAlert.district}</span>
                  <span>•</span>
                  <span>गंभीरता: {selectedAlert.severity}</span>
                </div>
              </div>

              {actionType === "ASSIGN_OFFICER" && (
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    उत्तरदायी पदाधिकारी / यूनिट (Designated Officer):
                  </label>
                  <input
                    type="text"
                    value={assignedOfficerInput}
                    onChange={(e) => setAssignedOfficerInput(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:outline-hidden focus:border-orange-500"
                    placeholder="उदा. एसएसपी पटना / डीआईजी एसटीएफ"
                  />
                </div>
              )}

              {actionType === "SET_DEADLINE" && (
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    अनुपालन अंतिम समय-सीमा (Resolution Target):
                  </label>
                  <input
                    type="text"
                    value={deadlineInput}
                    onChange={(e) => setDeadlineInput(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:outline-hidden focus:border-orange-500"
                    placeholder="उदा. आज, 05:00 PM"
                  />
                </div>
              )}

              {actionType === "REVIEW_STATUS" && (
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 leading-relaxed">
                  इस निर्देश पर क्लिक करने से राज्य आपातकालीन नियंत्रण कक्ष एवं संबंधित पुलिस अधीक्षक को मुख्यमंत्री सचिवालय द्वारा स्थिति समीक्षा का आधिकारिक नोटिस प्रेषित हो जाएगा।
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                onClick={() => setActionModalOpen(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-200"
              >
                रद्द करें
              </button>
              <button
                onClick={handleExecuteAction}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 shadow-xs"
              >
                आदेश प्रेषित करें (Submit Directive)
              </button>
            </div>
          </div>
        </div>
      )}
      {/* AI Theme Animated Zoom Modal (Globe -> India -> Complete Bihar) */}
      <BiharAiThemeZoomModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
      />
    </section>
  );
};
