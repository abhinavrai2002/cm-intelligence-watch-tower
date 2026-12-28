export interface FinancialOverviewKpis {
  total_budget_allocation_cr: number;
  total_funds_released_cr: number;
  total_expenditure_cr: number;
  budget_utilization_pct: number;
  release_ratio_pct: number;
  expenditure_vs_release_pct: number;
  remaining_budget_cr: number;
  unreleased_funds_cr: number;
  schemes_monitored_count: number;
  departments_monitored_count: number;
  critical_risks_count: number;
  active_alerts_count: number;
  last_synced: string;
  is_demo_data: boolean;
}

export interface FinancialRecordItem {
  id: number;
  record_id: string;
  financial_year: string;
  department_code: string;
  department_name: string;
  scheme_id?: string | null;
  scheme_name?: string | null;
  budget_head: string;
  budget_allocation_cr: number;
  funds_released_cr: number;
  expenditure_cr: number;
  remaining_balance_cr: number;
  release_date?: string | null;
  reporting_period: string;
  district_code?: string | null;
  district_name?: string | null;
  source_of_data: string;
  verification_status: "Verified" | "Provisional" | "Under Audit" | "Unverified" | string;
  remarks?: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface FinancialRecordCreateRequest {
  financial_year: string;
  department_code: string;
  department_name: string;
  scheme_id?: string;
  scheme_name?: string;
  budget_head: string;
  budget_allocation_cr: number;
  funds_released_cr: number;
  expenditure_cr: number;
  release_date?: string;
  reporting_period?: string;
  district_code?: string;
  district_name?: string;
  source_of_data?: string;
  verification_status?: string;
  remarks?: string;
}

export interface FinancialRecordUpdateRequest {
  budget_allocation_cr?: number;
  funds_released_cr?: number;
  expenditure_cr?: number;
  reporting_period?: string;
  verification_status?: string;
  remarks?: string;
}

export interface FinancialRecordListResponse {
  items: FinancialRecordItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface BudgetAllocationItem {
  id: number;
  allocation_id: string;
  financial_year: string;
  department_code: string;
  department_name: string;
  scheme_id?: string | null;
  scheme_name?: string | null;
  budget_head: string;
  original_allocation_cr: number;
  revised_allocation_cr: number;
  supplementary_cr: number;
  growth_rate_pct: number;
  is_demo: boolean;
}

export interface FundReleaseItem {
  id: number;
  release_id: string;
  financial_year: string;
  department_code: string;
  department_name: string;
  scheme_id?: string | null;
  scheme_name?: string | null;
  sanction_order_number: string;
  allocated_amount_cr: number;
  released_amount_cr: number;
  pending_release_cr: number;
  release_date: string;
  release_stage: string;
  status: "Released" | "Pending" | "Delayed" | string;
  days_delayed: number;
  delay_reason?: string | null;
  is_demo: boolean;
}

export interface FundReleaseCreateRequest {
  financial_year: string;
  department_code: string;
  department_name: string;
  scheme_id?: string;
  scheme_name?: string;
  sanction_order_number: string;
  allocated_amount_cr: number;
  released_amount_cr: number;
  release_date: string;
  release_stage?: string;
  status?: string;
  days_delayed?: number;
  delay_reason?: string;
}

export interface SchemeFinancialItem {
  id: number;
  scheme_id: string;
  scheme_name: string;
  department_code: string;
  department_name: string;
  scheme_category: string;
  budget_allocation_cr: number;
  funds_released_cr: number;
  expenditure_cr: number;
  remaining_balance_cr: number;
  financial_progress_pct: number;
  physical_progress_pct?: number | null;
  reporting_period: string;
  financial_risk_status: "LOW_RISK" | "MODERATE_RISK" | "HIGH_RISK" | "CRITICAL_RISK" | string;
  mismatch_signal?: "ALIGNED" | "SPENDING_AHEAD_OF_PHYSICAL" | "PHYSICAL_AHEAD_OF_SPENDING" | "SIGNIFICANT_LAG" | string | null;
  verification_status: string;
  source: string;
  is_demo: boolean;
}

export interface PhysicalVsFinancialItem {
  scheme_id: string;
  scheme_name: string;
  department_name: string;
  financial_expenditure_pct: number;
  physical_progress_pct: number;
  variance_pct: number;
  mismatch_signal: "ALIGNED" | "SPENDING_AHEAD" | "PHYSICAL_AHEAD" | "SIGNIFICANT_LAG" | string;
  completion_status: string;
  reporting_period: string;
  district_name?: string | null;
}

export interface FinancialRiskItem {
  id: number;
  risk_id: string;
  risk_type: string;
  risk_severity: "CRITICAL" | "HIGH" | "MODERATE" | "LOW" | string;
  department_code: string;
  department_name: string;
  scheme_id?: string | null;
  scheme_name?: string | null;
  district_code?: string | null;
  financial_year: string;
  reporting_period: string;
  triggering_rule: string;
  supporting_values: string;
  source: string;
  status: "New" | "Under Review" | "Acknowledged" | "Resolved" | "Dismissed" | string;
  review_notes?: string | null;
  assigned_reviewer?: string | null;
  detected_at: string;
}

export interface FinancialRiskUpdateRequest {
  status: string;
  review_notes: string;
  assigned_reviewer?: string;
}

export interface FinancialAlertItem {
  id: number;
  alert_id: string;
  alert_category: string;
  severity: "CRITICAL" | "HIGH" | "MODERATE" | "LOW" | string;
  title: string;
  description: string;
  department_code?: string | null;
  scheme_id?: string | null;
  district_code?: string | null;
  financial_year: string;
  status: "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED" | "DISMISSED" | string;
  action_required: string;
  created_at: string;
}

export interface FinancialDataSourceItem {
  id: number;
  source_id: string;
  source_name: string;
  source_type: string;
  source_reference: string;
  source_date: string;
  last_imported_date: string;
  verification_status: string;
  data_quality_status: string;
  record_count: number;
  reviewer_name?: string | null;
  is_demo: boolean;
}

export interface DistrictFinancialItem {
  district_code: string;
  district_name: string;
  division: string;
  total_allocation_cr: number;
  funds_released_cr: number;
  expenditure_cr: number;
  remaining_balance_cr: number;
  utilization_pct: number;
  active_schemes_count: number;
  financial_risk_count: number;
  top_spending_department: string;
}

export interface DepartmentFinancialSummaryItem {
  department_code: string;
  department_name: string;
  total_budget_cr: number;
  funds_released_cr: number;
  expenditure_cr: number;
  utilization_pct: number;
  remaining_balance_cr: number;
  active_schemes_count: number;
  active_risks_count: number;
  performance_grade: string;
}

export interface FinancialAnalyticsResponse {
  kpis: FinancialOverviewKpis;
  monthly_trend: { month: string; expenditure_cr: number; released_cr: number; target_cr: number }[];
  quarterly_trend: { quarter: string; allocation_cr: number; released_cr: number; expenditure_cr: number; utilization_pct: number }[];
  department_spending: { department: string; allocation_cr: number; expenditure_cr: number }[];
  utilization_distribution: { tier: string; count: number }[];
  growth_trends: { year: string; budget_cr: number; expenditure_cr: number }[];
}

export interface FinancialReportItem {
  report_id: string;
  template_type: string;
  title: string;
  financial_year: string;
  generated_at: string;
  records_count: number;
  total_budget_cr: number;
  total_expenditure_cr: number;
  avg_utilization_pct: number;
  generated_by: string;
}
