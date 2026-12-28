"use client";

import React, { useEffect, useState } from "react";
import {
  TrendingUp,
  Building,
  Layers,
  MapPin,
  Factory,
  Users,
  AlertTriangle,
  Lightbulb,
  FileText,
  RefreshCw,
  Download,
  Plus,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DemoDataDisclaimer } from "@/components/shared/DemoDataDisclaimer";
import { EconomicOverviewKpiCards } from "@/components/economic/EconomicOverviewKpiCards";
import { EconomicChartsSection } from "@/components/economic/EconomicChartsSection";
import { InvestmentPipelineTable } from "@/components/economic/InvestmentPipelineTable";
import { InvestmentDetailModal } from "@/components/economic/InvestmentDetailModal";
import { SectorIntelligencePanel } from "@/components/economic/SectorIntelligencePanel";
import { DistrictInvestmentPanel } from "@/components/economic/DistrictInvestmentPanel";
import { IndustrialInfrastructurePanel } from "@/components/economic/IndustrialInfrastructurePanel";
import { EmploymentIntelligencePanel } from "@/components/economic/EmploymentIntelligencePanel";
import { InvestmentBottleneckPanel } from "@/components/economic/InvestmentBottleneckPanel";
import { InvestmentOpportunityPanel } from "@/components/economic/InvestmentOpportunityPanel";
import { InvestmentReportingPanel } from "@/components/economic/InvestmentReportingPanel";

import { EconomicIntelligenceService } from "@/services/economicIntelligenceService";
import {
  EconomicOverviewKpis,
  InvestmentProposalItem,
  SectorSummaryItem,
  DistrictInvestmentItem,
  IndustrialInfrastructureItem,
  EmploymentIntelligenceResponse,
  InvestmentBottleneckItem,
  InvestmentOpportunityItem,
  InvestmentDetailResponse,
} from "@/types/economicIntelligence";

export default function EconomicIntelligencePage() {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [loading, setLoading] = useState<boolean>(true);
  const [isFallback, setIsFallback] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Data states
  const [kpis, setKpis] = useState<EconomicOverviewKpis | null>(null);
  const [investments, setInvestments] = useState<InvestmentProposalItem[]>([]);
  const [totalInvestments, setTotalInvestments] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  const [sectors, setSectors] = useState<SectorSummaryItem[]>([]);
  const [districts, setDistricts] = useState<DistrictInvestmentItem[]>([]);
  const [infrastructure, setInfrastructure] = useState<IndustrialInfrastructureItem[]>([]);
  const [employmentData, setEmploymentData] = useState<EmploymentIntelligenceResponse | null>(null);
  const [bottlenecks, setBottlenecks] = useState<InvestmentBottleneckItem[]>([]);
  const [opportunities, setOpportunities] = useState<InvestmentOpportunityItem[]>([]);

  // Filter states
  const [tableFilters, setTableFilters] = useState<{
    sector?: string;
    district?: string;
    stage?: string;
    status?: string;
    search?: string;
  }>({});
  const [selectedKpiStatus, setSelectedKpiStatus] = useState<string>("ALL");

  // Modal states
  const [selectedInvestment, setSelectedInvestment] = useState<InvestmentProposalItem | null>(null);
  const [investmentDetail, setInvestmentDetail] = useState<InvestmentDetailResponse | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);

  // Create Proposal Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newInvestorName, setNewInvestorName] = useState("");
  const [newSector, setNewSector] = useState("Agro-Processing & Ethanol");
  const [newDistrictCode, setNewDistrictCode] = useState("BR-PUR");
  const [newDistrictName, setNewDistrictName] = useState("Purnia");
  const [newProposedCr, setNewProposedCr] = useState("150");
  const [newJobs, setNewJobs] = useState("350");
  const [isSubmittingProposal, setIsSubmittingProposal] = useState(false);

  // Fetch overview & ancillary data once
  const fetchGlobalData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const [
        kpiRes,
        secRes,
        distRes,
        infraRes,
        empRes,
        bnkRes,
        oppRes,
      ] = await Promise.all([
        EconomicIntelligenceService.getOverviewKpis(),
        EconomicIntelligenceService.getSectors(),
        EconomicIntelligenceService.getDistricts(),
        EconomicIntelligenceService.getInfrastructure(),
        EconomicIntelligenceService.getEmployment(),
        EconomicIntelligenceService.getBottlenecks(),
        EconomicIntelligenceService.getOpportunities(),
      ]);

      if (kpiRes.data) setKpis(kpiRes.data);
      if (secRes.data) setSectors(secRes.data);
      if (distRes.data) setDistricts(distRes.data);
      if (infraRes.data) setInfrastructure(infraRes.data);
      if (empRes.data) setEmploymentData(empRes.data);
      if (bnkRes.data) setBottlenecks(bnkRes.data);
      if (oppRes.data) setOpportunities(oppRes.data);

      setIsFallback(kpiRes.isFallback || secRes.isFallback);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to load economic intelligence data");
    } finally {
      setLoading(false);
    }
  };

  // Fetch investments with pagination and filters
  const fetchInvestments = async () => {
    try {
      const res = await EconomicIntelligenceService.getInvestments({
        page: currentPage,
        page_size: pageSize,
        sector: tableFilters.sector,
        district: tableFilters.district,
        stage: tableFilters.stage,
        status: tableFilters.status !== "ALL" ? tableFilters.status : undefined,
        search: tableFilters.search,
      });

      if (res.data) {
        setInvestments(res.data.investments);
        setTotalInvestments(res.data.total);
      }
    } catch (err) {
      console.error("Error fetching investments:", err);
    }
  };

  useEffect(() => {
    fetchGlobalData();
  }, []);

  useEffect(() => {
    fetchInvestments();
  }, [currentPage, tableFilters]);

  // Handle KPI card click filter
  const handleSelectKpiStatus = (status: string) => {
    setSelectedKpiStatus(status);
    setTableFilters((prev) => ({
      ...prev,
      status: status !== "ALL" ? status : undefined,
    }));
    setCurrentPage(1);
    if (activeTab === "overview") {
      setActiveTab("pipeline");
    }
  };

  // Open detail modal
  const handleOpenDetailModal = async (inv: InvestmentProposalItem) => {
    setSelectedInvestment(inv);
    setIsDetailModalOpen(true);
    const detailRes = await EconomicIntelligenceService.getInvestmentDetail(inv.investment_id);
    if (detailRes.data) {
      setInvestmentDetail(detailRes.data);
    }
  };

  // Create new proposal
  const handleCreateProposalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingProposal(true);
    try {
      await EconomicIntelligenceService.createInvestment({
        project_name: newProjectName,
        investor_name: newInvestorName,
        investor_category: "DOMESTIC_LARGE",
        sector: newSector,
        district_code: newDistrictCode,
        district_name: newDistrictName,
        division: "Purnia",
        project_location: `BIADA Industrial Estate, ${newDistrictName}`,
        investment_proposed_cr: parseFloat(newProposedCr) || 100,
        investment_approved_cr: parseFloat(newProposedCr) || 100,
        expected_employment: parseInt(newJobs, 10) || 200,
        pipeline_stage: "PROPOSAL_RECEIVED",
        responsible_department_code: "DEPT-IND",
      });
      setIsCreateModalOpen(false);
      setNewProjectName("");
      setNewInvestorName("");
      // Refresh list & KPIs
      fetchInvestments();
      fetchGlobalData();
    } catch (err) {
      console.error("Failed to create proposal:", err);
    } finally {
      setIsSubmittingProposal(false);
    }
  };

  const handleExportCsv = () => {
    const url = EconomicIntelligenceService.getCsvExportUrl();
    window.open(url, "_blank");
  };

  const tabs = [
    { id: "overview", label: "Overview & Analytics", icon: TrendingUp },
    { id: "pipeline", label: "Investment Pipeline", icon: Building },
    { id: "sectors", label: "Sectors & Clusters", icon: Layers },
    { id: "districts", label: "District Distribution", icon: MapPin },
    { id: "infrastructure", label: "BIADA Land & Parks", icon: Factory },
    { id: "employment", label: "Employment Delivery", icon: Users },
    { id: "bottlenecks", label: "Bottlenecks & Delays", icon: AlertTriangle },
    { id: "opportunities", label: "Industrial Opportunities", icon: Lightbulb },
    { id: "reporting", label: "Executive Briefings", icon: FileText },
  ];

  return (
    <div className="space-y-5 pb-12">
      {/* Page Header */}
      <PageHeader
        title="Economic & Investment"
        description="Bihar Macroeconomic Surveillance, Industrial Pipeline, BIADA Land Bank & Employment Telemetry"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Economic & Investment", href: "/economic" },
        ]}
        statusLabel="Module 4 Active"
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                fetchGlobalData();
                fetchInvestments();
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
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              New Proposal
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
      <EconomicOverviewKpiCards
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
            <EconomicChartsSection sectors={sectors} loading={loading && sectors.length === 0} />
            <InvestmentPipelineTable
              investments={investments}
              total={totalInvestments}
              page={currentPage}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onSelectInvestment={handleOpenDetailModal}
              onAddInvestment={() => setIsCreateModalOpen(true)}
              onExportCsv={handleExportCsv}
              onFilterChange={(filters) => {
                setTableFilters(filters);
                setCurrentPage(1);
              }}
              loading={loading && investments.length === 0}
            />
          </div>
        )}

        {activeTab === "pipeline" && (
          <InvestmentPipelineTable
            investments={investments}
            total={totalInvestments}
            page={currentPage}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onSelectInvestment={handleOpenDetailModal}
            onAddInvestment={() => setIsCreateModalOpen(true)}
            onExportCsv={handleExportCsv}
            onFilterChange={(filters) => {
              setTableFilters(filters);
              setCurrentPage(1);
            }}
            loading={loading && investments.length === 0}
          />
        )}

        {activeTab === "sectors" && (
          <SectorIntelligencePanel
            sectors={sectors}
            onSelectSector={(sectorName) => {
              setTableFilters((prev) => ({ ...prev, sector: sectorName }));
              setActiveTab("pipeline");
            }}
            loading={loading && sectors.length === 0}
          />
        )}

        {activeTab === "districts" && (
          <DistrictInvestmentPanel
            districts={districts}
            onSelectDistrict={(distCode) => {
              setTableFilters((prev) => ({ ...prev, district: distCode }));
              setActiveTab("pipeline");
            }}
            loading={loading && districts.length === 0}
          />
        )}

        {activeTab === "infrastructure" && (
          <IndustrialInfrastructurePanel
            infrastructure={infrastructure}
            loading={loading && infrastructure.length === 0}
          />
        )}

        {activeTab === "employment" && (
          <EmploymentIntelligencePanel
            employmentData={employmentData}
            loading={loading && !employmentData}
          />
        )}

        {activeTab === "bottlenecks" && (
          <InvestmentBottleneckPanel
            bottlenecks={bottlenecks}
            onUpdateBottleneck={async (bottleneckId, payload) => {
              await EconomicIntelligenceService.updateBottleneck(bottleneckId, payload);
              const bnkRes = await EconomicIntelligenceService.getBottlenecks();
              if (bnkRes.data) setBottlenecks(bnkRes.data);
            }}
            loading={loading && bottlenecks.length === 0}
          />
        )}

        {activeTab === "opportunities" && (
          <InvestmentOpportunityPanel
            opportunities={opportunities}
            loading={loading && opportunities.length === 0}
          />
        )}

        {activeTab === "reporting" && (
          <InvestmentReportingPanel
            kpis={kpis}
            onExportCsv={handleExportCsv}
            loading={loading && !kpis}
          />
        )}
      </div>

      {/* Investment Detail Modal */}
      <InvestmentDetailModal
        investment={selectedInvestment}
        detail={investmentDetail}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedInvestment(null);
          setInvestmentDetail(null);
        }}
        onAddMilestone={async (ms) => {
          if (!selectedInvestment) return;
          await EconomicIntelligenceService.createMilestone(selectedInvestment.investment_id, {
            milestone_name: ms.milestone_name || "New Milestone",
            planned_completion_date: ms.planned_completion_date || "2025-12-31",
            progress_pct: ms.progress_pct || 0,
            status: ms.status || "PENDING",
          });
          const res = await EconomicIntelligenceService.getInvestmentDetail(selectedInvestment.investment_id);
          if (res.data) setInvestmentDetail(res.data);
        }}
      />

      {/* Create Proposal Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl p-5 w-full max-w-lg space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-foreground">
              Register New Investment Proposal (SIPB)
            </h3>
            <p className="text-xs text-muted-foreground">
              Enter proposed industrial unit details for single-window tracking
            </p>

            <form onSubmit={handleCreateProposalSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-foreground block mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mithila Starch Refinery Unit"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-medium text-foreground block mb-1">
                  Investor / Company Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bihar Agro Commodities Pvt Ltd"
                  value={newInvestorName}
                  onChange={(e) => setNewInvestorName(e.target.value)}
                  className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-foreground block mb-1">Sector</label>
                  <select
                    value={newSector}
                    onChange={(e) => setNewSector(e.target.value)}
                    className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                  >
                    <option value="Agro-Processing & Ethanol">Agro-Processing & Ethanol</option>
                    <option value="Textile & Apparel">Textile & Apparel</option>
                    <option value="IT & Electronics ESDM">IT & Electronics ESDM</option>
                    <option value="Renewable Energy">Renewable Energy</option>
                    <option value="General Manufacturing">General Manufacturing</option>
                    <option value="Pharmaceuticals & Healthcare">Pharmaceuticals</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-foreground block mb-1">District</label>
                  <select
                    value={newDistrictCode}
                    onChange={(e) => {
                      setNewDistrictCode(e.target.value);
                      const nameMap: Record<string, string> = {
                        "BR-PUR": "Purnia",
                        "BR-PAT": "Patna",
                        "BR-MUZ": "Muzaffarpur",
                        "BR-BEG": "Begusarai",
                        "BR-BHA": "Bhagalpur",
                        "BR-GAY": "Gaya",
                        "BR-BUX": "Buxar",
                        "BR-SAM": "Samastipur",
                      };
                      setNewDistrictName(nameMap[e.target.value] || "Patna");
                    }}
                    className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                  >
                    <option value="BR-PUR">Purnia</option>
                    <option value="BR-PAT">Patna</option>
                    <option value="BR-MUZ">Muzaffarpur</option>
                    <option value="BR-BEG">Begusarai</option>
                    <option value="BR-BHA">Bhagalpur</option>
                    <option value="BR-GAY">Gaya</option>
                    <option value="BR-BUX">Buxar</option>
                    <option value="BR-SAM">Samastipur</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-foreground block mb-1">
                    Proposed Capex (₹ Cr)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newProposedCr}
                    onChange={(e) => setNewProposedCr(e.target.value)}
                    className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-foreground block mb-1">
                    Expected Direct Jobs
                  </label>
                  <input
                    type="number"
                    value={newJobs}
                    onChange={(e) => setNewJobs(e.target.value)}
                    className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3 py-1.5 text-xs rounded border border-border text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingProposal}
                  className="px-3 py-1.5 text-xs rounded bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50"
                >
                  {isSubmittingProposal ? "Submitting..." : "Submit Proposal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
