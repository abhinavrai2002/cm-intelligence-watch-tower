"""Pydantic schemas for CM Intelligence Watchtower - Executive Dashboard (Phase 2)."""

from typing import List, Optional, Dict, Any, Union
from datetime import datetime, date, timezone
from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# 1. Executive KPI Schemas (8 Cards)
# ---------------------------------------------------------------------------
class ExecutiveKpiCard(BaseModel):
    id: str
    title: str
    metric_value: Union[str, int, float]
    formatted_value: str
    unit: Optional[str] = None
    change_vs_previous: Optional[str] = None  # e.g. "+4.2% vs last month"
    change_direction: str = "NEUTRAL"  # "UP", "DOWN", "NEUTRAL"
    status_indicator: str = "NORMAL"  # "POSITIVE", "CRITICAL", "WARNING", "NEUTRAL"
    target_module_route: str
    category: str
    description: str


# ---------------------------------------------------------------------------
# 2. Bihar District Geographic Schemas
# ---------------------------------------------------------------------------
class DistrictGeoItem(BaseModel):
    id: int
    code: str
    name: str
    division: str
    headquarters: str
    lat: float
    lng: float
    composite_kpi_score: float
    composite_rank: int
    development_progress_pct: float
    active_grievances: int
    pending_announcements: int
    alert_count: int
    performance_status: str  # "EXCELLENT", "NORMAL", "NEEDS_ATTENTION", "CRITICAL"
    population_approx: Optional[int] = None
    area_sq_km: Optional[float] = None
    grievances_resolution_rate: float
    budget_spend_rate: float
    active_projects_count: int


class DistrictMapResponse(BaseModel):
    total_districts: int = 38
    state_center_lat: float = 25.0961
    state_center_lng: float = 85.3131
    state_average_score: float
    top_performer: str
    attention_required: str
    legend: Dict[str, str] = Field(
        default_factory=lambda: {
            "EXCELLENT": "Composite Score >= 80 (High Performance)",
            "NORMAL": "Composite Score 70 - 79 (On Track)",
            "NEEDS_ATTENTION": "Composite Score 65 - 69 (Review Required)",
            "CRITICAL": "Composite Score < 65 (Urgent Intervention)",
        }
    )
    districts: List[DistrictGeoItem]


# ---------------------------------------------------------------------------
# 3. Announcement Overview Schemas
# ---------------------------------------------------------------------------
class AnnouncementStatusDistribution(BaseModel):
    status: str
    label: str
    count: int
    percentage: float
    color: str


class AnnouncementItem(BaseModel):
    announcement_id: str
    title: str
    department: str
    department_code: str
    district_coverage: str
    announced_date: str
    deadline: str
    status: str  # "COMPLETED", "IN_PROGRESS", "DELAYED", "NOT_STARTED"
    progress_pct: int  # 0 to 100
    priority: str  # "CRITICAL", "HIGH", "MEDIUM", "LOW"
    action_taken_summary: str
    nodal_officer: Optional[str] = None
    budget_allocated_cr: Optional[float] = None


class AnnouncementOverviewResponse(BaseModel):
    total_announcements: int
    completed_count: int
    in_progress_count: int
    delayed_count: int
    not_started_count: int
    completion_percentage: float
    status_distribution: List[AnnouncementStatusDistribution]
    announcements: List[AnnouncementItem]
    total_filtered: int


# ---------------------------------------------------------------------------
# 4. Development Progress Schemas
# ---------------------------------------------------------------------------
class DevelopmentSectorIndicator(BaseModel):
    id: str
    sector_name: str  # e.g., "Infrastructure", "Saat Nischay-2", "Healthcare"
    overall_progress_pct: float
    target_pct: float
    key_achievements: str
    active_projects_count: int
    delayed_projects_count: int
    trend_direction: str  # "ACCELERATING", "ON_TRACK", "SLOWING"
    flagship_initiative: str


class MonthlyDevelopmentTrend(BaseModel):
    month: str
    infrastructure_pct: float
    schemes_pct: float
    service_delivery_pct: float
    state_composite_target: float


class DevelopmentProgressResponse(BaseModel):
    overall_development_score: float
    state_execution_velocity: str  # "ON_SCHEDULE", "MODERATE", "CRITICAL_REVIEW"
    sectors: List[DevelopmentSectorIndicator]
    monthly_trends: List[MonthlyDevelopmentTrend]


# ---------------------------------------------------------------------------
# 5. Departmental Performance Schemas
# ---------------------------------------------------------------------------
class DepartmentPerformanceItem(BaseModel):
    department_code: str
    department_name: str
    active_initiatives: int
    completion_rate_pct: float
    pending_tasks: int
    delayed_tasks: int
    budget_allocated_cr: float
    budget_utilized_cr: float
    utilization_rate_pct: float
    performance_score: float
    performance_grade: str  # "A+", "A", "B", "C", "D"
    status: str  # "ON_TRACK", "ATTENTION", "CRITICAL"
    minister_in_charge: Optional[str] = None
    secretary_in_charge: Optional[str] = None


class DepartmentPerformanceResponse(BaseModel):
    total_departments: int
    average_completion_rate_pct: float
    high_performing_count: int  # Grade A / A+
    attention_required_count: int  # Grade C / D
    departments: List[DepartmentPerformanceItem]


# ---------------------------------------------------------------------------
# 6. Public Grievance Schemas
# ---------------------------------------------------------------------------
class GrievanceStatusBreakdown(BaseModel):
    status: str
    count: int
    percentage: float
    color: str


class GrievancePriorityBreakdown(BaseModel):
    priority: str
    count: int
    percentage: float
    color: str


class RecentGrievanceCase(BaseModel):
    case_id: str
    subject: str
    category: str
    department: str
    district: str
    registered_date: str
    sla_deadline: str
    status: str  # "RESOLVED", "PENDING", "ESCALATED", "SLA_OVERDUE"
    priority: str  # "CRITICAL", "HIGH", "MEDIUM"
    days_open: int


class GrievanceOverviewResponse(BaseModel):
    total_grievances: int
    resolved_grievances: int
    pending_grievances: int
    escalated_grievances: int
    sla_overdue_grievances: int
    resolution_rate_pct: float
    average_resolution_days: float
    status_breakdown: List[GrievanceStatusBreakdown]
    priority_breakdown: List[GrievancePriorityBreakdown]
    recent_cases: List[RecentGrievanceCase]


# ---------------------------------------------------------------------------
# 7. Executive Alerts & Priority Items Schemas
# ---------------------------------------------------------------------------
class ExecutiveAlertItem(BaseModel):
    id: str
    code: str
    alert_type: str  # "CRITICAL_PROJECT_DELAY", "DEADLINE_APPROACHING", "GRIEVANCE_ESCALATION", "DEPT_PERFORMANCE_CONCERN", "DISASTER_EMERGENCY"
    category_label: str
    title: str
    description: str
    priority: str  # "CRITICAL", "HIGH", "MEDIUM", "LOW"
    date_timestamp: datetime
    related_module: str
    action_label: str
    action_route: str
    department: Optional[str] = None
    district: Optional[str] = None
    is_acknowledged: bool = False
    is_demo: bool = True


class AlertsOverviewResponse(BaseModel):
    total_alerts: int
    critical_alerts_count: int
    high_alerts_count: int
    medium_alerts_count: int
    alerts: List[ExecutiveAlertItem]


# ---------------------------------------------------------------------------
# 8. Financial Overview Schemas
# ---------------------------------------------------------------------------
class DepartmentBudgetComparison(BaseModel):
    department_name: str
    department_code: str
    budget_allocated_cr: float
    expenditure_cr: float
    utilization_pct: float


class FlagshipProjectFinancial(BaseModel):
    project_code: str
    project_name: str
    department: str
    sanctioned_cost_cr: float
    expenditure_to_date_cr: float
    financial_burn_rate_pct: float
    physical_progress_pct: float
    status: str  # "ON_TRACK", "DELAYED", "CRITICAL"


class FinancialOverviewResponse(BaseModel):
    total_budget_allocated_cr: float
    total_expenditure_cr: float
    utilization_percentage: float
    pending_utilization_cr: float
    capital_outlay_cr: float
    capital_outlay_pct: float
    revenue_expenditure_cr: float
    fiscal_deficit_pct_gsdp: float
    frbm_target_pct: float = 3.0
    department_comparisons: List[DepartmentBudgetComparison]
    flagship_projects: List[FlagshipProjectFinancial]


# ---------------------------------------------------------------------------
# 9. Intelligence Activity Feed Schemas
# ---------------------------------------------------------------------------
class ActivityFeedItem(BaseModel):
    id: str
    activity_type: str  # "ANNOUNCEMENT", "DISTRICT", "DEPARTMENT", "ALERT", "GRIEVANCE", "FINANCE"
    type_badge: str
    title: str
    description: str
    timestamp: datetime
    source_module: str
    status_tag: Optional[str] = None
    link: Optional[str] = None
    severity: Optional[str] = "NORMAL"


class ActivityFeedResponse(BaseModel):
    total_activities: int
    activities: List[ActivityFeedItem]


# ---------------------------------------------------------------------------
# 10. Comprehensive Executive Dashboard Summary (Root)
# ---------------------------------------------------------------------------
class StateOverview(BaseModel):
    state_name: str = "Bihar"
    chief_minister: str = "Chief Minister of Bihar"
    governance_model: str = "Seven Resolves (Saat Nischay) & Mission 500 Days"
    total_districts: int = 38
    total_divisions: int = 9
    total_departments: int = 44
    last_synced_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    data_mode: str = "DEMO_MODE"
    disclaimer: str = (
        "DEMO DATA NOTICE: All figures, metrics, announcements, and alerts presented in this dashboard "
        "are simulated demonstrative structures for Phase 2 validation and do not constitute actual government intelligence."
    )


# Backward-compatible alias for Phase 1 tests while supporting Phase 2
class ExecutiveDashboardSummary(BaseModel):
    state_overview: StateOverview
    kpi_cards: List[ExecutiveKpiCard]
    district_map_summary: DistrictMapResponse
    announcement_summary: AnnouncementOverviewResponse
    development_progress: DevelopmentProgressResponse
    department_performance: DepartmentPerformanceResponse
    grievance_overview: GrievanceOverviewResponse
    alerts_overview: AlertsOverviewResponse
    financial_overview: FinancialOverviewResponse
    activity_feed: ActivityFeedResponse
    last_updated: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_demo_data: bool = True


DashboardSummary = ExecutiveDashboardSummary
