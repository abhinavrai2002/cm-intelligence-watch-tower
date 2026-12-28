"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Megaphone,
  RefreshCw,
  Download,
  Filter,
  PlusCircle,
  FileCheck2,
  ShieldCheck,
  Building,
  MapPin,
  ShieldAlert,
  AlertOctagon,
  Clock,
  Sparkles,
  Info,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { DemoDataDisclaimer } from "@/components/shared/DemoDataDisclaimer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

// Phase 4 CM Announcement Intelligence Components
import { AnnouncementKpiCards } from "@/components/announcements/AnnouncementKpiCards";
import { AnnouncementRegisterTable } from "@/components/announcements/AnnouncementRegisterTable";
import { AnnouncementDetailModal } from "@/components/announcements/AnnouncementDetailModal";
import { AnnouncementCreateModal } from "@/components/announcements/AnnouncementCreateModal";
import { AnnouncementProgressUpdateModal } from "@/components/announcements/AnnouncementProgressUpdateModal";
import { AnnouncementEvidenceModal } from "@/components/announcements/AnnouncementEvidenceModal";
import { AnnouncementVerificationQueuePanel } from "@/components/announcements/AnnouncementVerificationQueuePanel";
import { DepartmentAnnouncementAnalysisPanel } from "@/components/announcements/DepartmentAnnouncementAnalysisPanel";
import { DistrictAnnouncementAnalysisPanel } from "@/components/announcements/DistrictAnnouncementAnalysisPanel";
import { AnnouncementRiskAnalysisPanel } from "@/components/announcements/AnnouncementRiskAnalysisPanel";

import { AnnouncementService } from "@/services/announcementService";
import {
  AnnouncementItem,
  AnnouncementKpiSummary,
  AnnouncementDetailResponse,
  CategoryItem,
  AnnouncementRiskItem,
  AnnouncementAlertItem,
  DepartmentAnnouncementSummaryItem,
  DistrictAnnouncementSummaryItem,
  VerificationQueueData,
  AnnouncementCreateRequest,
  ProgressUpdateCreateRequest,
  EvidenceCreateRequest,
} from "@/types/announcement";
import {
  FALLBACK_ANNOUNCEMENT_SUMMARY,
  FALLBACK_ANNOUNCEMENT_LIST,
  FALLBACK_CATEGORIES,
  FALLBACK_RISKS,
  FALLBACK_ALERTS,
  FALLBACK_DEPARTMENTS_SUMMARY,
} from "@/config/fallbackAnnouncementData";

export default function AnnouncementsPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active view section tab
  const [activeSection, setActiveSection] = useState<
    "register" | "verification" | "risks" | "departments" | "districts"
  >("register");

  // Core Data
  const [summary, setSummary] = useState<AnnouncementKpiSummary>(
    FALLBACK_ANNOUNCEMENT_SUMMARY
  );
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(
    FALLBACK_ANNOUNCEMENT_LIST.announcements
  );
  const [categories, setCategories] = useState<CategoryItem[]>(FALLBACK_CATEGORIES);
  const [departmentsSummary, setDepartmentsSummary] = useState<
    DepartmentAnnouncementSummaryItem[]
  >(FALLBACK_DEPARTMENTS_SUMMARY);
  const [districtsSummary, setDistrictsSummary] = useState<
    DistrictAnnouncementSummaryItem[]
  >([]);
  const [risks, setRisks] = useState<AnnouncementRiskItem[]>(FALLBACK_RISKS);
  const [alerts, setAlerts] = useState<AnnouncementAlertItem[]>(FALLBACK_ALERTS);
  const [verificationQueue, setVerificationQueue] = useState<VerificationQueueData | null>(null);

  // Pagination & Filtering state
  const [total, setTotal] = useState(FALLBACK_ANNOUNCEMENT_LIST.total);
  const [filteredCount, setFilteredCount] = useState(FALLBACK_ANNOUNCEMENT_LIST.filtered);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedDepartment, setSelectedDepartment] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("ALL");
  const [selectedRisk, setSelectedRisk] = useState("ALL");
  const [activeKpiFilter, setActiveKpiFilter] = useState<{
    type: string;
    value: string;
  } | null>(null);

  // Modals state
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<AnnouncementDetailResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);

  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [targetAnnouncementForProgress, setTargetAnnouncementForProgress] = useState<AnnouncementItem | null>(null);
  const [progressLoading, setProgressLoading] = useState(false);

  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [targetAnnouncementForEvidence, setTargetAnnouncementForEvidence] = useState<AnnouncementItem | null>(null);
  const [evidenceLoading, setEvidenceLoading] = useState(false);

  // Auto-Sync Telemetry State & Continuous Automation
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  const [syncCountdown, setSyncCountdown] = useState(60);
  const [isAutoSyncing, setIsAutoSyncing] = useState(false);
  const [autoSyncNotification, setAutoSyncNotification] = useState<string | null>(null);
  const [lastAutoSyncTime, setLastAutoSyncTime] = useState<string | null>(null);

  // Initial load
  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const [
        sumRes,
        annRes,
        catRes,
        deptRes,
        distRes,
        rskRes,
        altRes,
        qRes,
        statusRes,
      ] = await Promise.all([
        AnnouncementService.getSummary(),
        AnnouncementService.getAnnouncements({
          status: selectedStatus,
          priority: selectedPriority,
          category: selectedCategory,
          department: selectedDepartment,
          risk: selectedRisk,
          search: searchQuery,
          page,
          page_size: pageSize,
        }),
        AnnouncementService.getCategories(),
        AnnouncementService.getDepartmentsSummary(),
        AnnouncementService.getDistrictsSummary(),
        AnnouncementService.getRisks(),
        AnnouncementService.getAlerts(),
        AnnouncementService.getVerificationQueue(),
        AnnouncementService.getAutoSyncStatus(),
      ]);

      if (sumRes.data) setSummary(sumRes.data);
      if (annRes.data) {
        setAnnouncements(annRes.data.announcements);
        setTotal(annRes.data.total);
        setFilteredCount(annRes.data.filtered);
        setTotalPages(annRes.data.total_pages);
      }
      if (catRes.data) setCategories(catRes.data);
      if (deptRes.data) setDepartmentsSummary(deptRes.data);
      if (distRes.data) setDistrictsSummary(distRes.data);
      if (rskRes.data) setRisks(rskRes.data);
      if (altRes.data) setAlerts(altRes.data);
      if (qRes.data) setVerificationQueue(qRes.data);
      if (statusRes.data?.last_sync) setLastAutoSyncTime(statusRes.data.last_sync);

      setIsFallback(sumRes.isFallback || annRes.isFallback);
    } catch (err: unknown) {
      setErrorMessage("Failed to connect to backend service. Using simulated fallback data.");
      setIsFallback(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    page,
    pageSize,
    searchQuery,
    selectedCategory,
    selectedStatus,
    selectedDepartment,
    selectedPriority,
    selectedRisk,
  ]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // KPI card click filter
  const handleKpiFilter = (type: string, value: string) => {
    if (type === "ALL") {
      setActiveKpiFilter(null);
      setSelectedStatus("ALL");
      setSelectedRisk("ALL");
      setSelectedPriority("ALL");
      setActiveSection("register");
      setPage(1);
    } else if (type === "status") {
      setActiveKpiFilter({ type, value });
      setSelectedStatus(value);
      setActiveSection("register");
      setPage(1);
    } else if (type === "risk") {
      setActiveKpiFilter({ type, value });
      setSelectedRisk(value);
      setActiveSection("register");
      setPage(1);
    } else if (type === "verification") {
      setActiveSection("verification");
    } else if (type === "deadlines") {
      setActiveSection("risks");
    }
  };

  // Select Announcement to open full detail modal
  const handleSelectAnnouncement = async (announcement: AnnouncementItem) => {
    setDetailLoading(true);
    setDetailModalOpen(true);
    try {
      const res = await AnnouncementService.getAnnouncementDetail(announcement.announcement_id);
      if (res.data) {
        setSelectedDetail(res.data);
      }
    } catch (err) {
      console.error("Failed to load details", err);
    } finally {
      setDetailLoading(false);
    }
  };

  // Ingest new announcement
  const handleCreateAnnouncement = async (formData: AnnouncementCreateRequest) => {
    setCreateLoading(true);
    try {
      const res = await AnnouncementService.createAnnouncement(formData);
      if (res.data) {
        await loadData();
      }
    } finally {
      setCreateLoading(false);
    }
  };

  // Progress update submit
  const handleProgressSubmit = async (
    announcementId: string,
    req: ProgressUpdateCreateRequest
  ) => {
    setProgressLoading(true);
    try {
      await AnnouncementService.addProgressUpdate(announcementId, req);
      await loadData();
      if (selectedDetail && selectedDetail.announcement.announcement_id === announcementId) {
        const detailRes = await AnnouncementService.getAnnouncementDetail(announcementId);
        if (detailRes.data) setSelectedDetail(detailRes.data);
      }
    } finally {
      setProgressLoading(false);
    }
  };

  // Evidence attach submit
  const handleEvidenceSubmit = async (
    announcementId: string,
    req: EvidenceCreateRequest
  ) => {
    setEvidenceLoading(true);
    try {
      await AnnouncementService.addEvidence(announcementId, req);
      await loadData();
      if (selectedDetail && selectedDetail.announcement.announcement_id === announcementId) {
        const detailRes = await AnnouncementService.getAnnouncementDetail(announcementId);
        if (detailRes.data) setSelectedDetail(detailRes.data);
      }
    } finally {
      setEvidenceLoading(false);
    }
  };

  // Verification actions from queue
  const handleVerifySource = async (
    announcementId: string,
    status: "VERIFIED" | "REJECTED",
    notes: string
  ) => {
    await AnnouncementService.performVerification(announcementId, {
      verification_type: "SOURCE",
      status,
      verification_notes: notes,
    });
    await loadData();
  };

  const handleVerifyCompletion = async (
    announcementId: string,
    status: "VERIFIED" | "REJECTED",
    notes: string
  ) => {
    await AnnouncementService.performVerification(announcementId, {
      verification_type: "COMPLETION",
      status,
      verification_notes: notes,
    });
    await loadData();
  };

  const handleVerifyEvidence = async (
    announcementId: string,
    evidenceId: string,
    status: "VERIFIED" | "REJECTED",
    notes: string
  ) => {
    await AnnouncementService.performVerification(announcementId, {
      verification_type: "EVIDENCE",
      target_id: evidenceId,
      status,
      verification_notes: notes,
    });
    await loadData();
  };

  const handleExportCsv = () => {
    const url = AnnouncementService.getExportCsvUrl({
      status: selectedStatus,
      priority: selectedPriority,
      department: selectedDepartment,
      search: searchQuery,
    });
    window.open(url, "_blank");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setSelectedStatus("ALL");
    setSelectedDepartment("ALL");
    setSelectedPriority("ALL");
    setSelectedRisk("ALL");
    setActiveKpiFilter(null);
    setPage(1);
  };

  const handleAutoSync = useCallback(
    async (silent = false) => {
      if (!silent) setIsAutoSyncing(true);
      try {
        const res = await AnnouncementService.autoSyncNewAnnouncements();
        if (res.data) {
          setLastAutoSyncTime(res.data.last_sync);
          setSyncCountdown(60);
          if (res.data.new_announcements_count > 0) {
            setAutoSyncNotification(
              `✨ स्वतः लाइव सीएमओ संकलन संपन्न: ${res.data.new_announcements_count} नई घोषणाएं सीधे कैबिनेट एवं प्रेस रिलीज से स्वतः दर्ज की गईं!`
            );
          } else if (!silent) {
            setAutoSyncNotification(
              `✅ लाइव सीएमओ ऑटो-सिंक: सभी 38 जिलों व 44 विभागों की घोषणाएं अद्यतन हैं। कुल ${res.data.total_announcements} घोषणाएं सक्रिय रूप से ट्रैक की जा रही हैं।`
            );
          }
          await loadData();
        }
      } catch (err) {
        console.error("Auto-sync error", err);
        if (!silent) setAutoSyncNotification("ऑटो-सिंक प्रयास पूर्ण हुआ।");
      } finally {
        setIsAutoSyncing(false);
      }
    },
    [loadData]
  );

  // Initial automated background sweep on mount
  useEffect(() => {
    handleAutoSync(true);
  }, [handleAutoSync]);

  // Continuous automated background polling (Every 60s)
  useEffect(() => {
    if (!autoSyncEnabled) return;
    const interval = setInterval(() => {
      setSyncCountdown((prev) => {
        if (prev <= 1) {
          handleAutoSync(true);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [autoSyncEnabled, handleAutoSync]);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16 relative overflow-hidden">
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

      {/* Top Breadcrumb & Metadata Header */}
      <div className="bg-white border-b border-slate-200 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 font-medium">
                <Link href="/" className="hover:text-navy transition-colors">
                  Watchtower Overview
                </Link>
                <ChevronRight className="w-3 h-3 text-slate-400" />
                <span className="text-slate-900 font-semibold">
                  CM Announcements
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0A1D37] text-white shadow-2xs">
                  Module 3
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                  <span>CM Announcements</span>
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
                Full-lifecycle tracking of Chief Minister public declarations, Vikas Samiksha commitments, Cabinet directives, departmental accountability, and verified completion audits.
              </p>
            </div>

            {/* Quick Actions */}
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
                <span>{autoSyncEnabled ? "स्वतः संकलन: चालू" : "स्वतः संकलन: बंद"}</span>
              </button>

              {/* Force Immediate Sync Button */}
              <button
                type="button"
                onClick={() => handleAutoSync(false)}
                disabled={isAutoSyncing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 rounded-lg transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                title="Scan live Bihar Government press releases & cabinet decisions immediately"
              >
                <Sparkles
                  className={`w-4 h-4 text-emerald-200 ${isAutoSyncing ? "animate-spin" : ""}`}
                />
                <span>{isAutoSyncing ? "स्कैन जारी..." : "⚡ त्वरित लाइव सिंक"}</span>
              </button>

              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-navy rounded-lg hover:bg-slate-800 transition-colors shadow-xs"
              >
                <PlusCircle className="w-4 h-4 text-saffron" />
                <span>Ingest Directive</span>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs disabled:opacity-50"
                title="Refresh Live Data"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-slate-500 ${refreshing ? "animate-spin text-navy" : ""}`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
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
                🔴 स्वचालित लाइव डेटा संकलन सक्रिय (Autonomous Ingestion Active)
              </span>
            </div>

            {/* Countdown Badge */}
            {autoSyncEnabled && (
              <div className="flex items-center gap-1.5 bg-slate-900 text-amber-300 px-2 py-0.5 rounded text-[10.5px] font-mono border border-slate-700">
                <Clock className="w-3 h-3 text-amber-400 animate-spin" />
                <span>अगला स्वतः सिंक: {syncCountdown}s</span>
              </div>
            )}

            <span>•</span>
            <div className="flex items-center gap-1.5">
              <span>निगरानी स्रोत:</span>
              <span className="font-semibold text-slate-800">
                कैबिनेट सचिवालय • IPRD बिहार • 44 विभाग • क्षेत्रीय प्रेस डेस्क
              </span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <span>डाटा मोड:</span>
              <span className="font-mono text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded text-[10px] font-bold">
                24x7 REAL-TIME CONTINUOUS FEED
              </span>
            </div>
            {lastAutoSyncTime && (
              <>
                <span>•</span>
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    अंतिम सफल सिंक:{" "}
                    {isNaN(Date.parse(lastAutoSyncTime))
                      ? lastAutoSyncTime
                      : new Date(lastAutoSyncTime).toLocaleTimeString("hi-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Auto-Sync Notification Toast/Banner */}
        {autoSyncNotification && (
          <div className="mb-4 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-300 rounded-xl flex items-center justify-between text-xs text-emerald-950 shadow-xs animate-in fade-in duration-300">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-semibold">{autoSyncNotification}</span>
            </div>
            <button
              onClick={() => setAutoSyncNotification(null)}
              className="text-emerald-700 hover:text-emerald-900 font-bold px-2 py-0.5 rounded text-xs"
            >
              ✕
            </button>
          </div>
        )}

        {/* Official Live CMO Telemetry Banner */}
        {!isFallback && (
          <div className="mb-6 p-4 rounded-xl border border-emerald-300 bg-gradient-to-r from-emerald-50/90 via-teal-50/50 to-white text-xs text-emerald-950 flex items-start justify-between shadow-xs">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 mt-0.5 shrink-0 shadow-2xs">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-emerald-950 text-sm">
                    ✅ OFFICIAL LIVE CMO TELEMETRY: Ingesting active Chief Minister declarations & Cabinet decisions
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-600 text-white animate-pulse">
                    AUTOMATIC
                  </span>
                </div>
                <p className="mt-1 text-slate-700 leading-relaxed text-xs">
                  माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं मंत्रिमंडल सचिवालय द्वारा घोषित विकास संकल्प, विकास समीक्षा निर्देश व कैबिनेट स्वीकृतियां सीधे लाइव इंजन द्वारा संकलित की जा रही हैं। किसी भी नई घोषणा के होते ही वह स्वतः यहाँ रजिस्टर में दर्ज होकर विभागीय समीक्षा हेतु सक्रिय हो जाती है।
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Demo Data Disclaimer Banner when offline */}
        {isFallback && (
          <DemoDataDisclaimer
            isOfflineFallback={isFallback}
            errorMessage={errorMessage}
            className="mb-6"
          />
        )}

        {/* 8 Executive KPI Cards */}
        <AnnouncementKpiCards
          summary={summary}
          activeFilter={activeKpiFilter}
          onSelectFilter={handleKpiFilter}
        />

        {/* Section Navigation Tabs */}
        <div className="flex items-center gap-1 border-b border-slate-200 mb-6 overflow-x-auto pb-px">
          <button
            onClick={() => setActiveSection("register")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "register"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Commitment Register</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-700">
              {filteredCount}
            </span>
          </button>

          <button
            onClick={() => setActiveSection("verification")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "verification"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Verification Queue</span>
            {verificationQueue && verificationQueue.total_pending_verifications > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
                {verificationQueue.total_pending_verifications}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSection("risks")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "risks"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            <span>Risk Engine & Bottlenecks</span>
            {risks.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-100 text-rose-800 font-bold">
                {risks.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSection("departments")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "departments"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <Building className="w-3.5 h-3.5 text-blue-600" />
            <span>Department Accountability</span>
          </button>

          <button
            onClick={() => setActiveSection("districts")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "districts"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-saffron" />
            <span>District Deployment (38 Districts)</span>
          </button>
        </div>

        {/* Section Views */}
        {activeSection === "register" && (
          <AnnouncementRegisterTable
            announcements={announcements}
            categories={categories}
            departments={departmentsSummary}
            total={total}
            filtered={filteredCount}
            page={page}
            pageSize={pageSize}
            totalPages={totalPages}
            isLoading={loading}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedStatus={selectedStatus}
            selectedDepartment={selectedDepartment}
            selectedPriority={selectedPriority}
            selectedRisk={selectedRisk}
            onSearchChange={(q) => {
              setSearchQuery(q);
              setPage(1);
            }}
            onCategoryChange={(cat) => {
              setSelectedCategory(cat);
              setPage(1);
            }}
            onStatusChange={(st) => {
              setSelectedStatus(st);
              setPage(1);
            }}
            onDepartmentChange={(dept) => {
              setSelectedDepartment(dept);
              setPage(1);
            }}
            onPriorityChange={(prio) => {
              setSelectedPriority(prio);
              setPage(1);
            }}
            onRiskChange={(rsk) => {
              setSelectedRisk(rsk);
              setPage(1);
            }}
            onPageChange={(p) => setPage(p)}
            onSelectAnnouncement={handleSelectAnnouncement}
            onOpenProgressModal={(a) => {
              setTargetAnnouncementForProgress(a);
              setProgressModalOpen(true);
            }}
            onOpenEvidenceModal={(a) => {
              setTargetAnnouncementForEvidence(a);
              setEvidenceModalOpen(true);
            }}
            onExportCsv={handleExportCsv}
            onResetFilters={handleResetFilters}
          />
        )}

        {activeSection === "verification" && (
          <AnnouncementVerificationQueuePanel
            queue={verificationQueue}
            isLoading={loading}
            onVerifySource={handleVerifySource}
            onVerifyCompletion={handleVerifyCompletion}
            onVerifyEvidence={handleVerifyEvidence}
            onSelectAnnouncement={handleSelectAnnouncement}
          />
        )}

        {activeSection === "risks" && (
          <AnnouncementRiskAnalysisPanel
            risks={risks}
            alerts={alerts}
            onSelectAnnouncementId={(id) => {
              const match = announcements.find((a) => a.announcement_id === id);
              if (match) handleSelectAnnouncement(match);
            }}
          />
        )}

        {activeSection === "departments" && (
          <DepartmentAnnouncementAnalysisPanel
            departments={departmentsSummary}
            onSelectDepartment={(code) => {
              setSelectedDepartment(code);
              setActiveSection("register");
              setPage(1);
            }}
          />
        )}

        {activeSection === "districts" && (
          <DistrictAnnouncementAnalysisPanel
            districts={districtsSummary}
            onSelectDistrict={(distName) => {
              setSearchQuery(distName);
              setActiveSection("register");
              setPage(1);
            }}
          />
        )}
      </div>

      {/* Detail Modal */}
      <AnnouncementDetailModal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        detail={selectedDetail}
        isLoading={detailLoading}
        onOpenProgressModal={(a) => {
          setTargetAnnouncementForProgress(a);
          setProgressModalOpen(true);
        }}
        onOpenEvidenceModal={(a) => {
          setTargetAnnouncementForEvidence(a);
          setEvidenceModalOpen(true);
        }}
      />

      {/* Ingest Announcement Modal */}
      <AnnouncementCreateModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        categories={categories}
        onSubmit={handleCreateAnnouncement}
        isLoading={createLoading}
      />

      {/* Progress Milestone Modal */}
      <AnnouncementProgressUpdateModal
        isOpen={progressModalOpen}
        onClose={() => setProgressModalOpen(false)}
        announcement={targetAnnouncementForProgress}
        onSubmit={handleProgressSubmit}
        isLoading={progressLoading}
      />

      {/* Evidence Modal */}
      <AnnouncementEvidenceModal
        isOpen={evidenceModalOpen}
        onClose={() => setEvidenceModalOpen(false)}
        announcement={targetAnnouncementForEvidence}
        onSubmit={handleEvidenceSubmit}
        isLoading={evidenceLoading}
      />
    </div>
  );
}
