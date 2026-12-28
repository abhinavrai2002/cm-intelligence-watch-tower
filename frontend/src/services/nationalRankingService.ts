import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import { ApiResponse } from "@/types/api";
import {
  NationalRankingSummaryResponse,
  NationalRankingListResponse,
  NationalIndexDetailResponse,
  NationalIndexHistoryPoint,
  NationalIndexIndicatorItem,
  NationalIndexComparisonResponse,
  ImprovementOpportunityItem,
  NationalRankingInsightItem,
  AssessmentCalendarItem,
  DepartmentRankingMappingItem,
  SourceVerificationItem,
  LiveRankingTelemetryResponse,
} from "@/types/nationalRanking";
import {
  FALLBACK_RANKING_SUMMARY,
  FALLBACK_RANKING_LIST,
  FALLBACK_STATE_COMPARISON,
  FALLBACK_OPPORTUNITIES,
} from "@/config/fallbackNationalRankingData";

export interface ServiceResult<T> {
  data: T | null;
  isFallback: boolean;
  error: string | null;
}

export const NationalRankingService = {
  /**
   * Fetch high-level executive KPI summary and highlight lists.
   */
  async getSummary(): Promise<ServiceResult<NationalRankingSummaryResponse>> {
    try {
      const response = await apiFetch<NationalRankingSummaryResponse>(
        API_CONFIG.endpoints.nationalRankingsSummary
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load summary";
      return {
        data: FALLBACK_RANKING_SUMMARY,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch filtered, sorted, paginated national indices.
   */
  async getIndices(params?: {
    category?: string;
    publisher?: string;
    year?: string;
    trend?: string;
    verification_status?: string;
    search?: string;
    sort_by?: string;
    sort_order?: string;
    page?: number;
    page_size?: number;
  }): Promise<ServiceResult<NationalRankingListResponse>> {
    try {
      const sp = new URLSearchParams();
      if (params?.category && params.category !== "ALL") sp.append("category", params.category);
      if (params?.publisher && params.publisher !== "ALL") sp.append("publisher", params.publisher);
      if (params?.year && params.year !== "ALL") sp.append("year", params.year);
      if (params?.trend && params.trend !== "ALL") sp.append("trend", params.trend);
      if (params?.verification_status && params.verification_status !== "ALL")
        sp.append("verification_status", params.verification_status);
      if (params?.search) sp.append("search", params.search);
      if (params?.sort_by) sp.append("sort_by", params.sort_by);
      if (params?.sort_order) sp.append("sort_order", params.sort_order);
      if (params?.page) sp.append("page", params.page.toString());
      if (params?.page_size) sp.append("page_size", params.page_size.toString());

      const qs = sp.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.nationalRankings}?${qs}`
        : API_CONFIG.endpoints.nationalRankings;

      const response = await apiFetch<NationalRankingListResponse>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load rankings";
      return {
        data: FALLBACK_RANKING_LIST,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch unique categories list.
   */
  async getCategories(): Promise<string[]> {
    try {
      const response = await apiFetch<string[]>(API_CONFIG.endpoints.nationalRankingsCategories);
      return response.data || [];
    } catch {
      return [
        "SDG Performance",
        "Health & Nutrition",
        "Education & Skilling",
        "Ease of Doing Business",
        "Innovation & R&D",
        "Infrastructure & Utilities",
        "Environment & Energy",
        "Governance & Public Service",
        "Agriculture & Rural",
        "Economic & Investment",
      ];
    }
  },

  /**
   * Fetch unique publishers list.
   */
  async getPublishers(): Promise<string[]> {
    try {
      const response = await apiFetch<string[]>(API_CONFIG.endpoints.nationalRankingsPublishers);
      return response.data || [];
    } catch {
      return [
        "NITI Aayog",
        "Ministry of Education",
        "DPIIT",
        "Ministry of Jal Shakti",
        "Ministry of Rural Development",
        "DARPG",
      ];
    }
  },

  /**
   * Fetch assessment years.
   */
  async getYears(): Promise<string[]> {
    try {
      const response = await apiFetch<string[]>(API_CONFIG.endpoints.nationalRankingsYears);
      return response.data || [];
    } catch {
      return ["2024-25", "2023-24", "2022-23", "2021-22"];
    }
  },

  /**
   * Fetch single index deep dive.
   */
  async getIndexDetail(indexId: string): Promise<ServiceResult<NationalIndexDetailResponse>> {
    try {
      const endpoint = `${API_CONFIG.endpoints.nationalRankings}/${encodeURIComponent(indexId)}`;
      const response = await apiFetch<NationalIndexDetailResponse>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load index detail";
      return {
        data: null,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch historical trajectory for an index.
   */
  async getHistory(indexId: string): Promise<NationalIndexHistoryPoint[]> {
    try {
      const endpoint = `${API_CONFIG.endpoints.nationalRankings}/${encodeURIComponent(indexId)}/history`;
      const response = await apiFetch<NationalIndexHistoryPoint[]>(endpoint);
      return response.data || [];
    } catch {
      return [];
    }
  },

  /**
   * Fetch sub-indicators for an index.
   */
  async getIndicators(indexId: string, status?: string): Promise<NationalIndexIndicatorItem[]> {
    try {
      const qs = status && status !== "ALL" ? `?status=${encodeURIComponent(status)}` : "";
      const endpoint = `${API_CONFIG.endpoints.nationalRankings}/${encodeURIComponent(indexId)}/indicators${qs}`;
      const response = await apiFetch<NationalIndexIndicatorItem[]>(endpoint);
      return response.data || [];
    } catch {
      return [];
    }
  },

  /**
   * Compare states on a specific index.
   */
  async compareStates(
    indexId: string,
    stateCodes?: string[]
  ): Promise<ServiceResult<NationalIndexComparisonResponse>> {
    try {
      const sp = new URLSearchParams();
      sp.append("index_id", indexId);
      if (stateCodes) {
        stateCodes.forEach((c) => sp.append("states", c));
      }
      const endpoint = `${API_CONFIG.endpoints.nationalRankingsCompare}?${sp.toString()}`;
      const response = await apiFetch<NationalIndexComparisonResponse>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load state comparison";
      return {
        data: FALLBACK_STATE_COMPARISON,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch rules-based improvement opportunities.
   */
  async getOpportunities(params?: {
    severity?: string;
    opportunity_type?: string;
  }): Promise<ImprovementOpportunityItem[]> {
    try {
      const sp = new URLSearchParams();
      if (params?.severity && params.severity !== "ALL") sp.append("severity", params.severity);
      if (params?.opportunity_type && params.opportunity_type !== "ALL")
        sp.append("opportunity_type", params.opportunity_type);
      const qs = sp.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.nationalRankingsOpportunities}?${qs}`
        : API_CONFIG.endpoints.nationalRankingsOpportunities;
      const response = await apiFetch<ImprovementOpportunityItem[]>(endpoint);
      return response.data || [];
    } catch {
      return FALLBACK_OPPORTUNITIES;
    }
  },

  /**
   * Fetch ranking insights.
   */
  async getInsights(params?: {
    severity?: string;
    insight_type?: string;
  }): Promise<NationalRankingInsightItem[]> {
    try {
      const sp = new URLSearchParams();
      if (params?.severity && params.severity !== "ALL") sp.append("severity", params.severity);
      if (params?.insight_type && params.insight_type !== "ALL")
        sp.append("insight_type", params.insight_type);
      const qs = sp.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.nationalRankingsInsights}?${qs}`
        : API_CONFIG.endpoints.nationalRankingsInsights;
      const response = await apiFetch<NationalRankingInsightItem[]>(endpoint);
      return response.data || [];
    } catch {
      return FALLBACK_RANKING_SUMMARY.recent_insights;
    }
  },

  /**
   * Fetch assessment calendar.
   */
  async getCalendar(params?: {
    department?: string;
    status?: string;
  }): Promise<AssessmentCalendarItem[]> {
    try {
      const sp = new URLSearchParams();
      if (params?.department && params.department !== "ALL") sp.append("department", params.department);
      if (params?.status && params.status !== "ALL") sp.append("status", params.status);
      const qs = sp.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.nationalRankingsCalendar}?${qs}`
        : API_CONFIG.endpoints.nationalRankingsCalendar;
      const response = await apiFetch<AssessmentCalendarItem[]>(endpoint);
      return response.data || [];
    } catch {
      return FALLBACK_RANKING_SUMMARY.upcoming_assessments;
    }
  },

  /**
   * Fetch department mappings.
   */
  async getDepartmentMappings(): Promise<DepartmentRankingMappingItem[]> {
    try {
      const response = await apiFetch<DepartmentRankingMappingItem[]>(
        API_CONFIG.endpoints.nationalRankingsDepartments
      );
      return response.data || [];
    } catch {
      return [];
    }
  },

  /**
   * Fetch sources registry.
   */
  async getSources(verification_status?: string): Promise<SourceVerificationItem[]> {
    try {
      const qs =
        verification_status && verification_status !== "ALL"
          ? `?verification_status=${encodeURIComponent(verification_status)}`
          : "";
      const endpoint = `${API_CONFIG.endpoints.nationalRankingsSources}${qs}`;
      const response = await apiFetch<SourceVerificationItem[]>(endpoint);
      return response.data || [];
    } catch {
      return [];
    }
  },

  /**
   * Fetch autonomous live telemetry status and breaking shift alerts.
   */
  async getLiveTelemetry(): Promise<ServiceResult<LiveRankingTelemetryResponse>> {
    try {
      const response = await apiFetch<LiveRankingTelemetryResponse>(
        API_CONFIG.endpoints.nationalRankingsLiveTelemetry
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load live telemetry";
      return {
        data: {
          is_automated: true,
          auto_sync_interval_seconds: 60,
          last_sync_timestamp: new Date().toISOString(),
          total_tracked_indices: 12,
          live_shift_alerts: [
            {
              id: "SHIFT-01",
              index_id: "NAT-WATER-06",
              title_hi: "जल जीवन मिशन (JJM): 96.9% नल-जल कवरेज के साथ बिहार राष्ट्रीय शीर्ष-5 में सुदृढ़",
              title_en: "Jal Jeevan Mission Har Ghar Jal: 96.9% tap coverage solidifies Bihar at National Rank #5",
              movement: "+2 Ranks",
              score_delta: "+3.4 Pts",
              badge_color: "emerald",
              source: "Ministry of Jal Shakti Dashboard",
              timestamp: "Live Telemetry",
              lead_dept: "Public Health Engineering Department",
            },
            {
              id: "SHIFT-02",
              index_id: "NAT-EODB-04",
              title_hi: "DPIIT BRAP 2024-25: सिंगल-विंडो रिफॉर्म्स व त्वरित स्वीकृति से बिहार 2 स्थान सुधरकर #12 पर",
              title_en: "DPIIT Ease of Doing Business: Single-window statutory clearances propel Bihar to Rank #12",
              movement: "+2 Ranks",
              score_delta: "+3.2 Pts",
              badge_color: "emerald",
              source: "DPIIT EoDB Portal",
              timestamp: "Live Telemetry",
              lead_dept: "Industries Department",
            },
          ],
          connected_portals: [
            "NITI Aayog NDAP",
            "DPIIT BRAP",
            "Ministry of Jal Shakti",
            "MoE UDISE+",
            "MoHFW Health Portal",
            "DARPG NeSDA",
          ],
          average_state_rank: 14.2,
          improving_indices_count: 7,
          priority_interventions_count: 3,
          total_live_updates_count: 5,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Trigger on-demand live synchronization sweep.
   */
  async triggerLiveSync(): Promise<{ success: boolean; message: string; updatedCount?: number }> {
    try {
      const response = await apiFetch<any>(API_CONFIG.endpoints.nationalRankingsSync, {
        method: "POST",
      });
      return {
        success: true,
        message: response.data?.sync_result?.message || "Synced successfully",
        updatedCount: response.data?.sync_result?.updated_indices_count,
      };
    } catch (err: unknown) {
      return {
        success: false,
        message: err instanceof ApiError ? err.message : "Sync connection error",
      };
    }
  },

  /**
   * Get direct CSV export URL.
   */
  getExportCsvUrl(params?: {
    category?: string;
    publisher?: string;
    year?: string;
    trend?: string;
    search?: string;
  }): string {
    const sp = new URLSearchParams();
    if (params?.category && params.category !== "ALL") sp.append("category", params.category);
    if (params?.publisher && params.publisher !== "ALL") sp.append("publisher", params.publisher);
    if (params?.year && params.year !== "ALL") sp.append("year", params.year);
    if (params?.trend && params.trend !== "ALL") sp.append("trend", params.trend);
    if (params?.search) sp.append("search", params.search);

    const qs = sp.toString();
    return `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.nationalRankingsExportCsv}${qs ? `?${qs}` : ""}`;
  },
};
