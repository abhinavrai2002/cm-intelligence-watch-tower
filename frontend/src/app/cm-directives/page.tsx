"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Activity,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Building2,
  Layers,
  Calendar,
  Download,
  Plus,
  RefreshCw,
  Search,
  Filter,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DirectiveKpiCards } from "@/components/directives/DirectiveKpiCards";
import { DirectiveChartsSection } from "@/components/directives/DirectiveChartsSection";
import { DirectiveRegistryTable } from "@/components/directives/DirectiveRegistryTable";
import { DirectiveDetailModal } from "@/components/directives/DirectiveDetailModal";
import { DirectiveCreateModal } from "@/components/directives/DirectiveCreateModal";
import { DirectiveTaskManagementPanel } from "@/components/directives/DirectiveTaskManagementPanel";
import { DirectiveVerificationQueuePanel } from "@/components/directives/DirectiveVerificationQueuePanel";
import { DirectiveEscalationCenterPanel } from "@/components/directives/DirectiveEscalationCenterPanel";
import { DirectiveReviewMeetingsPanel } from "@/components/directives/DirectiveReviewMeetingsPanel";
import { DirectiveReportsPanel } from "@/components/directives/DirectiveReportsPanel";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cmDirectivesService } from "@/services/cmDirectivesService";
import {
  DirectiveOverviewKpis,
  CMDirectiveItem,
  CMDirectiveDetailItem,
  CMDirectiveCreateRequest,
  DirectiveTransitionRequest,
  DirectiveAssignmentCreateRequest,
  DirectiveTaskCreateRequest,
  DirectiveProgressUpdateRequest,
  DirectiveEvidenceCreateRequest,
  DirectiveVerificationCreateRequest,
  DirectiveEscalationItem,
  DirectiveEscalationResolveRequest,
  DirectiveReviewMeetingItem,
  DirectiveReviewMeetingCreateRequest,
  DirectiveAnalyticsResponse,
  DirectiveReportItem,
} from "@/types/cmDirectives";
import {
  FALLBACK_DIRECTIVE_KPIS,
  FALLBACK_CM_DIRECTIVES,
  FALLBACK_REVIEW_MEETINGS,
  FALLBACK_DIRECTIVE_REPORTS,
  FALLBACK_DIRECTIVE_ANALYTICS,
} from "@/config/fallbackCmDirectivesData";

export default function CMDirectivesPage() {
  const [activeTab, setActiveTab] = useState<
    "registry" | "analytics" | "tasks" | "verification" | "escalations" | "meetings" | "reports"
  >("registry");

  // Data states
  const [kpis, setKpis] = useState<DirectiveOverviewKpis>(FALLBACK_DIRECTIVE_KPIS);
  const [directives, setDirectives] = useState<CMDirectiveDetailItem[]>(FALLBACK_CM_DIRECTIVES);
  const [reviewMeetings, setReviewMeetings] = useState<DirectiveReviewMeetingItem[]>(FALLBACK_REVIEW_MEETINGS);
  const [reports, setReports] = useState<DirectiveReportItem[]>(FALLBACK_DIRECTIVE_REPORTS);
  const [analytics, setAnalytics] = useState<DirectiveAnalyticsResponse>(FALLBACK_DIRECTIVE_ANALYTICS);
  const [escalations, setEscalations] = useState<DirectiveEscalationItem[]>([]);
  const [verificationQueue, setVerificationQueue] = useState<CMDirectiveItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal states
  const [selectedDirectiveId, setSelectedDirectiveId] = useState<string | null>(null);
  const [selectedDirectiveDetail, setSelectedDirectiveDetail] = useState<CMDirectiveDetailItem | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Load all dashboard data
  const loadDashboardData = async () => {
    try {
      const [kpiRes, dirRes, mtgRes, repRes, anaRes, escRes, verRes] = await Promise.allSettled([
        cmDirectivesService.getKpis(),
        cmDirectivesService.getDirectives(),
        cmDirectivesService.getReviewMeetings(),
        cmDirectivesService.getReports(),
        cmDirectivesService.getAnalytics(),
        cmDirectivesService.getEscalations(),
        cmDirectivesService.getVerificationQueue(),
      ]);

      if (kpiRes.status === "fulfilled") setKpis(kpiRes.value);
      if (dirRes.status === "fulfilled") setDirectives(dirRes.value.items as any);
      if (mtgRes.status === "fulfilled") setReviewMeetings(mtgRes.value);
      if (repRes.status === "fulfilled") setReports(repRes.value);
      if (anaRes.status === "fulfilled") setAnalytics(anaRes.value);
      if (escRes.status === "fulfilled") setEscalations(escRes.value);
      if (verRes.status === "fulfilled") setVerificationQueue(verRes.value);
    } catch {
      // Fallback already pre-set
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadDashboardData();
  };

  // Open directive detail modal
  const handleSelectDirective = async (directiveId: string) => {
    setSelectedDirectiveId(directiveId);
    try {
      const detail = await cmDirectivesService.getDirectiveDetail(directiveId);
      setSelectedDirectiveDetail(detail);
    } catch {
      const found = directives.find((d) => d.directive_id === directiveId) || directives[0];
      setSelectedDirectiveDetail(found);
    }
  };

  // Status transition handler
  const handleTransitionStatus = async (directiveId: string, payload: DirectiveTransitionRequest) => {
    const updated = await cmDirectivesService.transitionStatus(directiveId, payload);
    setSelectedDirectiveDetail(updated);
    loadDashboardData();
  };

  // Department assignment handler
  const handleAssignDepartment = async (directiveId: string, payload: DirectiveAssignmentCreateRequest) => {
    await cmDirectivesService.assignDepartment(directiveId, payload);
    const detail = await cmDirectivesService.getDirectiveDetail(directiveId);
    setSelectedDirectiveDetail(detail);
    loadDashboardData();
  };

  // Task creation handler
  const handleCreateTask = async (directiveId: string, payload: DirectiveTaskCreateRequest) => {
    await cmDirectivesService.createTask(directiveId, payload);
    const detail = await cmDirectivesService.getDirectiveDetail(directiveId);
    setSelectedDirectiveDetail(detail);
    loadDashboardData();
  };

  // Progress update handler
  const handleAddProgressUpdate = async (directiveId: string, payload: DirectiveProgressUpdateRequest) => {
    await cmDirectivesService.addProgressUpdate(directiveId, payload);
    const detail = await cmDirectivesService.getDirectiveDetail(directiveId);
    setSelectedDirectiveDetail(detail);
    loadDashboardData();
  };

  // Evidence submission handler
  const handleSubmitEvidence = async (directiveId: string, payload: DirectiveEvidenceCreateRequest) => {
    await cmDirectivesService.submitEvidence(directiveId, payload);
    const detail = await cmDirectivesService.getDirectiveDetail(directiveId);
    setSelectedDirectiveDetail(detail);
    loadDashboardData();
  };

  // Directive verification handler
  const handleVerifyDirective = async (directiveId: string, payload: DirectiveVerificationCreateRequest) => {
    await cmDirectivesService.verifyDirective(directiveId, payload);
    const detail = await cmDirectivesService.getDirectiveDetail(directiveId);
    setSelectedDirectiveDetail(detail);
    loadDashboardData();
  };

  // Escalation resolution handler
  const handleResolveEscalation = async (escalationId: string, payload: DirectiveEscalationResolveRequest) => {
    await cmDirectivesService.resolveEscalation(escalationId, payload);
    loadDashboardData();
  };

  // Review meeting creation handler
  const handleCreateReviewMeeting = async (payload: DirectiveReviewMeetingCreateRequest) => {
    await cmDirectivesService.createReviewMeeting(payload);
    loadDashboardData();
  };

  // Directive creation handler
  const handleCreateDirective = async (payload: CMDirectiveCreateRequest) => {
    const created = await cmDirectivesService.createDirective(payload);
    await loadDashboardData();
    handleSelectDirective(created.directive_id);
  };

  // CSV Export handler
  const handleExportCsv = async () => {
    const csvContent = await cmDirectivesService.exportCsv();
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `cm_directives_register_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="CM Directives & Workflow Management"
          description="High-velocity governance instruction tracking, multi-department responsibility matrices, evidence verification, and administrative escalation monitoring."
          breadcrumbs={[
            { label: "Overview", href: "/" },
            { label: "Executive Tools" },
            { label: "CM Directives" },
          ]}
          statusLabel="Phase 14 Active"
        />

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="text-xs h-8 flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            Sync Telemetry
          </Button>
          <Button
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            className="text-xs h-8 flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Register Directive
          </Button>
        </div>
      </div>

      {/* 8 Executive KPI Cards */}
      <DirectiveKpiCards kpis={kpis} isLoading={isLoading} />

      {/* Main Tabbed Navigation */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab("registry")}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg transition-colors whitespace-nowrap ${
            activeTab === "registry"
              ? "bg-white dark:bg-slate-900 border-t-2 border-primary text-primary shadow-2xs font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <FileText className="h-4 w-4" />
          Directives Register ({directives.length})
        </button>

        <button
          onClick={() => setActiveTab("analytics")}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg transition-colors whitespace-nowrap ${
            activeTab === "analytics"
              ? "bg-white dark:bg-slate-900 border-t-2 border-primary text-primary shadow-2xs font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Activity className="h-4 w-4" />
          Analytics & Velocity
        </button>

        <button
          onClick={() => setActiveTab("tasks")}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg transition-colors whitespace-nowrap ${
            activeTab === "tasks"
              ? "bg-white dark:bg-slate-900 border-t-2 border-primary text-primary shadow-2xs font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Layers className="h-4 w-4" />
          Action Plan Tasks
        </button>

        <button
          onClick={() => setActiveTab("verification")}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg transition-colors whitespace-nowrap ${
            activeTab === "verification"
              ? "bg-white dark:bg-slate-900 border-t-2 border-primary text-primary shadow-2xs font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ShieldCheck className="h-4 w-4 text-purple-500" />
          Verification Queue ({verificationQueue.length})
        </button>

        <button
          onClick={() => setActiveTab("escalations")}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg transition-colors whitespace-nowrap ${
            activeTab === "escalations"
              ? "bg-white dark:bg-slate-900 border-t-2 border-primary text-primary shadow-2xs font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <AlertTriangle className="h-4 w-4 text-rose-500" />
          Escalations ({escalations.filter((e) => e.escalation_status === "ACTIVE").length})
        </button>

        <button
          onClick={() => setActiveTab("meetings")}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg transition-colors whitespace-nowrap ${
            activeTab === "meetings"
              ? "bg-white dark:bg-slate-900 border-t-2 border-primary text-primary shadow-2xs font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Calendar className="h-4 w-4" />
          Review Meetings ({reviewMeetings.length})
        </button>

        <button
          onClick={() => setActiveTab("reports")}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg transition-colors whitespace-nowrap ${
            activeTab === "reports"
              ? "bg-white dark:bg-slate-900 border-t-2 border-primary text-primary shadow-2xs font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Download className="h-4 w-4" />
          Statutory Reports
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === "registry" && (
        <div className="space-y-6">
          <DirectiveRegistryTable
            directives={directives}
            onSelectDirective={handleSelectDirective}
            onCreateDirective={() => setIsCreateModalOpen(true)}
            onExportCsv={handleExportCsv}
          />
          <DirectiveChartsSection analytics={analytics} />
        </div>
      )}

      {activeTab === "analytics" && (
        <div className="space-y-6">
          <DirectiveChartsSection analytics={analytics} />
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="space-y-6">
          <DirectiveTaskManagementPanel
            directives={directives}
            onSelectDirective={handleSelectDirective}
          />
        </div>
      )}

      {activeTab === "verification" && (
        <div className="space-y-6">
          <DirectiveVerificationQueuePanel
            queue={verificationQueue}
            onSelectDirective={handleSelectDirective}
          />
        </div>
      )}

      {activeTab === "escalations" && (
        <div className="space-y-6">
          <DirectiveEscalationCenterPanel
            escalations={escalations}
            onSelectDirective={handleSelectDirective}
            onResolveEscalation={handleResolveEscalation}
          />
        </div>
      )}

      {activeTab === "meetings" && (
        <div className="space-y-6">
          <DirectiveReviewMeetingsPanel
            meetings={reviewMeetings}
            onCreateMeeting={handleCreateReviewMeeting}
            onSelectDirective={handleSelectDirective}
          />
        </div>
      )}

      {activeTab === "reports" && (
        <div className="space-y-6">
          <DirectiveReportsPanel
            reports={reports}
            onDownloadReport={() => handleExportCsv()}
          />
        </div>
      )}

      {/* Directive Detail Dossier Modal */}
      {selectedDirectiveDetail && (
        <DirectiveDetailModal
          directive={selectedDirectiveDetail}
          isOpen={Boolean(selectedDirectiveDetail)}
          onClose={() => {
            setSelectedDirectiveId(null);
            setSelectedDirectiveDetail(null);
          }}
          onTransitionStatus={handleTransitionStatus}
          onAssignDepartment={handleAssignDepartment}
          onCreateTask={handleCreateTask}
          onAddProgressUpdate={handleAddProgressUpdate}
          onSubmitEvidence={handleSubmitEvidence}
          onVerifyDirective={handleVerifyDirective}
        />
      )}

      {/* Create Directive Modal */}
      <DirectiveCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateDirective}
      />
    </div>
  );
}
