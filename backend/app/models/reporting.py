"""
Phase 15: Centralized Reporting Engine Database Models
SQLAlchemy 2.0 models for comprehensive governance reports, standardized templates,
custom builder configurations, review/approval lifecycles, automated schedules,
version control, section payload storage, and audit logs.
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
    JSON,
)
from sqlalchemy.orm import relationship
from app.db.base import Base


class ReportModel(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, autoincrement=True)
    report_id = Column(String(64), unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=False)
    report_type = Column(String(64), nullable=False, index=True)
    category = Column(String(64), nullable=False, index=True)
    reporting_period = Column(String(64), nullable=False)  # DAILY, WEEKLY, MONTHLY, QUARTERLY, SIX_MONTHLY, ANNUAL, CUSTOM
    start_date = Column(String(20), nullable=False)
    end_date = Column(String(20), nullable=False)
    financial_year = Column(String(20), nullable=True)  # e.g. 2026-27

    status = Column(String(32), nullable=False, default="GENERATED", index=True)  # DRAFT, GENERATING, GENERATED, UNDER_REVIEW, APPROVED, REJECTED, ARCHIVED, FAILED
    approval_status = Column(String(32), nullable=False, default="NOT_SUBMITTED", index=True)  # NOT_SUBMITTED, PENDING_REVIEW, APPROVED, REJECTED, REVISION_REQUESTED
    export_status = Column(String(32), nullable=False, default="AVAILABLE")  # AVAILABLE, PROCESSING, EXPORTED, FAILED
    version = Column(Integer, nullable=False, default=1)
    classification = Column(String(32), nullable=False, default="RESTRICTED")  # UNCLASSIFIED, RESTRICTED, CONFIDENTIAL, SECRET
    description = Column(Text, nullable=True)

    generated_by = Column(String(128), nullable=False, default="CM Secretariat Monitoring Desk")
    generated_by_role = Column(String(128), nullable=True, default="Executive Monitoring Officer")
    data_source_modules = Column(JSON, nullable=False, default=list)  # ["DIRECTIVES", "FINANCIAL", "DISTRICT", ...]
    filters_applied = Column(JSON, nullable=True, default=dict)
    summary_content = Column(Text, nullable=True)
    ai_summary_content = Column(Text, nullable=True)
    ai_summary_generated = Column(Boolean, nullable=False, default=False)
    data_payload = Column(JSON, nullable=True, default=dict)

    data_coverage_pct = Column(Float, nullable=False, default=100.0)
    missing_data_notes = Column(Text, nullable=True)
    verification_status = Column(String(64), nullable=False, default="VERIFIED_INTERNAL")
    is_demo_data = Column(Boolean, nullable=False, default=True)
    tags = Column(JSON, nullable=True, default=list)

    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    archived_at = Column(DateTime, nullable=True)

    # Relationships
    sections = relationship("ReportSectionModel", back_populates="report", cascade="all, delete-orphan")
    reviews = relationship("ReportReviewModel", back_populates="report", cascade="all, delete-orphan")
    versions = relationship("ReportVersionModel", back_populates="report", cascade="all, delete-orphan")
    export_logs = relationship("ReportExportLogModel", back_populates="report", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_reports_category_status", "category", "status"),
        Index("idx_reports_period_dates", "reporting_period", "start_date", "end_date"),
    )


class ReportTemplateModel(Base):
    __tablename__ = "report_templates"

    id = Column(Integer, primary_key=True, autoincrement=True)
    template_id = Column(String(64), unique=True, nullable=False, index=True)
    template_name = Column(String(255), nullable=False)
    template_type = Column(String(64), nullable=False, index=True)
    category = Column(String(64), nullable=False, index=True)
    description = Column(Text, nullable=False)
    frequency = Column(String(32), nullable=False, default="MONTHLY")
    default_period_days = Column(Integer, nullable=False, default=7)
    required_modules = Column(JSON, nullable=False, default=list)
    default_sections = Column(JSON, nullable=False, default=list)
    layout_config = Column(JSON, nullable=True, default=dict)
    is_system_template = Column(Boolean, nullable=False, default=True)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))


class ReportConfigurationModel(Base):
    __tablename__ = "report_configurations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    config_id = Column(String(64), unique=True, nullable=False, index=True)
    config_name = Column(String(255), nullable=False)
    template_id = Column(String(64), nullable=True)
    category = Column(String(64), nullable=False, default="CUSTOM")
    modules = Column(JSON, nullable=False, default=list)
    selected_kpis = Column(JSON, nullable=True, default=list)
    selected_tables = Column(JSON, nullable=True, default=list)
    selected_charts = Column(JSON, nullable=True, default=list)
    filters = Column(JSON, nullable=True, default=dict)
    include_ai_summary = Column(Boolean, nullable=False, default=True)
    include_executive_summary = Column(Boolean, nullable=False, default=True)
    created_by = Column(String(128), nullable=False, default="System Admin")
    is_shared = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))


class ReportScheduleModel(Base):
    __tablename__ = "report_schedules"

    id = Column(Integer, primary_key=True, autoincrement=True)
    schedule_id = Column(String(64), unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=False)
    template_id = Column(String(64), nullable=False)
    frequency = Column(String(32), nullable=False, index=True)  # DAILY, WEEKLY, MONTHLY, QUARTERLY, SIX_MONTHLY, ANNUAL
    cron_expression = Column(String(64), nullable=True)
    schedule_status = Column(String(32), nullable=False, default="ACTIVE", index=True)  # ACTIVE, PAUSED, DISABLED
    next_run = Column(DateTime, nullable=True)
    previous_run = Column(DateTime, nullable=True)
    run_count = Column(Integer, nullable=False, default=0)
    delivery_channels = Column(JSON, nullable=False, default=lambda: ["IN_PLATFORM"])
    recipients = Column(JSON, nullable=True, default=list)
    created_by = Column(String(128), nullable=False, default="Director, Executive Monitoring")
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))


class ReportReviewModel(Base):
    __tablename__ = "report_reviews"

    id = Column(Integer, primary_key=True, autoincrement=True)
    review_id = Column(String(64), unique=True, nullable=False, index=True)
    report_id = Column(String(64), ForeignKey("reports.report_id", ondelete="CASCADE"), nullable=False, index=True)
    reviewer_name = Column(String(128), nullable=False)
    reviewer_role = Column(String(128), nullable=False)
    review_status = Column(String(32), nullable=False, default="PENDING")  # PENDING, APPROVED, REJECTED, REVISION_REQUESTED
    review_comments = Column(Text, nullable=False)
    recommended_revisions = Column(Text, nullable=True)
    reviewed_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    report = relationship("ReportModel", back_populates="reviews")


class ReportVersionModel(Base):
    __tablename__ = "report_versions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    version_id = Column(String(64), unique=True, nullable=False, index=True)
    report_id = Column(String(64), ForeignKey("reports.report_id", ondelete="CASCADE"), nullable=False, index=True)
    version_number = Column(Integer, nullable=False)
    change_summary = Column(Text, nullable=False)
    snapshot_data = Column(JSON, nullable=True)
    created_by = Column(String(128), nullable=False)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    report = relationship("ReportModel", back_populates="versions")


class ReportExportLogModel(Base):
    __tablename__ = "report_export_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    log_id = Column(String(64), unique=True, nullable=False, index=True)
    report_id = Column(String(64), ForeignKey("reports.report_id", ondelete="CASCADE"), nullable=False, index=True)
    export_format = Column(String(32), nullable=False)  # PDF, CSV, XLSX, HTML, JSON
    exported_by = Column(String(128), nullable=False)
    file_size_bytes = Column(Integer, nullable=True, default=0)
    file_name = Column(String(255), nullable=False)
    download_count = Column(Integer, nullable=False, default=1)
    exported_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    report = relationship("ReportModel", back_populates="export_logs")


class ReportSectionModel(Base):
    __tablename__ = "report_sections"

    id = Column(Integer, primary_key=True, autoincrement=True)
    section_id = Column(String(64), unique=True, nullable=False, index=True)
    report_id = Column(String(64), ForeignKey("reports.report_id", ondelete="CASCADE"), nullable=False, index=True)
    section_key = Column(String(64), nullable=False)
    section_title = Column(String(255), nullable=False)
    section_order = Column(Integer, nullable=False, default=0)
    section_type = Column(String(64), nullable=False, default="TABLE")  # SUMMARY, KPIS, TABLE, CHART, AI_NARRATIVE, AUDIT_NOTES
    content = Column(JSON, nullable=True, default=dict)
    is_visible = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    report = relationship("ReportModel", back_populates="sections")
