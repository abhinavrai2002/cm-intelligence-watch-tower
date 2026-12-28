export interface ResponseMetadata {
  timestamp: string;
  version: string;
  environment: string;
  data_mode: string;
  notice?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  metadata: ResponseMetadata;
}

export interface ErrorDetail {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: boolean;
  message: string;
  error: ErrorDetail;
  metadata: ResponseMetadata;
}
