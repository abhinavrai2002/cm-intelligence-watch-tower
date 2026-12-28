"""
Phase 14: CM Directives & Workflow Management Pydantic Schemas
Strict typing for executive directive registers, department assignments, task breakdowns,
progress updates, evidence verification, escalations, review meetings, and analytics.
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


# 1. KPIs
class DirectiveOverviewKpis(BaseModel):
    total_directives: int
    active_directives: int
    completed_directives: int
    overdue_directives: int
    due_soon_directives: int
    pending_verification: int
    escalated_directives: int
    on_hold_directives: int
    compliance_rate_pct: float
    last_synced: str
    is_demo_data: bool = True


# 2. Assignments
class DirectiveAssignmentItem(BaseModel):
    assignment_id: str
    directive_id: str
    department_code: str
    department_name: str
    responsibility_type: str  # PRIMARY, SUPPORTING, REVIEW, VERIFICATION
    officer_name: Optional[str] = None
    officer_designation: Optional[str] = None
    assignment_date: str
    acknowledged: bool = False
    acknowledged_at: Optional[datetime] = None
    department_progress_pct: float = 0.0
    department_status: str = "ASSIGNED"
    department_notes: Optional[str] = None
    created_at: datetime


class DirectiveAssignmentCreateRequest(BaseModel):
    department_code: str
    department_name: str
    responsibility_type: str = "PRIMARY"
    officer_name: Optional[str] = None
    officer_designation: Optional[str] = None


# 3. Tasks & Dependencies
class DirectiveTaskDependencyItem(BaseModel):
    dependency_id: str
    task_id: str
    prerequisite_task_id: str
    dependency_type: str = "FINISH_TO_START"
    notes: Optional[str] = None


class DirectiveTaskItem(BaseModel):
    task_id: str
    directive_id: str
    task_title: str
    task_description: str
    department_code: str
    department_name: str
    assigned_user: Optional[str] = None
    assigned_designation: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    start_date: str
    deadline: str
    priority: str = "HIGH"
    status: str = "NOT_STARTED"  # NOT_STARTED, IN_PROGRESS, SUBMITTED, VERIFIED, COMPLETED, DELAYED, ON_HOLD
    progress_pct: float = 0.0
    dependencies: List[str] = []
    evidence_notes: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class DirectiveTaskCreateRequest(BaseModel):
    task_title: str
    task_description: str
    department_code: str
    department_name: str
    assigned_user: Optional[str] = None
    assigned_designation: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    start_date: str
    deadline: str
    priority: Optional[str] = "HIGH"
    dependencies: Optional[List[str]] = []


class DirectiveTaskUpdateRequest(BaseModel):
    status: Optional[str] = None
    progress_pct: Optional[float] = None
    assigned_user: Optional[str] = None
    notes: Optional[str] = None


# 4. Progress Updates
class DirectiveProgressUpdateItem(BaseModel):
    update_id: str
    directive_id: str
    task_id: Optional[str] = None
    reporting_date: str
    progress_pct: float
    status_at_update: str
    work_completed: str
    work_pending: str
    bottlenecks: Optional[str] = None
    support_required: Optional[str] = None
    next_steps: Optional[str] = None
    estimated_completion_date: Optional[str] = None
    author_name: str
    author_designation: Optional[str] = None
    created_at: datetime


class DirectiveProgressUpdateRequest(BaseModel):
    task_id: Optional[str] = None
    reporting_date: str
    progress_pct: float
    status_at_update: str = "IN_PROGRESS"
    work_completed: str
    work_pending: str
    bottlenecks: Optional[str] = None
    support_required: Optional[str] = None
    next_steps: Optional[str] = None
    estimated_completion_date: Optional[str] = None
    author_name: str = "Nodal Officer"
    author_designation: Optional[str] = "Deputy Secretary"


# 5. Evidence & Verification
class DirectiveEvidenceItem(BaseModel):
    evidence_id: str
    directive_id: str
    task_id: Optional[str] = None
    evidence_type: str
    title: str
    file_url: Optional[str] = None
    description: str
    submitted_by: str
    submission_date: str
    verification_status: str = "SUBMITTED"  # SUBMITTED, UNDER_REVIEW, VERIFIED, REJECTED, REQUIRES_ADDITIONAL_EVIDENCE
    reviewer_name: Optional[str] = None
    verification_notes: Optional[str] = None
    verified_at: Optional[datetime] = None
    created_at: datetime


class DirectiveEvidenceCreateRequest(BaseModel):
    task_id: Optional[str] = None
    evidence_type: str = "COMPLETION_REPORT"
    title: str
    file_url: Optional[str] = None
    description: str
    submitted_by: str


class DirectiveEvidenceReviewRequest(BaseModel):
    verification_status: str  # VERIFIED, REJECTED, REQUIRES_ADDITIONAL_EVIDENCE
    reviewer_name: str = "Director, Executive Monitoring Cell"
    verification_notes: str


class DirectiveVerificationItem(BaseModel):
    verification_id: str
    directive_id: str
    reviewer_name: str
    reviewer_designation: str
    verification_decision: str  # VERIFIED_COMPLETE, REJECTED_FOR_REWORK, PARTIALLY_VERIFIED, REQUIRES_FIELD_INSPECTION
    evidence_reviewed: List[str] = []
    compliance_score: float = 100.0
    verification_notes: str
    verification_timestamp: datetime


class DirectiveVerificationCreateRequest(BaseModel):
    reviewer_name: str = "Joint Secretary to CM"
    reviewer_designation: str = "Executive Verification Authority"
    verification_decision: str = "VERIFIED_COMPLETE"
    evidence_reviewed: Optional[List[str]] = []
    compliance_score: Optional[float] = 100.0
    verification_notes: str


# 6. Status History & Transitions
class DirectiveStatusHistoryItem(BaseModel):
    directive_id: str
    previous_status: str
    new_status: str
    actor_name: str
    actor_role: Optional[str] = None
    transition_notes: Optional[str] = None
    changed_at: datetime


class DirectiveTransitionRequest(BaseModel):
    new_status: str  # DRAFT, REGISTERED, ASSIGNED, IN_PROGRESS, SUBMITTED_FOR_REVIEW, VERIFIED, COMPLETED, ON_HOLD, REJECTED_FOR_REWORK, ESCALATED, CANCELLED
    actor_name: str = "Executive Monitor"
    actor_role: Optional[str] = "CM Secretariat Desk Officer"
    transition_notes: Optional[str] = None


# 7. Escalations
class DirectiveEscalationItem(BaseModel):
    escalation_id: str
    directive_id: str
    task_id: Optional[str] = None
    escalation_trigger: str
    severity: str = "HIGH"
    escalation_level: int = 1
    assigned_review_authority: str
    trigger_date: str
    escalation_status: str = "ACTIVE"
    resolution_notes: Optional[str] = None
    resolved_at: Optional[datetime] = None
    created_at: datetime


class DirectiveEscalationResolveRequest(BaseModel):
    resolution_notes: str
    escalation_status: str = "RESOLVED"


# 8. Review Meetings
class DirectiveMeetingActionItem(BaseModel):
    action_id: str
    meeting_id: str
    directive_id: Optional[str] = None
    decision: str
    action_item: str
    responsible_department_code: str
    responsible_department_name: str
    responsible_user: Optional[str] = None
    deadline: str
    follow_up_status: str = "PENDING"
    created_at: datetime


class DirectiveReviewMeetingItem(BaseModel):
    meeting_id: str
    meeting_title: str
    meeting_date: str
    meeting_type: str
    chaired_by: str
    selected_directive_ids: List[str] = []
    departments_involved: List[str] = []
    districts_involved: List[str] = []
    meeting_agenda: str
    review_summary: Optional[str] = None
    status: str = "COMPLETED"
    actions: List[DirectiveMeetingActionItem] = []
    created_at: datetime


class DirectiveReviewMeetingCreateRequest(BaseModel):
    meeting_title: str
    meeting_date: str
    meeting_type: str = "CHIEF_MINISTER_EXECUTIVE_REVIEW"
    chaired_by: Optional[str] = "Hon'ble Chief Minister, Bihar"
    selected_directive_ids: List[str] = []
    departments_involved: List[str] = []
    districts_involved: Optional[List[str]] = []
    meeting_agenda: str
    review_summary: Optional[str] = None


# 9. Main Directive Item & List Response
class CMDirectiveItem(BaseModel):
    directive_id: str
    title: str
    description: str
    directive_category: str
    issuing_authority: str
    issue_date: str
    source_type: str
    source_reference: Optional[str] = None
    priority: str
    status: str
    progress_pct: float
    verification_status: str
    primary_department_code: str
    primary_department_name: str
    primary_officer_name: Optional[str] = None
    primary_officer_designation: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    deadline: str
    completion_date: Optional[str] = None
    is_overdue: bool
    is_escalated: bool
    escalation_level: int
    risk_level: str
    related_project_id: Optional[str] = None
    related_scheme_id: Optional[str] = None
    related_announcement_id: Optional[str] = None
    related_meeting_id: Optional[str] = None
    related_grievance_id: Optional[str] = None
    created_by: str
    created_at: datetime
    updated_at: datetime


class CMDirectiveDetailItem(CMDirectiveItem):
    assignments: List[DirectiveAssignmentItem] = []
    tasks: List[DirectiveTaskItem] = []
    progress_updates: List[DirectiveProgressUpdateItem] = []
    evidence_items: List[DirectiveEvidenceItem] = []
    verifications: List[DirectiveVerificationItem] = []
    status_history: List[DirectiveStatusHistoryItem] = []
    escalations: List[DirectiveEscalationItem] = []


class CMDirectiveCreateRequest(BaseModel):
    title: str
    description: str
    directive_category: str = "INFRASTRUCTURE"
    issuing_authority: Optional[str] = "Hon'ble Chief Minister, Bihar"
    issue_date: str
    source_type: Optional[str] = "OFFICIAL_ORDER"
    source_reference: Optional[str] = None
    priority: Optional[str] = "HIGH"
    primary_department_code: str
    primary_department_name: str
    primary_officer_name: Optional[str] = None
    primary_officer_designation: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    deadline: str
    related_project_id: Optional[str] = None
    related_scheme_id: Optional[str] = None
    related_announcement_id: Optional[str] = None


class CMDirectiveUpdateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    deadline: Optional[str] = None
    risk_level: Optional[str] = None
    primary_officer_name: Optional[str] = None
    primary_officer_designation: Optional[str] = None


class CMDirectiveListResponse(BaseModel):
    items: List[CMDirectiveItem]
    total: int
    page: int
    page_size: int
    total_pages: int


# 10. Analytics & Reports
class DirectiveAnalyticsResponse(BaseModel):
    completion_trends: List[Dict[str, Any]]
    department_performance: List[Dict[str, Any]]
    overdue_trend: List[Dict[str, Any]]
    priority_distribution: List[Dict[str, Any]]
    task_progress: List[Dict[str, Any]]
    escalation_trend: List[Dict[str, Any]]


class DirectiveReportItem(BaseModel):
    report_id: str
    template_type: str
    title: str
    generated_at: str
    directives_count: int
    departments_count: int
    generated_by: str
