from datetime import date, datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class GrievanceOverviewKpis(BaseModel):
    """Executive KPI summary for Public Grievance Intelligence."""
    total_grievances_received: int
    grievances_this_month: int
    grievances_pending: int
    grievances_resolved: int
    grievances_overdue: int
    grievances_escalated: int
    grievances_reopened: int
    resolution_rate_pct: float
    sla_compliance_rate_pct: float
    avg_resolution_days: float
    awaiting_verification_count: int
    high_priority_count: int
    last_synced: str
    is_demo_data: bool = True


class GrievanceRecordItem(BaseModel):
    """Full Grievance record for registers and details."""
    id: int
    grievance_id: str
    citizen_name_masked: str
    citizen_mobile_masked: str
    citizen_gender: str
    subject: str
    description: str
    category_code: str
    category_name: str
    subcategory: Optional[str] = None
    district_code: str
    district_name: str
    division: str
    block_name: Optional[str] = None
    panchayat_name: Optional[str] = None
    location_address: str
    department_code: str
    department_name: str
    responsible_office: str
    assigned_officer: Optional[str] = None
    priority: str
    source_channel: str
    registration_date: str
    sla_deadline_days: int
    sla_deadline_date: str
    resolution_date: Optional[str] = None
    status: str
    escalation_level: int
    is_overdue: bool
    is_escalated: bool
    is_recurring: bool
    recurring_cluster_id: Optional[str] = None
    related_announcement_id: Optional[str] = None
    related_project_id: Optional[str] = None
    resolution_summary: Optional[str] = None
    action_taken: Optional[str] = None
    verification_status: str
    verified_by: Optional[str] = None
    verification_date: Optional[str] = None
    verification_remarks: Optional[str] = None
    citizen_satisfaction_rating: Optional[int] = None
    citizen_feedback_comment: Optional[str] = None
    is_demo: bool = True


class GrievanceCreateRequest(BaseModel):
    """Input payload to register a new citizen grievance."""
    subject: str = Field(..., min_length=5, max_length=255)
    description: str = Field(..., min_length=10)
    category_code: str
    category_name: str
    subcategory: Optional[str] = None
    district_code: str
    district_name: str
    division: Optional[str] = None
    block_name: Optional[str] = None
    panchayat_name: Optional[str] = None
    location_address: str
    department_code: str
    department_name: str
    responsible_office: str
    assigned_officer: Optional[str] = None
    priority: str = "MEDIUM"
    source_channel: str = "LOK_SHIKAYAT"
    citizen_name: Optional[str] = "Citizen"
    citizen_mobile: Optional[str] = "9876543210"
    citizen_gender: Optional[str] = "Prefer not to say"
    sla_deadline_days: int = 30
    related_announcement_id: Optional[str] = None
    related_project_id: Optional[str] = None


class GrievanceUpdateRequest(BaseModel):
    """Update grievance attributes."""
    priority: Optional[str] = None
    assigned_officer: Optional[str] = None
    responsible_office: Optional[str] = None
    block_name: Optional[str] = None
    panchayat_name: Optional[str] = None
    location_address: Optional[str] = None
    remarks: Optional[str] = None


class GrievanceAssignRequest(BaseModel):
    """Assign or reassign an officer to a grievance."""
    assigned_officer: str
    responsible_office: str
    remarks: Optional[str] = "Assigned for investigation and departmental action"
    action_by: Optional[str] = "District Nodal Officer"


class GrievanceStatusRequest(BaseModel):
    """Transition grievance status."""
    status: str
    remarks: str
    action_by: Optional[str] = "Department Officer"
    evidence_url: Optional[str] = None


class GrievanceResolveRequest(BaseModel):
    """Submit grievance resolution."""
    resolution_summary: str = Field(..., min_length=5)
    action_taken: str = Field(..., min_length=5)
    evidence_url: Optional[str] = None
    resolved_by: Optional[str] = "Responsible Officer"


class GrievanceVerifyRequest(BaseModel):
    """Review and verify a submitted grievance resolution."""
    verification_status: str  # VERIFIED_SATISFACTORY, VERIFIED_UNSATISFACTORY, NEEDS_REOPENING
    verification_remarks: str
    verified_by: Optional[str] = "Quality Auditor / Lok Shikayat Officer"


class GrievanceReopenRequest(BaseModel):
    """Reopen a closed or resolved grievance."""
    reason: str
    citizen_remarks: Optional[str] = None
    reopened_by: Optional[str] = "Citizen / Appellate Authority"


class GrievanceEscalateRequest(BaseModel):
    """Escalate a grievance to a higher administrative level."""
    escalation_level: int = Field(..., ge=1, le=4)
    trigger_reason: str
    escalated_to_role: str
    remarks: Optional[str] = None


class GrievanceFeedbackRequest(BaseModel):
    """Record citizen feedback and satisfaction rating."""
    rating: int = Field(..., ge=1, le=5)  # 1=Very Dissatisfied, 5=Very Satisfied
    comment: Optional[str] = None


class GrievanceTimelineItem(BaseModel):
    """Timeline event in grievance lifecycle."""
    id: int
    grievance_id: str
    event_type: str
    from_status: Optional[str] = None
    to_status: Optional[str] = None
    action_by: str
    remarks: str
    evidence_url: Optional[str] = None
    event_date: str


class GrievanceEscalationItem(BaseModel):
    """Active or historical escalation record."""
    id: int
    escalation_id: str
    grievance_id: str
    escalation_level: int
    trigger_reason: str
    escalated_from_role: str
    escalated_to_role: str
    escalation_date: str
    status: str
    action_taken: Optional[str] = None


class GrievanceRecurringClusterItem(BaseModel):
    """Recurring complaint cluster."""
    id: int
    cluster_id: str
    title: str
    category_code: str
    district_code: str
    department_code: str
    location_focus: str
    complaint_count: int
    pending_count: int
    resolved_count: int
    pattern_description: str
    first_reported_date: str
    latest_reported_date: str
    status: str
    suggested_administrative_action: str


class GrievanceAlertItem(BaseModel):
    """Grievance alert or spike warning."""
    id: int
    alert_id: str
    alert_type: str
    severity: str
    district_code: Optional[str] = None
    department_code: Optional[str] = None
    title: str
    description: str
    grievance_count: int
    date_raised: str
    status: str
    recommended_action: str


class GrievanceCategoryItem(BaseModel):
    """Taxonomy category."""
    id: int
    category_code: str
    category_name: str
    department_code: str
    default_sla_days: int
    description: str
    subcategories: List[str]
    is_active: bool


class GrievanceDetailResponse(BaseModel):
    """Detailed response for a single grievance."""
    grievance: GrievanceRecordItem
    timeline: List[GrievanceTimelineItem]
    escalations: List[GrievanceEscalationItem]
    alerts: List[GrievanceAlertItem]
    recurring_cluster: Optional[GrievanceRecurringClusterItem] = None
    is_demo_data: bool = True


class GrievanceListResponse(BaseModel):
    """Paginated list of grievances."""
    total: int
    filtered: int
    page: int
    page_size: int
    total_pages: int
    grievances: List[GrievanceRecordItem]


class DistrictGrievanceItem(BaseModel):
    """District grievance analytics row."""
    district_code: str
    district_name: str
    division: str
    total_grievances: int
    pending_grievances: int
    resolved_grievances: int
    overdue_grievances: int
    escalated_grievances: int
    resolution_rate_pct: float
    sla_compliance_rate_pct: float
    avg_resolution_days: float
    top_category: str
    is_hotspot: bool


class DepartmentGrievanceItem(BaseModel):
    """Departmental grievance analytics row."""
    department_code: str
    department_name: str
    total_grievances: int
    pending_grievances: int
    resolved_grievances: int
    overdue_grievances: int
    escalated_grievances: int
    resolution_rate_pct: float
    sla_compliance_rate_pct: float
    avg_resolution_days: float
    top_category: str
    critical_backlog: bool


class SlaMonitoringResponse(BaseModel):
    """SLA performance indicators across categories and priority."""
    overall_compliance_pct: float
    within_sla_count: int
    nearing_deadline_count: int
    breached_sla_count: int
    resolved_within_sla_count: int
    resolved_after_sla_count: int
    by_priority: List[Dict[str, Any]]
    by_category: List[Dict[str, Any]]
    by_department: List[Dict[str, Any]]
    is_demo_data: bool = True


class GrievanceHotspotsResponse(BaseModel):
    """Grievance hotspots and surging grievance sectors."""
    surging_districts: List[Dict[str, Any]]
    backlog_departments: List[Dict[str, Any]]
    sla_breach_hotspots: List[Dict[str, Any]]
    recurring_clusters: List[GrievanceRecurringClusterItem]
    alerts: List[GrievanceAlertItem]
    is_demo_data: bool = True
