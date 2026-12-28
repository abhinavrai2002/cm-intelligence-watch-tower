/**
 * Frontend Service Layer for Economic & Investment Intelligence Module (Phase 7).
 * Manages HTTP communication with FastAPI backend endpoints under /economic-intelligence/*.
 * Implements fallback graceful degradation with cached / simulated datasets.
 */

import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import {
  EconomicOverviewKpis,
  InvestmentProposalItem,
  InvestmentProposalCreateRequest,
  InvestmentProposalUpdateRequest,
  InvestmentMilestoneItem,
  InvestmentMilestoneCreateRequest,
  IndustrialInfrastructureItem,
  InvestmentBottleneckItem,
  InvestmentBottleneckCreateRequest,
  InvestmentBottleneckUpdateRequest,
  InvestmentOpportunityItem,
  InvestmentDetailResponse,
  InvestmentListResponse,
  SectorSummaryItem,
  DistrictInvestmentItem,
  EmploymentIntelligenceResponse,
} from "@/types/economicIntelligence";
import {
  FALLBACK_ECONOMIC_KPIS,
  FALLBACK_INVESTMENTS,
  FALLBACK_SECTORS,
  FALLBACK_INFRASTRUCTURE,
  FALLBACK_BOTTLENECKS,
  FALLBACK_OPPORTUNITIES,
} from "@/config/fallbackEconomicIntelligenceData";

export interface ServiceResult<T> {
  data: T;
  isFallback: boolean;
  error: string | null;
}

export const EconomicIntelligenceService = {
  /**
   * Fetch executive KPI overview for Bihar industrial investments.
   */
  async getOverviewKpis(): Promise<ServiceResult<EconomicOverviewKpis>> {
    try {
      const response = await apiFetch<EconomicOverviewKpis>(
        API_CONFIG.endpoints.economicIntelligenceOverview
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Economic Overview API failed, using fallback:", err);
      return {
        data: FALLBACK_ECONOMIC_KPIS,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load overview KPIs",
      };
    }
  },

  /**
   * Fetch paginated list of investment proposals with filtering.
   */
  async getInvestments(params?: {
    sector?: string;
    district?: string;
    stage?: string;
    status?: string;
    search?: string;
    page?: number;
    page_size?: number;
    sort_by?: string;
    sort_order?: "asc" | "desc";
  }): Promise<ServiceResult<InvestmentListResponse>> {
    try {
      const query = new URLSearchParams();
      if (params?.sector && params.sector !== "ALL") query.append("sector", params.sector);
      if (params?.district && params.district !== "ALL") query.append("district", params.district);
      if (params?.stage && params.stage !== "ALL") query.append("stage", params.stage);
      if (params?.status && params.status !== "ALL") query.append("status", params.status);
      if (params?.search) query.append("search", params.search);
      if (params?.page) query.append("page", String(params.page));
      if (params?.page_size) query.append("page_size", String(params.page_size));
      if (params?.sort_by) query.append("sort_by", params.sort_by);
      if (params?.sort_order) query.append("sort_order", params.sort_order);

      const qs = query.toString();
      const endpoint = `${API_CONFIG.endpoints.economicIntelligenceInvestments}${qs ? `?${qs}` : ""}`;
      const response = await apiFetch<InvestmentListResponse>(endpoint);

      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Investments list API failed, using fallback:", err);
      let filtered = [...FALLBACK_INVESTMENTS];
      if (params?.sector && params.sector !== "ALL") {
        filtered = filtered.filter((i) => i.sector === params.sector);
      }
      if (params?.district && params.district !== "ALL") {
        filtered = filtered.filter((i) => i.district_code === params.district);
      }
      if (params?.stage && params.stage !== "ALL") {
        filtered = filtered.filter((i) => i.pipeline_stage === params.stage);
      }
      if (params?.status && params.status !== "ALL") {
        filtered = filtered.filter((i) => i.project_status === params.status);
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (i) =>
            i.project_name.toLowerCase().includes(q) ||
            i.investor_name.toLowerCase().includes(q) ||
            i.investment_id.toLowerCase().includes(q)
        );
      }

      const total = filtered.length;
      const page = params?.page || 1;
      const pageSize = params?.page_size || 10;
      const start = (page - 1) * pageSize;
      const paginated = filtered.slice(start, start + pageSize);

      return {
        data: {
          total,
          filtered: total,
          page,
          page_size: pageSize,
          total_pages: Math.max(1, Math.ceil(total / pageSize)),
          investments: paginated,
        },
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load investments",
      };
    }
  },

  /**
   * Fetch single investment proposal detail with milestones, bottlenecks, and timeline.
   */
  async getInvestmentDetail(investmentId: string): Promise<ServiceResult<InvestmentDetailResponse | null>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.economicIntelligenceInvestments}/${investmentId}`;
      const response = await apiFetch<InvestmentDetailResponse>(endpoint);
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn(`Investment detail API failed for ${investmentId}, using fallback:`, err);
      const inv = FALLBACK_INVESTMENTS.find((i) => i.investment_id === investmentId);
      if (!inv) {
        return { data: null, isFallback: true, error: "Investment proposal not found" };
      }
      const bnk = FALLBACK_BOTTLENECKS.filter((b) => b.investment_id === investmentId);
      return {
        data: {
          investment: inv,
          milestones: [
            {
              id: 101,
              milestone_id: "MS-01",
              investment_id: inv.investment_id,
              milestone_name: "SIPB Stage 1 In-Principle Clearance",
              description: "Single Window Clearance Committee statutory approval",
              planned_completion_date: "2023-06-30",
              actual_completion_date: "2023-06-20",
              progress_pct: 100,
              status: "COMPLETED",
              responsible_agency: "SIPB Secretariat / Industries Dept",
              evidence_doc_name: "SIPB_Clearance_Notice_2023.pdf",
              remarks: "Statutory single-window clearance approved unconditionally.",
            },
            {
              id: 102,
              milestone_id: "MS-02",
              investment_id: inv.investment_id,
              milestone_name: "Industrial Land Possession & Lease Agreement",
              description: "BIADA Industrial Land lease execution and boundary handover",
              planned_completion_date: "2023-11-30",
              actual_completion_date: "2023-11-15",
              progress_pct: 100,
              status: "COMPLETED",
              responsible_agency: "BIADA",
              evidence_doc_name: "BIADA_Lease_Possession_Letter.pdf",
              remarks: "Possession handed over with boundary fencing.",
            },
            {
              id: 103,
              milestone_id: "MS-03",
              investment_id: inv.investment_id,
              milestone_name: "Civil Construction & Equipment Erection",
              description: "Main refinery shed, boiler foundation and silos",
              planned_completion_date: "2024-10-31",
              actual_completion_date: "2024-11-05",
              progress_pct: 95,
              status: "IN_PROGRESS",
              responsible_agency: "Lead EPC Contractor",
              evidence_doc_name: "EPC_Progress_Inspection_Q3.pdf",
              remarks: "Heavy machinery imported and civil structural erection ongoing.",
            },
          ],
          bottlenecks: bnk,
          timeline: [
            { event: "Proposal Submitted", date: inv.proposal_date, status: "COMPLETED" },
            { event: "SIPB Approved", date: inv.approval_date || "2023-06-01", status: "COMPLETED" },
            { event: "Expected Commissioning", date: inv.expected_completion_date || "2025-12-31", status: "PENDING" },
          ],
          alerts: bnk.map((b) => ({
            severity: b.severity,
            title: `Bottleneck: ${b.category}`,
            message: b.description,
            date: b.identified_date,
          })),
          is_demo_data: true,
        },
        isFallback: true,
        error: null,
      };
    }
  },

  /**
   * Create a new investment proposal.
   */
  async createInvestment(
    payload: InvestmentProposalCreateRequest
  ): Promise<ServiceResult<InvestmentProposalItem>> {
    try {
      const response = await apiFetch<InvestmentProposalItem>(
        API_CONFIG.endpoints.economicIntelligenceInvestments,
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error("Failed to create investment proposal:", err);
      throw err;
    }
  },

  /**
   * Update an existing investment proposal.
   */
  async updateInvestment(
    investmentId: string,
    payload: InvestmentProposalUpdateRequest
  ): Promise<ServiceResult<InvestmentProposalItem>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.economicIntelligenceInvestments}/${investmentId}`;
      const response = await apiFetch<InvestmentProposalItem>(endpoint, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error(`Failed to update investment proposal ${investmentId}:`, err);
      throw err;
    }
  },

  /**
   * Fetch milestones for a specific investment project.
   */
  async getMilestones(investmentId: string): Promise<ServiceResult<InvestmentMilestoneItem[]>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.economicIntelligenceInvestments}/${investmentId}/milestones`;
      const response = await apiFetch<InvestmentMilestoneItem[]>(endpoint);
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn(`Milestones API failed for ${investmentId}, using fallback:`, err);
      return {
        data: [],
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load milestones",
      };
    }
  },

  /**
   * Create milestone for an investment project.
   */
  async createMilestone(
    investmentId: string,
    payload: InvestmentMilestoneCreateRequest
  ): Promise<ServiceResult<InvestmentMilestoneItem>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.economicIntelligenceInvestments}/${investmentId}/milestones`;
      const response = await apiFetch<InvestmentMilestoneItem>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error(`Failed to create milestone for ${investmentId}:`, err);
      throw err;
    }
  },

  /**
   * Fetch sector-level intelligence breakdown.
   */
  async getSectors(): Promise<ServiceResult<SectorSummaryItem[]>> {
    try {
      const response = await apiFetch<SectorSummaryItem[]>(
        API_CONFIG.endpoints.economicIntelligenceSectors
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Sectors API failed, using fallback:", err);
      return {
        data: FALLBACK_SECTORS,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load sectors",
      };
    }
  },

  /**
   * Fetch district-level investment telemetry across Bihar.
   */
  async getDistricts(params?: {
    division?: string;
    min_investment?: number;
  }): Promise<ServiceResult<DistrictInvestmentItem[]>> {
    try {
      const query = new URLSearchParams();
      if (params?.division && params.division !== "ALL") query.append("division", params.division);
      if (params?.min_investment) query.append("min_investment", String(params.min_investment));

      const qs = query.toString();
      const endpoint = `${API_CONFIG.endpoints.economicIntelligenceDistricts}${qs ? `?${qs}` : ""}`;
      const response = await apiFetch<DistrictInvestmentItem[]>(endpoint);
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Districts investment API failed, using fallback:", err);
      return {
        data: [],
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load districts",
      };
    }
  },

  /**
   * Fetch industrial infrastructure assets (BIADA parks, estates, logistics).
   */
  async getInfrastructure(params?: {
    district?: string;
    infra_type?: string;
    status?: string;
  }): Promise<ServiceResult<IndustrialInfrastructureItem[]>> {
    try {
      const query = new URLSearchParams();
      if (params?.district && params.district !== "ALL") query.append("district", params.district);
      if (params?.infra_type && params.infra_type !== "ALL") query.append("infra_type", params.infra_type);
      if (params?.status && params.status !== "ALL") query.append("status", params.status);

      const qs = query.toString();
      const endpoint = `${API_CONFIG.endpoints.economicIntelligenceInfrastructure}${qs ? `?${qs}` : ""}`;
      const response = await apiFetch<IndustrialInfrastructureItem[]>(endpoint);
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Infrastructure API failed, using fallback:", err);
      return {
        data: FALLBACK_INFRASTRUCTURE,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load infrastructure",
      };
    }
  },

  /**
   * Fetch employment generation intelligence (committed vs realized).
   */
  async getEmployment(): Promise<ServiceResult<EmploymentIntelligenceResponse>> {
    try {
      const response = await apiFetch<EmploymentIntelligenceResponse>(
        API_CONFIG.endpoints.economicIntelligenceEmployment
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Employment intelligence API failed, using fallback:", err);
      return {
        data: {
          total_committed_employment: 12270,
          total_realized_employment: 7460,
          realization_gap: 4810,
          realization_rate_pct: 60.8,
          sector_employment: [
            { sector: "Agro-Processing & Ethanol", committed: 2750, realized: 1960, realization_rate_pct: 71.3 },
            { sector: "Textile & Apparel", committed: 3600, realized: 2350, realization_rate_pct: 65.3 },
            { sector: "IT & Electronics ESDM", committed: 1800, realized: 950, realization_rate_pct: 52.8 },
            { sector: "FMCG & Food Processing", committed: 1720, realized: 1200, realization_rate_pct: 69.8 },
            { sector: "Renewable Energy", committed: 1200, realized: 400, realization_rate_pct: 33.3 },
            { sector: "Pharmaceuticals & Healthcare", committed: 1200, realized: 600, realization_rate_pct: 50.0 },
          ],
          district_employment: [
            { district: "Patna", committed: 3600, realized: 2150, realization_rate_pct: 59.7 },
            { district: "Muzaffarpur", committed: 3200, realized: 2100, realization_rate_pct: 65.6 },
            { district: "Purnia", committed: 1450, realized: 1100, realization_rate_pct: 75.9 },
            { district: "Gaya", committed: 1620, realized: 910, realization_rate_pct: 56.2 },
            { district: "Bhagalpur", committed: 1200, realized: 600, realization_rate_pct: 50.0 },
            { district: "Buxar", committed: 1200, realized: 600, realization_rate_pct: 50.0 },
          ],
          is_demo_data: true,
        },
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load employment data",
      };
    }
  },

  /**
   * Fetch active bottlenecks with optional filtering.
   */
  async getBottlenecks(params?: {
    status?: string;
    severity?: string;
    district?: string;
  }): Promise<ServiceResult<InvestmentBottleneckItem[]>> {
    try {
      const query = new URLSearchParams();
      if (params?.status && params.status !== "ALL") query.append("status", params.status);
      if (params?.severity && params.severity !== "ALL") query.append("severity", params.severity);
      if (params?.district && params.district !== "ALL") query.append("district", params.district);

      const qs = query.toString();
      const endpoint = `${API_CONFIG.endpoints.economicIntelligenceBottlenecks}${qs ? `?${qs}` : ""}`;
      const response = await apiFetch<InvestmentBottleneckItem[]>(endpoint);
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Bottlenecks API failed, using fallback:", err);
      let list = [...FALLBACK_BOTTLENECKS];
      if (params?.status && params.status !== "ALL") {
        list = list.filter((b) => b.status === params.status);
      }
      if (params?.severity && params.severity !== "ALL") {
        list = list.filter((b) => b.severity === params.severity);
      }
      return {
        data: list,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load bottlenecks",
      };
    }
  },

  /**
   * Create a new bottleneck.
   */
  async createBottleneck(
    payload: InvestmentBottleneckCreateRequest
  ): Promise<ServiceResult<InvestmentBottleneckItem>> {
    try {
      const response = await apiFetch<InvestmentBottleneckItem>(
        API_CONFIG.endpoints.economicIntelligenceBottlenecks,
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error("Failed to create bottleneck:", err);
      throw err;
    }
  },

  /**
   * Update bottleneck status or resolution notes.
   */
  async updateBottleneck(
    bottleneckId: string,
    payload: InvestmentBottleneckUpdateRequest
  ): Promise<ServiceResult<InvestmentBottleneckItem>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.economicIntelligenceBottlenecks}/${bottleneckId}`;
      const response = await apiFetch<InvestmentBottleneckItem>(endpoint, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error(`Failed to update bottleneck ${bottleneckId}:`, err);
      throw err;
    }
  },

  /**
   * Fetch rule-based industrial opportunities.
   */
  async getOpportunities(params?: {
    sector?: string;
    review_status?: string;
  }): Promise<ServiceResult<InvestmentOpportunityItem[]>> {
    try {
      const query = new URLSearchParams();
      if (params?.sector && params.sector !== "ALL") query.append("sector", params.sector);
      if (params?.review_status && params.review_status !== "ALL") query.append("review_status", params.review_status);

      const qs = query.toString();
      const endpoint = `${API_CONFIG.endpoints.economicIntelligenceOpportunities}${qs ? `?${qs}` : ""}`;
      const response = await apiFetch<InvestmentOpportunityItem[]>(endpoint);
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Opportunities API failed, using fallback:", err);
      return {
        data: FALLBACK_OPPORTUNITIES,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load opportunities",
      };
    }
  },

  /**
   * Fetch synthesized executive report analytics.
   */
  async getReports(): Promise<ServiceResult<Record<string, any>>> {
    try {
      const response = await apiFetch<Record<string, any>>(
        API_CONFIG.endpoints.economicIntelligenceReports
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Reports API failed, using fallback:", err);
      return {
        data: {
          title: "Executive Economic & Industrial Investment Review",
          generated_date: new Date().toISOString(),
          kpis: FALLBACK_ECONOMIC_KPIS,
          top_bottlenecks: FALLBACK_BOTTLENECKS,
          opportunities: FALLBACK_OPPORTUNITIES,
        },
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load reports",
      };
    }
  },

  /**
   * Get CSV export download URL.
   */
  getCsvExportUrl(): string {
    return `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.economicIntelligenceExportCsv}`;
  },
};
