"use client";

import React, { useState, useEffect } from "react";
import {
  IndianRupee,
  Layers,
  TrendingUp,
  FileSpreadsheet,
  Building2,
  MapPin,
  Clock,
  ShieldAlert,
  Bell,
  FileText,
  Database,
  Scale,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

import {
  FinancialOverviewKpis,
  FinancialRecordItem,
  FinancialRecordListResponse,
  BudgetAllocationItem,
  FundReleaseItem,
  SchemeFinancialItem,
  PhysicalVsFinancialItem,
  DistrictFinancialItem,
  DepartmentFinancialSummaryItem,
  FinancialRiskItem,
  FinancialAlertItem,
  FinancialReportItem,
  FinancialDataSourceItem,
  FinancialAnalyticsResponse,
} from "@/types/financialIntelligence";
import { financialIntelligenceService } from "@/services/financialIntelligenceService";

import { FinancialKpiCards } from "@/components/finance/FinancialKpiCards";
import { FinancialChartsSection } from "@/components/finance/FinancialChartsSection";
import { FinancialRegistryTable } from "@/components/finance/FinancialRegistryTable";
import { FinancialRecordDetailModal } from "@/components/finance/FinancialRecordDetailModal";
import { FinancialRecordCreateModal } from "@/components/finance/FinancialRecordCreateModal";
import { BudgetAllocationPanel } from "@/components/finance/BudgetAllocationPanel";
import { ExpenditureMonitoringPanel } from "@/components/finance/ExpenditureMonitoringPanel";
import { FundReleaseTracker } from "@/components/finance/FundReleaseTracker";
import { SchemeFinancialProfiles } from "@/components/finance/SchemeFinancialProfiles";
import { PhysicalVsFinancialProgressPanel } from "@/components/finance/PhysicalVsFinancialProgressPanel";
import { DistrictFinancialPanel } from "@/components/finance/DistrictFinancialPanel";
import { DepartmentFinancialPanel } from "@/components/finance/DepartmentFinancialPanel";
import { FinancialRiskBottleneckPanel } from "@/components/finance/FinancialRiskBottleneckPanel";
import { FinancialAlertsPanel } from "@/components/finance/FinancialAlertsPanel";
import { FinancialReportsPanel } from "@/components/finance/FinancialReportsPanel";
import { FinancialDataSourcesPanel } from "@/components/finance/FinancialDataSourcesPanel";

type ActiveTab =
  | "overview"
  | "ledger"
  | "budget"
  | "expenditure"
  | "releases"
  | "schemes"
  | "divergence"
  | "districts"
  | "departments"
  | "risks"
  | "alerts"
  | "reports"
  | "sources";

export default function FinancialIntelligencePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [loading, setLoading] = useState(true);

  // Core Datasets
  const [kpis, setKpis] = useState<FinancialOverviewKpis | null>(null);
  const [analytics, setAnalytics] = useState<FinancialAnalyticsResponse | null>(null);
  const [recordsData, setRecordsData] = useState<FinancialRecordListResponse>({
    items: [],
    total: 0,
    page: 1,
    page_size: 20,
    total_pages: 1,
  });
  const [allocations, setAllocations] = useState<BudgetAllocationItem[]>([]);
  const [releases, setReleases] = useState<FundReleaseItem[]>([]);
  const [schemes, setSchemes] = useState<SchemeFinancialItem[]>([]);
  const [divergences, setDivergences] = useState<PhysicalVsFinancialItem[]>([]);
  const [districts, setDistricts] = useState<DistrictFinancialItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentFinancialSummaryItem[]>([]);
  const [risks, setRisks] = useState<FinancialRiskItem[]>([]);
  const [alerts, setAlerts] = useState<FinancialAlertItem[]>([]);
  const [reports, setReports] = useState<FinancialReportItem[]>([]);
  const [sources, setSources] = useState<FinancialDataSourceItem[]>([]);

  // Modals & Active Filter
  const [selectedRecord, setSelectedRecord] = useState<FinancialRecordItem | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeKpiFilter, setActiveKpiFilter] = useState<string>("allocation");

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [
        kpisRes,
        analyticsRes,
        recordsRes,
        allocationsRes,
        releasesRes,
        schemesRes,
        divergencesRes,
        districtsRes,
        departmentsRes,
        risksRes,
        alertsRes,
        reportsRes,
        sourcesRes,
      ] = await Promise.all([
        financialIntelligenceService.getOverview(),
        financialIntelligenceService.getAnalytics(),
        financialIntelligenceService.getRecords({ page: 1, page_size: 20 }),
        financialIntelligenceService.getBudget(),
        financialIntelligenceService.getFundReleases(),
        financialIntelligenceService.getSchemes(),
        financialIntelligenceService.getPhysicalVsFinancial(),
        financialIntelligenceService.getDistricts(),
        financialIntelligenceService.getDepartments(),
        financialIntelligenceService.getRisks(),
        financialIntelligenceService.getAlerts(),
        financialIntelligenceService.getReports(),
        financialIntelligenceService.getDataSources(),
      ]);

      setKpis(kpisRes);
      setAnalytics(analyticsRes);
      setRecordsData(recordsRes);
      setAllocations(allocationsRes);
      setReleases(releasesRes);
      setSchemes(schemesRes);
      setDivergences(divergencesRes);
      setDistricts(districtsRes);
      setDepartments(departmentsRes);
      setRisks(risksRes);
      setAlerts(alertsRes);
      setReports(reportsRes);
      setSources(sourcesRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleRecordSelect = (record: FinancialRecordItem) => {
    setSelectedRecord(record);
    setIsDetailModalOpen(true);
  };

  const handleRecordCreated = (newRecord: FinancialRecordItem) => {
    setRecordsData((prev) => ({
      ...prev,
      items: [newRecord, ...prev.items],
      total: prev.total + 1,
    }));
  };

  const handleReleaseCreated = (newRelease: FundReleaseItem) => {
    setReleases((prev) => [newRelease, ...prev]);
  };

  const handleRiskUpdated = (updatedRisk: FinancialRiskItem) => {
    setRisks((prev) => prev.map((r) => (r.risk_id === updatedRisk.risk_id ? updatedRisk : r)));
  };

  const handleAlertUpdated = (updatedAlert: FinancialAlertItem) => {
    setAlerts((prev) => prev.map((a) => (a.alert_id === updatedAlert.alert_id ? updatedAlert : a)));
  };

  const handleRecordFilterChange = async (filters: any) => {
    const res = await financialIntelligenceService.getRecords(filters);
    setRecordsData(res);
  };

  const handleKpiFilterChange = (filterKey: string) => {
    setActiveKpiFilter(filterKey);
    if (filterKey === "allocation" || filterKey === "expenditure") {
      setActiveTab("overview");
    } else if (filterKey === "released" || filterKey === "unreleased") {
      setActiveTab("releases");
    } else if (filterKey === "schemes_dept") {
      setActiveTab("schemes");
    } else if (filterKey === "risks") {
      setActiveTab("risks");
    }
  };

  const tabs = [
    { id: "overview", label: "Executive Summary", icon: IndianRupee },
    { id: "ledger", label: "Financial Ledger", icon: FileSpreadsheet },
    { id: "budget", label: "Allocations & Outlay", icon: Building2 },
    { id: "expenditure", label: "Burn Rate & Pacing", icon: TrendingUp },
    { id: "releases", label: "Tranche Releases", icon: Layers },
    { id: "schemes", label: "Flagship Schemes", icon: CheckCircle2 },
    { id: "divergence", label: "Physical vs Financial", icon: Scale },
    { id: "districts", label: "District Decentralization", icon: MapPin },
    { id: "departments", label: "Department Scorecard", icon: Building2 },
    { id: "risks", label: "Risk Engine", icon: ShieldAlert, badge: risks.filter((r) => r.status !== "Resolved").length },
    { id: "alerts", label: "Alert Center", icon: Bell, badge: alerts.filter((a) => a.status === "ACTIVE").length },
    { id: "reports", label: "Statutory Reports", icon: FileText },
    { id: "sources", label: "Data Gateways", icon: Database },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top Header Banner */}
      <div className="border-b border-border/70 bg-card/50 backdrop-blur sticky top-0 z-30 px-4 sm:px-6 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                MODULE 05
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                CM Watchtower
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                CFMS / RBI e-Kuber Live
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <IndianRupee className="h-6 w-6 text-primary" />
              Financial Progress & Fiscal Surveillance Command Center
            </h1>
            <p className="text-xs text-muted-foreground">
              Real-time monitoring of budget allocations, tranche releases, departmental burn rates, physical vs financial divergence, and rule-based risk triggers
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={loadAllData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-secondary/50 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
              <span>Refresh Telemetry</span>
            </button>

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
            >
              <span>+ Record Allocation</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-1 overflow-x-auto pt-3 pb-0.5 scrollbar-thin">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm font-semibold"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? "bg-white text-primary" : "bg-rose-500/20 text-rose-400"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl mx-auto w-full">
        {loading && !kpis ? (
          <div className="h-96 flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium text-muted-foreground">
              Synchronizing CFMS treasury ledgers, RBI cash flow gateways, and departmental accounts...
            </p>
          </div>
        ) : (
          <>
            {/* KPI Cards (Always rendered or responsive on Overview) */}
            {kpis && (
              <FinancialKpiCards
                kpis={kpis}
                activeFilter={activeKpiFilter}
                onFilterChange={handleKpiFilterChange}
              />
            )}

            {/* TAB: OVERVIEW */}
            {activeTab === "overview" && analytics && (
              <div className="space-y-6">
                <FinancialChartsSection analytics={analytics} />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Quick Flagship Schemes snippet */}
                  <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-border/50 pb-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        <h4 className="font-semibold text-foreground text-sm">
                          Flagship Missions: Saat Nischay-2 & CSS
                        </h4>
                      </div>
                      <button
                        onClick={() => setActiveTab("schemes")}
                        className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                      >
                        <span>View All ({schemes.length})</span>
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {schemes.slice(0, 4).map((s) => (
                        <div
                          key={s.scheme_id}
                          className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/20 text-xs border border-border/40"
                        >
                          <div className="truncate max-w-[260px]">
                            <p className="font-medium text-foreground truncate">{s.scheme_name}</p>
                            <p className="text-[11px] text-muted-foreground">{s.department_name}</p>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-semibold text-foreground">
                              {s.financial_progress_pct.toFixed(0)}% Utilized
                            </span>
                            <span className="block text-[10px] text-muted-foreground">
                              ₹{s.expenditure_cr.toLocaleString("en-IN")} Cr spent
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Active Risks snippet */}
                  <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-border/50 pb-3">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-rose-400" />
                        <h4 className="font-semibold text-foreground text-sm">
                          Urgent Fiscal Bottlenecks & Audit Signals
                        </h4>
                      </div>
                      <button
                        onClick={() => setActiveTab("risks")}
                        className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                      >
                        <span>Manage ({risks.length})</span>
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {risks.slice(0, 3).map((r) => (
                        <div
                          key={r.risk_id}
                          className="p-2.5 rounded-lg bg-secondary/20 text-xs border border-border/40 space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-foreground">{r.risk_type}</span>
                            <span className="font-mono text-[10px] font-semibold text-rose-400">
                              {r.risk_severity}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground truncate">{r.triggering_rule}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: LEDGER */}
            {activeTab === "ledger" && (
              <FinancialRegistryTable
                recordsData={recordsData}
                loading={loading}
                onRefresh={loadAllData}
                onRecordSelect={handleRecordSelect}
                onOpenCreateModal={() => setIsCreateModalOpen(true)}
                onFilterChange={handleRecordFilterChange}
              />
            )}

            {/* TAB: BUDGET */}
            {activeTab === "budget" && (
              <BudgetAllocationPanel allocations={allocations} loading={loading} />
            )}

            {/* TAB: EXPENDITURE */}
            {activeTab === "expenditure" && analytics && (
              <ExpenditureMonitoringPanel analytics={analytics} />
            )}

            {/* TAB: RELEASES */}
            {activeTab === "releases" && (
              <FundReleaseTracker
                releases={releases}
                onReleaseCreated={handleReleaseCreated}
                onRefresh={loadAllData}
              />
            )}

            {/* TAB: SCHEMES */}
            {activeTab === "schemes" && (
              <SchemeFinancialProfiles
                schemes={schemes}
                onSchemeSelect={(scheme) => {
                  const record = recordsData.items.find((r) => r.scheme_id === scheme.scheme_id);
                  if (record) {
                    handleRecordSelect(record);
                  }
                }}
              />
            )}

            {/* TAB: DIVERGENCE */}
            {activeTab === "divergence" && (
              <PhysicalVsFinancialProgressPanel items={divergences} />
            )}

            {/* TAB: DISTRICTS */}
            {activeTab === "districts" && (
              <DistrictFinancialPanel districts={districts} />
            )}

            {/* TAB: DEPARTMENTS */}
            {activeTab === "departments" && (
              <DepartmentFinancialPanel departments={departments} />
            )}

            {/* TAB: RISKS */}
            {activeTab === "risks" && (
              <FinancialRiskBottleneckPanel
                risks={risks}
                onRiskUpdated={handleRiskUpdated}
              />
            )}

            {/* TAB: ALERTS */}
            {activeTab === "alerts" && (
              <FinancialAlertsPanel
                alerts={alerts}
                onAlertUpdated={handleAlertUpdated}
              />
            )}

            {/* TAB: REPORTS */}
            {activeTab === "reports" && (
              <FinancialReportsPanel reports={reports} />
            )}

            {/* TAB: SOURCES */}
            {activeTab === "sources" && (
              <FinancialDataSourcesPanel sources={sources} onRefresh={loadAllData} />
            )}
          </>
        )}
      </main>

      {/* Record Detail Modal */}
      <FinancialRecordDetailModal
        record={selectedRecord}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      />

      {/* Record Create Modal */}
      <FinancialRecordCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onRecordCreated={handleRecordCreated}
      />
    </div>
  );
}
