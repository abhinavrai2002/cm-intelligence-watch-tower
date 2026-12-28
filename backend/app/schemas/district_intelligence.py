"""District & Divisional Intelligence Pydantic Schemas (Phase 5)."""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class DistrictKpiSummary(BaseModel):
    """Executive KPI summary for District & Divisional Intelligence."""
    total_divisions: int = 9
    total_districts: int = 38
    districts_with_critical_alerts: int
    districts_with_overdue_commitments: int
    districts_requiring_attention: int
    districts_showing_improvement: int
    total_active_projects: int
    active_district_grievances: int
    last_synced: str
    is_demo_data: bool = True


class DivisionDetail(BaseModel):
    """Administrative Division Metrics."""
    division_code: str
    division_name: str
    headquarters: str
    district_count: int
    districts: List[str]
    average_kpi_score: float
    active_projects: int
    completed_projects: int
    delayed_projects: int
    active_grievances: int
    overdue_cm_commitments: int
    critical_alerts: int
    data_freshness: str = "Live Telemetry"


class DistrictOverviewItem(BaseModel):
    """District profile summary and live operational telemetry."""
    id: int
    code: str
    name: str
    division: str
    headquarters: str
    lat: float
    lng: float
    area_sq_km: Optional[float] = None
    population_approx: Optional[int] = None
    composite_kpi_score: float
    composite_rank: int
    performance_status: str  # EXCELLENT, NORMAL, NEEDS_ATTENTION
    development_progress_pct: float
    active_grievances: int
    pending_announcements: int
    alert_count: int
    critical_alerts_count: int
    active_projects_count: int
    completed_projects_count: int = 0
    delayed_projects_count: int = 0
    grievances_resolution_rate: float
    budget_spend_rate: float
    is_demo: bool = True


class DistrictIndicatorItem(BaseModel):
    """Specific governance indicator for a district."""
    indicator_id: str
    district_code: str
    name: str
    category: str
    value: float
    unit: str
    benchmark: Optional[float] = None
    trend: str  # IMPROVING, STABLE, DECLINING
    previous_value: Optional[float] = None
    reporting_period: str
    data_source: str
    responsible_department: str


class DistrictProjectItem(BaseModel):
    """District-level development project."""
    project_id: str
    title: str
    district_code: str
    district_name: str
    division: str
    department: str
    department_code: str
    project_category: str
    description: Optional[str] = None
    start_date: str
    target_completion_date: str
    revised_completion_date: Optional[str] = None
    sanctioned_budget_cr: float
    expenditure_cr: float
    progress_pct: float
    status: str  # IN_PROGRESS, COMPLETED, DELAYED, PLANNED, ON_HOLD
    risk_level: str  # CRITICAL, HIGH, MEDIUM, LOW
    nodal_officer: Optional[str] = None
    is_demo: bool = True


class DistrictAlertItem(BaseModel):
    """District operational delay or risk alert."""
    alert_id: str
    district_code: str
    district_name: str
    division: str
    alert_type: str
    title: str
    description: str
    severity: str  # CRITICAL, WARNING, INFO
    detected_date: str
    source: str
    verification_status: str = "RULE_BASED"
    related_id: Optional[str] = None
    recommended_action: str
    is_demo: bool = True


class DistrictInsightItem(BaseModel):
    """Rules-based intelligence insights."""
    insight_id: str
    district_code: str
    district_name: str
    intelligence_type: str
    severity: str
    reason: str
    triggered_rule: str
    data_source: str
    detection_date: str
    recommended_action: str
    is_demo: bool = True


class DistrictComparisonResponse(BaseModel):
    """Comparison response for multiple districts."""
    districts: List[DistrictOverviewItem]
    indicators: Dict[str, List[DistrictIndicatorItem]]
    project_summary: Dict[str, Any]
    is_demo_data: bool = True


class DivisionComparisonResponse(BaseModel):
    """Comparison response across all 9 divisions."""
    divisions: List[DivisionDetail]
    is_demo_data: bool = True


class DistrictProfileResponse(BaseModel):
    """Comprehensive single district intelligence profile."""
    district: DistrictOverviewItem
    indicators: List[DistrictIndicatorItem]
    projects: List[DistrictProjectItem]
    announcements: List[Dict[str, Any]]
    department_performance: List[Dict[str, Any]]
    grievance_overview: Dict[str, Any]
    financial_overview: Dict[str, Any]
    alerts: List[DistrictAlertItem]
    activity_feed: List[Dict[str, Any]]
    is_demo_data: bool = True


class DistrictListResponse(BaseModel):
    """Paginated and filtered district register."""
    total: int
    filtered: int
    page: int
    page_size: int
    total_pages: int
    districts: List[DistrictOverviewItem]


class ProjectListResponse(BaseModel):
    """Paginated and filtered district project register."""
    total: int
    filtered: int
    page: int
    page_size: int
    total_pages: int
    projects: List[DistrictProjectItem]


class ProjectCreateRequest(BaseModel):
    title: str = Field(..., min_length=3)
    district_code: str
    department: str
    department_code: str
    project_category: str
    description: Optional[str] = None
    start_date: str
    target_completion_date: str
    sanctioned_budget_cr: float = 0.0
    progress_pct: float = 0.0
    status: str = "IN_PROGRESS"
    risk_level: str = "LOW"
    nodal_officer: Optional[str] = None


class ProjectUpdateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    progress_pct: Optional[float] = None
    status: Optional[str] = None
    risk_level: Optional[str] = None
    expenditure_cr: Optional[float] = None
    revised_completion_date: Optional[str] = None
    nodal_officer: Optional[str] = None
