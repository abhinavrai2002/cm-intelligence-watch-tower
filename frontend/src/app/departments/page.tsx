"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  Layers,
  Sliders,
  MapPin,
  Scale,
  GitMerge,
  AlertTriangle,
  FileText,
  RefreshCw,
  Clock,
  Download,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DemoDataDisclaimer } from "@/components/shared/DemoDataDisclaimer";
import { DepartmentOverviewKpiCards } from "@/components/departments/DepartmentOverviewKpiCards";
import { DepartmentDirectoryTable } from "@/components/departments/DepartmentDirectoryTable";
import { DepartmentProfileModal } from "@/components/departments/DepartmentProfileModal";
import { DepartmentComparisonPanel } from "@/components/departments/DepartmentComparisonPanel";
import { DepartmentSchemeRegister } from "@/components/departments/DepartmentSchemeRegister";
import { DepartmentIndicatorPanel } from "@/components/departments/DepartmentIndicatorPanel";
import { DepartmentDistrictExecutionMatrix } from "@/components/departments/DepartmentDistrictExecutionMatrix";
import { DepartmentBottleneckAndDependencyPanel } from "@/components/departments/DepartmentBottleneckAndDependencyPanel";
import { DepartmentAlertsAndInsightsPanel } from "@/components/departments/DepartmentAlertsAndInsightsPanel";
import { DepartmentReportingPanel } from "@/components/departments/DepartmentReportingPanel";

import { DepartmentIntelligenceService } from "@/services/departmentIntelligenceService";
import {
  DepartmentKpiSummary,
  DepartmentOverviewItem,
} from "@/types/departmentIntelligence";

export default function DepartmentIntelligencePage() {
  const [summary, setSummary] = useState<DepartmentKpiSummary | null>(null);
  const [departments, setDepartments] = useState<DepartmentOverviewItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [filteredCount, setFilteredCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const pageSize = 12;

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [selectedDeptForModal, setSelectedDeptForModal] = useState<DepartmentOverviewItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<string>("directory");
  const [loading, setLoading] = useState<boolean>(true);
  const [isFallback, setIsFallback] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const [sumRes, deptRes] = await Promise.all([
        DepartmentIntelligenceService.getSummary(),
        DepartmentIntelligenceService.getDepartments({
          category: selectedCategory !== "ALL" ? selectedCategory : undefined,
          status: selectedStatus !== "ALL" ? selectedStatus : undefined,
          search: searchQuery || undefined,
          page: currentPage,
          page_size: pageSize,
        }),
      ]);

      if (sumRes.data) setSummary(sumRes.data);
      if (deptRes.data) {
        setDepartments(deptRes.data.departments);
        setTotalCount(deptRes.data.total);
        setFilteredCount(deptRes.data.filtered);
        setTotalPages(deptRes.data.total_pages);
      }

      setIsFallback(sumRes.isFallback || deptRes.isFallback);
      if (sumRes.error || deptRes.error) {
        setErrorMessage(sumRes.error || deptRes.error);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Error fetching departmental data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCategory, selectedStatus, searchQuery, currentPage]);

  const handleOpenModal = (dept: DepartmentOverviewItem) => {
    setSelectedDeptForModal(dept);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDeptForModal(null);
  };

  const handleExportCsv = () => {
    window.open(DepartmentIntelligenceService.getCsvExportUrl(), "_blank");
  };

  const navigationTabs = [
    { id: "directory", label: "Department Directory", icon: Building2 },
    { id: "schemes", label: "Schemes Portfolio", icon: Layers },
    { id: "indicators", label: "Indicators & Targets", icon: Sliders },
    { id: "districts", label: "District Execution", icon: MapPin },
    { id: "comparison", label: "Department Comparison", icon: Scale },
    { id: "bottlenecks", label: "Bottlenecks & Clearances", icon: GitMerge },
    { id: "alerts", label: "Alerts & Insights", icon: AlertTriangle },
    { id: "reports", label: "Reports Center", icon: FileText },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded">
              44 Departments • Bihar Watchtower
            </span>
            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Data Freshness: 2026-Q1 Real-time Synced</span>
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-primary" />
            <span>Department Performance</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 max-w-3xl">
            Centralized policy intelligence, performance grading, scheme saturation, public works execution,
            and interdepartmental dependency tracking across all administrative departments of Bihar.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={() => fetchData()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card hover:bg-muted text-foreground transition-colors shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Demo Data Disclaimer */}
      <DemoDataDisclaimer
        isOfflineFallback={isFallback}
        errorMessage={errorMessage}
      />

      {/* 8 Executive Departmental KPIs */}
      <DepartmentOverviewKpiCards
        summary={summary}
        selectedStatus={selectedStatus}
        onSelectStatus={(status) => {
          setSelectedStatus(status);
          setCurrentPage(1);
          if (activeTab !== "directory") setActiveTab("directory");
        }}
        loading={loading}
      />

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-border/80 flex items-center gap-1 overflow-x-auto bg-card p-1 rounded-xl border no-scrollbar">
        {navigationTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {activeTab === "directory" && (
        <DepartmentDirectoryTable
          departments={departments}
          totalCount={totalCount}
          filteredCount={filteredCount}
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setCurrentPage(1);
          }}
          selectedStatus={selectedStatus}
          onSelectStatus={(st) => {
            setSelectedStatus(st);
            setCurrentPage(1);
          }}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            setCurrentPage(1);
          }}
          onSelectDepartment={handleOpenModal}
          onExportCsv={handleExportCsv}
          loading={loading}
        />
      )}

      {activeTab === "schemes" && <DepartmentSchemeRegister />}

      {activeTab === "indicators" && <DepartmentIndicatorPanel />}

      {activeTab === "districts" && (
        <DepartmentDistrictExecutionMatrix departments={departments} />
      )}

      {activeTab === "comparison" && (
        <DepartmentComparisonPanel availableDepartments={departments} />
      )}

      {activeTab === "bottlenecks" && <DepartmentBottleneckAndDependencyPanel />}

      {activeTab === "alerts" && <DepartmentAlertsAndInsightsPanel />}

      {activeTab === "reports" && (
        <DepartmentReportingPanel departments={departments} />
      )}

      {/* 8-Tab Department Profile Modal */}
      <DepartmentProfileModal
        department={selectedDeptForModal}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}
