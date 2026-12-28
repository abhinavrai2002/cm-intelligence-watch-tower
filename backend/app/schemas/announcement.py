from typing import List, Optional
from datetime import date
from pydantic import BaseModel, Field, field_validator


class AnnouncementKpiSummary(BaseModel):
    total_announcements: int = Field(..., description="Total announcements tracked")
    completed_count: int = Field(..., description="Announcements delivered and completed")
    in_progress_count: int = Field(..., description="Announcements actively in progress")
    not_started_count: int = Field(..., description="Announcements pending initiation")
    overdue_count: int = Field(..., description="Announcements that have breached statutory deadline")
    on_schedule_count: int = Field(default=329, description="Announcements proceeding on schedule")
    upcoming_deadlines_count: int = Field(..., description="Announcements due within 30 days")
    at_risk_count: int = Field(..., description="Announcements classified as High or Critical risk")
    verified_completion_rate: float = Field(..., description="Percentage of completed announcements with formal evidence audit")
    last_synced: str = Field(..., description="Last telemetry sync timestamp")
    is_demo_data: bool = True


class AnnouncementItem(BaseModel):
    announcement_id: str
    title: str
    original_statement: Optional[str] = None
    summary: Optional[str] = None
    announced_date: str
    announcement_location: str = "Patna"
    source_type: str = "SPEECH"  # SPEECH, PRESS_RELEASE, OFFICIAL_PORTAL, PUBLIC_MEETING, NEWS_REPORT, CABINET_DECISION
    source_name: str = "Chief Minister's Office Press Bureau"
    source_url: Optional[str] = None
    source_document: Optional[str] = None
    source_reference: Optional[str] = None
    source_verification_status: str = "VERIFIED"  # UNVERIFIED, PENDING_VERIFICATION, VERIFIED, REJECTED, NEEDS_REVIEW
    category: str = "INFRASTRUCTURE"
    priority: str = "HIGH"  # CRITICAL, HIGH, MEDIUM, LOW
    department: str
    department_code: str
    supporting_departments: List[str] = []
    district: str = "All Bihar"
    district_code: Optional[str] = None
    division: Optional[str] = None
    responsible_officer: Optional[str] = None
    responsible_designation: Optional[str] = None
    deadline: str
    revised_deadline: Optional[str] = None
    days_remaining: Optional[int] = None
    days_overdue: Optional[int] = None
    estimated_budget_cr: float = 0.0
    actual_expenditure_cr: float = 0.0
    progress_pct: int = 0
    status: str = "IN_PROGRESS"  # IDENTIFIED, PENDING_VERIFICATION, VERIFIED, ASSIGNED, NOT_STARTED, IN_PROGRESS, AWAITING_REVIEW, COMPLETED, DELAYED, ON_HOLD, CANCELLED
    risk_level: str = "LOW"  # LOW, MEDIUM, HIGH, CRITICAL
    is_verified_completion: bool = False
    completion_verified_date: Optional[str] = None
    completion_verifier: Optional[str] = None
    action_taken_summary: Optional[str] = None
    notes: Optional[str] = None
    is_demo: bool = True
    auto_ingested: bool = False
    ingestion_timestamp: Optional[str] = None


class AnnouncementCreateRequest(BaseModel):
    title: str = Field(..., min_length=5, max_length=255)
    original_statement: Optional[str] = None
    summary: Optional[str] = None
    announced_date: str = Field(..., description="YYYY-MM-DD format")
    announcement_location: str = "Patna"
    source_type: str = "PRESS_RELEASE"
    source_name: str
    source_url: Optional[str] = None
    category: str = "INFRASTRUCTURE"
    priority: str = "HIGH"
    department: str
    department_code: str
    supporting_departments: List[str] = []
    district: str = "All Bihar"
    division: Optional[str] = None
    responsible_officer: Optional[str] = None
    responsible_designation: Optional[str] = None
    deadline: str = Field(..., description="Target completion date YYYY-MM-DD")
    estimated_budget_cr: float = 0.0
    initial_progress: int = Field(0, ge=0, le=100)
    initial_status: str = "IN_PROGRESS"
    notes: Optional[str] = None

    @field_validator("initial_progress")
    @classmethod
    def validate_progress(cls, v: int) -> int:
        if v < 0 or v > 100:
            raise ValueError("Progress must be between 0 and 100 percent")
        return v


class AnnouncementUpdateRequest(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    priority: Optional[str] = None
    department: Optional[str] = None
    department_code: Optional[str] = None
    supporting_departments: Optional[List[str]] = None
    responsible_officer: Optional[str] = None
    responsible_designation: Optional[str] = None
    deadline: Optional[str] = None
    revised_deadline: Optional[str] = None
    estimated_budget_cr: Optional[float] = None
    actual_expenditure_cr: Optional[float] = None
    progress_pct: Optional[int] = None
    status: Optional[str] = None
    risk_level: Optional[str] = None
    action_taken_summary: Optional[str] = None
    notes: Optional[str] = None


class ProgressUpdateCreateRequest(BaseModel):
    new_progress_pct: int = Field(..., ge=0, le=100)
    milestone_title: str = Field(..., min_length=3)
    notes: Optional[str] = None
    evidence_attached: bool = False
    updated_by: str = "Executive Monitoring Officer"


class ProgressUpdateItem(BaseModel):
    update_id: str
    announcement_id: str
    previous_progress_pct: int
    new_progress_pct: int
    update_date: str
    updated_by: str
    milestone_title: str
    notes: Optional[str] = None
    evidence_attached: bool = False
    verification_status: str = "PENDING_VERIFICATION"


class EvidenceCreateRequest(BaseModel):
    evidence_type: str = "OFFICIAL_DOCUMENT"  # OFFICIAL_DOCUMENT, PROGRESS_REPORT, INSPECTION_REPORT, PHOTOGRAPH, VIDEO_REF, OFFICIAL_URL, FINANCIAL_RECORD
    title: str = Field(..., min_length=3)
    description: Optional[str] = None
    file_url: str
    submitted_by: str = "Nodal Implementation Engineer"


class EvidenceItem(BaseModel):
    evidence_id: str
    announcement_id: str
    evidence_type: str
    title: str
    description: Optional[str] = None
    file_url: str
    submitted_by: str
    submitted_date: str
    verification_status: str = "PENDING_REVIEW"
    verification_notes: Optional[str] = None
    verified_by: Optional[str] = None
    verified_date: Optional[str] = None


class VerificationActionRequest(BaseModel):
    verification_type: str = "SOURCE"  # SOURCE, EVIDENCE, COMPLETION
    target_id: Optional[str] = None
    status: str = "VERIFIED"  # VERIFIED, REJECTED, NEEDS_REVIEW
    verification_notes: str = Field(..., min_length=3)
    verified_by: str = "CMO Verification Cell Officer"


class AssignmentUpdateRequest(BaseModel):
    department: str
    department_code: str
    supporting_departments: List[str] = []
    responsible_officer: str
    responsible_designation: str
    assignment_notes: Optional[str] = None


class TimelineEventItem(BaseModel):
    event_id: str
    announcement_id: str
    event_type: str
    title: str
    description: str
    timestamp: str
    actor: str


class AnnouncementRiskItem(BaseModel):
    risk_id: str
    announcement_id: str
    risk_level: str  # CRITICAL, HIGH, MEDIUM, LOW
    risk_reason: str
    triggering_rule: str
    detection_date: str
    current_progress: int
    recommended_action: str
    is_rule_based: bool = True


class AnnouncementAlertItem(BaseModel):
    alert_id: str
    announcement_id: str
    alert_type: str
    title: str
    message: str
    severity: str
    timestamp: str
    is_read: bool = False


class DepartmentAnnouncementSummaryItem(BaseModel):
    department_code: str
    department_name: str
    total_commitments: int
    completed_count: int
    in_progress_count: int
    overdue_count: int
    at_risk_count: int
    avg_progress_pct: float
    verified_completion_rate: float


class DistrictAnnouncementSummaryItem(BaseModel):
    district_code: str
    district_name: str
    division: str
    total_commitments: int
    completed_count: int
    in_progress_count: int
    overdue_count: int
    at_risk_count: int
    avg_progress_pct: float


class AnnouncementListResponse(BaseModel):
    total: int
    filtered: int
    page: int
    page_size: int
    total_pages: int
    announcements: List[AnnouncementItem]


class AnnouncementDetailResponse(BaseModel):
    announcement: AnnouncementItem
    timeline: List[TimelineEventItem]
    progress_history: List[ProgressUpdateItem]
    evidence: List[EvidenceItem]
    risks: List[AnnouncementRiskItem]
    is_demo_data: bool = True
