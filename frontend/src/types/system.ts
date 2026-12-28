export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
  data_mode: string;
  database_connected: boolean;
  timestamp: string;
}

export interface ServiceComponentHealth {
  status: string;
  latency_ms?: number;
  message: string;
  details?: Record<string, any>;
}

export interface DetailedHealthResponse {
  status: string;
  platform_name: string;
  version: string;
  environment: string;
  uptime_seconds: number;
  data_source_mode: string;
  timestamp: string;
  components: Record<string, ServiceComponentHealth>;
  metrics: {
    uptime_seconds: number;
    memory_rss_mb: number;
    cpu_percent: number;
    active_modules_count: number;
    python_runtime?: string;
  };
}

export interface ReadinessResponse {
  status: string;
  is_ready: boolean;
  database: ServiceComponentHealth;
  cache: ServiceComponentHealth;
  storage: ServiceComponentHealth;
  timestamp: string;
}

export interface SystemInfoResponse {
  platform_name: string;
  focus_state: string;
  system_version: string;
  api_version: string;
  environment: string;
  active_intelligence_modules_count: number;
  total_districts: number;
  total_departments: number;
  data_classification: string;
  demo_mode: boolean;
  notice: string;
  capabilities: string[];
  services_status: Record<string, string>;
}
