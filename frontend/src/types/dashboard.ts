export interface StateOverview {
  state_name: string;
  chief_minister: string;
  governance_model: string;
  total_districts: number;
  total_divisions: number;
  total_departments: number;
  last_synced_at: string;
  data_mode: string;
  disclaimer: string;
}

// ---------------------------------------------------------------------------
// 1. Executive KPI Cards (8 Cards)
// ---------------------------------------------------------------------------
export interface ExecutiveKpiCard {
  id: string;
  title: string;
  metric_value: string | number;
  formatted_value: string;
  unit?: string;
  change_vs_previous?: string;
  change_direction: "UP" | "DOWN" | "NEUTRAL";
  status_indicator: "POSITIVE" | "CRITICAL" | "WARNING" | "NORMAL";
  target_module_route: string;
  category: string;
  description: string;
}

// Legacy KpiMetric alias for backward compatibility
export interface KpiMetric {
  id: string;
  title: string;
  value: string;
  numeric_value: number;
  unit?: string;
  change_direction: "UP" | "DOWN" | "NEUTRAL";
  change_percentage?: number;
  change_period?: string;
  status: "POSITIVE" | "CRITICAL" | "WARNING" | "NEUTRAL";
  category: string;
  description: string;
}

// ---------------------------------------------------------------------------
// 2. Bihar District Geographic Visualization
// ---------------------------------------------------------------------------
export interface DistrictGeoItem {
  id: number;
  code: string;
  name: string;
  division: string;
  headquarters: string;
  lat: number;
  lng: number;
  composite_kpi_score: number;
  composite_rank: number;
  development_progress_pct: number;
  active_grievances: number;
  pending_announcements: number;
  alert_count: number;
  performance_status: "EXCELLENT" | "NORMAL" | "NEEDS_ATTENTION" | "CRITICAL";
  population_approx?: number;
  area_sq_km?: number;
  grievances_resolution_rate: number;
  budget_spend_rate: number;
  active_projects_count: number;
}

export interface DistrictMapResponse {
  total_districts: number;
  state_center_lat: number;
  state_center_lng: number;
  state_average_score: number;
  top_performer: string;
  attention_required: string;
  legend: Record<string, string>;
  districts: DistrictGeoItem[];
}

// ---------------------------------------------------------------------------
// 3. Announcements Overview
// ---------------------------------------------------------------------------
export interface AnnouncementStatusDistribution {
  status: string;
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export interface AnnouncementItem {
  announcement_id: string;
  title: string;
  department: string;
  department_code: string;
  district_coverage: string;
  announced_date: string;
  deadline: string;
  status: "COMPLETED" | "IN_PROGRESS" | "DELAYED" | "NOT_STARTED";
  progress_pct: number;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  action_taken_summary: string;
  nodal_officer?: string;
  budget_allocated_cr?: number;
}

export interface AnnouncementOverviewResponse {
  total_announcements: number;
  completed_count: number;
  in_progress_count: number;
  delayed_count: number;
  not_started_count: number;
  completion_percentage: number;
  status_distribution: AnnouncementStatusDistribution[];
  announcements: AnnouncementItem[];
  total_filtered: number;
}

// ---------------------------------------------------------------------------
// 4. Development Progress
// ---------------------------------------------------------------------------
export interface DevelopmentSectorIndicator {
  id: string;
  sector_name: string;
  overall_progress_pct: number;
  target_pct: number;
  key_achievements: string;
  active_projects_count: number;
  delayed_projects_count: number;
  trend_direction: "ACCELERATING" | "ON_TRACK" | "SLOWING";
  flagship_initiative: string;
}

export interface MonthlyDevelopmentTrend {
  month: string;
  infrastructure_pct: number;
  schemes_pct: number;
  service_delivery_pct: number;
  state_composite_target: number;
}

export interface DevelopmentProgressResponse {
  overall_development_score: number;
  state_execution_velocity: string;
  sectors: DevelopmentSectorIndicator[];
  monthly_trends: MonthlyDevelopmentTrend[];
}

// ---------------------------------------------------------------------------
// 5. Departmental Performance
// ---------------------------------------------------------------------------
export interface DepartmentPerformanceItem {
  department_code: string;
  department_name: string;
  active_initiatives: number;
  completion_rate_pct: number;
  pending_tasks: number;
  delayed_tasks: number;
  budget_allocated_cr: number;
  budget_utilized_cr: number;
  utilization_rate_pct: number;
  performance_score: number;
  performance_grade: string;
  status: "ON_TRACK" | "ATTENTION" | "CRITICAL";
  minister_in_charge?: string;
  secretary_in_charge?: string;
}

export interface DepartmentPerformanceResponse {
  total_departments: number;
  average_completion_rate_pct: number;
  high_performing_count: number;
  attention_required_count: number;
  departments: DepartmentPerformanceItem[];
}

// ---------------------------------------------------------------------------
// 6. Public Grievances
// ---------------------------------------------------------------------------
export interface GrievanceStatusBreakdown {
  status: string;
  count: number;
  percentage: number;
  color: string;
}

export interface GrievancePriorityBreakdown {
  priority: string;
  count: number;
  percentage: number;
  color: string;
}

export interface RecentGrievanceCase {
  case_id: string;
  subject: string;
  category: string;
  department: string;
  district: string;
  registered_date: string;
  sla_deadline: string;
  status: "RESOLVED" | "PENDING" | "ESCALATED" | "SLA_OVERDUE";
  priority: "CRITICAL" | "HIGH" | "MEDIUM";
  days_open: number;
}

export interface GrievanceOverviewResponse {
  total_grievances: number;
  resolved_grievances: number;
  pending_grievances: number;
  escalated_grievances: number;
  sla_overdue_grievances: number;
  resolution_rate_pct: number;
  average_resolution_days: number;
  status_breakdown: GrievanceStatusBreakdown[];
  priority_breakdown: GrievancePriorityBreakdown[];
  recent_cases: RecentGrievanceCase[];
}

// ---------------------------------------------------------------------------
// 7. Executive Alerts & Priority Items
// ---------------------------------------------------------------------------
export interface ExecutiveAlertItem {
  id: string;
  code: string;
  alert_type: string;
  category_label: string;
  title: string;
  description: string;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  date_timestamp: string;
  related_module: string;
  action_label: string;
  action_route: string;
  department?: string;
  district?: string;
  is_acknowledged: boolean;
  is_demo: boolean;
}

export interface AlertsOverviewResponse {
  total_alerts: number;
  critical_alerts_count: number;
  high_alerts_count: number;
  medium_alerts_count: number;
  alerts: ExecutiveAlertItem[];
}

// ---------------------------------------------------------------------------
// 8. Financial Overview
// ---------------------------------------------------------------------------
export interface DepartmentBudgetComparison {
  department_name: string;
  department_code: string;
  budget_allocated_cr: number;
  expenditure_cr: number;
  utilization_pct: number;
}

export interface FlagshipProjectFinancial {
  project_code: string;
  project_name: string;
  department: string;
  sanctioned_cost_cr: number;
  expenditure_to_date_cr: number;
  financial_burn_rate_pct: number;
  physical_progress_pct: number;
  status: "ON_TRACK" | "DELAYED" | "CRITICAL";
}

export interface FinancialOverviewResponse {
  total_budget_allocated_cr: number;
  total_expenditure_cr: number;
  utilization_percentage: number;
  pending_utilization_cr: number;
  capital_outlay_cr: number;
  capital_outlay_pct: number;
  revenue_expenditure_cr: number;
  fiscal_deficit_pct_gsdp: number;
  frbm_target_pct: number;
  department_comparisons: DepartmentBudgetComparison[];
  flagship_projects: FlagshipProjectFinancial[];
}

// ---------------------------------------------------------------------------
// 9. Intelligence Activity Feed
// ---------------------------------------------------------------------------
export interface ActivityFeedItem {
  id: string;
  activity_type: string;
  type_badge: string;
  title: string;
  description: string;
  timestamp: string;
  source_module: string;
  status_tag?: string;
  link?: string;
  severity?: string;
}

export interface ActivityFeedResponse {
  total_activities: number;
  activities: ActivityFeedItem[];
}

// ---------------------------------------------------------------------------
// 10. Master Dashboard Summary
// ---------------------------------------------------------------------------
export interface ExecutiveDashboardSummary {
  state_overview: StateOverview;
  kpi_cards: ExecutiveKpiCard[];
  district_map_summary: DistrictMapResponse;
  announcement_summary: AnnouncementOverviewResponse;
  development_progress: DevelopmentProgressResponse;
  department_performance: DepartmentPerformanceResponse;
  grievance_overview: GrievanceOverviewResponse;
  alerts_overview: AlertsOverviewResponse;
  financial_overview: FinancialOverviewResponse;
  activity_feed: ActivityFeedResponse;
  last_updated: string;
  is_demo_data: boolean;
}

export type DashboardSummary = ExecutiveDashboardSummary;

// Legacy AlertItem & RecentActivityItem for backward compatibility
export interface AlertItem {
  id: string;
  code: string;
  title: string;
  message: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  module: string;
  department?: string;
  district?: string;
  timestamp: string;
  is_acknowledged: boolean;
  action_label?: string;
}

export interface RecentActivityItem {
  id: string;
  activity_type: string;
  title: string;
  description: string;
  timestamp: string;
  source_entity: string;
  status_tag?: string;
  link?: string;
}

export interface QuickAccessLink {
  title: string;
  description: string;
  route: string;
  icon_name: string;
  badge?: string;
}
