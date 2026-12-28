from datetime import datetime, date
from typing import Optional
from sqlalchemy import String, Integer, Float, DateTime, Date, Text, Boolean, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class AnnouncementModel(Base):
    __tablename__ = "announcements"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    announcement_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255), index=True)
    original_statement: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    announced_date: Mapped[str] = mapped_column(String(32), index=True)
    announcement_location: Mapped[str] = mapped_column(String(150), default="Patna")
    forum: Mapped[str] = mapped_column(String(150), default="Public Event")
    
    # Source metadata
    source_type: Mapped[str] = mapped_column(String(64), default="SPEECH")  # SPEECH, PRESS_RELEASE, OFFICIAL_PORTAL, PUBLIC_MEETING, NEWS_REPORT, CABINET_DECISION
    source_name: Mapped[str] = mapped_column(String(150), default="CMO Press Release")
    source_url: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    source_document: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    source_reference: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    source_verification_status: Mapped[str] = mapped_column(String(32), default="VERIFIED")  # UNVERIFIED, PENDING_VERIFICATION, VERIFIED, REJECTED, NEEDS_REVIEW
    
    # Classification & Ownership
    category: Mapped[str] = mapped_column(String(64), default="INFRASTRUCTURE", index=True)
    priority: Mapped[str] = mapped_column(String(32), default="HIGH", index=True)  # CRITICAL, HIGH, MEDIUM, LOW
    department: Mapped[str] = mapped_column(String(150), index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    supporting_departments: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # Comma-separated or JSON
    district: Mapped[str] = mapped_column(String(100), default="All Bihar", index=True)
    district_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True, index=True)
    division: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    
    # Responsibility
    responsible_officer: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    responsible_designation: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    
    # Timelines & Financials
    deadline: Mapped[str] = mapped_column(String(32), index=True)
    revised_deadline: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    estimated_budget_cr: Mapped[float] = mapped_column(Float, default=0.0)
    actual_expenditure_cr: Mapped[float] = mapped_column(Float, default=0.0)
    
    # Execution Tracking
    progress_pct: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(32), default="IN_PROGRESS", index=True)
    risk_level: Mapped[str] = mapped_column(String(32), default="LOW", index=True)  # LOW, MEDIUM, HIGH, CRITICAL
    
    # Verification & Closure
    is_verified_completion: Mapped[bool] = mapped_column(Boolean, default=False)
    completion_verified_date: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    completion_verifier: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    action_taken_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class AnnouncementProgressUpdateModel(Base):
    __tablename__ = "announcement_progress_updates"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    update_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    announcement_id: Mapped[str] = mapped_column(String(64), index=True)
    previous_progress_pct: Mapped[int] = mapped_column(Integer)
    new_progress_pct: Mapped[int] = mapped_column(Integer)
    update_date: Mapped[str] = mapped_column(String(32))
    updated_by: Mapped[str] = mapped_column(String(150))
    milestone_title: Mapped[str] = mapped_column(String(200))
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    evidence_attached: Mapped[bool] = mapped_column(Boolean, default=False)
    verification_status: Mapped[str] = mapped_column(String(32), default="PENDING_VERIFICATION")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class AnnouncementEvidenceModel(Base):
    __tablename__ = "announcement_evidence"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    evidence_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    announcement_id: Mapped[str] = mapped_column(String(64), index=True)
    evidence_type: Mapped[str] = mapped_column(String(64))  # OFFICIAL_DOCUMENT, PROGRESS_REPORT, INSPECTION_REPORT, PHOTOGRAPH, VIDEO_REF, OFFICIAL_URL, FINANCIAL_RECORD
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    file_url: Mapped[str] = mapped_column(String(300))
    submitted_by: Mapped[str] = mapped_column(String(150))
    submitted_date: Mapped[str] = mapped_column(String(32))
    verification_status: Mapped[str] = mapped_column(String(32), default="PENDING_REVIEW")  # PENDING_REVIEW, VERIFIED, REJECTED
    verification_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    verified_by: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    verified_date: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class AnnouncementTimelineModel(Base):
    __tablename__ = "announcement_timeline"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    event_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    announcement_id: Mapped[str] = mapped_column(String(64), index=True)
    event_type: Mapped[str] = mapped_column(String(64))
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text)
    timestamp: Mapped[str] = mapped_column(String(32))
    actor: Mapped[str] = mapped_column(String(150))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class AnnouncementRiskModel(Base):
    __tablename__ = "announcement_risks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    risk_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    announcement_id: Mapped[str] = mapped_column(String(64), index=True)
    risk_level: Mapped[str] = mapped_column(String(32))  # CRITICAL, HIGH, MEDIUM, LOW
    risk_reason: Mapped[str] = mapped_column(Text)
    triggering_rule: Mapped[str] = mapped_column(String(150))
    detection_date: Mapped[str] = mapped_column(String(32))
    current_progress: Mapped[int] = mapped_column(Integer)
    recommended_action: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
