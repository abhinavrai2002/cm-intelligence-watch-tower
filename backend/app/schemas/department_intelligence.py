"""Pydantic schemas for Departmental Intelligence Module (Phase 6).
Provides request/response validation for department directory, profile, schemes,
indicators, dependencies, bottlenecks, comparison matrices, and alerts.
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class DepartmentKpiSummary(BaseModel):
    """Executive KPI summary across all government departments."""
    total_departments: int = Field(..., description="Total registered government departments")
    active_departmental_projects: int = Field(..., description="Active infrastructure and development projects")
    completed_projects: int = Field(..., description="Completed projects count")
    delayed_projects: int = Field(..., description="Projects delayed beyond scheduled timeline")
    active_cm_commitments: int = Field(..., description="Active CM commitments assigned to departments")
    overdue_cm_commitments: int = Field(..., description="CM commitments currently past target deadline")
    departmental_alerts: int = Field(..., description="Active operational and compliance alerts")
    departments_requiring_attention: int = Field(..., description="Departments with status NEEDS_ATTENTION or critical alerts")
    last_synced: str = Field(..., description="ISO timestamp of telemetry sync")
    is_demo_data: bool = Field(True, description="Flag indicating simulated demonstration data")


class DepartmentOverviewItem(BaseModel):
    """Department summary representation for directory tables and comparisons."""
    id: int
    code: str
    name: str
    short_name: str
    category: str
    description: Optional[str] = None
    lead_designation: Optional[str] = None
    minister_in_charge: Optional[str] = None
    additional_chief_secretary: Optional[str] = None
    secretary_in_charge: Optional[str] = None
    headquarters: str = "Vikas Bhawan, Patna"
    budget_allocated_cr: float = 0.0
    budget_utilized_cr: float = 0.0
    utilization_percentage: float = 0.0
    performance_score: float = 0.0
    performance_grade: str = "B"
    performance_status: str = "ON_TRACK"  # ON_TRACK, NEEDS_ATTENTION, CRITICAL_DELAY, EXCELLENT
    active_schemes_count: int = 0
    active_projects_count: int = 0
    completed_projects_count: int = 0
    delayed_projects_count: int = 0
    active_cm_commitments_count: int = 0
    overdue_cm_commitments_count: int = 0
    critical_alerts_count: int = 0
    pending_grievances_count: int = 0
    data_source: str = "Bihar Administrative Reforms Mission"
    verification_status: str = "VERIFIED"
    is_demo: bool = True


class DepartmentSchemeItem(BaseModel):
    """Government scheme managed by a department."""
    scheme_id: str
    scheme_name: str
    department_code: str
    supporting_departments: Optional[str] = None
    scheme_category: str
    description: Optional[str] = None
    objective: Optional[str] = None
    scheme_status: str = "ACTIVE"
    launch_date: Optional[str] = None
    reporting_period: str = "2026-Q1"
    target_metric: str = "Coverage Saturation %"
    target_value: float = 100.0
    achievement_value: float = 0.0
    achievement_pct: float = 0.0
    financial_allocation_cr: float = 0.0
    expenditure_cr: float = 0.0
    utilization_pct: float = 0.0
    beneficiaries_target: Optional[int] = None
    beneficiaries_actual: Optional[int] = None
    districts_covered_count: int = 38
    data_source: str = "State Direct Benefit Management Portal"
    verification_status: str = "VERIFIED"
    is_demo: bool = True


class DepartmentIndicatorItem(BaseModel):
    """Departmental performance indicator with target vs achievement tracking."""
    indicator_id: str
    indicator_name: str
    department_code: str
    category: str
    description: Optional[str] = None
    unit: str = "%"
    measurement_methodology: Optional[str] = None
    directionality: str = "HIGHER_IS_BETTER"  # HIGHER_IS_BETTER, LOWER_IS_BETTER, RANGE_BASED, BINARY
    target_value: float = 100.0
    actual_value: float = 0.0
    previous_value: Optional[float] = None
    benchmark_value: Optional[float] = None
    achievement_pct: float = 0.0
    gap_to_target: float = 0.0
    trend: str = "STABLE"  # IMPROVING, STABLE, DECLINING
    status: str = "ON_TRACK"  # ON_TRACK, AT_RISK, OFF_TRACK, ACHIEVED
    reporting_period: str = "2026-Q1"
    reporting_frequency: str = "QUARTERLY"
    data_source: str = "Departmental MIS Dashboard"
    verification_status: str = "VERIFIED"
    responsible_unit: Optional[str] = None
    related_scheme_id: Optional[str] = None
    is_demo: bool = True


class DepartmentDependencyItem(BaseModel):
    """Interdepartmental dependency tracking item."""
    dependency_id: str
    primary_department_code: str
    supporting_department_code: str
    related_project_id: Optional[str] = None
    related_scheme_id: Optional[str] = None
    related_commitment_id: Optional[str] = None
    dependency_type: str
    title: str
    description: str
    severity: str = "MEDIUM"  # CRITICAL, HIGH, MEDIUM, LOW
    status: str = "PENDING"  # PENDING, RESOLVED, ESCALATED, OVERDUE
    initiated_date: str
    expected_resolution_date: Optional[str] = None
    resolved_date: Optional[str] = None
    notes: Optional[str] = None
    is_demo: bool = True


class DepartmentBottleneckItem(BaseModel):
    """Rules-based governance bottleneck detection item."""
    bottleneck_id: str
    department_code: str
    related_project_id: Optional[str] = None
    related_commitment_id: Optional[str] = None
    related_scheme_id: Optional[str] = None
    bottleneck_type: str
    severity: str = "HIGH"
    detection_date: str
    triggering_rule: str
    observed_issue: str
    inferred_bottleneck: str
    proposed_action: str
    status: str = "ACTIVE"
    is_demo: bool = True


class DepartmentAlertItem(BaseModel):
    """Department alert item."""
    alert_id: str
    department_code: str
    related_project_id: Optional[str] = None
    related_scheme_id: Optional[str] = None
    related_commitment_id: Optional[str] = None
    alert_type: str
    severity: str = "MEDIUM"  # CRITICAL, WARNING, INFO
    title: str
    description: str
    source: str
    detection_date: str
    verification_status: str = "RULE_BASED"
    recommended_action: str
    resolution_status: str = "OPEN"
    is_demo: bool = True


class DepartmentInsightItem(BaseModel):
    """Rules-based intelligence insight."""
    insight_id: str
    department_code: str
    title: str
    description: str
    severity: str = "MEDIUM"
    insight_type: str
    classification: str = "RULE-BASED"
    suggested_action: str
    detection_date: str
    related_id: Optional[str] = None
    is_demo: bool = True


class DepartmentDistrictExecutionItem(BaseModel):
    """District-wise execution stats for a specific department."""
    district_code: str
    district_name: str
    division: str
    active_projects_count: int
    completed_projects_count: int
    delayed_projects_count: int
    active_schemes_count: int
    target_achievement_pct: float
    budget_spend_cr: float
    pending_tasks_count: int
    active_alerts_count: int
    status: str = "ON_TRACK"


class DepartmentProfileResponse(BaseModel):
    """Complete deep-dive profile of a single department."""
    department: DepartmentOverviewItem
    schemes: List[DepartmentSchemeItem]
    indicators: List[DepartmentIndicatorItem]
    projects: List[Dict[str, Any]]
    announcements: List[Dict[str, Any]]
    financial_overview: Dict[str, Any]
    district_performance: List[DepartmentDistrictExecutionItem]
    dependencies: List[DepartmentDependencyItem]
    bottlenecks: List[DepartmentBottleneckItem]
    alerts: List[DepartmentAlertItem]
    activity_feed: List[Dict[str, Any]]
    is_demo_data: bool = True


class DepartmentComparisonResponse(BaseModel):
    """Comparative benchmarking response across selected departments."""
    departments: List[DepartmentOverviewItem]
    schemes_summary: Dict[str, Any]
    financial_summary: Dict[str, Any]
    indicators_comparison: Dict[str, List[DepartmentIndicatorItem]]
    is_demo_data: bool = True


class DepartmentListResponse(BaseModel):
    """Paginated list of departments."""
    total: int
    filtered: int
    page: int
    page_size: int
    total_pages: int
    departments: List[DepartmentOverviewItem]


class SchemeListResponse(BaseModel):
    """Paginated list of schemes."""
    total: int
    filtered: int
    page: int
    page_size: int
    total_pages: int
    schemes: List[DepartmentSchemeItem]


class DepartmentDistrictExecutionResponse(BaseModel):
    """District performance array for a department."""
    department_code: str
    department_name: str
    districts: List[DepartmentDistrictExecutionItem]
    is_demo_data: bool = True
