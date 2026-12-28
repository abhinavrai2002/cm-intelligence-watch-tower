/**
 * District & Divisional Intelligence API Service (Phase 5).
 * Communicates with FastAPI backend under /api/v1/district-intelligence
 * with graceful fallback to simulated DEMO DATA if the backend is offline.
 */

import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import {
  DistrictKpiSummary,
  DivisionDetail,
  DistrictOverviewItem,
  DistrictIndicatorItem,
  DistrictProjectItem,
  DistrictAlertItem,
  DistrictInsightItem,
  DistrictComparisonResponse,
  DivisionComparisonResponse,
  DistrictProfileResponse,
  DistrictListResponse,
  ProjectListResponse,
  ProjectCreateRequest,
  ProjectUpdateRequest,
  DistrictGeoData,
} from "@/types/districtIntelligence";
import {
  FALLBACK_DISTRICT_SUMMARY,
  FALLBACK_DIVISIONS,
  FALLBACK_DISTRICTS,
  FALLBACK_DISTRICT_LIST,
  FALLBACK_PROJECTS,
  FALLBACK_PROJECT_LIST,
  FALLBACK_ALERTS,
  FALLBACK_INSIGHTS,
} from "@/config/fallbackDistrictIntelligenceData";

export interface ServiceResult<T> {
  data: T | null;
  isFallback: boolean;
  error: string | null;
}

export const DistrictIntelligenceService = {
  /**
   * Fetch executive KPI metrics for District & Divisional Intelligence.
   */
  async getSummary(): Promise<ServiceResult<DistrictKpiSummary>> {
    try {
      const response = await apiFetch<DistrictKpiSummary>(
        API_CONFIG.endpoints.districtIntelligenceSummary
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load summary";
      return {
        data: FALLBACK_DISTRICT_SUMMARY,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch all 9 administrative divisions of Bihar.
   */
  async getDivisions(): Promise<ServiceResult<DivisionDetail[]>> {
    try {
      const response = await apiFetch<DivisionDetail[]>(
        API_CONFIG.endpoints.districtIntelligenceDivisions
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load divisions";
      return {
        data: FALLBACK_DIVISIONS,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch filtered, sorted, paginated register of Bihar districts.
   */
  async getDistricts(params?: {
    division?: string;
    status?: string;
    search?: string;
    sort_by?: string;
    sort_order?: string;
    page?: number;
    page_size?: number;
  }): Promise<ServiceResult<DistrictListResponse>> {
    try {
      const query = new URLSearchParams();
      if (params?.division && params.division !== "ALL") query.append("division", params.division);
      if (params?.status && params.status !== "ALL") query.append("status", params.status);
      if (params?.search) query.append("search", params.search);
      if (params?.sort_by) query.append("sort_by", params.sort_by);
      if (params?.sort_order) query.append("sort_order", params.sort_order);
      if (params?.page) query.append("page", String(params.page));
      if (params?.page_size) query.append("page_size", String(params.page_size));

      const endpoint = `${API_CONFIG.endpoints.districtIntelligenceDistricts}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<DistrictListResponse>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load districts";

      let list = [...FALLBACK_DISTRICTS];
      if (params?.division && params.division !== "ALL") {
        list = list.filter((d) => d.division.toLowerCase() === params.division!.toLowerCase());
      }
      if (params?.status && params.status !== "ALL") {
        list = list.filter((d) => d.performance_status.toUpperCase() === params.status!.toUpperCase());
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        list = list.filter((d) => d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q) || d.headquarters.toLowerCase().includes(q));
      }

      return {
        data: {
          total: FALLBACK_DISTRICTS.length,
          filtered: list.length,
          page: params?.page || 1,
          page_size: params?.page_size || 10,
          total_pages: Math.ceil(list.length / (params?.page_size || 10)) || 1,
          districts: list,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch comprehensive single district profile.
   */
  async getDistrictProfile(districtId: string): Promise<ServiceResult<DistrictProfileResponse>> {
    try {
      const response = await apiFetch<DistrictProfileResponse>(
        `${API_CONFIG.endpoints.districtIntelligenceDistricts}/${districtId}`
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load district profile";
      const match =
        FALLBACK_DISTRICTS.find(
          (d) => d.code.toLowerCase() === districtId.toLowerCase() || d.name.toLowerCase() === districtId.toLowerCase()
        ) || FALLBACK_DISTRICTS[0];

      return {
        data: {
          district: match,
          indicators: [
            { indicator_id: "IND-01", district_code: match.code, name: "Rural Road Surfacing %", category: "INFRASTRUCTURE", value: 91.2, unit: "%", benchmark: 85.0, trend: "IMPROVING", reporting_period: "2026-Q1", data_source: "RCD Portal", responsible_department: "Road Construction" },
            { indicator_id: "IND-02", district_code: match.code, name: "Institutional Delivery Coverage", category: "HEALTH", value: 95.4, unit: "%", benchmark: 90.0, trend: "IMPROVING", reporting_period: "2026-Q1", data_source: "HMIS Bihar", responsible_department: "Health" },
            { indicator_id: "IND-03", district_code: match.code, name: "Smart Classroom Saturation in Schools", category: "EDUCATION", value: 78.0, unit: "%", benchmark: 75.0, trend: "IMPROVING", reporting_period: "2026-Q1", data_source: "Education Dept", responsible_department: "Education" },
            { indicator_id: "IND-04", district_code: match.code, name: "Functional Household Tap Connection", category: "WATER_SANITATION", value: 94.0, unit: "%", benchmark: 95.0, trend: "STABLE", reporting_period: "2026-Q1", data_source: "PHED Mission", responsible_department: "PHED" },
          ],
          projects: FALLBACK_PROJECTS.filter((p) => p.district_code.toLowerCase() === match.code.toLowerCase() || p.district_name.toLowerCase() === match.name.toLowerCase()),
          announcements: [],
          department_performance: [
            { department_code: "WRD", department_name: "Water Resources", active_projects: 4, progress_pct: 85.0, status: "ON_TRACK" },
            { department_code: "RCD", department_name: "Road Construction", active_projects: 6, progress_pct: 78.0, status: "ON_TRACK" },
            { department_code: "HEALTH", department_name: "Health Department", active_projects: 3, progress_pct: 80.0, status: "ON_TRACK" },
          ],
          grievance_overview: {
            total_grievances: match.active_grievances + 400,
            resolved_grievances: 400,
            pending_grievances: match.active_grievances,
            resolution_rate_pct: match.grievances_resolution_rate,
          },
          financial_overview: {
            sanctioned_budget_cr: 650.0,
            expenditure_cr: 520.0,
            utilization_rate_pct: match.budget_spend_rate,
          },
          alerts: FALLBACK_ALERTS.filter((a) => a.district_code === match.code),
          activity_feed: [
            { activity_id: "ACT-01", activity_type: "INSPECTION", title: `Collector reviewed project sites in ${match.name}`, timestamp: "2026-12-08 16:00 IST", actor: `DM ${match.name}` },
          ],
          is_demo_data: true,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Compare multiple districts.
   */
  async compareDistricts(districtCodes: string[]): Promise<ServiceResult<DistrictComparisonResponse>> {
    try {
      const query = new URLSearchParams();
      districtCodes.forEach((code) => query.append("districts", code));

      const response = await apiFetch<DistrictComparisonResponse>(
        `${API_CONFIG.endpoints.districtIntelligenceCompareDistricts}?${query.toString()}`
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to compare districts";
      const matched = FALLBACK_DISTRICTS.filter((d) => districtCodes.includes(d.code) || districtCodes.includes(d.name));
      return {
        data: {
          districts: matched.length > 0 ? matched : FALLBACK_DISTRICTS.slice(0, 3),
          indicators: {},
          project_summary: { districts_compared: matched.length },
          is_demo_data: true,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Compare all 9 divisions.
   */
  async compareDivisions(): Promise<ServiceResult<DivisionComparisonResponse>> {
    try {
      const response = await apiFetch<DivisionComparisonResponse>(
        API_CONFIG.endpoints.districtIntelligenceCompareDivisions
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to compare divisions";
      return {
        data: {
          divisions: FALLBACK_DIVISIONS,
          is_demo_data: true,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch district public works projects.
   */
  async getProjects(params?: {
    district?: string;
    division?: string;
    department?: string;
    category?: string;
    status?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<ServiceResult<ProjectListResponse>> {
    try {
      const query = new URLSearchParams();
      if (params?.district && params.district !== "ALL") query.append("district", params.district);
      if (params?.division && params.division !== "ALL") query.append("division", params.division);
      if (params?.department && params.department !== "ALL") query.append("department", params.department);
      if (params?.category && params.category !== "ALL") query.append("category", params.category);
      if (params?.status && params.status !== "ALL") query.append("status", params.status);
      if (params?.search) query.append("search", params.search);
      if (params?.page) query.append("page", String(params.page));
      if (params?.page_size) query.append("page_size", String(params.page_size));

      const endpoint = `${API_CONFIG.endpoints.districtIntelligenceProjects}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<ProjectListResponse>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load projects";
      return {
        data: FALLBACK_PROJECT_LIST,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch district operational alerts.
   */
  async getAlerts(district?: string, severity?: string): Promise<ServiceResult<DistrictAlertItem[]>> {
    try {
      const query = new URLSearchParams();
      if (district && district !== "ALL") query.append("district", district);
      if (severity && severity !== "ALL") query.append("severity", severity);

      const endpoint = `${API_CONFIG.endpoints.districtIntelligenceAlerts}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<DistrictAlertItem[]>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load alerts";
      return {
        data: FALLBACK_ALERTS,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch rules-based district governance insights.
   */
  async getInsights(district?: string, severity?: string): Promise<ServiceResult<DistrictInsightItem[]>> {
    try {
      const query = new URLSearchParams();
      if (district && district !== "ALL") query.append("district", district);
      if (severity && severity !== "ALL") query.append("severity", severity);

      const endpoint = `${API_CONFIG.endpoints.districtIntelligenceInsights}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<DistrictInsightItem[]>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load insights";
      return {
        data: FALLBACK_INSIGHTS,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch GeoJSON centroids and district telemetry.
   */
  async getGeoData(): Promise<ServiceResult<DistrictGeoData>> {
    try {
      const response = await apiFetch<DistrictGeoData>(
        API_CONFIG.endpoints.districtIntelligenceGeoData
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load geo data";
      return {
        data: {
          type: "FeatureCollection",
          state: "Bihar",
          total_districts: FALLBACK_DISTRICTS.length,
          features: FALLBACK_DISTRICTS.map((d) => ({
            type: "Feature",
            properties: {
              code: d.code,
              name: d.name,
              division: d.division,
              composite_rank: d.composite_rank,
              composite_score: d.composite_kpi_score,
              performance_status: d.performance_status,
              active_projects: d.active_projects_count,
              active_grievances: d.active_grievances,
              alert_count: d.alert_count,
            },
            geometry: {
              type: "Point",
              coordinates: [d.lng, d.lat],
            },
          })),
          disclaimer: "Centroids for Bihar administrative districts (Fallback).",
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Generate CSV download URL.
   */
  getExportCsvUrl(division?: string, status?: string): string {
    const query = new URLSearchParams();
    if (division && division !== "ALL") query.append("division", division);
    if (status && status !== "ALL") query.append("status", status);

    const qs = query.toString();
    return `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.districtIntelligenceExportCsv}${
      qs ? `?${qs}` : ""
    }`;
  },
};
