"""
Phase 14: CM Directives & Workflow Management Database Models
SQLAlchemy 2.0 models for directive lifecycles, department/officer assignments,
task breakdowns, progress tracking, evidence verification, escalations, review meetings, and audit history.
"""

from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
)
from sqlalchemy.orm import relationship
from app.db.base import Base


class CMDirectiveModel(Base):
    __tablename__ = "cm_directives"

    id = Column(Integer, primary_key=True, autoincrement=True)
    directive_id = Column(String(64), unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    directive_category = Column(String(100), nullable=False)  # DEVELOPMENT, INFRASTRUCTURE, PUBLIC_SERVICE, GRIEVANCE, HEALTHCARE, EDUCATION, REVENUE, FINANCE, EMERGENCY, ADMINISTRATIVE_REFORM, OTHER
    issuing_authority = Column(String(100), nullable=False, default="Hon'ble Chief Minister, Bihar")
    issue_date = Column(String(20), nullable=False)
    source_type = Column(String(50), nullable=False, default="OFFICIAL_ORDER")  # OFFICIAL_ORDER, CABINET_MEETING, JANTA_DARBAR, FIELD_INSPECTION, REVIEW_MEETING, MEDIA_DIRECTIVE
    source_reference = Column(String(255), nullable=True)

    priority = Column(String(20), nullable=False, default="HIGH")  # CRITICAL, HIGH, MEDIUM, LOW
    status = Column(String(30), nullable=False, default="REGISTERED")  # DRAFT, REGISTERED, ASSIGNED, IN_PROGRESS, SUBMITTED_FOR_REVIEW, VERIFIED, COMPLETED, ON_HOLD, REJECTED_FOR_REWORK, ESCALATED, CANCELLED
    progress_pct = Column(Float, nullable=False, default=0.0)
    verification_status = Column(String(30), nullable=False, default="PENDING_SUBMISSION")  # PENDING_SUBMISSION, SUBMITTED, UNDER_VERIFICATION, VERIFIED, REJECTED, REQUIRES_ADDITIONAL_EVIDENCE

    primary_department_code = Column(String(64), nullable=False, index=True)
    primary_department_name = Column(String(255), nullable=False)
    primary_officer_name = Column(String(100), nullable=True)
    primary_officer_designation = Column(String(100), nullable=True)

    district_code = Column(String(64), nullable=True, index=True)
    district_name = Column(String(100), nullable=True)

    deadline = Column(String(20), nullable=False)
    completion_date = Column(String(20), nullable=True)

    is_overdue = Column(Boolean, nullable=False, default=False)
    is_escalated = Column(Boolean, nullable=False, default=False)
    escalation_level = Column(Integer, nullable=False, default=0)  # 0=None, 1=Secretary, 2=Chief Secretary, 3=CM Secretariat
    risk_level = Column(String(20), nullable=False, default="LOW")  # CRITICAL, HIGH, MEDIUM, LOW

    related_project_id = Column(String(64), nullable=True)
    related_scheme_id = Column(String(64), nullable=True)
    related_announcement_id = Column(String(64), nullable=True)
    related_meeting_id = Column(String(64), nullable=True)
    related_grievance_id = Column(String(64), nullable=True)

    created_by = Column(String(100), nullable=False, default="CM Secretariat Nodal Cell")
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    assignments = relationship("DirectiveAssignmentModel", back_populates="directive", cascade="all, delete-orphan")
    tasks = relationship("DirectiveTaskModel", back_populates="directive", cascade="all, delete-orphan")
    progress_updates = relationship("DirectiveProgressUpdateModel", back_populates="directive", cascade="all, delete-orphan")
    evidence_items = relationship("DirectiveEvidenceModel", back_populates="directive", cascade="all, delete-orphan")
    verifications = relationship("DirectiveVerificationModel", back_populates="directive", cascade="all, delete-orphan")
    status_history = relationship("DirectiveStatusHistoryModel", back_populates="directive", cascade="all, delete-orphan")
    escalations = relationship("DirectiveEscalationModel", back_populates="directive", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_cm_dir_status_prio", "status", "priority"),
        Index("idx_cm_dir_dept_dist", "primary_department_code", "district_code"),
    )


class DirectiveAssignmentModel(Base):
    __tablename__ = "directive_assignments"

    id = Column(Integer, primary_key=True, autoincrement=True)
    assignment_id = Column(String(64), unique=True, nullable=False, index=True)
    directive_id = Column(String(64), ForeignKey("cm_directives.directive_id", ondelete="CASCADE"), nullable=False, index=True)
    department_code = Column(String(64), nullable=False)
    department_name = Column(String(255), nullable=False)
    responsibility_type = Column(String(30), nullable=False, default="PRIMARY")  # PRIMARY, SUPPORTING, REVIEW, VERIFICATION
    officer_name = Column(String(100), nullable=True)
    officer_designation = Column(String(100), nullable=True)
    assignment_date = Column(String(20), nullable=False)
    acknowledged = Column(Boolean, nullable=False, default=False)
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
    department_progress_pct = Column(Float, nullable=False, default=0.0)
    department_status = Column(String(30), nullable=False, default="ASSIGNED")  # ASSIGNED, ACKNOWLEDGED, IN_PROGRESS, COMPLETED
    department_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    directive = relationship("CMDirectiveModel", back_populates="assignments")


class DirectiveTaskModel(Base):
    __tablename__ = "directive_tasks"

    id = Column(Integer, primary_key=True, autoincrement=True)
    task_id = Column(String(64), unique=True, nullable=False, index=True)
    directive_id = Column(String(64), ForeignKey("cm_directives.directive_id", ondelete="CASCADE"), nullable=False, index=True)
    task_title = Column(String(255), nullable=False)
    task_description = Column(Text, nullable=False)
    department_code = Column(String(64), nullable=False)
    department_name = Column(String(255), nullable=False)
    assigned_user = Column(String(100), nullable=True)
    assigned_designation = Column(String(100), nullable=True)
    district_code = Column(String(64), nullable=True)
    district_name = Column(String(100), nullable=True)

    start_date = Column(String(20), nullable=False)
    deadline = Column(String(20), nullable=False)
    priority = Column(String(20), nullable=False, default="HIGH")  # CRITICAL, HIGH, MEDIUM, LOW
    status = Column(String(30), nullable=False, default="NOT_STARTED")  # NOT_STARTED, IN_PROGRESS, SUBMITTED, VERIFIED, COMPLETED, DELAYED, ON_HOLD
    progress_pct = Column(Float, nullable=False, default=0.0)

    dependencies_json = Column(Text, nullable=True)  # List of prerequisite task IDs
    evidence_notes = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    directive = relationship("CMDirectiveModel", back_populates="tasks")


class DirectiveTaskDependencyModel(Base):
    __tablename__ = "directive_task_dependencies"

    id = Column(Integer, primary_key=True, autoincrement=True)
    dependency_id = Column(String(64), unique=True, nullable=False, index=True)
    task_id = Column(String(64), ForeignKey("directive_tasks.task_id", ondelete="CASCADE"), nullable=False, index=True)
    prerequisite_task_id = Column(String(64), nullable=False)
    dependency_type = Column(String(30), nullable=False, default="FINISH_TO_START")  # FINISH_TO_START, START_TO_START
    notes = Column(String(255), nullable=True)


class DirectiveProgressUpdateModel(Base):
    __tablename__ = "directive_progress_updates"

    id = Column(Integer, primary_key=True, autoincrement=True)
    update_id = Column(String(64), unique=True, nullable=False, index=True)
    directive_id = Column(String(64), ForeignKey("cm_directives.directive_id", ondelete="CASCADE"), nullable=False, index=True)
    task_id = Column(String(64), nullable=True)
    reporting_date = Column(String(20), nullable=False)
    progress_pct = Column(Float, nullable=False)
    status_at_update = Column(String(30), nullable=False)
    work_completed = Column(Text, nullable=False)
    work_pending = Column(Text, nullable=False)
    bottlenecks = Column(Text, nullable=True)
    support_required = Column(Text, nullable=True)
    next_steps = Column(Text, nullable=True)
    estimated_completion_date = Column(String(20), nullable=True)
    author_name = Column(String(100), nullable=False)
    author_designation = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    directive = relationship("CMDirectiveModel", back_populates="progress_updates")


class DirectiveEvidenceModel(Base):
    __tablename__ = "directive_evidence"

    id = Column(Integer, primary_key=True, autoincrement=True)
    evidence_id = Column(String(64), unique=True, nullable=False, index=True)
    directive_id = Column(String(64), ForeignKey("cm_directives.directive_id", ondelete="CASCADE"), nullable=False, index=True)
    task_id = Column(String(64), nullable=True)
    evidence_type = Column(String(50), nullable=False)  # DOCUMENT, SITE_PHOTOGRAPH, COMPLETION_REPORT, FINANCIAL_SANCTION_ORDER, GEO_TAGGED_IMAGE, INSPECTION_NOTE
    title = Column(String(255), nullable=False)
    file_url = Column(String(500), nullable=True)
    description = Column(Text, nullable=False)
    submitted_by = Column(String(100), nullable=False)
    submission_date = Column(String(20), nullable=False)
    verification_status = Column(String(30), nullable=False, default="SUBMITTED")  # SUBMITTED, UNDER_REVIEW, VERIFIED, REJECTED, REQUIRES_ADDITIONAL_EVIDENCE
    reviewer_name = Column(String(100), nullable=True)
    verification_notes = Column(Text, nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    directive = relationship("CMDirectiveModel", back_populates="evidence_items")


class DirectiveVerificationModel(Base):
    __tablename__ = "directive_verifications"

    id = Column(Integer, primary_key=True, autoincrement=True)
    verification_id = Column(String(64), unique=True, nullable=False, index=True)
    directive_id = Column(String(64), ForeignKey("cm_directives.directive_id", ondelete="CASCADE"), nullable=False, index=True)
    reviewer_name = Column(String(100), nullable=False)
    reviewer_designation = Column(String(100), nullable=False)
    verification_decision = Column(String(30), nullable=False)  # VERIFIED_COMPLETE, REJECTED_FOR_REWORK, PARTIALLY_VERIFIED, REQUIRES_FIELD_INSPECTION
    evidence_reviewed_json = Column(Text, nullable=True)
    compliance_score = Column(Float, nullable=False, default=100.0)
    verification_notes = Column(Text, nullable=False)
    verification_timestamp = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    directive = relationship("CMDirectiveModel", back_populates="verifications")


class DirectiveStatusHistoryModel(Base):
    __tablename__ = "directive_status_history"

    id = Column(Integer, primary_key=True, autoincrement=True)
    directive_id = Column(String(64), ForeignKey("cm_directives.directive_id", ondelete="CASCADE"), nullable=False, index=True)
    previous_status = Column(String(30), nullable=False)
    new_status = Column(String(30), nullable=False)
    actor_name = Column(String(100), nullable=False)
    actor_role = Column(String(100), nullable=True)
    transition_notes = Column(Text, nullable=True)
    changed_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    directive = relationship("CMDirectiveModel", back_populates="status_history")


class DirectiveEscalationModel(Base):
    __tablename__ = "directive_escalations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    escalation_id = Column(String(64), unique=True, nullable=False, index=True)
    directive_id = Column(String(64), ForeignKey("cm_directives.directive_id", ondelete="CASCADE"), nullable=False, index=True)
    task_id = Column(String(64), nullable=True)
    escalation_trigger = Column(String(100), nullable=False)  # DEADLINE_EXCEEDED, NO_PROGRESS_UPDATE, HIGH_RISK_DELAY, REPEATED_REWORK, STALLED_EXECUTION
    severity = Column(String(20), nullable=False, default="HIGH")  # CRITICAL, HIGH, MEDIUM
    escalation_level = Column(Integer, nullable=False, default=1)  # 1=Secretary, 2=Chief Secretary, 3=CM Secretariat
    assigned_review_authority = Column(String(100), nullable=False)
    trigger_date = Column(String(20), nullable=False)
    escalation_status = Column(String(30), nullable=False, default="ACTIVE")  # ACTIVE, UNDER_EXECUTIVE_REVIEW, RESOLVED, DISMISSED
    resolution_notes = Column(Text, nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    directive = relationship("CMDirectiveModel", back_populates="escalations")


class DirectiveReviewMeetingModel(Base):
    __tablename__ = "directive_review_meetings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    meeting_id = Column(String(64), unique=True, nullable=False, index=True)
    meeting_title = Column(String(255), nullable=False)
    meeting_date = Column(String(20), nullable=False)
    meeting_type = Column(String(100), nullable=False)  # CHIEF_MINISTER_EXECUTIVE_REVIEW, CHIEF_SECRETARY_MONDAY_MEETING, DEPARTMENTAL_REVIEW, DISTRICT_COLLECTOR_CONFERENCE
    chaired_by = Column(String(100), nullable=False, default="Hon'ble Chief Minister, Bihar")
    selected_directive_ids_json = Column(Text, nullable=False)
    departments_involved_json = Column(Text, nullable=False)
    districts_involved_json = Column(Text, nullable=True)
    meeting_agenda = Column(Text, nullable=False)
    review_summary = Column(Text, nullable=True)
    status = Column(String(30), nullable=False, default="COMPLETED")  # SCHEDULED, IN_PROGRESS, COMPLETED, POSTPONED
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    actions = relationship("DirectiveMeetingActionModel", back_populates="meeting", cascade="all, delete-orphan")


class DirectiveMeetingActionModel(Base):
    __tablename__ = "directive_meeting_actions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    action_id = Column(String(64), unique=True, nullable=False, index=True)
    meeting_id = Column(String(64), ForeignKey("directive_review_meetings.meeting_id", ondelete="CASCADE"), nullable=False, index=True)
    directive_id = Column(String(64), nullable=True)
    decision = Column(Text, nullable=False)
    action_item = Column(Text, nullable=False)
    responsible_department_code = Column(String(64), nullable=False)
    responsible_department_name = Column(String(255), nullable=False)
    responsible_user = Column(String(100), nullable=True)
    deadline = Column(String(20), nullable=False)
    follow_up_status = Column(String(30), nullable=False, default="PENDING")  # PENDING, IN_PROGRESS, COMPLETED, OVERDUE
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    meeting = relationship("DirectiveReviewMeetingModel", back_populates="actions")


class DirectiveWorkflowConfigurationModel(Base):
    __tablename__ = "directive_workflow_configurations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    config_key = Column(String(64), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    value_json = Column(Text, nullable=False)
    description = Column(String(255), nullable=True)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
