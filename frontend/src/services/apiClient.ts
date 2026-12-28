import { API_CONFIG } from "@/config/api.config";
import { ApiResponse, ApiErrorResponse } from "@/types";

export class ApiError extends Error {
  code: string;
  statusCode?: number;
  details?: unknown;

  constructor(message: string, code = "API_ERROR", statusCode?: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  let cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  if (cleanEndpoint.startsWith("/api/v1/")) {
    cleanEndpoint = cleanEndpoint.replace("/api/v1", "");
  }
  const url = `${API_CONFIG.baseUrl}${cleanEndpoint}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...API_CONFIG.headers,
        ...options?.headers,
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorData: Partial<ApiErrorResponse> | null = null;
      try {
        errorData = await response.json();
      } catch {
        // Response wasn't JSON
      }

      const errorMessage =
        errorData?.message ||
        errorData?.error?.message ||
        `HTTP Error ${response.status}: ${response.statusText}`;

      throw new ApiError(
        errorMessage,
        errorData?.error?.code || `HTTP_${response.status}`,
        response.status,
        errorData?.error?.details
      );
    }

    const data: ApiResponse<T> = await response.json();
    return data;
  } catch (err: unknown) {
    clearTimeout(timeoutId);

    if (err instanceof ApiError) {
      throw err;
    }

    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(
        `Backend API request timed out after ${API_CONFIG.timeoutMs / 1000}s at ${url}`,
        "REQUEST_TIMEOUT"
      );
    }

    const message = err instanceof Error ? err.message : "Failed to connect to backend API";
    throw new ApiError(
      `Watchtower API Connection Error: ${message} (Target: ${url})`,
      "NETWORK_ERROR"
    );
  }
}
