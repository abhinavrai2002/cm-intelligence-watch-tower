import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import { ApiResponse, DistrictListResponse, DistrictDetail } from "@/types";

export interface DistrictFetchResult {
  data: DistrictListResponse | null;
  isFallback: boolean;
  error: string | null;
}

export const DistrictService = {
  async getDistricts(params?: {
    division?: string;
    status?: string;
    search?: string;
  }): Promise<DistrictFetchResult> {
    try {
      const searchParams = new URLSearchParams();
      if (params?.division) searchParams.append("division", params.division);
      if (params?.status) searchParams.append("status", params.status);
      if (params?.search) searchParams.append("search", params.search);

      const qs = searchParams.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.districts}?${qs}`
        : API_CONFIG.endpoints.districts;

      const response: ApiResponse<DistrictListResponse> =
        await apiFetch<DistrictListResponse>(endpoint);

      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch districts data";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },

  async getDistrictByCode(code: string): Promise<DistrictDetail | null> {
    try {
      const response: ApiResponse<DistrictDetail> =
        await apiFetch<DistrictDetail>(`${API_CONFIG.endpoints.districts}/${code}`);
      return response.data;
    } catch {
      return null;
    }
  },
};
