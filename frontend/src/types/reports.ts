/**
 * Phase 15: Centralized Reporting Engine TypeScript Types
 * Mirrors backend schemas in backend/app/schemas/reporting.py
 */

export interface ReportOverviewKpis {
  reports_generated: number;
  reports_scheduled: number;
  reports_pending_review: number;
  reports_approved: number;
  reports_exported: number;
  reports_generated_this_month: number;
  active_templates_count: number;
  compliance_audit_rate: number;
  last_generated: string;
  is_demo_data?: boolean;
}

export interface ReportSectionItem {
  section_id: string;
  report_id: string;
  section_key: string;
  section_title: string;
  section_order: number;
  section_type: "SUMMARY" | "KPIS" | "TABLE" | "CHART" | "AI_NARRATIVE" | "AUDIT_NOTES" | string;
  content: Record<string, any>;
  is_visible: boolean;
  created_at: string;
}

export interface ReportReviewItem {
  review_id: string;
  report_id: string;
  reviewer_name: string;
  reviewer_role: string;
  review_status: "PENDING" | "APPROVED" | "REJECTED" | "REVISION_REQUESTED";
  review_comments: string;
  recommended_revisions?: string | null;
  reviewed_at: string;
  created_at: string;
}

export interface ReportReviewCreateRequest {
  reviewer_name?: string;
  reviewer_role?: string;
  review_status: "APPROVED" | "REJECTED" | "REVISION_REQUESTED";
  review_comments: string;
  recommended_revisions?: string | null;
}

export interface ReportVersionItem {
  version_id: string;
  report_id: string;
  version_number: number;
  change_summary: string;
  snapshot_data?: Record<string, any> | null;
  created_by: string;
  created_at: string;
}

export interface ReportExportLogItem {
  log_id: string;
  report_id: string;
  export_format: "PDF" | "CSV" | "XLSX" | "HTML" | "JSON" | string;
  exported_by: string;
  file_size_bytes?: number | null;
  file_name: string;
  download_count: number;
  exported_at: string;
}

export interface ReportExportRequest {
  export_format: "PDF" | "CSV" | "XLSX" | "HTML" | "JSON" | string;
  exported_by?: string;
  include_tables?: boolean;
  include_charts?: boolean;
  include_ai_summary?: boolean;
}

export interface ReportTemplateItem {
  template_id: string;
  template_name: string;
  template_type: string;
  category: string;
  description: string;
  frequency: "DAILY" | "WEEKLY" | "MONTHLY" | "QUARTERLY" | "SIX_MONTHLY" | "ANNUAL" | "ON_DEMAND" | string;
  default_period_days: number;
  required_modules: string[];
  default_sections: string[];
  layout_config?: Record<string, any> | null;
  is_system_template: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReportTemplateCreateRequest {
  template_name: string;
  template_type: string;
  category?: string;
  description: string;
  frequency?: string;
  default_period_days?: number;
  required_modules?: string[];
  default_sections?: string[];
  layout_config?: Record<string, any>;
}

export interface ReportTemplateUpdateRequest {
  template_name?: string;
  description?: string;
  frequency?: string;
  default_period_days?: number;
  required_modules?: string[];
  default_sections?: string[];
  is_active?: boolean;
}

export interface ReportConfigurationItem {
  config_id: string;
  config_name: string;
  template_id?: string | null;
  category: string;
  modules: string[];
  selected_kpis?: string[];
  selected_tables?: string[];
  selected_charts?: string[];
  filters?: Record<string, any> | null;
  include_ai_summary: boolean;
  include_executive_summary: boolean;
  created_by: string;
  is_shared: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReportConfigurationCreateRequest {
  config_name: string;
  template_id?: string | null;
  category?: string;
  modules: string[];
  selected_kpis?: string[];
  selected_tables?: string[];
  selected_charts?: string[];
  filters?: Record<string, any>;
  include_ai_summary?: boolean;
  include_executive_summary?: boolean;
}

export interface ReportScheduleItem {
  schedule_id: string;
  title: string;
  template_id: string;
  frequency: "DAILY" | "WEEKLY" | "MONTHLY" | "QUARTERLY" | "SIX_MONTHLY" | "ANNUAL" | string;
  cron_expression?: string | null;
  schedule_status: "ACTIVE" | "PAUSED" | "DISABLED";
  next_run?: string | null;
  previous_run?: string | null;
  run_count: number;
  delivery_channels: string[];
  recipients?: string[] | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ReportScheduleCreateRequest {
  title: string;
  template_id: string;
  frequency?: string;
  cron_expression?: string | null;
  delivery_channels?: string[];
  recipients?: string[];
  created_by?: string;
}

export interface ReportScheduleUpdateRequest {
  title?: string;
  frequency?: string;
  cron_expression?: string | null;
  schedule_status?: "ACTIVE" | "PAUSED" | "DISABLED";
  delivery_channels?: string[];
  recipients?: string[];
}

export type ReportStatus =
  | "DRAFT"
  | "GENERATING"
  | "GENERATED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "ARCHIVED"
  | "FAILED";

export type ReportApprovalStatus =
  | "NOT_SUBMITTED"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "REVISION_REQUESTED";

export interface ReportItem {
  report_id: string;
  title: string;
  report_type: string;
  category: string;
  reporting_period: string;
  start_date: string;
  end_date: string;
  financial_year?: string | null;
  status: ReportStatus;
  approval_status: ReportApprovalStatus;
  export_status: string;
  version: number;
  classification: "UNCLASSIFIED" | "RESTRICTED" | "CONFIDENTIAL" | "SECRET" | string;
  description?: string | null;
  generated_by: string;
  generated_by_role?: string | null;
  data_source_modules: string[];
  filters_applied?: Record<string, any> | null;
  summary_content?: string | null;
  ai_summary_content?: string | null;
  ai_summary_generated: boolean;
  data_coverage_pct: number;
  missing_data_notes?: string | null;
  verification_status: string;
  is_demo_data: boolean;
  tags?: string[];
  created_at: string;
  updated_at: string;
  archived_at?: string | null;
}

export interface ReportDetailItem extends ReportItem {
  data_payload?: Record<string, any> | null;
  sections: ReportSectionItem[];
  reviews: ReportReviewItem[];
  versions: ReportVersionItem[];
  export_logs: ReportExportLogItem[];
}

export interface ReportGenerateRequest {
  title?: string;
  template_id?: string;
  report_type?: string;
  category?: string;
  reporting_period?: string;
  start_date: string;
  end_date: string;
  financial_year?: string;
  classification?: string;
  description?: string;
  modules?: string[];
  departments?: string[];
  districts?: string[];
  priority?: string;
  include_executive_summary?: boolean;
  include_ai_summary?: boolean;
  include_charts?: boolean;
  include_tables?: boolean;
  export_format?: string;
  generated_by?: string;
}

export interface ReportUpdateRequest {
  title?: string;
  description?: string;
  classification?: string;
  tags?: string[];
}

export interface ReportListResponse {
  items: ReportItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ReportBuilderPreviewRequest {
  title?: string;
  category?: string;
  reporting_period?: string;
  start_date: string;
  end_date: string;
  modules: string[];
  departments?: string[];
  districts?: string[];
  include_ai_summary?: boolean;
  include_executive_summary?: boolean;
}

export interface ReportBuilderPreviewResponse {
  title: string;
  modules_aggregated: string[];
  data_coverage_pct: number;
  total_metrics_found: number;
  kpi_highlights: Record<string, any>;
  table_summaries: Record<string, any>;
  executive_narrative: string;
  preview_status: string;
}

export interface ReportDashboardResponse {
  kpis: ReportOverviewKpis;
  recent_reports: ReportItem[];
  scheduled_reports: ReportScheduleItem[];
  pending_reviews: ReportItem[];
  active_templates: ReportTemplateItem[];
  category_breakdown: Array<{ category: string; count: number }>;
  monthly_activity: Array<{ month: string; generated: number; exported: number }>;
}

export interface ReportAnalyticsResponse {
  monthly_generation_trends: Array<{ month: string; count: number }>;
  category_distribution: Array<{ category: string; count: number; color?: string }>;
  format_distribution: Array<{ format: string; count: number }>;
  approval_metrics: Record<string, number>;
  department_request_ranking: Array<{ department: string; reports_generated: number }>;
}
