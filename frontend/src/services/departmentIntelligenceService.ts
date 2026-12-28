/**
 * Frontend Service Layer for Departmental Intelligence Module (Phase 6).
 * Manages HTTP communication with FastAPI backend endpoints under /department-intelligence/*.
 * Implements fallback graceful degradation with cached / simulated datasets.
 */

import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import {
  DepartmentKpiSummary,
  DepartmentOverviewItem,
  DepartmentSchemeItem,
  DepartmentIndicatorItem,
  DepartmentDependencyItem,
  DepartmentBottleneckItem,
  DepartmentAlertItem,
  DepartmentInsightItem,
  DepartmentProfileResponse,
  DepartmentComparisonResponse,
  DepartmentListResponse,
  SchemeListResponse,
  DepartmentDistrictExecutionResponse,
} from "@/types/departmentIntelligence";
import {
  FALLBACK_DEPT_KPI_SUMMARY,
  FALLBACK_DEPARTMENTS,
  FALLBACK_SCHEMES,
  FALLBACK_INDICATORS,
  FALLBACK_DEPENDENCIES,
  FALLBACK_BOTTLENECKS,
  FALLBACK_ALERTS,
  FALLBACK_INSIGHTS,
} from "@/config/fallbackDepartmentIntelligenceData";

export interface ServiceResult<T> {
  data: T;
  isFallback: boolean;
  error: string | null;
}

export const DepartmentIntelligenceService = {
  /**
   * Fetch executive KPI summary across all departments.
   */
  async getSummary(): Promise<ServiceResult<DepartmentKpiSummary>> {
    try {
      const response = await apiFetch<DepartmentKpiSummary>(
        API_CONFIG.endpoints.departmentIntelligenceSummary
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load departmental summary";
      return {
        data: FALLBACK_DEPT_KPI_SUMMARY,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch paginated and filtered list of government departments.
   */
  async getDepartments(params?: {
    category?: string;
    status?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<ServiceResult<DepartmentListResponse>> {
    try {
      const query = new URLSearchParams();
      if (params?.category && params.category !== "ALL") query.append("category", params.category);
      if (params?.status && params.status !== "ALL") query.append("status", params.status);
      if (params?.search) query.append("search", params.search);
      if (params?.page) query.append("page", String(params.page));
      if (params?.page_size) query.append("page_size", String(params.page_size));

      const endpoint = `${API_CONFIG.endpoints.departmentIntelligenceDepartments}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<DepartmentListResponse>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load departments";

      let list = [...FALLBACK_DEPARTMENTS];
      if (params?.category && params.category !== "ALL") {
        list = list.filter((d) => d.category.toUpperCase() === params.category!.toUpperCase());
      }
      if (params?.status && params.status !== "ALL") {
        list = list.filter((d) => d.performance_status.toUpperCase() === params.status!.toUpperCase());
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        list = list.filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.code.toLowerCase().includes(q) ||
            d.short_name.toLowerCase().includes(q) ||
            (d.minister_in_charge && d.minister_in_charge.toLowerCase().includes(q))
        );
      }

      return {
        data: {
          total: FALLBACK_DEPARTMENTS.length,
          filtered: list.length,
          page: params?.page || 1,
          page_size: params?.page_size || 10,
          total_pages: Math.ceil(list.length / (params?.page_size || 10)) || 1,
          departments: list,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch comprehensive single department profile.
   */
  async getDepartmentProfile(departmentId: string): Promise<ServiceResult<DepartmentProfileResponse>> {
    try {
      const response = await apiFetch<DepartmentProfileResponse>(
        `${API_CONFIG.endpoints.departmentIntelligenceDepartments}/${departmentId}`
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load department profile";
      const match =
        FALLBACK_DEPARTMENTS.find(
          (d) => d.code.toLowerCase() === departmentId.toLowerCase() || d.short_name.toLowerCase() === departmentId.toLowerCase()
        ) || FALLBACK_DEPARTMENTS[0];

      return {
        data: {
          department: match,
          schemes: FALLBACK_SCHEMES.filter((s) => s.department_code === match.code),
          indicators: FALLBACK_INDICATORS.filter((i) => i.department_code === match.code),
          projects: [],
          announcements: [],
          financial_overview: {
            financial_year: "2025-26",
            budget_allocated_cr: match.budget_allocated_cr,
            budget_utilized_cr: match.budget_utilized_cr,
            remaining_budget_cr: match.budget_allocated_cr - match.budget_utilized_cr,
            utilization_percentage: match.utilization_percentage,
            is_demo_data: true,
          },
          district_performance: [],
          dependencies: FALLBACK_DEPENDENCIES.filter(
            (d) => d.primary_department_code === match.code || d.supporting_department_code === match.code
          ),
          bottlenecks: FALLBACK_BOTTLENECKS.filter((b) => b.department_code === match.code),
          alerts: FALLBACK_ALERTS.filter((a) => a.department_code === match.code),
          activity_feed: [
            {
              activity_id: "ACT-01",
              activity_type: "REVIEW_MEETING",
              title: `Quarterly review completed for ${match.name}`,
              timestamp: "2026-12-08 11:30 IST",
              actor: match.additional_chief_secretary || "ACS",
              summary: "Reviewed high-priority packages and directed clearance of pending milestones.",
            },
          ],
          is_demo_data: true,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch district execution matrix for a department across 38 districts.
   */
  async getDepartmentDistrictExecution(departmentId: string): Promise<ServiceResult<DepartmentDistrictExecutionResponse>> {
    try {
      const response = await apiFetch<DepartmentDistrictExecutionResponse>(
        `${API_CONFIG.endpoints.departmentIntelligenceDepartments}/${departmentId}/districts`
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load district execution";
      return {
        data: {
          department_code: departmentId,
          department_name: departmentId,
          districts: [],
          is_demo_data: true,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch all schemes with filtering and pagination.
   */
  async getSchemes(params?: {
    category?: string;
    status?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<ServiceResult<SchemeListResponse>> {
    try {
      const query = new URLSearchParams();
      if (params?.category && params.category !== "ALL") query.append("category", params.category);
      if (params?.status && params.status !== "ALL") query.append("status", params.status);
      if (params?.search) query.append("search", params.search);
      if (params?.page) query.append("page", String(params.page));
      if (params?.page_size) query.append("page_size", String(params.page_size));

      const endpoint = `${API_CONFIG.endpoints.departmentIntelligenceSchemes}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<SchemeListResponse>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load schemes";
      return {
        data: {
          total: FALLBACK_SCHEMES.length,
          filtered: FALLBACK_SCHEMES.length,
          page: 1,
          page_size: 10,
          total_pages: 1,
          schemes: FALLBACK_SCHEMES,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch all performance indicators with category and department filters.
   */
  async getIndicators(params?: {
    category?: string;
    department_code?: string;
  }): Promise<ServiceResult<DepartmentIndicatorItem[]>> {
    try {
      const query = new URLSearchParams();
      if (params?.category && params.category !== "ALL") query.append("category", params.category);
      if (params?.department_code && params.department_code !== "ALL")
        query.append("department_code", params.department_code);

      const endpoint = `${API_CONFIG.endpoints.departmentIntelligenceIndicators}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<DepartmentIndicatorItem[]>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load indicators";
      return {
        data: FALLBACK_INDICATORS,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch interdepartmental dependencies.
   */
  async getDependencies(params?: {
    status?: string;
    department_code?: string;
  }): Promise<ServiceResult<DepartmentDependencyItem[]>> {
    try {
      const query = new URLSearchParams();
      if (params?.status && params.status !== "ALL") query.append("status", params.status);
      if (params?.department_code && params.department_code !== "ALL")
        query.append("department_code", params.department_code);

      const endpoint = `${API_CONFIG.endpoints.departmentIntelligenceDependencies}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<DepartmentDependencyItem[]>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load dependencies";
      return {
        data: FALLBACK_DEPENDENCIES,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch governance bottlenecks.
   */
  async getBottlenecks(params?: {
    severity?: string;
    department_code?: string;
  }): Promise<ServiceResult<DepartmentBottleneckItem[]>> {
    try {
      const query = new URLSearchParams();
      if (params?.severity && params.severity !== "ALL") query.append("severity", params.severity);
      if (params?.department_code && params.department_code !== "ALL")
        query.append("department_code", params.department_code);

      const endpoint = `${API_CONFIG.endpoints.departmentIntelligenceBottlenecks}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<DepartmentBottleneckItem[]>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load bottlenecks";
      return {
        data: FALLBACK_BOTTLENECKS,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch departmental alerts.
   */
  async getAlerts(params?: {
    severity?: string;
    department_code?: string;
  }): Promise<ServiceResult<DepartmentAlertItem[]>> {
    try {
      const query = new URLSearchParams();
      if (params?.severity && params.severity !== "ALL") query.append("severity", params.severity);
      if (params?.department_code && params.department_code !== "ALL")
        query.append("department_code", params.department_code);

      const endpoint = `${API_CONFIG.endpoints.departmentIntelligenceAlerts}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<DepartmentAlertItem[]>(endpoint);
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
   * Fetch departmental intelligence insights.
   */
  async getInsights(params?: {
    severity?: string;
    department_code?: string;
  }): Promise<ServiceResult<DepartmentInsightItem[]>> {
    try {
      const query = new URLSearchParams();
      if (params?.severity && params.severity !== "ALL") query.append("severity", params.severity);
      if (params?.department_code && params.department_code !== "ALL")
        query.append("department_code", params.department_code);

      const endpoint = `${API_CONFIG.endpoints.departmentIntelligenceInsights}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<DepartmentInsightItem[]>(endpoint);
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
   * Compare multiple departments side-by-side.
   */
  async compareDepartments(departmentCodes: string[]): Promise<ServiceResult<DepartmentComparisonResponse>> {
    try {
      const query = new URLSearchParams();
      departmentCodes.forEach((code) => query.append("departments", code));

      const response = await apiFetch<DepartmentComparisonResponse>(
        `${API_CONFIG.endpoints.departmentIntelligenceCompare}?${query.toString()}`
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to compare departments";
      const matched = FALLBACK_DEPARTMENTS.slice(0, 3);
      return {
        data: {
          departments: matched,
          schemes_summary: {},
          financial_summary: {},
          indicators_comparison: {},
          is_demo_data: true,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Get direct CSV download URL.
   */
  getCsvExportUrl(): string {
    return `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.departmentIntelligenceExportCsv}`;
  },
};
