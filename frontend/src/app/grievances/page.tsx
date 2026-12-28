"use client";

import React, { useEffect, useState } from "react";
import {
  MessageSquareWarning,
  Clock,
  Layers,
  MapPin,
  Building2,
  ShieldCheck,
  RotateCcw,
  FileCheck2,
  FileText,
  RefreshCw,
  Download,
  Plus,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DemoDataDisclaimer } from "@/components/shared/DemoDataDisclaimer";
import { GrievanceOverviewKpiCards } from "@/components/grievances/GrievanceOverviewKpiCards";
import { GrievanceChartsSection } from "@/components/grievances/GrievanceChartsSection";
import { GrievanceRegisterTable } from "@/components/grievances/GrievanceRegisterTable";
import { GrievanceDetailModal } from "@/components/grievances/GrievanceDetailModal";
import { GrievanceRegistrationModal } from "@/components/grievances/GrievanceRegistrationModal";
import { DistrictGrievancePanel } from "@/components/grievances/DistrictGrievancePanel";
import { DepartmentGrievancePanel } from "@/components/grievances/DepartmentGrievancePanel";
import { SlaEscalationMonitoringPanel } from "@/components/grievances/SlaEscalationMonitoringPanel";
import { RecurringIssuesPanel } from "@/components/grievances/RecurringIssuesPanel";
import { ResolutionVerificationPanel } from "@/components/grievances/ResolutionVerificationPanel";
import { GrievanceReportingPanel } from "@/components/grievances/GrievanceReportingPanel";

import { GrievanceIntelligenceService } from "@/services/grievanceIntelligenceService";
import {
  GrievanceOverviewKpis,
  GrievanceRecordItem,
  GrievanceCategoryItem,
  DistrictGrievanceItem,
  DepartmentGrievanceItem,
  GrievanceEscalationItem,
  GrievanceRecurringClusterItem,
  GrievanceAlertItem,
  SlaMonitoringResponse,
  GrievanceDetailResponse,
} from "@/types/grievanceIntelligence";

export default function GrievancesPage() {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [loading, setLoading] = useState<boolean>(true);
  const [isFallback, setIsFallback] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Data states
  const [kpis, setKpis] = useState<GrievanceOverviewKpis | null>(null);
  const [grievances, setGrievances] = useState<GrievanceRecordItem[]>([]);
  const [totalGrievances, setTotalGrievances] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  const [categories, setCategories] = useState<GrievanceCategoryItem[]>([]);
  const [districts, setDistricts] = useState<DistrictGrievanceItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentGrievanceItem[]>([]);
  const [slaData, setSlaData] = useState<SlaMonitoringResponse | null>(null);
  const [escalations, setEscalations] = useState<GrievanceEscalationItem[]>([]);
  const [clusters, setClusters] = useState<GrievanceRecurringClusterItem[]>([]);
  const [alerts, setAlerts] = useState<GrievanceAlertItem[]>([]);

  // Filter states
  const [tableFilters, setTableFilters] = useState<{
    category?: string;
    district?: string;
    department?: string;
    priority?: string;
    status?: string;
    sla_status?: string;
    search?: string;
  }>({});
  const [selectedKpiStatus, setSelectedKpiStatus] = useState<string>("ALL");

  // Modal states
  const [selectedGrievance, setSelectedGrievance] = useState<GrievanceRecordItem | null>(null);
  const [grievanceDetail, setGrievanceDetail] = useState<GrievanceDetailResponse | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState<boolean>(false);

  // Fetch summary and ancillary data once
  const fetchGlobalData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const [
        kpiRes,
        catRes,
        distRes,
        deptRes,
        slaRes,
        escRes,
        recRes,
        altRes,
      ] = await Promise.all([
        GrievanceIntelligenceService.getOverviewKpis(),
        GrievanceIntelligenceService.getCategories(),
        GrievanceIntelligenceService.getDistricts(),
        GrievanceIntelligenceService.getDepartments(),
        GrievanceIntelligenceService.getSlaMonitoring(),
        GrievanceIntelligenceService.getEscalations(),
        GrievanceIntelligenceService.getRecurringIssues(),
        GrievanceIntelligenceService.getAlerts(),
      ]);

      if (kpiRes.data) setKpis(kpiRes.data);
      if (catRes.data) setCategories(catRes.data);
      if (distRes.data) setDistricts(distRes.data);
      if (deptRes.data) setDepartments(deptRes.data);
      if (slaRes.data) setSlaData(slaRes.data);
      if (escRes.data) setEscalations(escRes.data);
      if (recRes.data) setClusters(recRes.data);
      if (altRes.data) setAlerts(altRes.data);

      setIsFallback(kpiRes.isFallback || distRes.isFallback);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to load grievance intelligence data");
    } finally {
      setLoading(false);
    }
  };

  // Fetch grievances list with pagination and filters
  const fetchGrievances = async () => {
    try {
      const res = await GrievanceIntelligenceService.getGrievances({
        page: currentPage,
        page_size: pageSize,
        category: tableFilters.category,
        district: tableFilters.district,
        department: tableFilters.department,
        priority: tableFilters.priority,
        status: tableFilters.status !== "ALL" ? tableFilters.status : undefined,
        sla_status: tableFilters.sla_status,
        search: tableFilters.search,
      });

      if (res.data) {
        setGrievances(res.data.grievances);
        setTotalGrievances(res.data.total);
      }
    } catch (err) {
      console.error("Error fetching grievances:", err);
    }
  };

  useEffect(() => {
    fetchGlobalData();
  }, []);

  useEffect(() => {
    fetchGrievances();
  }, [currentPage, tableFilters]);

  // Handle KPI card click filter
  const handleSelectKpiStatus = (status: string) => {
    setSelectedKpiStatus(status);
    if (status === "OVERDUE") {
      setTableFilters((prev) => ({ ...prev, sla_status: "BREACHED", status: undefined }));
    } else {
      setTableFilters((prev) => ({
        ...prev,
        status: status !== "ALL" ? status : undefined,
        sla_status: undefined,
      }));
    }
    setCurrentPage(1);
    if (activeTab === "overview") {
      setActiveTab("register");
    }
  };

  // Open detail modal
  const handleOpenDetailModal = async (grv: GrievanceRecordItem) => {
    setSelectedGrievance(grv);
    setIsDetailModalOpen(true);
    const detailRes = await GrievanceIntelligenceService.getGrievanceDetail(grv.grievance_id);
    if (detailRes.data) {
      setGrievanceDetail(detailRes.data);
    }
  };

  const handleExportCsv = () => {
    const url = GrievanceIntelligenceService.getCsvExportUrl();
    window.open(url, "_blank");
  };

  const tabs = [
    { id: "overview", label: "Overview & Analytics", icon: MessageSquareWarning },
    { id: "register", label: "Grievance Register", icon: Clock },
    { id: "districts", label: "District Intelligence", icon: MapPin },
    { id: "departments", label: "Department Intelligence", icon: Building2 },
    { id: "sla", label: "SLA & Escalations", icon: ShieldCheck },
    { id: "recurring", label: "Recurring Issues", icon: RotateCcw },
    { id: "verification", label: "Resolution Verification", icon: FileCheck2 },
    { id: "reporting", label: "Executive Briefings", icon: FileText },
  ];

  return (
    <div className="space-y-5 pb-12">
      {/* Page Header */}
      <PageHeader
        title="Public Grievance"
        description="Consolidated citizen grievance intake, spatial clustering, statutory SLA compliance, and verification across Bihar"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Public Grievance", href: "/grievances" },
        ]}
        statusLabel="Module 8 Active"
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                fetchGlobalData();
                fetchGrievances();
              }}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-border bg-card hover:bg-muted text-foreground transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh Telemetry
            </button>

            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-border bg-card hover:bg-muted text-foreground transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export Data
            </button>

            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Register Grievance
            </button>
          </div>
        }
      />

      {/* Demo Data Disclaimer */}
      <DemoDataDisclaimer
        isOfflineFallback={isFallback || (kpis?.is_demo_data ?? true)}
        errorMessage={errorMessage}
      />

      {/* 12 Executive KPI Cards */}
      <GrievanceOverviewKpiCards
        kpis={kpis}
        selectedStatus={selectedKpiStatus}
        onSelectStatus={handleSelectKpiStatus}
        loading={loading && !kpis}
      />

      {/* Sub-Navigation Tabs */}
      <div className="border-b border-border bg-card rounded-lg px-2 shadow-xs">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tab Panels */}
      <div className="space-y-5">
        {activeTab === "overview" && (
          <div className="space-y-5">
            <GrievanceChartsSection
              departments={departments}
              categories={categories}
              loading={loading && departments.length === 0}
            />
            <GrievanceRegisterTable
              grievances={grievances}
              total={totalGrievances}
              page={currentPage}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onSelectGrievance={handleOpenDetailModal}
              onAddGrievance={() => setIsRegisterModalOpen(true)}
              onExportCsv={handleExportCsv}
              onFilterChange={(filters) => {
                setTableFilters(filters);
                setCurrentPage(1);
              }}
              loading={loading && grievances.length === 0}
            />
          </div>
        )}

        {activeTab === "register" && (
          <GrievanceRegisterTable
            grievances={grievances}
            total={totalGrievances}
            page={currentPage}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onSelectGrievance={handleOpenDetailModal}
            onAddGrievance={() => setIsRegisterModalOpen(true)}
            onExportCsv={handleExportCsv}
            onFilterChange={(filters) => {
              setTableFilters(filters);
              setCurrentPage(1);
            }}
            loading={loading && grievances.length === 0}
          />
        )}

        {activeTab === "districts" && (
          <DistrictGrievancePanel
            districts={districts}
            onSelectDistrict={(distCode) => {
              setTableFilters((prev) => ({ ...prev, district: distCode }));
              setActiveTab("register");
            }}
            loading={loading && districts.length === 0}
          />
        )}

        {activeTab === "departments" && (
          <DepartmentGrievancePanel
            departments={departments}
            onSelectDepartment={(deptCode) => {
              setTableFilters((prev) => ({ ...prev, department: deptCode }));
              setActiveTab("register");
            }}
            loading={loading && departments.length === 0}
          />
        )}

        {activeTab === "sla" && (
          <SlaEscalationMonitoringPanel
            slaData={slaData}
            escalations={escalations}
            onSelectGrievance={(grvId) => {
              const match = grievances.find((g) => g.grievance_id === grvId);
              if (match) handleOpenDetailModal(match);
            }}
            loading={loading && !slaData}
          />
        )}

        {activeTab === "recurring" && (
          <RecurringIssuesPanel
            clusters={clusters}
            loading={loading && clusters.length === 0}
          />
        )}

        {activeTab === "verification" && (
          <ResolutionVerificationPanel
            grievances={grievances}
            onSelectGrievance={handleOpenDetailModal}
            onVerifyResolution={async (grvId, verifyStatus, remarks) => {
              await GrievanceIntelligenceService.verifyResolution(grvId, {
                verification_status: verifyStatus,
                verification_remarks: remarks,
              });
              fetchGrievances();
              fetchGlobalData();
            }}
            loading={loading && grievances.length === 0}
          />
        )}

        {activeTab === "reporting" && (
          <GrievanceReportingPanel
            kpis={kpis}
            onExportCsv={handleExportCsv}
            loading={loading && !kpis}
          />
        )}
      </div>

      {/* Grievance Detail Modal */}
      <GrievanceDetailModal
        grievance={selectedGrievance}
        detail={grievanceDetail}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedGrievance(null);
          setGrievanceDetail(null);
        }}
        onAssign={async (officer, office) => {
          if (!selectedGrievance) return;
          await GrievanceIntelligenceService.assignGrievance(selectedGrievance.grievance_id, {
            assigned_officer: officer,
            responsible_office: office,
          });
          const res = await GrievanceIntelligenceService.getGrievanceDetail(selectedGrievance.grievance_id);
          if (res.data) setGrievanceDetail(res.data);
          fetchGrievances();
        }}
        onResolve={async (summary, action) => {
          if (!selectedGrievance) return;
          await GrievanceIntelligenceService.resolveGrievance(selectedGrievance.grievance_id, {
            resolution_summary: summary,
            action_taken: action,
          });
          const res = await GrievanceIntelligenceService.getGrievanceDetail(selectedGrievance.grievance_id);
          if (res.data) setGrievanceDetail(res.data);
          fetchGrievances();
        }}
        onVerify={async (status, remarks) => {
          if (!selectedGrievance) return;
          await GrievanceIntelligenceService.verifyResolution(selectedGrievance.grievance_id, {
            verification_status: status,
            verification_remarks: remarks,
          });
          const res = await GrievanceIntelligenceService.getGrievanceDetail(selectedGrievance.grievance_id);
          if (res.data) setGrievanceDetail(res.data);
          fetchGrievances();
        }}
        onReopen={async (reason) => {
          if (!selectedGrievance) return;
          await GrievanceIntelligenceService.reopenGrievance(selectedGrievance.grievance_id, {
            reason,
          });
          const res = await GrievanceIntelligenceService.getGrievanceDetail(selectedGrievance.grievance_id);
          if (res.data) setGrievanceDetail(res.data);
          fetchGrievances();
        }}
        onEscalate={async (level, reason, role) => {
          if (!selectedGrievance) return;
          await GrievanceIntelligenceService.escalateGrievance(selectedGrievance.grievance_id, {
            escalation_level: level,
            trigger_reason: reason,
            escalated_to_role: role,
          });
          const res = await GrievanceIntelligenceService.getGrievanceDetail(selectedGrievance.grievance_id);
          if (res.data) setGrievanceDetail(res.data);
          fetchGrievances();
          fetchGlobalData();
        }}
        onFeedback={async (rating, comment) => {
          if (!selectedGrievance) return;
          await GrievanceIntelligenceService.submitFeedback(selectedGrievance.grievance_id, {
            rating,
            comment,
          });
          const res = await GrievanceIntelligenceService.getGrievanceDetail(selectedGrievance.grievance_id);
          if (res.data) setGrievanceDetail(res.data);
          fetchGrievances();
        }}
      />

      {/* Registration Modal */}
      <GrievanceRegistrationModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        categories={categories}
        onSubmit={async (payload) => {
          await GrievanceIntelligenceService.createGrievance(payload);
          fetchGrievances();
          fetchGlobalData();
        }}
      />
    </div>
  );
}
