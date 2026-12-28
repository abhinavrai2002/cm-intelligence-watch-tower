import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import {
  ApiResponse,
  ExecutiveDashboardSummary,
  AnnouncementOverviewResponse,
  DepartmentPerformanceResponse,
  GrievanceOverviewResponse,
  AlertsOverviewResponse,
  FinancialOverviewResponse,
  ActivityFeedResponse,
  DistrictMapResponse,
} from "@/types";

export interface DashboardFetchResult<T> {
  data: T | null;
  isFallback: boolean;
  error: string | null;
}

export const DashboardService = {
  /**
   * Fetch consolidated executive summary for the Chief Minister dashboard.
   */
  async getSummary(): Promise<DashboardFetchResult<ExecutiveDashboardSummary>> {
    try {
      const response: ApiResponse<ExecutiveDashboardSummary> =
        await apiFetch<ExecutiveDashboardSummary>(API_CONFIG.endpoints.dashboardSummary);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch dashboard summary from backend API";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },

  /**
   * Fetch announcement implementation status and filterable list.
   */
  async getAnnouncements(params?: {
    status?: string;
    priority?: string;
    department?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<DashboardFetchResult<AnnouncementOverviewResponse>> {
    try {
      const sp = new URLSearchParams();
      if (params?.status && params.status !== "ALL") sp.append("status", params.status);
      if (params?.priority && params.priority !== "ALL") sp.append("priority", params.priority);
      if (params?.department && params.department !== "ALL") sp.append("department", params.department);
      if (params?.search) sp.append("search", params.search);
      if (params?.limit) sp.append("limit", params.limit.toString());
      if (params?.offset) sp.append("offset", params.offset.toString());

      const qs = sp.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.dashboardAnnouncements}?${qs}`
        : API_CONFIG.endpoints.dashboardAnnouncements;

      const response: ApiResponse<AnnouncementOverviewResponse> =
        await apiFetch<AnnouncementOverviewResponse>(endpoint);

      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch announcements";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },

  /**
   * Fetch departmental performance with sorting and filtering.
   */
  async getDepartments(params?: {
    status?: string;
    search?: string;
    sort_by?: string;
  }): Promise<DashboardFetchResult<DepartmentPerformanceResponse>> {
    try {
      const sp = new URLSearchParams();
      if (params?.status && params.status !== "ALL") sp.append("status", params.status);
      if (params?.search) sp.append("search", params.search);
      if (params?.sort_by) sp.append("sort_by", params.sort_by);

      const qs = sp.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.dashboardDepartments}?${qs}`
        : API_CONFIG.endpoints.dashboardDepartments;

      const response: ApiResponse<DepartmentPerformanceResponse> =
        await apiFetch<DepartmentPerformanceResponse>(endpoint);

      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch department performance";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },

  /**
   * Fetch public grievance overview metrics and sanitized case stream.
   */
  async getGrievances(): Promise<DashboardFetchResult<GrievanceOverviewResponse>> {
    try {
      const response: ApiResponse<GrievanceOverviewResponse> =
        await apiFetch<GrievanceOverviewResponse>(API_CONFIG.endpoints.dashboardGrievances);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch grievance metrics";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },

  /**
   * Fetch executive alerts & priority watch items.
   */
  async getAlerts(params?: {
    priority?: string;
    alert_type?: string;
  }): Promise<DashboardFetchResult<AlertsOverviewResponse>> {
    try {
      const sp = new URLSearchParams();
      if (params?.priority && params.priority !== "ALL") sp.append("priority", params.priority);
      if (params?.alert_type && params.alert_type !== "ALL") sp.append("alert_type", params.alert_type);

      const qs = sp.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.dashboardAlerts}?${qs}`
        : API_CONFIG.endpoints.dashboardAlerts;

      const response: ApiResponse<AlertsOverviewResponse> =
        await apiFetch<AlertsOverviewResponse>(endpoint);

      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch executive alerts";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },

  /**
   * Fetch financial intelligence overview.
   */
  async getFinancialOverview(): Promise<DashboardFetchResult<FinancialOverviewResponse>> {
    try {
      const response: ApiResponse<FinancialOverviewResponse> =
        await apiFetch<FinancialOverviewResponse>(API_CONFIG.endpoints.dashboardFinancialOverview);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch financial overview";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },

  /**
   * Fetch cross-module activity feed.
   */
  async getActivityFeed(params?: {
    activity_type?: string;
    limit?: number;
  }): Promise<DashboardFetchResult<ActivityFeedResponse>> {
    try {
      const sp = new URLSearchParams();
      if (params?.activity_type && params.activity_type !== "ALL") {
        sp.append("activity_type", params.activity_type);
      }
      if (params?.limit) sp.append("limit", params.limit.toString());

      const qs = sp.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.dashboardActivityFeed}?${qs}`
        : API_CONFIG.endpoints.dashboardActivityFeed;

      const response: ApiResponse<ActivityFeedResponse> =
        await apiFetch<ActivityFeedResponse>(endpoint);

      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch activity feed";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },

  /**
   * Fetch 38-district spatial telemetry and coordinates.
   */
  async getDistrictsMap(params?: {
    division?: string;
    status?: string;
  }): Promise<DashboardFetchResult<DistrictMapResponse>> {
    try {
      const sp = new URLSearchParams();
      if (params?.division && params.division !== "ALL") sp.append("division", params.division);
      if (params?.status && params.status !== "ALL") sp.append("status", params.status);

      const qs = sp.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.dashboardDistricts}?${qs}`
        : API_CONFIG.endpoints.dashboardDistricts;

      const response: ApiResponse<DistrictMapResponse> =
        await apiFetch<DistrictMapResponse>(endpoint);

      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch districts map data";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },
};
