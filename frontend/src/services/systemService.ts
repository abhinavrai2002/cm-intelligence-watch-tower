import { apiFetch } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import {
  ApiResponse,
  HealthResponse,
  SystemInfoResponse,
  DetailedHealthResponse,
  ReadinessResponse,
} from "@/types";

export const SystemService = {
  async getHealth(): Promise<HealthResponse | null> {
    try {
      const response: ApiResponse<HealthResponse> = await apiFetch<HealthResponse>(
        API_CONFIG.endpoints.health
      );
      return response.data;
    } catch {
      return null;
    }
  },

  async getDetailedHealth(): Promise<DetailedHealthResponse | null> {
    try {
      const response: ApiResponse<DetailedHealthResponse> =
        await apiFetch<DetailedHealthResponse>(API_CONFIG.endpoints.healthDetails);
      return response.data;
    } catch {
      return null;
    }
  },

  async getReadiness(): Promise<ReadinessResponse | null> {
    try {
      const response: ApiResponse<ReadinessResponse> =
        await apiFetch<ReadinessResponse>(API_CONFIG.endpoints.healthReadiness);
      return response.data;
    } catch {
      return null;
    }
  },

  async getSystemInfo(): Promise<SystemInfoResponse | null> {
    try {
      const response: ApiResponse<SystemInfoResponse> =
        await apiFetch<SystemInfoResponse>(API_CONFIG.endpoints.systemInfo);
      return response.data;
    } catch {
      return null;
    }
  },
};
