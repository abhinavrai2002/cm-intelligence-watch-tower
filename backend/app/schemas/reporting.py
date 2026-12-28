"""
Phase 15: Centralized Reporting Engine Pydantic Schemas
Strict typing for report generation, multi-module data aggregation, executive templates,
custom builder configurations, scheduling, approvals, version snapshots, and export logs.
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


# 1. KPIs & Dashboard
class ReportOverviewKpis(BaseModel):
    reports_generated: int
    reports_scheduled: int
    reports_pending_review: int
    reports_approved: int
    reports_exported: int
    reports_generated_this_month: int
    active_templates_count: int
    compliance_audit_rate: float = 94.5
    last_generated: str
    is_demo_data: bool = True


# 2. Sections
class ReportSectionItem(BaseModel):
    section_id: str
    report_id: str
    section_key: str
    section_title: str
    section_order: int
    section_type: str  # SUMMARY, KPIS, TABLE, CHART, AI_NARRATIVE, AUDIT_NOTES
    content: Dict[str, Any] = {}
    is_visible: bool = True
    created_at: datetime


# 3. Reviews & Approvals
class ReportReviewItem(BaseModel):
    review_id: str
    report_id: str
    reviewer_name: str
    reviewer_role: str
    review_status: str  # PENDING, APPROVED, REJECTED, REVISION_REQUESTED
    review_comments: str
    recommended_revisions: Optional[str] = None
    reviewed_at: datetime
    created_at: datetime


class ReportReviewCreateRequest(BaseModel):
    reviewer_name: str = "Principal Secretary to CM"
    reviewer_role: str = "Executive Review Authority"
    review_status: str  # APPROVED, REJECTED, REVISION_REQUESTED
    review_comments: str
    recommended_revisions: Optional[str] = None


# 4. Versioning & Exports
class ReportVersionItem(BaseModel):
    version_id: str
    report_id: str
    version_number: int
    change_summary: str
    snapshot_data: Optional[Dict[str, Any]] = None
    created_by: str
    created_at: datetime


class ReportExportLogItem(BaseModel):
    log_id: str
    report_id: str
    export_format: str  # PDF, CSV, XLSX, HTML, JSON
    exported_by: str
    file_size_bytes: Optional[int] = 0
    file_name: str
    download_count: int = 1
    exported_at: datetime


class ReportExportRequest(BaseModel):
    export_format: str = "CSV"  # PDF, CSV, XLSX, HTML, JSON
    exported_by: Optional[str] = "CM Secretariat Desk Officer"
    include_tables: bool = True
    include_charts: bool = True
    include_ai_summary: bool = True


# 5. Templates
class ReportTemplateItem(BaseModel):
    template_id: str
    template_name: str
    template_type: str
    category: str
    description: str
    frequency: str
    default_period_days: int = 7
    required_modules: List[str] = []
    default_sections: List[str] = []
    layout_config: Optional[Dict[str, Any]] = None
    is_system_template: bool = True
    is_active: bool = True
    created_at: datetime
    updated_at: datetime


class ReportTemplateCreateRequest(BaseModel):
    template_name: str
    template_type: str
    category: str = "EXECUTIVE"
    description: str
    frequency: str = "MONTHLY"
    default_period_days: int = 30
    required_modules: List[str] = []
    default_sections: List[str] = []
    layout_config: Optional[Dict[str, Any]] = None


class ReportTemplateUpdateRequest(BaseModel):
    template_name: Optional[str] = None
    description: Optional[str] = None
    frequency: Optional[str] = None
    default_period_days: Optional[int] = None
    required_modules: Optional[List[str]] = None
    default_sections: Optional[List[str]] = None
    is_active: Optional[bool] = None


# 6. Builder Configurations
class ReportConfigurationItem(BaseModel):
    config_id: str
    config_name: str
    template_id: Optional[str] = None
    category: str = "CUSTOM"
    modules: List[str] = []
    selected_kpis: Optional[List[str]] = []
    selected_tables: Optional[List[str]] = []
    selected_charts: Optional[List[str]] = []
    filters: Optional[Dict[str, Any]] = None
    include_ai_summary: bool = True
    include_executive_summary: bool = True
    created_by: str
    is_shared: bool = True
    created_at: datetime
    updated_at: datetime


class ReportConfigurationCreateRequest(BaseModel):
    config_name: str
    template_id: Optional[str] = None
    category: str = "CUSTOM"
    modules: List[str] = []
    selected_kpis: Optional[List[str]] = []
    selected_tables: Optional[List[str]] = []
    selected_charts: Optional[List[str]] = []
    filters: Optional[Dict[str, Any]] = None
    include_ai_summary: bool = True
    include_executive_summary: bool = True


# 7. Schedules
class ReportScheduleItem(BaseModel):
    schedule_id: str
    title: str
    template_id: str
    frequency: str  # DAILY, WEEKLY, MONTHLY, QUARTERLY, SIX_MONTHLY, ANNUAL
    cron_expression: Optional[str] = None
    schedule_status: str  # ACTIVE, PAUSED, DISABLED
    next_run: Optional[datetime] = None
    previous_run: Optional[datetime] = None
    run_count: int = 0
    delivery_channels: List[str] = ["IN_PLATFORM"]
    recipients: Optional[List[str]] = None
    created_by: str
    created_at: datetime
    updated_at: datetime


class ReportScheduleCreateRequest(BaseModel):
    title: str
    template_id: str
    frequency: str = "WEEKLY"
    cron_expression: Optional[str] = None
    delivery_channels: Optional[List[str]] = ["IN_PLATFORM"]
    recipients: Optional[List[str]] = None
    created_by: Optional[str] = "Director, Executive Monitoring"


class ReportScheduleUpdateRequest(BaseModel):
    title: Optional[str] = None
    frequency: Optional[str] = None
    cron_expression: Optional[str] = None
    schedule_status: Optional[str] = None
    delivery_channels: Optional[List[str]] = None
    recipients: Optional[List[str]] = None


# 8. Main Report Models
class ReportItem(BaseModel):
    report_id: str
    title: str
    report_type: str
    category: str
    reporting_period: str
    start_date: str
    end_date: str
    financial_year: Optional[str] = None
    status: str
    approval_status: str
    export_status: str
    version: int
    classification: str
    description: Optional[str] = None
    generated_by: str
    generated_by_role: Optional[str] = None
    data_source_modules: List[str] = []
    filters_applied: Optional[Dict[str, Any]] = None
    summary_content: Optional[str] = None
    ai_summary_content: Optional[str] = None
    ai_summary_generated: bool = False
    data_coverage_pct: float = 100.0
    missing_data_notes: Optional[str] = None
    verification_status: str = "VERIFIED_INTERNAL"
    is_demo_data: bool = True
    tags: Optional[List[str]] = []
    created_at: datetime
    updated_at: datetime
    archived_at: Optional[datetime] = None


class ReportDetailItem(ReportItem):
    data_payload: Optional[Dict[str, Any]] = None
    sections: List[ReportSectionItem] = []
    reviews: List[ReportReviewItem] = []
    versions: List[ReportVersionItem] = []
    export_logs: List[ReportExportLogItem] = []


class ReportGenerateRequest(BaseModel):
    title: Optional[str] = None
    template_id: Optional[str] = None
    report_type: str = "EXECUTIVE_DAILY_BRIEF"
    category: str = "EXECUTIVE"
    reporting_period: str = "DAILY"
    start_date: str
    end_date: str
    financial_year: Optional[str] = None
    classification: Optional[str] = "RESTRICTED"
    description: Optional[str] = None
    modules: Optional[List[str]] = None
    departments: Optional[List[str]] = None
    districts: Optional[List[str]] = None
    priority: Optional[str] = None
    include_executive_summary: bool = True
    include_ai_summary: bool = True
    include_charts: bool = True
    include_tables: bool = True
    export_format: Optional[str] = "CSV"
    generated_by: Optional[str] = "CM Secretariat Monitoring Desk"


class ReportUpdateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    classification: Optional[str] = None
    tags: Optional[List[str]] = None


class ReportListResponse(BaseModel):
    items: List[ReportItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class ReportBuilderPreviewRequest(BaseModel):
    title: str = "Ad-hoc Custom Governance Dossier"
    category: str = "CUSTOM"
    reporting_period: str = "CUSTOM"
    start_date: str
    end_date: str
    modules: List[str]
    departments: Optional[List[str]] = None
    districts: Optional[List[str]] = None
    include_ai_summary: bool = True
    include_executive_summary: bool = True


class ReportBuilderPreviewResponse(BaseModel):
    title: str
    modules_aggregated: List[str]
    data_coverage_pct: float
    total_metrics_found: int
    kpi_highlights: Dict[str, Any]
    table_summaries: Dict[str, Any]
    executive_narrative: str
    preview_status: str = "VALIDATED"


class ReportDashboardResponse(BaseModel):
    kpis: ReportOverviewKpis
    recent_reports: List[ReportItem]
    scheduled_reports: List[ReportScheduleItem]
    pending_reviews: List[ReportItem]
    active_templates: List[ReportTemplateItem]
    category_breakdown: List[Dict[str, Any]]
    monthly_activity: List[Dict[str, Any]]


class ReportAnalyticsResponse(BaseModel):
    monthly_generation_trends: List[Dict[str, Any]]
    category_distribution: List[Dict[str, Any]]
    format_distribution: List[Dict[str, Any]]
    approval_metrics: Dict[str, Any]
    department_request_ranking: List[Dict[str, Any]]
