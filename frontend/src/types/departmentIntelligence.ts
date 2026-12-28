/**
 * Departmental Intelligence Types (Phase 6).
 * Models Bihar government departments, schemes, indicators,
 * interdepartmental dependencies, bottlenecks, alerts, insights,
 * and district execution matrices.
 */

export interface DepartmentKpiSummary {
  total_departments: number;
  active_departmental_projects: number;
  completed_projects: number;
  delayed_projects: number;
  active_cm_commitments: number;
  overdue_cm_commitments: number;
  departmental_alerts: number;
  departments_requiring_attention: number;
  last_synced: string;
  is_demo_data: boolean;
}

export interface DepartmentOverviewItem {
  id: number;
  code: string;
  name: string;
  short_name: string;
  category: string;
  description?: string | null;
  lead_designation?: string | null;
  minister_in_charge?: string | null;
  additional_chief_secretary?: string | null;
  secretary_in_charge?: string | null;
  headquarters: string;
  budget_allocated_cr: number;
  budget_utilized_cr: number;
  utilization_percentage: number;
  performance_score: number;
  performance_grade: string;
  performance_status: "ON_TRACK" | "NEEDS_ATTENTION" | "CRITICAL_DELAY" | "EXCELLENT";
  active_schemes_count: number;
  active_projects_count: number;
  completed_projects_count: number;
  delayed_projects_count: number;
  active_cm_commitments_count: number;
  overdue_cm_commitments_count: number;
  critical_alerts_count: number;
  pending_grievances_count: number;
  data_source: string;
  verification_status: string;
  is_demo: boolean;
}

export interface DepartmentSchemeItem {
  scheme_id: string;
  scheme_name: string;
  department_code: string;
  supporting_departments?: string | null;
  scheme_category: string;
  description?: string | null;
  objective?: string | null;
  scheme_status: "ACTIVE" | "UNDER_REVIEW" | "COMPLETED" | "DELAYED";
  launch_date?: string | null;
  reporting_period: string;
  target_metric: string;
  target_value: number;
  achievement_value: number;
  achievement_pct: number;
  financial_allocation_cr: number;
  expenditure_cr: number;
  utilization_pct: number;
  beneficiaries_target?: number | null;
  beneficiaries_actual?: number | null;
  districts_covered_count: number;
  data_source: string;
  verification_status: string;
  is_demo: boolean;
}

export interface DepartmentIndicatorItem {
  indicator_id: string;
  indicator_name: string;
  department_code: string;
  category: string;
  description?: string | null;
  unit: string;
  measurement_methodology?: string | null;
  directionality: "HIGHER_IS_BETTER" | "LOWER_IS_BETTER" | "RANGE_BASED" | "BINARY";
  target_value: number;
  actual_value: number;
  previous_value?: number | null;
  benchmark_value?: number | null;
  achievement_pct: number;
  gap_to_target: number;
  trend: "IMPROVING" | "STABLE" | "DECLINING";
  status: "ON_TRACK" | "AT_RISK" | "OFF_TRACK" | "ACHIEVED";
  reporting_period: string;
  reporting_frequency: string;
  data_source: string;
  verification_status: string;
  responsible_unit?: string | null;
  related_scheme_id?: string | null;
  is_demo: boolean;
}

export interface DepartmentDependencyItem {
  dependency_id: string;
  primary_department_code: string;
  supporting_department_code: string;
  related_project_id?: string | null;
  related_scheme_id?: string | null;
  related_commitment_id?: string | null;
  dependency_type: string;
  title: string;
  description: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  status: "PENDING" | "RESOLVED" | "ESCALATED" | "OVERDUE";
  initiated_date: string;
  expected_resolution_date?: string | null;
  resolved_date?: string | null;
  notes?: string | null;
  is_demo: boolean;
}

export interface DepartmentBottleneckItem {
  bottleneck_id: string;
  department_code: string;
  related_project_id?: string | null;
  related_commitment_id?: string | null;
  related_scheme_id?: string | null;
  bottleneck_type: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  detection_date: string;
  triggering_rule: string;
  observed_issue: string;
  inferred_bottleneck: string;
  proposed_action: string;
  status: "ACTIVE" | "REVIEWED" | "RESOLVED" | "DISMISSED";
  is_demo: boolean;
}

export interface DepartmentAlertItem {
  alert_id: string;
  department_code: string;
  related_project_id?: string | null;
  related_scheme_id?: string | null;
  related_commitment_id?: string | null;
  alert_type: string;
  severity: "CRITICAL" | "WARNING" | "INFO";
  title: string;
  description: string;
  source: string;
  detection_date: string;
  verification_status: string;
  recommended_action: string;
  resolution_status: string;
  is_demo: boolean;
}

export interface DepartmentInsightItem {
  insight_id: string;
  department_code: string;
  title: string;
  description: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  insight_type: string;
  classification: "RULE-BASED" | "VERIFIED FACT" | "PENDING VERIFICATION" | "DEMO INSIGHT";
  suggested_action: string;
  detection_date: string;
  related_id?: string | null;
  is_demo: boolean;
}

export interface DepartmentDistrictExecutionItem {
  district_code: string;
  district_name: string;
  division: string;
  active_projects_count: number;
  completed_projects_count: number;
  delayed_projects_count: number;
  active_schemes_count: number;
  target_achievement_pct: number;
  budget_spend_cr: number;
  pending_tasks_count: number;
  active_alerts_count: number;
  status: "ON_TRACK" | "NEEDS_ATTENTION" | "EXCELLENT";
}

export interface DepartmentProfileResponse {
  department: DepartmentOverviewItem;
  schemes: DepartmentSchemeItem[];
  indicators: DepartmentIndicatorItem[];
  projects: any[];
  announcements: any[];
  financial_overview: Record<string, any>;
  district_performance: DepartmentDistrictExecutionItem[];
  dependencies: DepartmentDependencyItem[];
  bottlenecks: DepartmentBottleneckItem[];
  alerts: DepartmentAlertItem[];
  activity_feed: Record<string, any>[];
  is_demo_data: boolean;
}

export interface DepartmentComparisonResponse {
  departments: DepartmentOverviewItem[];
  schemes_summary: Record<string, any>;
  financial_summary: Record<string, any>;
  indicators_comparison: Record<string, DepartmentIndicatorItem[]>;
  is_demo_data: boolean;
}

export interface DepartmentListResponse {
  total: number;
  filtered: number;
  page: number;
  page_size: number;
  total_pages: number;
  departments: DepartmentOverviewItem[];
}

export interface SchemeListResponse {
  total: number;
  filtered: number;
  page: number;
  page_size: number;
  total_pages: number;
  schemes: DepartmentSchemeItem[];
}

export interface DepartmentDistrictExecutionResponse {
  department_code: string;
  department_name: string;
  districts: DepartmentDistrictExecutionItem[];
  is_demo_data: boolean;
}
