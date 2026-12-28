"use client";

import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  Flame,
  Waves,
  MapPin,
  LifeBuoy,
  Tent,
  Layers,
  Radio,
  FileText,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Info,
} from "lucide-react";

import {
  EmergencyOverviewKpis,
  EmergencyIncidentItem,
  EmergencyIncidentCreateRequest,
  EmergencyIncidentStatusRequest,
  EmergencyOperationItem,
  EmergencyOperationCreateRequest,
  EmergencyReliefCampItem,
  EmergencyReliefCampCreateRequest,
  EmergencyResourceItem,
  EmergencyResourceRequirementItem,
  EmergencyResourceRequirementCreateRequest,
  EmergencyAlertItem,
  EmergencySituationReportItem,
  EmergencySituationReportCreateRequest,
  DistrictEmergencyItem,
  EmergencyIncidentDetailResponse,
  EmergencyIncidentListResponse,
  EmergencyAnalyticsResponse,
} from "@/types/emergencyIntelligence";
import { emergencyIntelligenceService } from "@/services/emergencyIntelligenceService";

import { EmergencyOverviewKpiCards } from "@/components/emergency/EmergencyOverviewKpiCards";
import { EmergencyChartsSection } from "@/components/emergency/EmergencyChartsSection";
import { DisasterIncidentRegisterTable } from "@/components/emergency/DisasterIncidentRegisterTable";
import { EmergencyIncidentDetailModal } from "@/components/emergency/EmergencyIncidentDetailModal";
import { EmergencyIncidentCreateModal } from "@/components/emergency/EmergencyIncidentCreateModal";
import { BiharDisasterMap } from "@/components/emergency/BiharDisasterMap";
import { DistrictEmergencyPanel } from "@/components/emergency/DistrictEmergencyPanel";
import { EmergencyOperationsTracker } from "@/components/emergency/EmergencyOperationsTracker";
import { ReliefCampsPanel } from "@/components/emergency/ReliefCampsPanel";
import { EmergencyResourceManagementPanel } from "@/components/emergency/EmergencyResourceManagementPanel";
import { EmergencyAlertsPanel } from "@/components/emergency/EmergencyAlertsPanel";
import { SituationReportsPanel } from "@/components/emergency/SituationReportsPanel";

type ActiveTab =
  | "overview"
  | "incidents"
  | "map"
  | "districts"
  | "operations"
  | "camps"
  | "resources"
  | "alerts"
  | "sitreps";

export default function EmergencyPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [loading, setLoading] = useState(true);

  // Core Datasets
  const [kpis, setKpis] = useState<EmergencyOverviewKpis | null>(null);
  const [analytics, setAnalytics] = useState<EmergencyAnalyticsResponse | null>(null);
  const [incidentList, setIncidentList] = useState<EmergencyIncidentListResponse>({
    items: [],
    total: 0,
    page: 1,
    page_size: 20,
    total_pages: 1,
  });
  const [operations, setOperations] = useState<EmergencyOperationItem[]>([]);
  const [camps, setCamps] = useState<EmergencyReliefCampItem[]>([]);
  const [resources, setResources] = useState<EmergencyResourceItem[]>([]);
  const [requirements, setRequirements] = useState<EmergencyResourceRequirementItem[]>([]);
  const [alerts, setAlerts] = useState<EmergencyAlertItem[]>([]);
  const [reports, setReports] = useState<EmergencySituationReportItem[]>([]);
  const [districts, setDistricts] = useState<DistrictEmergencyItem[]>([]);

  // Modals
  const [selectedIncidentDetail, setSelectedIncidentDetail] = useState<EmergencyIncidentDetailResponse | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Active KPI Filter
  const [kpiFilter, setKpiFilter] = useState<string>("active");

  const loadData = async () => {
    setLoading(true);
    try {
      const [
        kpisData,
        analyticsData,
        incidentsData,
        opsData,
        campsData,
        resData,
        reqsData,
        alertsData,
        repsData,
        districtsData,
      ] = await Promise.all([
        emergencyIntelligenceService.getOverview(),
        emergencyIntelligenceService.getAnalytics(),
        emergencyIntelligenceService.getIncidents({ page: 1, page_size: 20 }),
        emergencyIntelligenceService.getOperations(),
        emergencyIntelligenceService.getCamps(),
        emergencyIntelligenceService.getResources(),
        emergencyIntelligenceService.getResourceRequirements(),
        emergencyIntelligenceService.getAlerts(),
        emergencyIntelligenceService.getReports(),
        emergencyIntelligenceService.getDistrictAnalytics(),
      ]);

      setKpis(kpisData);
      setAnalytics(analyticsData);
      setIncidentList(incidentsData);
      setOperations(opsData);
      setCamps(campsData);
      setResources(resData);
      setRequirements(reqsData);
      setAlerts(alertsData);
      setReports(repsData);
      setDistricts(districtsData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleIncidentSelect = async (incidentId: string) => {
    const detail = await emergencyIntelligenceService.getIncidentDetail(incidentId);
    if (detail) {
      setSelectedIncidentDetail(detail);
      setIsDetailModalOpen(true);
    }
  };

  const handleIncidentFilterChange = async (filters: any) => {
    const res = await emergencyIntelligenceService.getIncidents(filters);
    setIncidentList(res);
  };

  const handleIncidentCreate = async (payload: EmergencyIncidentCreateRequest) => {
    await emergencyIntelligenceService.createIncident(payload);
    await loadData();
  };

  const handleIncidentStatusUpdate = async (incidentId: string, req: EmergencyIncidentStatusRequest) => {
    await emergencyIntelligenceService.updateIncidentStatus(incidentId, req);
    const updated = await emergencyIntelligenceService.getIncidentDetail(incidentId);
    if (updated) setSelectedIncidentDetail(updated);
    await loadData();
  };

  const handleDeployResource = async (resourceId: string, quantity: number) => {
    await emergencyIntelligenceService.deployResource(resourceId, quantity);
    const updated = await emergencyIntelligenceService.getResources();
    setResources(updated);
  };

  const handleReturnResource = async (resourceId: string, quantity: number) => {
    await emergencyIntelligenceService.returnResource(resourceId, quantity);
    const updated = await emergencyIntelligenceService.getResources();
    setResources(updated);
  };

  const handleCreateRequirement = async (payload: EmergencyResourceRequirementCreateRequest) => {
    await emergencyIntelligenceService.createResourceRequirement(payload);
    const updated = await emergencyIntelligenceService.getResourceRequirements();
    setRequirements(updated);
  };

  const handleUpdateAlertStatus = async (alertId: string, status: string, actionTaken?: string) => {
    await emergencyIntelligenceService.updateAlertStatus(alertId, status, actionTaken);
    const updated = await emergencyIntelligenceService.getAlerts();
    setAlerts(updated);
  };

  const handleCreateCamp = async (payload: EmergencyReliefCampCreateRequest) => {
    await emergencyIntelligenceService.createCamp(payload);
    const updated = await emergencyIntelligenceService.getCamps();
    setCamps(updated);
  };

  const handleCreateOperation = async (payload: EmergencyOperationCreateRequest) => {
    await emergencyIntelligenceService.createOperation(payload);
    const updated = await emergencyIntelligenceService.getOperations();
    setOperations(updated);
  };

  const handleUpdateOperation = async (operationId: string, updates: any) => {
    await emergencyIntelligenceService.updateOperation(operationId, updates);
    const updated = await emergencyIntelligenceService.getOperations();
    setOperations(updated);
  };

  const handleCreateReport = async (payload: EmergencySituationReportCreateRequest) => {
    await emergencyIntelligenceService.createReport(payload);
    const updated = await emergencyIntelligenceService.getReports();
    setReports(updated);
  };

  const activeAlertCount = alerts.filter((a) => a.status === "ACTIVE").length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 space-y-6">
      {/* Top Header & Telemetry Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono tracking-wide">
              MODULE 02 • DISASTER MANAGEMENT
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
              DEMO DATA / PROVISIONAL
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              Truth in Governance (Zero Fabricated Casualties)
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Flame className="w-6 h-6 text-rose-500" />
            Bihar Disaster Management Command
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Integrated hydrometeorological radar, river barrage telemetry, flood diara evacuation, relief shelter management, and resource deficit tracking
          </p>
        </div>

        {/* Live Status Indicators */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end text-xs">
            <span className="text-slate-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              SEOC Command Net: <strong className="text-slate-200">Online</strong>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              Synced: {kpis ? new Date(kpis.last_synced).toLocaleTimeString("en-IN") : "Syncing..."}
            </span>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white transition"
            title="Refresh Live Telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Early Warning Alert Ribbon if active alerts exist */}
      {activeAlertCount > 0 && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3.5 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">
              <Radio className="w-4 h-4" />
            </span>
            <div>
              <span className="font-bold text-rose-300">
                EARLY WARNING RADAR ACTIVE: {activeAlertCount} Critical Bulletins Issued
              </span>
              <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-1">
                {alerts.find((a) => a.status === "ACTIVE")?.title} — Action Required:{" "}
                {alerts.find((a) => a.status === "ACTIVE")?.action_required}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab("alerts")}
            className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs whitespace-nowrap shadow-md transition"
          >
            Review Alerts
          </button>
        </div>
      )}

      {/* Executive KPI Cards */}
      {kpis && (
        <EmergencyOverviewKpiCards
          kpis={kpis}
          activeFilter={kpiFilter}
          onFilterChange={(filterKey) => setKpiFilter(filterKey)}
        />
      )}

      {/* Tab Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-800 pb-2 text-xs font-semibold scrollbar-none">
        {[
          { id: "overview", label: "Executive Command", icon: Flame },
          { id: "incidents", label: `Incident Ledger (${incidentList.total})`, icon: AlertTriangle },
          { id: "map", label: "Disaster Command Map", icon: Waves },
          { id: "districts", label: "38-District Matrix", icon: MapPin },
          { id: "operations", label: `Field Operations (${operations.length})`, icon: LifeBuoy },
          { id: "camps", label: `Relief Camps (${camps.length})`, icon: Tent },
          { id: "resources", label: `Logistics & Gaps (${requirements.length})`, icon: Layers },
          { id: "alerts", label: `Disaster Radar (${activeAlertCount})`, icon: Radio },
          { id: "sitreps", label: `SitReps (${reports.length})`, icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ActiveTab)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap ${
                isSelected
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                  : "bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800/80"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {analytics && <EmergencyChartsSection analytics={analytics} />}

          <BiharDisasterMap
            incidents={incidentList.items}
            camps={camps}
            districts={districts}
            onSelectIncident={handleIncidentSelect}
          />

          <DisasterIncidentRegisterTable
            data={incidentList}
            onSelectIncident={handleIncidentSelect}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onFilterChange={handleIncidentFilterChange}
            exportCsvUrl={emergencyIntelligenceService.getExportCsvUrl()}
          />

          <EmergencyOperationsTracker
            operations={operations}
            onCreateOperation={handleCreateOperation}
            onUpdateOperation={handleUpdateOperation}
          />
        </div>
      )}

      {activeTab === "incidents" && (
        <DisasterIncidentRegisterTable
          data={incidentList}
          onSelectIncident={handleIncidentSelect}
          onOpenCreateModal={() => setIsCreateModalOpen(true)}
          onFilterChange={handleIncidentFilterChange}
          exportCsvUrl={emergencyIntelligenceService.getExportCsvUrl()}
        />
      )}

      {activeTab === "map" && (
        <BiharDisasterMap
          incidents={incidentList.items}
          camps={camps}
          districts={districts}
          onSelectIncident={handleIncidentSelect}
        />
      )}

      {activeTab === "districts" && <DistrictEmergencyPanel districts={districts} />}

      {activeTab === "operations" && (
        <EmergencyOperationsTracker
          operations={operations}
          onCreateOperation={handleCreateOperation}
          onUpdateOperation={handleUpdateOperation}
        />
      )}

      {activeTab === "camps" && (
        <ReliefCampsPanel
          camps={camps}
          onCreateCamp={handleCreateCamp}
          onUpdateCamp={async (campId, updates) => {
            await emergencyIntelligenceService.updateCamp(campId, updates);
            const updated = await emergencyIntelligenceService.getCamps();
            setCamps(updated);
          }}
        />
      )}

      {activeTab === "resources" && (
        <EmergencyResourceManagementPanel
          resources={resources}
          requirements={requirements}
          onDeployResource={handleDeployResource}
          onReturnResource={handleReturnResource}
          onCreateRequirement={handleCreateRequirement}
        />
      )}

      {activeTab === "alerts" && (
        <EmergencyAlertsPanel alerts={alerts} onUpdateAlertStatus={handleUpdateAlertStatus} />
      )}

      {activeTab === "sitreps" && (
        <SituationReportsPanel reports={reports} onCreateReport={handleCreateReport} />
      )}

      {/* Incident Detail Modal */}
      <EmergencyIncidentDetailModal
        detail={selectedIncidentDetail}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onUpdateStatus={handleIncidentStatusUpdate}
      />

      {/* Incident Create Modal */}
      <EmergencyIncidentCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleIncidentCreate}
      />
    </div>
  );
}
