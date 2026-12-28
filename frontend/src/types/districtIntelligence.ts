/**
 * District & Divisional Intelligence Types (Phase 5).
 * Models 9 administrative divisions, 38 districts of Bihar,
 * development indicators, public works projects, alerts, and comparative analysis.
 */

export interface DistrictKpiSummary {
  total_divisions: number;
  total_districts: number;
  districts_with_critical_alerts: number;
  districts_with_overdue_commitments: number;
  districts_requiring_attention: number;
  districts_showing_improvement: number;
  total_active_projects: number;
  active_district_grievances: number;
  last_synced: string;
  is_demo_data: boolean;
}

export interface DivisionDetail {
  division_code: string;
  division_name: string;
  headquarters: string;
  district_count: number;
  districts: string[];
  average_kpi_score: number;
  active_projects: number;
  completed_projects: number;
  delayed_projects: number;
  active_grievances: number;
  overdue_cm_commitments: number;
  critical_alerts: number;
  data_freshness: string;
}

export interface DistrictOverviewItem {
  id: number;
  code: string;
  name: string;
  division: string;
  headquarters: string;
  lat: number;
  lng: number;
  area_sq_km?: number | null;
  population_approx?: number | null;
  composite_kpi_score: number;
  composite_rank: number;
  performance_status: "EXCELLENT" | "NORMAL" | "NEEDS_ATTENTION";
  development_progress_pct: number;
  active_grievances: number;
  pending_announcements: number;
  alert_count: number;
  critical_alerts_count: number;
  active_projects_count: number;
  completed_projects_count: number;
  delayed_projects_count: number;
  grievances_resolution_rate: number;
  budget_spend_rate: number;
  is_demo: boolean;
}

export interface DistrictIndicatorItem {
  indicator_id: string;
  district_code: string;
  name: string;
  category: string;
  value: number;
  unit: string;
  benchmark?: number | null;
  trend: "IMPROVING" | "STABLE" | "DECLINING";
  previous_value?: number | null;
  reporting_period: string;
  data_source: string;
  responsible_department: string;
}

export interface DistrictProjectItem {
  project_id: string;
  title: string;
  district_code: string;
  district_name: string;
  division: string;
  department: string;
  department_code: string;
  project_category: string;
  description?: string | null;
  start_date: string;
  target_completion_date: string;
  revised_completion_date?: string | null;
  sanctioned_budget_cr: number;
  expenditure_cr: number;
  progress_pct: number;
  status: "IN_PROGRESS" | "COMPLETED" | "DELAYED" | "PLANNED" | "ON_HOLD";
  risk_level: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  nodal_officer?: string | null;
  is_demo: boolean;
}

export interface DistrictAlertItem {
  alert_id: string;
  district_code: string;
  district_name: string;
  division: string;
  alert_type: string;
  title: string;
  description: string;
  severity: "CRITICAL" | "WARNING" | "INFO";
  detected_date: string;
  source: string;
  verification_status: string;
  related_id?: string | null;
  recommended_action: string;
  is_demo: boolean;
}

export interface DistrictInsightItem {
  insight_id: string;
  district_code: string;
  district_name: string;
  intelligence_type: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  reason: string;
  triggered_rule: string;
  data_source: string;
  detection_date: string;
  recommended_action: string;
  is_demo: boolean;
}

export interface DistrictComparisonResponse {
  districts: DistrictOverviewItem[];
  indicators: Record<string, DistrictIndicatorItem[]>;
  project_summary: Record<string, any>;
  is_demo_data: boolean;
}

export interface DivisionComparisonResponse {
  divisions: DivisionDetail[];
  is_demo_data: boolean;
}

export interface DistrictProfileResponse {
  district: DistrictOverviewItem;
  indicators: DistrictIndicatorItem[];
  projects: DistrictProjectItem[];
  announcements: any[];
  department_performance: Record<string, any>[];
  grievance_overview: Record<string, any>;
  financial_overview: Record<string, any>;
  alerts: DistrictAlertItem[];
  activity_feed: Record<string, any>[];
  is_demo_data: boolean;
}

export interface DistrictListResponse {
  total: number;
  filtered: number;
  page: number;
  page_size: number;
  total_pages: number;
  districts: DistrictOverviewItem[];
}

export interface ProjectListResponse {
  total: number;
  filtered: number;
  page: number;
  page_size: number;
  total_pages: number;
  projects: DistrictProjectItem[];
}

export interface ProjectCreateRequest {
  title: string;
  district_code: string;
  department: string;
  department_code: string;
  project_category: string;
  description?: string;
  start_date: string;
  target_completion_date: string;
  sanctioned_budget_cr?: number;
  progress_pct?: number;
  status?: string;
  risk_level?: string;
  nodal_officer?: string;
}

export interface ProjectUpdateRequest {
  title?: string;
  description?: string;
  progress_pct?: number;
  status?: string;
  risk_level?: string;
  expenditure_cr?: number;
  revised_completion_date?: string;
  nodal_officer?: string;
}

export interface DistrictGeoData {
  type: string;
  state: string;
  total_districts: number;
  features: {
    type: string;
    properties: {
      code: string;
      name: string;
      division: string;
      composite_rank: number;
      composite_score: number;
      performance_status: string;
      active_projects: number;
      active_grievances: number;
      alert_count: number;
    };
    geometry: {
      type: string;
      coordinates: [number, number];
    };
  }[];
  disclaimer: string;
}
