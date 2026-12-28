"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  MapPin,
  RefreshCw,
  Download,
  Filter,
  Navigation,
  Layers,
  HardHat,
  ArrowLeftRight,
  ShieldAlert,
  ChevronRight,
  Eye,
  Info,
} from "lucide-react";

import { DemoDataDisclaimer } from "@/components/shared/DemoDataDisclaimer";

// Phase 5 District & Divisional Intelligence Components
import { DistrictOverviewKpiCards } from "@/components/districts/DistrictOverviewKpiCards";
import { BiharDistrictMap } from "@/components/districts/BiharDistrictMap";
import { DivisionOverviewPanel } from "@/components/districts/DivisionOverviewPanel";
import { DistrictDirectoryTable } from "@/components/districts/DistrictDirectoryTable";
import { DistrictProfileModal } from "@/components/districts/DistrictProfileModal";
import { DistrictComparisonPanel } from "@/components/districts/DistrictComparisonPanel";
import { DivisionComparisonPanel } from "@/components/districts/DivisionComparisonPanel";
import { DistrictProjectRegister } from "@/components/districts/DistrictProjectRegister";
import { DistrictAlertsAndInsightsPanel } from "@/components/districts/DistrictAlertsAndInsightsPanel";

import { DistrictIntelligenceService } from "@/services/districtIntelligenceService";
import {
  DistrictKpiSummary,
  DivisionDetail,
  DistrictOverviewItem,
  DistrictProfileResponse,
  DistrictProjectItem,
  DistrictAlertItem,
  DistrictInsightItem,
} from "@/types/districtIntelligence";
import {
  FALLBACK_DISTRICT_SUMMARY,
  FALLBACK_DIVISIONS,
  FALLBACK_DISTRICTS,
  FALLBACK_DISTRICT_LIST,
  FALLBACK_PROJECTS,
  FALLBACK_ALERTS,
  FALLBACK_INSIGHTS,
} from "@/config/fallbackDistrictIntelligenceData";

export default function DistrictsPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active section tab
  const [activeSection, setActiveSection] = useState<
    "map" | "directory" | "divisions" | "projects" | "compare_districts" | "compare_divisions" | "alerts"
  >("map");

  // Core Data
  const [summary, setSummary] = useState<DistrictKpiSummary>(FALLBACK_DISTRICT_SUMMARY);
  const [divisions, setDivisions] = useState<DivisionDetail[]>(FALLBACK_DIVISIONS);
  const [districts, setDistricts] = useState<DistrictOverviewItem[]>(FALLBACK_DISTRICTS);
  const [projects, setProjects] = useState<DistrictProjectItem[]>(FALLBACK_PROJECTS);
  const [alerts, setAlerts] = useState<DistrictAlertItem[]>(FALLBACK_ALERTS);
  const [insights, setInsights] = useState<DistrictInsightItem[]>(FALLBACK_INSIGHTS);

  // Pagination & Filter state
  const [totalDistricts, setTotalDistricts] = useState(FALLBACK_DISTRICT_LIST.total);
  const [filteredCount, setFilteredCount] = useState(FALLBACK_DISTRICT_LIST.filtered);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(FALLBACK_DISTRICT_LIST.total_pages);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [activeKpiFilter, setActiveKpiFilter] = useState<{ type: string; value: string } | null>(null);

  // Map & Inspector Selection
  const [selectedDistrictForMap, setSelectedDistrictForMap] = useState<DistrictOverviewItem | null>(
    FALLBACK_DISTRICTS[0]
  );

  // Full District Profile Modal
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [districtProfile, setDistrictProfile] = useState<DistrictProfileResponse | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Load Data
  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const [
        sumRes,
        divRes,
        dstRes,
        prjRes,
        altRes,
        insRes,
      ] = await Promise.all([
        DistrictIntelligenceService.getSummary(),
        DistrictIntelligenceService.getDivisions(),
        DistrictIntelligenceService.getDistricts({
          division: selectedDivision,
          status: selectedStatus,
          search: searchQuery,
          page,
          page_size: pageSize,
        }),
        DistrictIntelligenceService.getProjects({ page_size: 20 }),
        DistrictIntelligenceService.getAlerts(),
        DistrictIntelligenceService.getInsights(),
      ]);

      if (sumRes.data) setSummary(sumRes.data);
      if (divRes.data) setDivisions(divRes.data);
      if (dstRes.data) {
        setDistricts(dstRes.data.districts);
        setTotalDistricts(dstRes.data.total);
        setFilteredCount(dstRes.data.filtered);
        setTotalPages(dstRes.data.total_pages);
        if (dstRes.data.districts.length > 0 && !selectedDistrictForMap) {
          setSelectedDistrictForMap(dstRes.data.districts[0]);
        }
      }
      if (prjRes.data) setProjects(prjRes.data.projects);
      if (altRes.data) setAlerts(altRes.data);
      if (insRes.data) setInsights(insRes.data);

      setIsFallback(sumRes.isFallback || dstRes.isFallback);
    } catch (err: unknown) {
      setErrorMessage("Failed to connect to backend service. Using simulated fallback data.");
      setIsFallback(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDivision, selectedStatus, searchQuery, page, pageSize, selectedDistrictForMap]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // KPI card filter
  const handleKpiFilter = (type: string, value: string) => {
    if (type === "ALL") {
      setActiveKpiFilter(null);
      setSelectedDivision("ALL");
      setSelectedStatus("ALL");
      setActiveSection("directory");
      setPage(1);
    } else if (type === "status") {
      setActiveKpiFilter({ type, value });
      setSelectedStatus(value);
      setActiveSection("directory");
      setPage(1);
    } else if (type === "view") {
      if (value === "divisions") setActiveSection("divisions");
      else if (value === "projects") setActiveSection("projects");
      else if (value === "grievances") setActiveSection("directory");
    } else if (type === "alerts") {
      setActiveSection("alerts");
    } else if (type === "commitments") {
      setActiveSection("directory");
    }
  };

  // Open single district profile
  const handleOpenProfile = async (district: DistrictOverviewItem) => {
    setProfileLoading(true);
    setProfileModalOpen(true);
    try {
      const res = await DistrictIntelligenceService.getDistrictProfile(district.code);
      if (res.data) {
        setDistrictProfile(res.data);
      }
    } catch (err) {
      console.error("Failed to load profile", err);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleExportCsv = () => {
    const url = DistrictIntelligenceService.getExportCsvUrl(selectedDivision, selectedStatus);
    window.open(url, "_blank");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedDivision("ALL");
    setSelectedStatus("ALL");
    setActiveKpiFilter(null);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      {/* Top Header & Breadcrumbs */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 font-medium">
                <Link href="/" className="hover:text-navy transition-colors">
                  Watchtower Overview
                </Link>
                <ChevronRight className="w-3 h-3 text-slate-400" />
                <span className="text-slate-900 font-semibold">
                  District Performance
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy text-white">
                  38 Districts
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                <span>District Performance</span>
                <span className="text-xs font-bold text-saffron px-2.5 py-1 rounded-md bg-slate-900 font-mono">
                  BIHAR (38 DISTRICTS)
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
                Sub-state governance intelligence, spatial telemetry, public works portfolio, and citizen service delivery monitoring across all 38 districts and 9 administrative divisions of Bihar.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export CSV</span>
              </button>

              <button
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

          {/* Subheader Metadata Badges */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Telemetry:</span>
              <span className="font-semibold text-slate-800">
                Live State Monitoring Feed (Synced {summary.last_synced.split("T")[0]})
              </span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <span>Jurisdiction:</span>
              <span className="font-semibold text-slate-800">
                9 Divisions • 38 District Collectorates
              </span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <span>Data Mode:</span>
              <span className="font-mono text-saffron bg-slate-900 px-1.5 py-0.2 rounded text-[10px] font-bold">
                DEMO DATA / PROVISIONAL
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Offline Disclaimer Banner */}
        <DemoDataDisclaimer
          isOfflineFallback={isFallback}
          errorMessage={errorMessage}
          className="mb-6"
        />

        {/* 8 Executive KPI Cards */}
        <DistrictOverviewKpiCards
          summary={summary}
          activeFilter={activeKpiFilter}
          onSelectFilter={handleKpiFilter}
        />

        {/* Section Navigation Tabs */}
        <div className="flex items-center gap-1 border-b border-slate-200 mb-6 overflow-x-auto pb-px">
          <button
            onClick={() => setActiveSection("map")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "map"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <Navigation className="w-3.5 h-3.5 text-navy" />
            <span>Geographic Map & Telemetry</span>
          </button>

          <button
            onClick={() => setActiveSection("directory")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "directory"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-saffron" />
            <span>38 Districts Directory</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-700">
              {filteredCount}
            </span>
          </button>

          <button
            onClick={() => setActiveSection("divisions")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "divisions"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-blue-600" />
            <span>9 Administrative Divisions</span>
          </button>

          <button
            onClick={() => setActiveSection("projects")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "projects"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <HardHat className="w-3.5 h-3.5 text-amber-600" />
            <span>Public Works Portfolio</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-700">
              {projects.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSection("compare_districts")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "compare_districts"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-purple-600" />
            <span>District Comparison Matrix</span>
          </button>

          <button
            onClick={() => setActiveSection("compare_divisions")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "compare_divisions"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-indigo-600" />
            <span>Divisional Comparison</span>
          </button>

          <button
            onClick={() => setActiveSection("alerts")}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
              activeSection === "alerts"
                ? "border-navy text-navy bg-white rounded-t-lg"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 rounded-t-lg"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            <span>Alerts & Insights</span>
            {alerts.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-100 text-rose-800 font-bold">
                {alerts.length}
              </span>
            )}
          </button>
        </div>

        {/* Section Views */}
        {activeSection === "map" && (
          <BiharDistrictMap
            districts={districts}
            selectedDistrict={selectedDistrictForMap}
            onSelectDistrict={(d) => setSelectedDistrictForMap(d)}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {activeSection === "directory" && (
          <DistrictDirectoryTable
            districts={districts}
            total={totalDistricts}
            filtered={filteredCount}
            page={page}
            pageSize={pageSize}
            totalPages={totalPages}
            isLoading={loading}
            searchQuery={searchQuery}
            selectedDivision={selectedDivision}
            selectedStatus={selectedStatus}
            onSearchChange={(q) => {
              setSearchQuery(q);
              setPage(1);
            }}
            onDivisionChange={(div) => {
              setSelectedDivision(div);
              setPage(1);
            }}
            onStatusChange={(st) => {
              setSelectedStatus(st);
              setPage(1);
            }}
            onPageChange={(p) => setPage(p)}
            onSelectDistrict={handleOpenProfile}
            onExportCsv={handleExportCsv}
            onResetFilters={handleResetFilters}
          />
        )}

        {activeSection === "divisions" && (
          <DivisionOverviewPanel
            divisions={divisions}
            onSelectDivision={(divName) => {
              setSelectedDivision(divName);
              setActiveSection("directory");
              setPage(1);
            }}
          />
        )}

        {activeSection === "projects" && (
          <DistrictProjectRegister
            projects={projects}
            onSelectProject={(p) => {
              const match = districts.find((d) => d.code === p.district_code);
              if (match) handleOpenProfile(match);
            }}
          />
        )}

        {activeSection === "compare_districts" && (
          <DistrictComparisonPanel
            districts={districts}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {activeSection === "compare_divisions" && (
          <DivisionComparisonPanel
            divisions={divisions}
            onSelectDivision={(divName) => {
              setSelectedDivision(divName);
              setActiveSection("directory");
              setPage(1);
            }}
          />
        )}

        {activeSection === "alerts" && (
          <DistrictAlertsAndInsightsPanel
            alerts={alerts}
            insights={insights}
            onSelectDistrict={(code) => {
              const match = districts.find((d) => d.code === code);
              if (match) handleOpenProfile(match);
            }}
          />
        )}
      </div>

      {/* District Profile Modal */}
      <DistrictProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        profile={districtProfile}
        isLoading={profileLoading}
      />
    </div>
  );
}
