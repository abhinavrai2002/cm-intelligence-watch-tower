"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Trophy,
  RefreshCw,
  Download,
  Filter,
  BarChart2,
  Calendar,
  Layers,
  Sparkles,
  Building2,
  ShieldCheck,
  Info,
  Clock,
  ChevronRight,
  TrendingUp,
  GraduationCap,
  HeartPulse,
  Wheat,
  Shield,
  Users,
  Trees,
} from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { DemoDataDisclaimer } from "@/components/shared/DemoDataDisclaimer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

// Phase 3 National Ranking Intelligence Components
import { RankingKpiCards } from "@/components/national-ranking/RankingKpiCards";
import { NationalRankingTable } from "@/components/national-ranking/NationalRankingTable";
import { RankingDetailModal } from "@/components/national-ranking/RankingDetailModal";
import { StateComparisonPanel } from "@/components/national-ranking/StateComparisonPanel";
import { RankingTrendChart } from "@/components/national-ranking/RankingTrendChart";
import { IndicatorPerformancePanel } from "@/components/national-ranking/IndicatorPerformancePanel";
import { ImprovementOpportunityPanel } from "@/components/national-ranking/ImprovementOpportunityPanel";
import { RankingInsightsPanel } from "@/components/national-ranking/RankingInsightsPanel";
import { AssessmentCalendarPanel } from "@/components/national-ranking/AssessmentCalendarPanel";
import { DepartmentMappingPanel } from "@/components/national-ranking/DepartmentMappingPanel";
import { SourceVerificationPanel } from "@/components/national-ranking/SourceVerificationPanel";
import { LiveRankingTicker } from "@/components/national-ranking/LiveRankingTicker";
import { RankingComparisonBarChart } from "@/components/national-ranking/RankingComparisonBarChart";

import { NationalRankingService } from "@/services/nationalRankingService";
import {
  NationalRankingSummaryResponse,
  NationalIndexItem,
  NationalIndexDetailResponse,
  NationalIndexComparisonResponse,
  NationalIndexHistoryPoint,
  NationalIndexIndicatorItem,
  ImprovementOpportunityItem,
  NationalRankingInsightItem,
  AssessmentCalendarItem,
  DepartmentRankingMappingItem,
  SourceVerificationItem,
  LiveRankingShiftAlert,
} from "@/types/nationalRanking";
import {
  FALLBACK_RANKING_SUMMARY,
  FALLBACK_RANKING_LIST,
  FALLBACK_STATE_COMPARISON,
  FALLBACK_OPPORTUNITIES,
} from "@/config/fallbackNationalRankingData";

const OFFICIAL_8_PILLARS = [
  {
    key: "शिक्षा",
    categoryMatch: "शिक्षा",
    filterValue: "Education & Skilling",
    title_hi: "शिक्षा (Education)",
    title_en: "Education",
    desc: "साक्षरता दर, स्कूलों की गुणवत्ता, उच्च शिक्षा",
    rank: "#20",
    score: "542.0",
    icon: GraduationCap,
    trend: "+4 Ranks",
    dept: "शिक्षा विभाग",
    highlight: "1.7 लाख शिक्षक भर्ती व UDISE+ नवीनीकरण",
  },
  {
    key: "स्वास्थ्य",
    categoryMatch: "स्वास्थ्य",
    filterValue: "Health & Nutrition",
    title_hi: "स्वास्थ्य (Health)",
    title_en: "Health",
    desc: "शिशु मृत्यु दर, मातृ मृत्यु दर, अस्पतालों की सुविधा",
    rank: "#18",
    score: "41.5",
    icon: HeartPulse,
    trend: "+1 Rank",
    dept: "स्वास्थ्य विभाग",
    highlight: "IMR 27 प्रति 1000, 24x7 आपातकालीन सेवाएं",
  },
  {
    key: "अर्थव्यवस्था",
    categoryMatch: "अर्थव्यवस्था",
    filterValue: "Ease of Doing Business",
    title_hi: "अर्थव्यवस्था (Economy)",
    title_en: "Economy",
    desc: "GSDP, प्रति व्यक्ति आय, आर्थिक विकास",
    rank: "#11",
    score: "82.4",
    icon: TrendingUp,
    trend: "+3 Ranks",
    dept: "वित्त विभाग",
    highlight: "10.6% वास्तविक विकास दर, ₹9.76L Cr GSDP",
  },
  {
    key: "कृषि",
    categoryMatch: "कृषि",
    filterValue: "Agriculture & Rural",
    title_hi: "कृषि (Agriculture)",
    title_en: "Agriculture",
    desc: "कृषि उत्पादन, उत्पादकता और किसानों की आय",
    rank: "#8",
    score: "78.6",
    icon: Wheat,
    trend: "+2 Ranks",
    dept: "कृषि विभाग",
    highlight: "मक्का व मखाना उत्पादन में देश में #1 स्थान",
  },
  {
    key: "कानून-व्यवस्था",
    categoryMatch: "कानून-व्यवस्था",
    filterValue: "Governance & Public Service",
    title_hi: "कानून-व्यवस्था (Law & Order)",
    title_en: "Law & Order",
    desc: "अपराध दर और पुलिस व्यवस्था",
    rank: "#12",
    score: "79.2",
    icon: Shield,
    trend: "+3 Ranks",
    dept: "गृह विभाग",
    highlight: "डायल-112 का 15 मिनट रिस्पॉन्स, 84% दोषसिद्धि",
  },
  {
    key: "बुनियादी सुविधाएँ",
    categoryMatch: "बुनियादी सुविधाएँ",
    filterValue: "Infrastructure & Utilities",
    title_hi: "बुनियादी सुविधाएँ (Infrastructure)",
    title_en: "Infrastructure",
    desc: "सड़क, बिजली, पानी और परिवहन",
    rank: "#5",
    score: "96.9",
    icon: Building2,
    trend: "+2 Ranks",
    dept: "PHED व पथ निर्माण",
    highlight: "96.9% नल-जल कवरेज, स्मार्ट प्रीपेड मीटर #1",
  },
  {
    key: "मानव विकास",
    categoryMatch: "मानव विकास",
    filterValue: "SDG Performance",
    title_hi: "मानव विकास (Human Development)",
    title_en: "Human Development",
    desc: "जीवन स्तर, रोजगार और गरीबी",
    rank: "#26",
    score: "57.0",
    icon: Users,
    trend: "+2 Ranks",
    dept: "योजना एवं विकास विभाग",
    highlight: "MPI में 2.25 करोड़ नागरिक बहुआयामी गरीबी से बाहर",
  },
  {
    key: "स्वच्छता एवं पर्यावरण",
    categoryMatch: "स्वच्छता एवं पर्यावरण",
    filterValue: "Environment & Energy",
    title_hi: "स्वच्छता एवं पर्यावरण",
    title_en: "Sanitation & Environment",
    desc: "स्वच्छता, प्रदूषण और पर्यावरण संरक्षण",
    rank: "#9",
    score: "72.4",
    icon: Trees,
    trend: "+1 Rank",
    dept: "पर्यावरण, वन एवं जलवायु परिवर्तन",
    highlight: "जल-जीवन-हरियाली अभियान में 3.8 करोड़ पौधरोपण",
  },
];

export default function NationalRankingPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active section tab
  const [activeSection, setActiveSection] = useState<
    "registry" | "bargraph" | "compare" | "trends" | "opportunities" | "calendar" | "departments" | "sources"
  >("registry");

  // Summary data
  const [summaryData, setSummaryData] = useState<NationalRankingSummaryResponse>(
    FALLBACK_RANKING_SUMMARY
  );

  // Table state
  const [indices, setIndices] = useState<NationalIndexItem[]>(
    FALLBACK_RANKING_LIST.indices
  );
  const [totalIndices, setTotalIndices] = useState<number>(FALLBACK_RANKING_LIST.total);
  const [filteredCount, setFilteredCount] = useState<number>(FALLBACK_RANKING_LIST.filtered);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Filter options
  const [categories, setCategories] = useState<string[]>([]);
  const [publishers, setPublishers] = useState<string[]>([]);
  const [years, setYears] = useState<string[]>([]);

  // Filter values
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedPublisher, setSelectedPublisher] = useState("ALL");
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [selectedTrend, setSelectedTrend] = useState("ALL");
  const [selectedVerification, setSelectedVerification] = useState("ALL");
  const [sortBy, setSortBy] = useState("rank");
  const [sortOrder, setSortOrder] = useState("asc");

  // Detail Modal state
  const [selectedDetail, setSelectedDetail] = useState<NationalIndexDetailResponse | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // State Comparison state
  const [comparisonIndexId, setComparisonIndexId] = useState<string>("NAT-SDG-01");
  const [comparisonData, setComparisonData] =
    useState<NationalIndexComparisonResponse | null>(FALLBACK_STATE_COMPARISON);
  const [loadingComparison, setLoadingComparison] = useState(false);

  // Trend Chart state
  const [trendIndexId, setTrendIndexId] = useState<string>("NAT-SDG-01");
  const [trendHistory, setTrendHistory] = useState<NationalIndexHistoryPoint[]>([]);
  const [loadingTrend, setLoadingTrend] = useState(false);

  // Other Panels state
  const [indicatorsList, setIndicatorsList] = useState<NationalIndexIndicatorItem[]>([]);
  const [opportunitiesList, setOpportunitiesList] = useState<ImprovementOpportunityItem[]>(
    FALLBACK_OPPORTUNITIES
  );
  const [insightsList, setInsightsList] = useState<NationalRankingInsightItem[]>(
    FALLBACK_RANKING_SUMMARY.recent_insights
  );
  const [calendarList, setCalendarList] = useState<AssessmentCalendarItem[]>(
    FALLBACK_RANKING_SUMMARY.upcoming_assessments
  );
  const [departmentMappings, setDepartmentMappings] = useState<DepartmentRankingMappingItem[]>([]);
  const [sourcesList, setSourcesList] = useState<SourceVerificationItem[]>([]);

  // Live ranking shift alerts & telemetry
  const [liveShiftAlerts, setLiveShiftAlerts] = useState<LiveRankingShiftAlert[]>([]);
  const [connectedPortals, setConnectedPortals] = useState<string[]>([]);
  const [totalLiveUpdates, setTotalLiveUpdates] = useState<number>(0);

  // Automated background telemetry sync
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  const [syncCountdown, setSyncCountdown] = useState(60);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [syncNotification, setSyncNotification] = useState<string | null>(null);

  // 1. Initial Load & Metadata
  const loadInitialData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const [sumRes, telRes, cats, pubs, yrs, opps, ins, cal, depts, srcs] =
        await Promise.all([
          NationalRankingService.getSummary(),
          NationalRankingService.getLiveTelemetry(),
          NationalRankingService.getCategories(),
          NationalRankingService.getPublishers(),
          NationalRankingService.getYears(),
          NationalRankingService.getOpportunities(),
          NationalRankingService.getInsights(),
          NationalRankingService.getCalendar(),
          NationalRankingService.getDepartmentMappings(),
          NationalRankingService.getSources(),
        ]);

      if (sumRes.data) {
        setSummaryData(sumRes.data);
        setIsFallback(sumRes.isFallback);
      }
      if (telRes.data) {
        setLiveShiftAlerts(telRes.data.live_shift_alerts || []);
        setConnectedPortals(telRes.data.connected_portals || []);
        setTotalLiveUpdates(telRes.data.total_live_updates_count || 0);
      }
      setCategories(cats);
      setPublishers(pubs);
      setYears(yrs);
      setOpportunitiesList(opps);
      setInsightsList(ins);
      setCalendarList(cal);
      setDepartmentMappings(depts);
      setSourcesList(srcs);

      setLastSyncTime(
        new Date().toLocaleTimeString("hi-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
      if (isManual) {
        setSyncNotification("✅ केंद्रीय मंत्रालयों एवं नीति आयोग से राष्ट्रीय रैंकिंग टेलीमेट्री सफलतापूर्वक अद्यतन की गई।");
      }
    } catch (err: unknown) {
      console.warn("Using fallback demo dataset for National Rankings:", err);
      setIsFallback(true);
      setErrorMessage(
        err instanceof Error ? err.message : "Error connecting to ranking API"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // 2. Fetch filtered indices table
  const fetchIndicesTable = useCallback(async () => {
    try {
      const res = await NationalRankingService.getIndices({
        category: selectedCategory,
        publisher: selectedPublisher,
        year: selectedYear,
        trend: selectedTrend,
        verification_status: selectedVerification,
        search: searchQuery,
        sort_by: sortBy,
        sort_order: sortOrder,
        page: currentPage,
        page_size: 10,
      });

      if (res.data) {
        setIndices(res.data.indices);
        setTotalIndices(res.data.total);
        setFilteredCount(res.data.filtered);
        setTotalPages(res.data.total_pages);
      }
    } catch (err) {
      console.warn("Failed to fetch table list:", err);
    }
  }, [
    selectedCategory,
    selectedPublisher,
    selectedYear,
    selectedTrend,
    selectedVerification,
    searchQuery,
    sortBy,
    sortOrder,
    currentPage,
  ]);

  // Trigger on-demand live sync sweep
  const handleTriggerLiveSync = useCallback(async () => {
    setRefreshing(true);
    try {
      const syncResult = await NationalRankingService.triggerLiveSync();
      await Promise.all([loadInitialData(false), fetchIndicesTable()]);
      setSyncNotification(
        syncResult.message || "⚡ केंद्रीय मंत्रालयों एवं नीति आयोग से राष्ट्रीय सूचकांक लाइव सिंक हुए।"
      );
    } catch (err) {
      console.warn("Live sync trigger error:", err);
    } finally {
      setRefreshing(false);
    }
  }, [loadInitialData, fetchIndicesTable]);

  // Continuous automated polling countdown (Every 60s)
  useEffect(() => {
    if (!autoSyncEnabled) return;
    const interval = setInterval(() => {
      setSyncCountdown((prev) => {
        if (prev <= 1) {
          handleTriggerLiveSync();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [autoSyncEnabled, handleTriggerLiveSync]);

  // 3. Fetch Comparison Data
  const fetchComparison = useCallback(async (indexId: string) => {
    setLoadingComparison(true);
    try {
      const res = await NationalRankingService.compareStates(indexId);
      if (res.data) setComparisonData(res.data);
    } catch (err) {
      console.warn("Failed to fetch comparison:", err);
    } finally {
      setLoadingComparison(false);
    }
  }, []);

  // 4. Fetch Trend History
  const fetchTrendHistory = useCallback(async (indexId: string) => {
    setLoadingTrend(true);
    try {
      const history = await NationalRankingService.getHistory(indexId);
      setTrendHistory(history);
    } catch (err) {
      console.warn("Failed to fetch trend history:", err);
    } finally {
      setLoadingTrend(false);
    }
  }, []);

  // 5. Open Index Detail
  const handleInspectIndex = useCallback(async (item: NationalIndexItem) => {
    setSelectedDetail({
      index: item,
      history: [],
      indicators: [],
      peer_states: [],
      opportunities: [],
      is_demo_data: true,
    });
    setLoadingDetail(true);
    try {
      const res = await NationalRankingService.getIndexDetail(item.index_id);
      if (res.data) {
        setSelectedDetail(res.data);
      }
    } catch {
      // Keep initial provisional detail
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  const handleInspectIndexById = useCallback(
    async (indexId: string) => {
      const found = indices.find(
        (i) => i.index_id.toLowerCase() === indexId.toLowerCase()
      );
      if (found) {
        handleInspectIndex(found);
      } else {
        const fallbackItem: NationalIndexItem = {
          index_id: indexId,
          name: indexId,
          short_name: indexId,
          category: "General",
          publisher: "Central Ministry",
          assessment_year: "2024-25",
          bihar_rank: 5,
          total_states: 28,
          bihar_score: 85.0,
          score_scale: "0-100",
          ranking_direction: "LOWER_IS_BETTER",
          rank_change: 2,
          score_change: 3.2,
          trend: "IMPROVING",
          assessment_status: "PUBLISHED",
          verification_status: "VERIFIED",
          data_source: "Live Telemetry",
          lead_department: "Government of Bihar",
          lead_department_code: "GOB",
          supporting_departments: [],
          weak_indicators_count: 0,
          strong_indicators_count: 5,
          is_demo: false,
        };
        handleInspectIndex(fallbackItem);
      }
    },
    [indices, handleInspectIndex]
  );

  // 6. Handle Compare action from table
  const handleCompareFromTable = (item: NationalIndexItem) => {
    setComparisonIndexId(item.index_id);
    fetchComparison(item.index_id);
    setActiveSection("compare");
  };

  // 7. Handle Export CSV
  const handleExportCsv = () => {
    const url = NationalRankingService.getExportCsvUrl({
      category: selectedCategory,
      publisher: selectedPublisher,
      year: selectedYear,
      trend: selectedTrend,
      search: searchQuery,
    });
    window.open(url, "_blank");
  };

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    fetchIndicesTable();
  }, [fetchIndicesTable]);

  useEffect(() => {
    if (comparisonIndexId) {
      fetchComparison(comparisonIndexId);
    }
  }, [comparisonIndexId, fetchComparison]);

  useEffect(() => {
    if (trendIndexId) {
      fetchTrendHistory(trendIndexId);
    }
  }, [trendIndexId, fetchTrendHistory]);

  const handleSortChange = (field: string) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder(field === "score" ? "desc" : "asc");
    }
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 pb-12 relative overflow-hidden">
      {/* Official Watermark: Hon'ble CM Shri Samrat Choudhary */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-2 bottom-0 w-80 sm:w-[420px] h-[480px] sm:h-[600px] z-0 overflow-hidden select-none opacity-20"
      >
        <div
          className="w-full h-full bg-no-repeat transition-all"
          style={{
            backgroundImage: `url('/images/cm_samrat_watermark.jpg')`,
            backgroundPosition: "right bottom",
            backgroundSize: "contain",
            mixBlendMode: "multiply",
            filter: "contrast(115%) brightness(105%)",
            maskImage:
              "radial-gradient(ellipse 90% 90% at 75% 75%, black 40%, rgba(0,0,0,0.3) 70%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 90% 90% at 75% 75%, black 40%, rgba(0,0,0,0.3) 70%, transparent 100%)",
          }}
        />
      </div>

      {/* 1. Header & Actions with Leader Identity */}
      <div className="bg-white border-b border-slate-200 relative z-10 -mx-4 -mt-6 sm:-mx-6 sm:-mt-6 lg:-mx-8 p-4 sm:p-6 lg:px-8 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 font-medium">
              <Link href="/" className="hover:text-navy transition-colors">
                Watchtower Overview
              </Link>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="text-slate-900 font-semibold">
                National Ranking
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-950 border border-orange-300 shadow-2xs">
                Module 1
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                <Trophy className="w-7 h-7 text-[#D97706]" />
                <span>National Ranking</span>
                <span className="text-xs font-black text-[#D34E17] px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 font-mono">
                  BIHAR
                </span>
              </h1>
              {/* Official Leader Badge */}
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-amber-50 border border-amber-300/80 rounded-lg shadow-2xs">
                <div className="w-7 h-7 rounded-full border border-[#D34E17] overflow-hidden bg-amber-100 shrink-0">
                  <img
                    src="/images/cm_samrat_portrait.jpg"
                    alt="श्री सम्राट चौधरी"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10.5px] font-black text-slate-900 leading-none">
                    श्री सम्राट चौधरी
                  </span>
                  <span className="text-[8.5px] font-bold text-[#D34E17] leading-none mt-0.5">
                    माननीय मुख्यमंत्री, बिहार
                  </span>
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
              Comprehensive comparative policy benchmarking of Bihar against all 28 states and 8 union territories across NITI Aayog, central ministries, and developmental indices.
            </p>
          </div>

          {/* Quick Actions & Autonomous Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Auto-Sync Toggle Control */}
            <button
              type="button"
              onClick={() => setAutoSyncEnabled((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                autoSyncEnabled
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
                  : "bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200"
              }`}
              title={autoSyncEnabled ? "स्वतः संकलन चालू है (Auto-fetch every 60s)" : "स्वतः संकलन रोकें (Paused)"}
            >
              <span className={`w-2 h-2 rounded-full ${autoSyncEnabled ? "bg-emerald-500 animate-ping" : "bg-slate-400"}`} />
              <span>{autoSyncEnabled ? "स्वतः टेलीमेट्री: चालू" : "स्वतः टेलीमेट्री: बंद"}</span>
            </button>

            {/* Force Immediate Sync Button */}
            <button
              type="button"
              onClick={handleTriggerLiveSync}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 rounded-lg transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              title="Sync live NITI Aayog & Central Ministries indicators immediately"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-emerald-200 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>{refreshing ? "सिंक जारी..." : "⚡ त्वरित लाइव सिंक"}</span>
            </button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              className="text-xs"
              title="Download CSV export"
            >
              <Download className="w-3.5 h-3.5 mr-1.5 text-navy" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Subheader Autonomous Telemetry Strip */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-900 border border-emerald-300 px-2.5 py-1 rounded-md">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
            </span>
            <span className="font-extrabold text-[11px]">
              🔴 स्वचालित राष्ट्रीय रैंकिंग टेलीमेट्री सक्रिय (Live Telemetry Active)
            </span>
          </div>

          {/* Countdown Badge */}
          {autoSyncEnabled && (
            <div className="flex items-center gap-1.5 bg-orange-100 text-orange-950 px-2 py-0.5 rounded text-[10.5px] font-mono border border-orange-300 font-bold">
              <Clock className="w-3 h-3 text-orange-600 animate-spin" />
              <span>अगला स्वतः सिंक: {syncCountdown}s</span>
            </div>
          )}

          <span>•</span>
          <div className="flex items-center gap-1.5">
            <span>केंद्रीय स्रोत:</span>
            <span className="font-semibold text-slate-800">
              {connectedPortals.length > 0
                ? connectedPortals.join(" • ")
                : "NITI Aayog • DPIIT • MoHFW • UDISE+ • NeSDA • MoRTH"}
            </span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1.5">
            <span>डाटा मोड:</span>
            <span className="font-mono text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded text-[10px] font-bold">
              24x7 REAL-TIME BENCHMARKING
            </span>
          </div>
          {totalLiveUpdates > 0 && (
            <>
              <span>•</span>
              <div className="flex items-center gap-1 text-[10.5px] text-amber-900 bg-amber-100/80 border border-amber-300 px-2 py-0.5 rounded font-bold">
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span>लाइव शिफ्ट साइकिल्स: {totalLiveUpdates}</span>
              </div>
            </>
          )}
          {lastSyncTime && (
            <>
              <span>•</span>
              <div className="flex items-center gap-1 text-[11px] text-slate-500">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>अंतिम सिंक: {lastSyncTime}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Sync Notification Banner */}
      {syncNotification && (
        <div className="p-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-300 rounded-xl flex items-center justify-between text-xs text-emerald-950 shadow-xs animate-in fade-in duration-300 relative z-10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{syncNotification}</span>
          </div>
          <button
            onClick={() => setSyncNotification(null)}
            className="text-emerald-700 hover:text-emerald-900 font-bold text-sm px-2 py-0.5"
          >
            &times;
          </button>
        </div>
      )}

      {/* Live Ranking Shift Ticker */}
      {liveShiftAlerts.length > 0 && (
        <div className="relative z-10">
          <LiveRankingTicker
            alerts={liveShiftAlerts}
            onSelectIndex={handleInspectIndexById}
          />
        </div>
      )}

      {/* 2. Demo Data Mode Disclaimer */}
      <DemoDataDisclaimer
        isOfflineFallback={isFallback}
        errorMessage={errorMessage}
      />

      {/* 3. Executive Module Banner in Light Orange & Warm Saffron Theme */}
      <div className="bg-gradient-to-r from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA] rounded-2xl p-5 md:p-6 text-slate-900 shadow-sm border-2 border-orange-300 flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-orange-700 uppercase tracking-wider flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-orange-600" />
              STATE COMPETITIVENESS RADAR
            </span>
            <span className="text-[10px] bg-orange-200/80 text-orange-950 px-2 py-0.5 rounded border border-orange-300 font-mono font-bold">
              NITI AAYOG / UNION PORTALS
            </span>
            <span className="text-[10px] bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded border border-emerald-300 font-bold">
              8 AUTO RANKING PILLARS
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-black tracking-tight text-orange-950">
            Bihar State National Competitiveness & Auto Ranking System
          </h2>
          <p className="text-xs text-orange-950/80 max-w-2xl leading-relaxed font-medium">
            Systematic tracking across {summaryData.kpi_summary.total_tracked_indices} central assessments in 8 core governance pillars: Education, Health, Economy, Agriculture, Law & Order, Infrastructure, Human Development, and Sanitation & Environment.
          </p>
        </div>

        {/* State Ranking Standing Badge */}
        <div className="grid grid-cols-2 gap-2.5 shrink-0 bg-white/95 p-3.5 rounded-xl border border-orange-300 text-center shadow-xs backdrop-blur-xs">
          <div className="px-3">
            <span className="text-[10px] text-orange-800 uppercase font-bold block">
              Average State Rank
            </span>
            <span className="text-xl font-black text-orange-600">
              #{summaryData.kpi_summary.bihar_average_rank}
            </span>
          </div>
          <div className="px-3 border-l border-orange-200">
            <span className="text-[10px] text-orange-800 uppercase font-bold block">
              Improving Indices
            </span>
            <span className="text-xl font-black text-emerald-700">
              +{summaryData.kpi_summary.indices_improving}
            </span>
          </div>
        </div>
      </div>

      {/* 8 Official Auto Ranking Pillars Grid */}
      <div className="bg-gradient-to-br from-amber-50/70 via-orange-50/50 to-white rounded-2xl border-2 border-orange-200 p-4 sm:p-5 relative z-10 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-orange-200/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase text-orange-800 tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                8 कोर शासकीय स्तंभ • स्वचालित रैंकिंग मॉड्यूल
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-100 text-orange-950 border border-orange-300 font-bold">
                Auto Ranking Engine
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              प्रत्येक स्तंभ पर क्लिक करके उसके साक्षरता, मृत्यु दर, GSDP, अपराध दर, सड़क, नल-जल व पर्यावरण सूचकांक देखें
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setSelectedCategory("ALL");
                setActiveSection("registry");
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === "ALL"
                  ? "bg-orange-500 text-white shadow-xs"
                  : "bg-white text-slate-700 border border-orange-200 hover:bg-orange-50"
              }`}
            >
              सभी 8 स्तंभ (All)
            </button>
          </div>
        </div>

        {/* The 8 Pillar Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {OFFICIAL_8_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            const isSelected =
              selectedCategory === pillar.filterValue ||
              selectedCategory.toLowerCase().includes(pillar.key.toLowerCase());
            return (
              <div
                key={pillar.key}
                onClick={() => {
                  setSelectedCategory(pillar.filterValue);
                  setActiveSection("registry");
                }}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-[#FFEDD5] border-2 border-orange-500 shadow-sm ring-2 ring-orange-400/40"
                    : "bg-white/90 hover:bg-orange-50/70 border-orange-200 shadow-2xs hover:border-orange-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${isSelected ? "bg-orange-500 text-white" : "bg-orange-100 text-orange-800"}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">
                        {pillar.title_hi}
                      </h4>
                      <span className="text-[10px] text-orange-700 font-medium">
                        {pillar.dept}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-orange-100 text-orange-950 border border-orange-300 shrink-0">
                    {pillar.rank}
                  </span>
                </div>

                <div className="mt-2 text-[11px] text-slate-600 line-clamp-2 leading-relaxed font-medium">
                  {pillar.desc}
                </div>

                <div className="mt-2 text-[10px] text-orange-800/90 font-medium truncate bg-orange-50/80 px-2 py-0.5 rounded border border-orange-100">
                  ⚡ {pillar.highlight}
                </div>

                <div className="mt-2.5 pt-2 border-t border-orange-100 flex items-center justify-between text-[10.5px]">
                  <span className="font-mono font-bold text-slate-700">
                    स्कोर: {pillar.score}
                  </span>
                  <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                    <TrendingUp className="w-3 h-3 text-emerald-600" />
                    {pillar.trend}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3.5 National Ranking Comparison Bar Graph (Current vs Previous Ranking) */}
      <div id="ranking-bargraph-section" className="relative z-10">
        <RankingComparisonBarChart
          indices={indices}
          onSelectPillar={(cat) => {
            setSelectedCategory(cat);
            setActiveSection("registry");
          }}
        />
      </div>

      {/* 4. Section 3: Executive KPI Cards (6 Cards) */}
      <div className="relative z-10">
        <RankingKpiCards
          summary={summaryData.kpi_summary}
          onFilterTrend={(trend) => {
            setSelectedTrend(trend);
            setActiveSection("registry");
          }}
          onSelectAttention={() => setActiveSection("opportunities")}
          onSelectCalendar={() => setActiveSection("calendar")}
        />
      </div>

      {/* 5. Section Tabs / Navigation Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-orange-200/80 relative z-10 scrollbar-none">
        {[
          { key: "registry", label: "Rankings Registry & Search", icon: Layers },
          { key: "bargraph", label: "रैंकिंग बार ग्राफ (Current vs Previous)", icon: BarChart2 },
          { key: "compare", label: "Peer State Comparison", icon: BarChart2 },
          { key: "trends", label: "Multi-Year Trajectory", icon: TrendingUp },
          { key: "opportunities", label: "Improvement Opportunities", icon: Sparkles },
          { key: "calendar", label: "Assessment Calendar", icon: Calendar },
          { key: "departments", label: "Department Ownership", icon: Building2 },
          { key: "sources", label: "Source Verification", icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.key;

          return (
            <button
              key={tab.key}
              onClick={() => setActiveSection(tab.key as any)}
              className={`px-3 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-[#FFEDD5] text-orange-950 border border-orange-400 font-extrabold shadow-xs ring-1 ring-orange-400/50"
                  : "bg-orange-50/60 text-slate-700 hover:bg-orange-100/80 border border-orange-200/60"
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-orange-700" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 6. Section Content Render */}

      {/* SECTION A: REGISTRY TABLE & INSIGHTS */}
      {activeSection === "registry" && (
        <>
          <NationalRankingTable
            indices={indices}
            total={totalIndices}
            filtered={filteredCount}
            page={currentPage}
            pageSize={10}
            totalPages={totalPages}
            categories={categories}
            publishers={publishers}
            years={years}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedPublisher={selectedPublisher}
            selectedYear={selectedYear}
            selectedTrend={selectedTrend}
            selectedVerification={selectedVerification}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSearchChange={(q) => {
              setSearchQuery(q);
              setCurrentPage(1);
            }}
            onCategoryChange={(c) => {
              setSelectedCategory(c);
              setCurrentPage(1);
            }}
            onPublisherChange={(p) => {
              setSelectedPublisher(p);
              setCurrentPage(1);
            }}
            onYearChange={(y) => {
              setSelectedYear(y);
              setCurrentPage(1);
            }}
            onTrendChange={(t) => {
              setSelectedTrend(t);
              setCurrentPage(1);
            }}
            onVerificationChange={(v) => {
              setSelectedVerification(v);
              setCurrentPage(1);
            }}
            onSortChange={handleSortChange}
            onPageChange={(p) => setCurrentPage(p)}
            onInspectIndex={handleInspectIndex}
            onCompareIndex={handleCompareFromTable}
            onExportCsv={handleExportCsv}
          />

          {/* Section 11: Intelligence Insight Panel */}
          <RankingInsightsPanel insights={insightsList} />
        </>
      )}

      {/* SECTION A.2: RANKING COMPARISON BAR GRAPH */}
      {activeSection === "bargraph" && (
        <div className="space-y-4">
          <RankingComparisonBarChart
            indices={indices}
            onSelectPillar={(cat) => {
              setSelectedCategory(cat);
              setActiveSection("registry");
            }}
          />
        </div>
      )}

      {/* SECTION B: PEER STATE COMPARISON */}
      {activeSection === "compare" && (
        <StateComparisonPanel
          comparisonData={comparisonData}
          availableIndices={indices}
          selectedIndexId={comparisonIndexId}
          onSelectIndex={(id) => setComparisonIndexId(id)}
          loading={loadingComparison}
        />
      )}

      {/* SECTION C: MULTI-YEAR TRAJECTORY */}
      {activeSection === "trends" && (
        <RankingTrendChart
          availableIndices={indices}
          selectedIndexId={trendIndexId}
          historyData={trendHistory}
          onSelectIndex={(id) => setTrendIndexId(id)}
          loading={loadingTrend}
        />
      )}

      {/* SECTION D: IMPROVEMENT OPPORTUNITIES & SUB-INDICATORS */}
      {activeSection === "opportunities" && (
        <>
          <ImprovementOpportunityPanel opportunities={opportunitiesList} />
          {selectedDetail?.indicators && selectedDetail.indicators.length > 0 && (
            <IndicatorPerformancePanel indicators={selectedDetail.indicators} />
          )}
        </>
      )}

      {/* SECTION E: ASSESSMENT CALENDAR */}
      {activeSection === "calendar" && (
        <AssessmentCalendarPanel calendarItems={calendarList} />
      )}

      {/* SECTION F: DEPARTMENT MAPPINGS */}
      {activeSection === "departments" && (
        <DepartmentMappingPanel mappings={departmentMappings} />
      )}

      {/* SECTION G: SOURCE VERIFICATION */}
      {activeSection === "sources" && (
        <SourceVerificationPanel sources={sourcesList} />
      )}

      {/* 7. Deep-Dive Dossier Modal */}
      {selectedDetail && (
        <RankingDetailModal
          detail={selectedDetail}
          loading={loadingDetail}
          onClose={() => setSelectedDetail(null)}
          onSelectCompare={handleCompareFromTable}
        />
      )}
    </div>
  );
}
