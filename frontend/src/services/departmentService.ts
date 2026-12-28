import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import { ApiResponse, DepartmentListResponse, DepartmentDetail } from "@/types";

export interface DepartmentFetchResult {
  data: DepartmentListResponse | null;
  isFallback: boolean;
  error: string | null;
}

export const DepartmentService = {
  async getDepartments(params?: {
    grade?: string;
    search?: string;
  }): Promise<DepartmentFetchResult> {
    try {
      const searchParams = new URLSearchParams();
      if (params?.grade) searchParams.append("grade", params.grade);
      if (params?.search) searchParams.append("search", params.search);

      const qs = searchParams.toString();
      const endpoint = qs
        ? `${API_CONFIG.endpoints.departments}?${qs}`
        : API_CONFIG.endpoints.departments;

      const response: ApiResponse<DepartmentListResponse> =
        await apiFetch<DepartmentListResponse>(endpoint);

      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch departments data";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },

  async getDepartmentByCode(code: string): Promise<DepartmentDetail | null> {
    try {
      const response: ApiResponse<DepartmentDetail> =
        await apiFetch<DepartmentDetail>(`${API_CONFIG.endpoints.departments}/${code}`);
      return response.data;
    } catch {
      return null;
    }
  },
};
