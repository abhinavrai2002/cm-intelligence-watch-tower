import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import { ApiResponse, ModuleListResponse, IntelligenceModule } from "@/types";

export interface ModuleFetchResult {
  data: ModuleListResponse | null;
  isFallback: boolean;
  error: string | null;
}

export const ModuleService = {
  async getModules(category?: string): Promise<ModuleFetchResult> {
    try {
      const endpoint = category
        ? `${API_CONFIG.endpoints.intelligenceModules}?category=${encodeURIComponent(category)}`
        : API_CONFIG.endpoints.intelligenceModules;

      const response: ApiResponse<ModuleListResponse> =
        await apiFetch<ModuleListResponse>(endpoint);

      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch intelligence modules";
      return {
        data: null,
        isFallback: true,
        error: message,
      };
    }
  },

  async getModuleById(id: string): Promise<IntelligenceModule | null> {
    try {
      const response: ApiResponse<IntelligenceModule> =
        await apiFetch<IntelligenceModule>(
          `${API_CONFIG.endpoints.intelligenceModules}/${id}`
        );
      return response.data;
    } catch {
      return null;
    }
  },
};
