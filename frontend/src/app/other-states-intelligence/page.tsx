"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Sparkles,
  Globe,
  Building2,
  CheckCircle2,
  AlertCircle,
  Filter,
  Plus,
  RefreshCw,
  FileSpreadsheet,
  Layers,
  GitCompare,
  Sliders,
  ShieldCheck,
  Activity,
  FileText,
  BarChart3,
  Info,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

import {
  InnovationOverviewKpis,
  InnovationItem,
  InnovationListResponse,
  IndianStateItem,
  InnovationSectorItem,
  InnovationAssessmentItem,
  InnovationAdaptationPlanItem,
  InnovationPilotItem,
  InnovationSourceItem,
  InnovationEvidenceItem,
  InnovationReportItem,
  InnovationDashboardResponse,
  InnovationCreateRequest,
  InnovationAssessmentCreateRequest,
  InnovationAdaptationPlanCreateRequest,
  InnovationPilotCreateRequest,
  InnovationPilotUpdateRequest,
  InnovationEvidenceCreateRequest,
  InnovationSourceCreateRequest,
  AiInnovationAnalysisResponse,
} from "@/types/otherStatesIntelligence";
import { otherStatesIntelligenceService } from "@/services/otherStatesIntelligenceService";

import { InnovationKpiCards } from "@/components/innovation/InnovationKpiCards";
import { InnovationChartsSection } from "@/components/innovation/InnovationChartsSection";
import { InnovationRegistryTable } from "@/components/innovation/InnovationRegistryTable";
import { InnovationDetailModal } from "@/components/innovation/InnovationDetailModal";
import { InnovationCreateModal } from "@/components/innovation/InnovationCreateModal";
import { IndianStateRegistryPanel } from "@/components/innovation/IndianStateRegistryPanel";
import { SectorIntelligencePanel } from "@/components/innovation/SectorIntelligencePanel";
import { BiharRelevanceAssessmentPanel } from "@/components/innovation/BiharRelevanceAssessmentPanel";
import { AdaptationPipelinePanel } from "@/components/innovation/AdaptationPipelinePanel";
import { AdaptationPlanningPanel } from "@/components/innovation/AdaptationPlanningPanel";
import { PilotMonitoringPanel } from "@/components/innovation/PilotMonitoringPanel";
import { StateComparisonPanel } from "@/components/innovation/StateComparisonPanel";
import { EvidenceVerificationPanel } from "@/components/innovation/EvidenceVerificationPanel";
import { InnovationSourcesPanel } from "@/components/innovation/InnovationSourcesPanel";
import { AiAnalysisModal } from "@/components/innovation/AiAnalysisModal";
import { InnovationReportsPanel } from "@/components/innovation/InnovationReportsPanel";

type ActiveTab =
  | "overview"
  | "registry"
  | "states"
  | "sectors"
  | "assessment"
  | "pipeline"
  | "plans"
  | "pilots"
  | "comparison"
  | "evidence"
  | "sources"
  | "reports";

export default function OtherStatesIntelligencePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [dashboard, setDashboard] = useState<InnovationDashboardResponse | null>(null);
  const [innovationsData, setInnovationsData] = useState<InnovationListResponse | null>(null);
  const [states, setStates] = useState<IndianStateItem[]>([]);
  const [sectors, setSectors] = useState<InnovationSectorItem[]>([]);
  const [assessments, setAssessments] = useState<InnovationAssessmentItem[]>([]);
  const [plans, setPlans] = useState<InnovationAdaptationPlanItem[]>([]);
  const [pilots, setPilots] = useState<InnovationPilotItem[]>([]);
  const [sources, setSources] = useState<InnovationSourceItem[]>([]);
  const [evidence, setEvidence] = useState<InnovationEvidenceItem[]>([]);
  const [reports, setReports] = useState<InnovationReportItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isTableLoading, setIsTableLoading] = useState(false);

  // Modals & Active Selections
  const [selectedInnovationId, setSelectedInnovationId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AiInnovationAnalysisResponse | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Load All Core Data
  const loadAllData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const [
        dashRes,
        innsRes,
        statesRes,
        sectorsRes,
        assessRes,
        plansRes,
        pilotsRes,
        sourcesRes,
        evidenceRes,
        reportsRes,
      ] = await Promise.all([
        otherStatesIntelligenceService.getDashboard(),
        otherStatesIntelligenceService.getInnovations({ page_size: 20 }),
        otherStatesIntelligenceService.getStates(),
        otherStatesIntelligenceService.getSectors(),
        otherStatesIntelligenceService.getAssessments(),
        otherStatesIntelligenceService.getAdaptationPlans(),
        otherStatesIntelligenceService.getPilots(),
        otherStatesIntelligenceService.getSources(),
        otherStatesIntelligenceService.getEvidence(),
        otherStatesIntelligenceService.getReports(),
      ]);

      setDashboard(dashRes);
      setInnovationsData(innsRes);
      setStates(statesRes);
      setSectors(sectorsRes);
      setAssessments(assessRes);
      setPlans(plansRes);
      setPilots(pilotsRes);
      setSources(sourcesRes);
      setEvidence(evidenceRes);
      setReports(reportsRes);
    } catch (e) {
      console.error("Error loading innovation module data:", e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Load Innovations Table Page / Filters
  const handleFilterChange = async (filters: {
    state_code?: string;
    sector_code?: string;
    evaluation_status?: string;
    bihar_relevance_level?: string;
    search?: string;
    page?: number;
  }) => {
    setIsTableLoading(true);
    try {
      const res = await otherStatesIntelligenceService.getInnovations(filters);
      setInnovationsData(res);
    } catch (e) {
      console.error("Error filtering innovations:", e);
    } finally {
      setIsTableLoading(false);
    }
  };

  // Handle AI Analysis Trigger
  const handleTriggerAiAnalysisById = async (innovationId: string) => {
    setIsAiLoading(true);
    setIsAiModalOpen(true);
    try {
      const res = await otherStatesIntelligenceService.getAiAnalysis(innovationId);
      setAiAnalysis(res);
    } catch (e) {
      console.error("Error getting AI analysis:", e);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Handle Innovation Created
  const handleInnovationCreated = async (item: InnovationItem) => {
    setIsCreateModalOpen(false);
    await loadAllData(true);
  };

  // Handle Create Adaptation Plan
  const handleCreateAdaptationPlan = async (data: InnovationAdaptationPlanCreateRequest): Promise<boolean> => {
    try {
      const res = await otherStatesIntelligenceService.createAdaptationPlan(data);
      if (res) {
        await loadAllData(true);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Error creating adaptation plan:", e);
      return false;
    }
  };

  // Handle Create Pilot
  const handleCreatePilot = async (data: InnovationPilotCreateRequest): Promise<boolean> => {
    try {
      const res = await otherStatesIntelligenceService.createPilot(data);
      if (res) {
        await loadAllData(true);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Error creating pilot:", e);
      return false;
    }
  };

  // Handle Update Pilot
  const handleUpdatePilot = async (pilotId: string, updates: InnovationPilotUpdateRequest): Promise<boolean> => {
    try {
      const res = await otherStatesIntelligenceService.updatePilot(pilotId, updates);
      if (res) {
        await loadAllData(true);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Error updating pilot:", e);
      return false;
    }
  };

  // Handle Create Evidence
  const handleCreateEvidence = async (data: InnovationEvidenceCreateRequest): Promise<boolean> => {
    try {
      const res = await otherStatesIntelligenceService.createEvidence(data);
      if (res) {
        await loadAllData(true);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Error creating evidence:", e);
      return false;
    }
  };

  // Handle Create Source
  const handleCreateSource = async (data: InnovationSourceCreateRequest): Promise<boolean> => {
    try {
      const res = await otherStatesIntelligenceService.createSource(data);
      if (res) {
        await loadAllData(true);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Error creating source:", e);
      return false;
    }
  };

  const navTabs: { id: ActiveTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Executive Overview", icon: BarChart3 },
    { id: "registry", label: "Innovation Registry", icon: Layers },
    { id: "states", label: "Indian States Directory", icon: Globe },
    { id: "sectors", label: "Sector Intelligence", icon: Building2 },
    { id: "assessment", label: "Relevance Scoring", icon: Sliders },
    { id: "pipeline", label: "Stage-Gate Pipeline", icon: CheckCircle2 },
    { id: "plans", label: "Adaptation Plans", icon: FileText },
    { id: "pilots", label: "District Pilots", icon: Activity },
    { id: "comparison", label: "State Benchmarking", icon: GitCompare },
    { id: "evidence", label: "Evidence & Audits", icon: ShieldCheck },
    { id: "sources", label: "Official Sources", icon: ExternalLink },
    { id: "reports", label: "Executive Dossiers", icon: FileSpreadsheet },
  ];

  const innovationsList = innovationsData?.items || dashboard?.bihar_relevant_innovations || [];

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 pb-16">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">
                  Module 10
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs font-semibold text-slate-500">
                  CM Watchtower
                </span>
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                Other States Innovation
              </h1>
              <p className="text-xs text-slate-500 max-w-2xl">
                Systematic discovery, multi-criteria Bihar relevance scoring, and stage-gate adaptation of proven governance breakthroughs from across India.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => loadAllData(true)}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                {isRefreshing ? "Syncing..." : "Refresh"}
              </button>

              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <Plus className="h-3.5 w-3.5" /> Register Innovation
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pt-4 border-t border-slate-100 dark:border-slate-800/80 mt-3 scrollbar-none">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/60 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400"}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Transparency / Demo Notice Banner */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 rounded-lg p-3.5 flex items-start justify-between gap-4 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-start gap-2.5">
            <Info className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold block mb-0.5">
                Governance Intelligence & Research Transparency Notice:
              </strong>
              <p className="leading-relaxed text-[11px]">
                This module monitors authentic public administration models from across Indian States. Relevance scores are calculated using a transparent multi-criteria formula (Priorities 20%, Problem Similarity 15%, Demographic Fit 15%, Administrative Feasibility 15%, Financial Feasibility 15%, Tech Readiness 10%, Legal Feasibility 10%) and do not constitute absolute statistical truth. Simulated records are explicitly tagged as <strong>DEMO DATA / PROVISIONAL</strong>.
              </p>
            </div>
          </div>
          <span className="shrink-0 font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
            DEMO DATA / PROVISIONAL
          </span>
        </div>

        {/* Tab 1: Executive Overview */}
        {activeTab === "overview" && dashboard && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <InnovationKpiCards kpis={dashboard.kpis} />

            {/* Charts Section */}
            <InnovationChartsSection dashboard={dashboard} />

            {/* Quick Actions & Recent Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-500" /> High-Relevance Transferable Models
                  </h3>
                  <button
                    onClick={() => setActiveTab("registry")}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    View Registry <ChevronRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="space-y-3">
                  {dashboard.bihar_relevant_innovations.slice(0, 4).map((inn) => (
                    <div
                      key={inn.innovation_id}
                      onClick={() => setSelectedInnovationId(inn.innovation_id)}
                      className="cursor-pointer p-3.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 bg-slate-50/50 dark:bg-slate-800/30 transition-colors flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                            {inn.origin_state_name}
                          </span>
                          <span className="text-xs font-semibold text-slate-900 dark:text-white">
                            {inn.title}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {inn.problem_addressed}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block">Bihar Fit</span>
                          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            {inn.bihar_relevance_score}%
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* District Pilots Summary Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Activity className="h-4 w-4 text-emerald-500" /> Active Bihar District Pilots
                    </h3>
                    <button
                      onClick={() => setActiveTab("pilots")}
                      className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      View All
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    {dashboard.active_pilots.map((p) => (
                      <div
                        key={p.pilot_id}
                        className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2"
                      >
                        <div className="flex items-start justify-between">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {p.district_name}
                          </span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            {p.progress_pct}%
                          </span>
                        </div>
                        <p className="text-slate-500 line-clamp-1 text-[11px]">{p.pilot_title}</p>
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-1.5 rounded-full"
                            style={{ width: `${p.progress_pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab("pipeline")}
                  className="w-full py-2 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 rounded font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Open Stage-Gate Pipeline
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Innovation Registry Table */}
        {activeTab === "registry" && innovationsData && (
          <InnovationRegistryTable
            innovationsData={innovationsData}
            loading={isTableLoading}
            onRefresh={() => loadAllData(true)}
            onSelectInnovation={(item) => setSelectedInnovationId(item.innovation_id)}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onOpenAiAnalysis={(id) => handleTriggerAiAnalysisById(id)}
            onFilterChange={handleFilterChange}
          />
        )}

        {/* Tab 3: Indian States Directory */}
        {activeTab === "states" && (
          <IndianStateRegistryPanel states={states} />
        )}

        {/* Tab 4: Sector Intelligence */}
        {activeTab === "sectors" && (
          <SectorIntelligencePanel sectors={sectors} />
        )}

        {/* Tab 5: Bihar Relevance Assessment Scoring */}
        {activeTab === "assessment" && (
          <BiharRelevanceAssessmentPanel
            assessments={assessments}
            innovations={innovationsList}
            onAssessmentCreated={() => loadAllData(true)}
          />
        )}

        {/* Tab 6: Stage-Gate Adaptation Pipeline */}
        {activeTab === "pipeline" && (
          <AdaptationPipelinePanel
            innovations={innovationsList}
            onInnovationUpdated={() => loadAllData(true)}
          />
        )}

        {/* Tab 7: Adaptation Plans */}
        {activeTab === "plans" && (
          <AdaptationPlanningPanel
            plans={plans}
            innovations={innovationsList}
            onCreatePlan={handleCreateAdaptationPlan}
          />
        )}

        {/* Tab 8: District Pilots */}
        {activeTab === "pilots" && (
          <PilotMonitoringPanel
            pilots={pilots}
            innovations={innovationsList}
            onUpdatePilot={handleUpdatePilot}
            onCreatePilot={handleCreatePilot}
          />
        )}

        {/* Tab 9: Cross-State Benchmarking */}
        {activeTab === "comparison" && (
          <StateComparisonPanel states={states} />
        )}

        {/* Tab 10: Evidence & Audits */}
        {activeTab === "evidence" && (
          <EvidenceVerificationPanel
            evidenceList={evidence}
            innovations={innovationsList}
            onCreateEvidence={handleCreateEvidence}
          />
        )}

        {/* Tab 11: Official Sources & Compendiums */}
        {activeTab === "sources" && (
          <InnovationSourcesPanel
            sources={sources}
            onCreateSource={handleCreateSource}
          />
        )}

        {/* Tab 12: Executive Reports & Statutory Dossiers */}
        {activeTab === "reports" && dashboard && (
          <InnovationReportsPanel
            reports={reports}
            innovationsCount={dashboard.kpis.innovations_tracked_count}
            pilotsCount={dashboard.kpis.in_pilot_count}
          />
        )}
      </main>

      {/* Global Modals */}
      {/* 1. Detail Modal */}
      <InnovationDetailModal
        innovationId={selectedInnovationId}
        isOpen={!!selectedInnovationId}
        onClose={() => setSelectedInnovationId(null)}
        onOpenAiAnalysis={(id) => {
          setSelectedInnovationId(null);
          handleTriggerAiAnalysisById(id);
        }}
      />

      {/* 2. Create Modal */}
      <InnovationCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onInnovationCreated={handleInnovationCreated}
      />

      {/* 3. AI Analysis Modal */}
      <AiAnalysisModal
        analysis={aiAnalysis}
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        isLoading={isAiLoading}
        onDraftPlan={(analysis) => {
          setIsAiModalOpen(false);
          setActiveTab("plans");
        }}
      />
    </div>
  );
}
