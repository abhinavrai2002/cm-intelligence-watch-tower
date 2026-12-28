/**
 * Frontend Service Layer for Public Grievance Intelligence Module (Phase 8).
 * Manages HTTP communication with FastAPI backend endpoints under /grievance-intelligence/*.
 * Implements fallback graceful degradation with cached / simulated datasets.
 */

import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import {
  GrievanceOverviewKpis,
  GrievanceRecordItem,
  GrievanceCreateRequest,
  GrievanceUpdateRequest,
  GrievanceAssignRequest,
  GrievanceStatusRequest,
  GrievanceResolveRequest,
  GrievanceVerifyRequest,
  GrievanceReopenRequest,
  GrievanceEscalateRequest,
  GrievanceFeedbackRequest,
  GrievanceTimelineItem,
  GrievanceEscalationItem,
  GrievanceRecurringClusterItem,
  GrievanceAlertItem,
  GrievanceCategoryItem,
  GrievanceDetailResponse,
  GrievanceListResponse,
  DistrictGrievanceItem,
  DepartmentGrievanceItem,
  SlaMonitoringResponse,
  GrievanceHotspotsResponse,
} from "@/types/grievanceIntelligence";
import {
  FALLBACK_GRIEVANCE_KPIS,
  FALLBACK_GRIEVANCES,
  FALLBACK_GRIEVANCE_CATEGORIES,
  FALLBACK_GRIEVANCE_DISTRICTS,
  FALLBACK_GRIEVANCE_DEPARTMENTS,
  FALLBACK_GRIEVANCE_ESCALATIONS,
  FALLBACK_RECURRING_CLUSTERS,
  FALLBACK_GRIEVANCE_ALERTS,
  FALLBACK_SLA_MONITORING,
} from "@/config/fallbackGrievanceIntelligenceData";

export interface ServiceResult<T> {
  data: T;
  isFallback: boolean;
  error: string | null;
}

export const GrievanceIntelligenceService = {
  /**
   * Fetch executive KPI summary across state citizen grievances.
   */
  async getOverviewKpis(): Promise<ServiceResult<GrievanceOverviewKpis>> {
    try {
      const response = await apiFetch<GrievanceOverviewKpis>(
        API_CONFIG.endpoints.grievanceIntelligenceOverview
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Grievance Overview API failed, using fallback:", err);
      return {
        data: FALLBACK_GRIEVANCE_KPIS,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load grievance overview",
      };
    }
  },

  /**
   * Fetch paginated list of public grievances with filtering.
   */
  async getGrievances(params?: {
    category?: string;
    district?: string;
    department?: string;
    priority?: string;
    status?: string;
    sla_status?: string;
    is_overdue?: boolean;
    is_escalated?: boolean;
    search?: string;
    page?: number;
    page_size?: number;
    sort_by?: string;
    sort_order?: "asc" | "desc";
  }): Promise<ServiceResult<GrievanceListResponse>> {
    try {
      const query = new URLSearchParams();
      if (params?.category && params.category !== "ALL") query.append("category", params.category);
      if (params?.district && params.district !== "ALL") query.append("district", params.district);
      if (params?.department && params.department !== "ALL") query.append("department", params.department);
      if (params?.priority && params.priority !== "ALL") query.append("priority", params.priority);
      if (params?.status && params.status !== "ALL") query.append("status", params.status);
      if (params?.sla_status && params.sla_status !== "ALL") query.append("sla_status", params.sla_status);
      if (params?.is_overdue !== undefined) query.append("is_overdue", String(params.is_overdue));
      if (params?.is_escalated !== undefined) query.append("is_escalated", String(params.is_escalated));
      if (params?.search) query.append("search", params.search);
      if (params?.page) query.append("page", String(params.page));
      if (params?.page_size) query.append("page_size", String(params.page_size));
      if (params?.sort_by) query.append("sort_by", params.sort_by);
      if (params?.sort_order) query.append("sort_order", params.sort_order);

      const qs = query.toString();
      const endpoint = `${API_CONFIG.endpoints.grievanceIntelligenceRegister}${qs ? `?${qs}` : ""}`;
      const response = await apiFetch<GrievanceListResponse>(endpoint);

      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Grievances list API failed, using fallback:", err);
      let filtered = [...FALLBACK_GRIEVANCES];
      if (params?.category && params.category !== "ALL") {
        filtered = filtered.filter((g) => g.category_code === params.category || g.category_name === params.category);
      }
      if (params?.district && params.district !== "ALL") {
        filtered = filtered.filter((g) => g.district_code === params.district);
      }
      if (params?.department && params.department !== "ALL") {
        filtered = filtered.filter((g) => g.department_code === params.department);
      }
      if (params?.priority && params.priority !== "ALL") {
        filtered = filtered.filter((g) => g.priority === params.priority);
      }
      if (params?.status && params.status !== "ALL") {
        filtered = filtered.filter((g) => g.status === params.status);
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (g) =>
            g.subject.toLowerCase().includes(q) ||
            g.grievance_id.toLowerCase().includes(q) ||
            g.district_name.toLowerCase().includes(q) ||
            g.department_name.toLowerCase().includes(q)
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
          grievances: paginated,
        },
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load grievances",
      };
    }
  },

  /**
   * Fetch single grievance detail profile with timeline, escalations, and alerts.
   */
  async getGrievanceDetail(grievanceId: string): Promise<ServiceResult<GrievanceDetailResponse | null>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.grievanceIntelligenceGrievances}/${grievanceId}`;
      const response = await apiFetch<GrievanceDetailResponse>(endpoint);
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn(`Grievance detail API failed for ${grievanceId}, using fallback:`, err);
      const grv = FALLBACK_GRIEVANCES.find((g) => g.grievance_id === grievanceId);
      if (!grv) {
        return { data: null, isFallback: true, error: "Grievance not found" };
      }
      const escs = FALLBACK_GRIEVANCE_ESCALATIONS.filter((e) => e.grievance_id === grievanceId);
      return {
        data: {
          grievance: grv,
          timeline: [
            {
              id: 1,
              grievance_id: grv.grievance_id,
              event_type: "REGISTRATION",
              from_status: null,
              to_status: "REGISTERED",
              action_by: "District Lok Shikayat Kendra",
              remarks: `Registered under BPGRA via ${grv.source_channel}`,
              evidence_url: null,
              event_date: `${grv.registration_date} 10:30:00`,
            },
          ],
          escalations: escs,
          alerts: FALLBACK_GRIEVANCE_ALERTS.filter(
            (a) => a.district_code === grv.district_code || a.department_code === grv.department_code
          ),
          recurring_cluster: FALLBACK_RECURRING_CLUSTERS.find((c) => c.cluster_id === grv.recurring_cluster_id),
          is_demo_data: true,
        },
        isFallback: true,
        error: null,
      };
    }
  },

  /**
   * Register a new citizen grievance.
   */
  async createGrievance(payload: GrievanceCreateRequest): Promise<ServiceResult<GrievanceRecordItem>> {
    try {
      const response = await apiFetch<GrievanceRecordItem>(
        API_CONFIG.endpoints.grievanceIntelligenceRegister,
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
      console.error("Failed to register grievance:", err);
      throw err;
    }
  },

  /**
   * Assign officer to grievance.
   */
  async assignGrievance(
    grievanceId: string,
    payload: GrievanceAssignRequest
  ): Promise<ServiceResult<GrievanceRecordItem>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.grievanceIntelligenceGrievances}/${grievanceId}/assign`;
      const response = await apiFetch<GrievanceRecordItem>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error(`Failed to assign grievance ${grievanceId}:`, err);
      throw err;
    }
  },

  /**
   * Update status of grievance.
   */
  async updateStatus(
    grievanceId: string,
    payload: GrievanceStatusRequest
  ): Promise<ServiceResult<GrievanceRecordItem>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.grievanceIntelligenceGrievances}/${grievanceId}/status`;
      const response = await apiFetch<GrievanceRecordItem>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error(`Failed to update grievance status ${grievanceId}:`, err);
      throw err;
    }
  },

  /**
   * Submit resolution for a grievance.
   */
  async resolveGrievance(
    grievanceId: string,
    payload: GrievanceResolveRequest
  ): Promise<ServiceResult<GrievanceRecordItem>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.grievanceIntelligenceGrievances}/${grievanceId}/resolve`;
      const response = await apiFetch<GrievanceRecordItem>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error(`Failed to resolve grievance ${grievanceId}:`, err);
      throw err;
    }
  },

  /**
   * Verify or reject grievance resolution.
   */
  async verifyResolution(
    grievanceId: string,
    payload: GrievanceVerifyRequest
  ): Promise<ServiceResult<GrievanceRecordItem>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.grievanceIntelligenceGrievances}/${grievanceId}/verify`;
      const response = await apiFetch<GrievanceRecordItem>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error(`Failed to verify grievance ${grievanceId}:`, err);
      throw err;
    }
  },

  /**
   * Reopen a grievance.
   */
  async reopenGrievance(
    grievanceId: string,
    payload: GrievanceReopenRequest
  ): Promise<ServiceResult<GrievanceRecordItem>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.grievanceIntelligenceGrievances}/${grievanceId}/reopen`;
      const response = await apiFetch<GrievanceRecordItem>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error(`Failed to reopen grievance ${grievanceId}:`, err);
      throw err;
    }
  },

  /**
   * Escalate grievance to higher authority.
   */
  async escalateGrievance(
    grievanceId: string,
    payload: GrievanceEscalateRequest
  ): Promise<ServiceResult<GrievanceEscalationItem>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.grievanceIntelligenceGrievances}/${grievanceId}/escalate`;
      const response = await apiFetch<GrievanceEscalationItem>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error(`Failed to escalate grievance ${grievanceId}:`, err);
      throw err;
    }
  },

  /**
   * Record citizen satisfaction rating and comment.
   */
  async submitFeedback(
    grievanceId: string,
    payload: GrievanceFeedbackRequest
  ): Promise<ServiceResult<GrievanceRecordItem>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.grievanceIntelligenceGrievances}/${grievanceId}/feedback`;
      const response = await apiFetch<GrievanceRecordItem>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err) {
      console.error(`Failed to submit feedback for ${grievanceId}:`, err);
      throw err;
    }
  },

  /**
   * Fetch configurable taxonomy categories.
   */
  async getCategories(): Promise<ServiceResult<GrievanceCategoryItem[]>> {
    try {
      const response = await apiFetch<GrievanceCategoryItem[]>(
        API_CONFIG.endpoints.grievanceIntelligenceCategories
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Categories API failed, using fallback:", err);
      return {
        data: FALLBACK_GRIEVANCE_CATEGORIES,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load categories",
      };
    }
  },

  /**
   * Fetch 38-District grievance performance telemetry.
   */
  async getDistricts(): Promise<ServiceResult<DistrictGrievanceItem[]>> {
    try {
      const response = await apiFetch<DistrictGrievanceItem[]>(
        API_CONFIG.endpoints.grievanceIntelligenceDistricts
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("District grievances API failed, using fallback:", err);
      return {
        data: FALLBACK_GRIEVANCE_DISTRICTS,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load district analytics",
      };
    }
  },

  /**
   * Fetch department grievance performance telemetry.
   */
  async getDepartments(): Promise<ServiceResult<DepartmentGrievanceItem[]>> {
    try {
      const response = await apiFetch<DepartmentGrievanceItem[]>(
        API_CONFIG.endpoints.grievanceIntelligenceDepartments
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Department grievances API failed, using fallback:", err);
      return {
        data: FALLBACK_GRIEVANCE_DEPARTMENTS,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load department analytics",
      };
    }
  },

  /**
   * Fetch SLA compliance and monitoring analytics.
   */
  async getSlaMonitoring(): Promise<ServiceResult<SlaMonitoringResponse>> {
    try {
      const response = await apiFetch<SlaMonitoringResponse>(
        API_CONFIG.endpoints.grievanceIntelligenceSla
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("SLA Monitoring API failed, using fallback:", err);
      return {
        data: FALLBACK_SLA_MONITORING,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load SLA analytics",
      };
    }
  },

  /**
   * Fetch active administrative escalations.
   */
  async getEscalations(): Promise<ServiceResult<GrievanceEscalationItem[]>> {
    try {
      const response = await apiFetch<GrievanceEscalationItem[]>(
        API_CONFIG.endpoints.grievanceIntelligenceEscalations
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Escalations API failed, using fallback:", err);
      return {
        data: FALLBACK_GRIEVANCE_ESCALATIONS,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load escalations",
      };
    }
  },

  /**
   * Fetch recurring complaints and root-cause clusters.
   */
  async getRecurringIssues(): Promise<ServiceResult<GrievanceRecurringClusterItem[]>> {
    try {
      const response = await apiFetch<GrievanceRecurringClusterItem[]>(
        API_CONFIG.endpoints.grievanceIntelligenceRecurringIssues
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Recurring issues API failed, using fallback:", err);
      return {
        data: FALLBACK_RECURRING_CLUSTERS,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load recurring issues",
      };
    }
  },

  /**
   * Fetch grievance hotspots and surge warnings.
   */
  async getHotspots(): Promise<ServiceResult<GrievanceHotspotsResponse>> {
    try {
      const response = await apiFetch<GrievanceHotspotsResponse>(
        API_CONFIG.endpoints.grievanceIntelligenceHotspots
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Hotspots API failed, using fallback:", err);
      return {
        data: {
          surging_districts: [
            { district_code: "BR-PAT", district_name: "Patna", pending: 210, overdue: 45, hotspot_reason: "High overdue backlog in Electricity" },
            { district_code: "BR-BHA", district_name: "Bhagalpur", pending: 165, overdue: 42, hotspot_reason: "High overdue backlog in Revenue Mutation" },
          ],
          backlog_departments: [
            { department_code: "DEPT-RWD", department_name: "Rural Works Department", pending: 460, overdue: 92, resolution_rate: 83.8 },
            { department_code: "DEPT-REV", department_name: "Revenue & Land Reforms Department", pending: 510, overdue: 124, resolution_rate: 79.5 },
          ],
          sla_breach_hotspots: [
            { district: "Patna", category: "Roads & Rural Connectivity", breach_count: 45, lead_time_days: 24.5 },
            { district: "Bhagalpur", category: "Land Records & Revenue Mutation", breach_count: 42, lead_time_days: 28.2 },
          ],
          recurring_clusters: FALLBACK_RECURRING_CLUSTERS,
          alerts: FALLBACK_GRIEVANCE_ALERTS,
          is_demo_data: true,
        },
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load hotspots",
      };
    }
  },

  /**
   * Fetch grievance alerts.
   */
  async getAlerts(): Promise<ServiceResult<GrievanceAlertItem[]>> {
    try {
      const response = await apiFetch<GrievanceAlertItem[]>(
        API_CONFIG.endpoints.grievanceIntelligenceAlerts
      );
      return {
        data: response.data,
        isFallback: response.metadata?.data_mode === "simulated",
        error: null,
      };
    } catch (err) {
      console.warn("Alerts API failed, using fallback:", err);
      return {
        data: FALLBACK_GRIEVANCE_ALERTS,
        isFallback: true,
        error: err instanceof Error ? err.message : "Failed to load alerts",
      };
    }
  },

  /**
   * Fetch executive summary reports.
   */
  async getReports(): Promise<ServiceResult<Record<string, any>>> {
    try {
      const response = await apiFetch<Record<string, any>>(
        API_CONFIG.endpoints.grievanceIntelligenceReports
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
          title: "Statewide Public Grievance Intelligence & Redressal Performance Report",
          jurisdiction: "Government of Bihar",
          kpis: FALLBACK_GRIEVANCE_KPIS,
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
    return `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.grievanceIntelligenceExportCsv}`;
  },
};
