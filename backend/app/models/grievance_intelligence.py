from datetime import datetime, date
from typing import Optional
from sqlalchemy import String, Integer, Float, Boolean, DateTime, Date, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class GrievanceRecordModel(Base):
    """
    Public Grievance Master Record (Phase 8).
    Captures citizen grievance lifecycle, categorization, SLA deadlines,
    verification, and masked privacy data for executive intelligence.
    """
    __tablename__ = "public_grievances"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    grievance_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    
    # Privacy protected citizen metadata
    citizen_name_masked: Mapped[str] = mapped_column(String(100), default="C*** S***")
    citizen_mobile_masked: Mapped[str] = mapped_column(String(32), default="98****1234")
    citizen_gender: Mapped[str] = mapped_column(String(32), default="Prefer not to say")
    
    # Grievance Subject & Details
    subject: Mapped[str] = mapped_column(String(255), index=True)
    description: Mapped[str] = mapped_column(Text)
    category_code: Mapped[str] = mapped_column(String(64), index=True)
    category_name: Mapped[str] = mapped_column(String(100), index=True)
    subcategory: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    
    # Geography & Administrative Jurisdiction
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    division: Mapped[str] = mapped_column(String(64), index=True)
    block_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    panchayat_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    location_address: Mapped[str] = mapped_column(String(255))
    
    # Department & Officer Accountability
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    department_name: Mapped[str] = mapped_column(String(128))
    responsible_office: Mapped[str] = mapped_column(String(255))
    assigned_officer: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    
    # Priority & Channel
    priority: Mapped[str] = mapped_column(String(32), default="MEDIUM", index=True)  # CRITICAL, HIGH, MEDIUM, LOW
    source_channel: Mapped[str] = mapped_column(String(64), default="LOK_SHIKAYAT", index=True)
    
    # Dates & SLA Telemetry
    registration_date: Mapped[date] = mapped_column(Date, index=True)
    sla_deadline_days: Mapped[int] = mapped_column(Integer, default=30)
    sla_deadline_date: Mapped[date] = mapped_column(Date, index=True)
    resolution_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    
    # Status & Workflow
    status: Mapped[str] = mapped_column(String(64), default="REGISTERED", index=True)
    # Statuses: RECEIVED, REGISTERED, UNDER_REVIEW, ASSIGNED, IN_PROGRESS, AWAITING_ACTION,
    # RESOLVED, PENDING_VERIFICATION, VERIFIED, CLOSED, REOPENED, REJECTED, ESCALATED
    
    escalation_level: Mapped[int] = mapped_column(Integer, default=0)  # 0=None, 1=Office, 2=Supervisor, 3=DM, 4=CS/CM
    is_overdue: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    is_escalated: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    is_recurring: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    recurring_cluster_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    
    # Cross-module Links
    related_announcement_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_project_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    
    # Resolution, Verification & Citizen Satisfaction
    resolution_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    action_taken: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    verification_status: Mapped[str] = mapped_column(String(64), default="NOT_APPLICABLE")
    # NOT_APPLICABLE, PENDING_VERIFICATION, VERIFIED_SATISFACTORY, VERIFIED_UNSATISFACTORY, NEEDS_REOPENING
    verified_by: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    verification_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    verification_remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    citizen_satisfaction_rating: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)  # 1 to 5
    citizen_feedback_comment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    # Audit & Demo Metadata
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class GrievanceCategoryModel(Base):
    """Configurable Grievance Taxonomy Category."""
    __tablename__ = "grievance_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    category_code: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    category_name: Mapped[str] = mapped_column(String(128), index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    default_sla_days: Mapped[int] = mapped_column(Integer, default=30)
    description: Mapped[str] = mapped_column(Text)
    subcategories: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # Comma-separated or JSON
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class GrievanceTimelineModel(Base):
    """Chronological Timeline Events for Grievance Audit Trail."""
    __tablename__ = "grievance_timeline_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    grievance_id: Mapped[str] = mapped_column(String(64), index=True)
    event_type: Mapped[str] = mapped_column(String(64))
    # REGISTRATION, CLASSIFICATION, ASSIGNMENT, DEPARTMENT_ACTION, ESCALATION,
    # RESOLUTION_SUBMITTED, VERIFICATION, CITIZEN_FEEDBACK, STATUS_CHANGE
    from_status: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    to_status: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    action_by: Mapped[str] = mapped_column(String(128))
    remarks: Mapped[str] = mapped_column(Text)
    evidence_url: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    event_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class GrievanceEscalationModel(Base):
    """Grievance Escalation Records across Administrative Hierarchy."""
    __tablename__ = "grievance_escalations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    escalation_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    grievance_id: Mapped[str] = mapped_column(String(64), index=True)
    escalation_level: Mapped[int] = mapped_column(Integer, default=1)
    trigger_reason: Mapped[str] = mapped_column(String(128))
    escalated_from_role: Mapped[str] = mapped_column(String(128))
    escalated_to_role: Mapped[str] = mapped_column(String(128))
    escalation_date: Mapped[date] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(32), default="ACTIVE")  # ACTIVE, REVIEWED, RESOLVED, DISMISSED
    action_taken: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class GrievanceRecurringClusterModel(Base):
    """Recurring Issue Clusters and Hotspot Root Causes."""
    __tablename__ = "grievance_recurring_clusters"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    cluster_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    category_code: Mapped[str] = mapped_column(String(64), index=True)
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    location_focus: Mapped[str] = mapped_column(String(255))
    complaint_count: Mapped[int] = mapped_column(Integer, default=0)
    pending_count: Mapped[int] = mapped_column(Integer, default=0)
    resolved_count: Mapped[int] = mapped_column(Integer, default=0)
    pattern_description: Mapped[str] = mapped_column(Text)
    first_reported_date: Mapped[date] = mapped_column(Date)
    latest_reported_date: Mapped[date] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(64), default="ACTIVE")
    suggested_administrative_action: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class GrievanceAlertModel(Base):
    """Executive Grievance Alerts & Spike Warnings."""
    __tablename__ = "grievance_alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    alert_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    alert_type: Mapped[str] = mapped_column(String(64))  # SLA_BREACH_SPIKE, HOTSPOT_SURGE, RECURRING_DISPUTE
    severity: Mapped[str] = mapped_column(String(32), default="HIGH")  # CRITICAL, HIGH, MEDIUM, LOW
    district_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    department_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    grievance_count: Mapped[int] = mapped_column(Integer, default=1)
    date_raised: Mapped[date] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(32), default="ACTIVE")  # ACTIVE, ACKNOWLEDGED, RESOLVED, DISMISSED
    recommended_action: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
