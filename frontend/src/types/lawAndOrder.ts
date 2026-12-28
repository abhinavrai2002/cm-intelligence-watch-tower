/**
 * Types for Bihar CM Law & Order Watchtower.
 */

export interface LawAndOrderKpis {
  active_critical_alerts: number;
  major_incidents: number;
  avg_police_response_min: number;
  pending_investigations: number;
}

export interface DistrictStatusItem {
  district_name: string;
  status: "NORMAL" | "WATCH" | "CRITICAL";
  status_label_hi: string;
  status_label_en: string;
  incident_count: number;
  avg_response_min: number;
  critical_alerts_count: number;
  sp_name: string;
  last_updated: string;
}

export interface PriorityAlertItem {
  id: string;
  title: string;
  title_hi: string;
  district: string;
  timestamp: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  category: string;
  status: string;
  action_required: string;
  assigned_officer?: string | null;
  deadline?: string | null;
}

export interface CrimeTrendMonth {
  month: string;
  reported_crimes: number;
}

export interface DistrictResponseTime {
  district: string;
  response_min: number;
  status: "optimal" | "normal" | "watch";
}

export interface LawAndOrderSummaryResponse {
  kpis: LawAndOrderKpis;
  district_statuses: DistrictStatusItem[];
  priority_alerts: PriorityAlertItem[];
  crime_trends: CrimeTrendMonth[];
  crime_trend_delta_pct: number;
  district_responses: DistrictResponseTime[];
  total_districts: number;
  critical_districts_count: number;
  watch_districts_count: number;
  normal_districts_count: number;
  last_synced: string;
}

export interface LawAndOrderActionRequest {
  alert_id: string;
  action_type: "ASSIGN_OFFICER" | "SET_DEADLINE" | "REVIEW_STATUS";
  assigned_officer?: string;
  deadline?: string;
  notes?: string;
}

export interface LawAndOrderActionResponse {
  success: boolean;
  message: string;
  alert_id: string;
  updated_status: string;
  assigned_officer?: string | null;
  deadline?: string | null;
}

export interface LiveTelemetryEvent {
  id: string;
  type: "DIAL_112_DISPATCH" | "FIR_FILED" | "FLAG_MARCH" | "HOTSPOT_CLEARED" | "CASE_RESOLVED" | string;
  title_hi: string;
  title_en: string;
  district: string;
  timestamp: string;
  severity: "INFO" | "WARNING" | "CRITICAL" | "SUCCESS";
  response_time_min?: number;
  patrol_unit?: string;
}

export interface CrimeBreakingNewsItem {
  id: string;
  title: string;
  district: string;
  category: "HEINOUS" | "STF_ENCOUNTER" | "ARMS_SEIZURE" | "CYBER_CRIME" | "LIQUOR_SMUGGLING" | "EXTORTION" | "DIAL_112_ACTION" | string;
  category_label_hi: string;
  source: string;
  relative_time: string;
  severity: "CRITICAL" | "WARNING" | "SUCCESS";
  fir_or_dispatch_ref?: string;
  link?: string;
  pub_date?: string;
}

export interface CrimeBreakingNewsResponse {
  success: boolean;
  total_items: number;
  last_synced: string;
  items: CrimeBreakingNewsItem[];
}

export interface LiveTelemetryResponse {
  kpis: {
    active_critical_alerts: number;
    major_incidents: number;
    avg_police_response_min: number;
    urban_response_min?: number;
    rural_response_min?: number;
    highway_response_min?: number;
    pending_investigations: number;
    active_patrol_vehicles: number;
    resolved_cases_pct: number;
    dial_112_calls_today: number;
    cctns_firs_today?: number;
    live_latency_ms?: number;
  };
  live_events: LiveTelemetryEvent[];
  district_quick_stats: {
    critical: number;
    watch: number;
    normal: number;
    total: number;
  };
  sync_interval_sec: number;
  last_sync_timestamp: string;
  auto_sync_active: boolean;
  total_events_processed: number;
  crime_breaking_news?: CrimeBreakingNewsItem[];
}

export interface AutoSyncStatus {
  status: string;
  last_sync: string;
  next_sync_in_sec: number;
  total_events_processed: number;
  active_patrol_vehicles: number;
}

