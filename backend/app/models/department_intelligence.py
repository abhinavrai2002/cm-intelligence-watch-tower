"""Database models for Departmental Intelligence Module (Phase 6).
Supports department metadata, schemes, indicators, dependencies, bottlenecks, alerts, and insights.
"""

from datetime import datetime, date
from typing import Optional
from sqlalchemy import (
    String,
    Integer,
    Float,
    DateTime,
    Date,
    Text,
    Boolean,
    ForeignKey,
    Index,
    func
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.session import Base


class DepartmentDetailModel(Base):
    """Core department registry entity with extended governance attributes."""
    __tablename__ = "department_details"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(150), index=True)
    short_name: Mapped[str] = mapped_column(String(32), index=True)
    category: Mapped[str] = mapped_column(String(64), index=True)  # INFRASTRUCTURE, SOCIAL_SECTOR, ECONOMIC, GOVERNANCE, AGRICULTURE
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    lead_designation: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    minister_in_charge: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    additional_chief_secretary: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    secretary_in_charge: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    headquarters: Mapped[str] = mapped_column(String(150), default="Vikas Bhawan, Patna")
    budget_allocated_cr: Mapped[float] = mapped_column(Float, default=0.0)
    budget_utilized_cr: Mapped[float] = mapped_column(Float, default=0.0)
    utilization_percentage: Mapped[float] = mapped_column(Float, default=0.0)
    performance_score: Mapped[float] = mapped_column(Float, default=0.0)
    performance_grade: Mapped[str] = mapped_column(String(8), default="B")
    performance_status: Mapped[str] = mapped_column(String(32), default="ON_TRACK")  # ON_TRACK, NEEDS_ATTENTION, CRITICAL_DELAY, EXCELLENT
    active_schemes_count: Mapped[int] = mapped_column(Integer, default=0)
    active_projects_count: Mapped[int] = mapped_column(Integer, default=0)
    completed_projects_count: Mapped[int] = mapped_column(Integer, default=0)
    delayed_projects_count: Mapped[int] = mapped_column(Integer, default=0)
    active_cm_commitments_count: Mapped[int] = mapped_column(Integer, default=0)
    overdue_cm_commitments_count: Mapped[int] = mapped_column(Integer, default=0)
    critical_alerts_count: Mapped[int] = mapped_column(Integer, default=0)
    pending_grievances_count: Mapped[int] = mapped_column(Integer, default=0)
    data_source: Mapped[str] = mapped_column(String(100), default="Bihar Administrative Reforms Mission")
    verification_status: Mapped[str] = mapped_column(String(32), default="VERIFIED")  # VERIFIED, PROVISIONAL, PENDING_AUDIT
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    __table_args__ = (
        Index("ix_dept_detail_cat_status", "category", "performance_status"),
    )


class DepartmentSchemeModel(Base):
    """Government schemes managed or implemented by a department."""
    __tablename__ = "department_schemes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    scheme_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    scheme_name: Mapped[str] = mapped_column(String(255), index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    supporting_departments: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)  # Comma-separated dept codes
    scheme_category: Mapped[str] = mapped_column(String(64), index=True)  # FLAGSHIP, SECTORAL, CENTRALLY_SPONSORED, STATE_SPECIAL
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    objective: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    scheme_status: Mapped[str] = mapped_column(String(32), default="ACTIVE")  # ACTIVE, UNDER_REVIEW, COMPLETED, DELAYED
    launch_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    reporting_period: Mapped[str] = mapped_column(String(32), default="2026-Q1")
    target_metric: Mapped[str] = mapped_column(String(100), default="Coverage Saturation %")
    target_value: Mapped[float] = mapped_column(Float, default=100.0)
    achievement_value: Mapped[float] = mapped_column(Float, default=0.0)
    achievement_pct: Mapped[float] = mapped_column(Float, default=0.0)
    financial_allocation_cr: Mapped[float] = mapped_column(Float, default=0.0)
    expenditure_cr: Mapped[float] = mapped_column(Float, default=0.0)
    utilization_pct: Mapped[float] = mapped_column(Float, default=0.0)
    beneficiaries_target: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    beneficiaries_actual: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    districts_covered_count: Mapped[int] = mapped_column(Integer, default=38)
    data_source: Mapped[str] = mapped_column(String(100), default="State Direct Benefit Management Portal")
    verification_status: Mapped[str] = mapped_column(String(32), default="VERIFIED")
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    __table_args__ = (
        Index("ix_dept_scheme_dept_status", "department_code", "scheme_status"),
    )


class DepartmentIndicatorModel(Base):
    """Departmental performance and service delivery indicators with target tracking."""
    __tablename__ = "department_indicators"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    indicator_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    indicator_name: Mapped[str] = mapped_column(String(255), index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    category: Mapped[str] = mapped_column(String(64), index=True)  # SERVICE_DELIVERY, INFRASTRUCTURE, SCHEME_IMPLEMENTATION, FINANCIAL_PERFORMANCE, ADMINISTRATIVE_EFFICIENCY
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    unit: Mapped[str] = mapped_column(String(32), default="%")
    measurement_methodology: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    directionality: Mapped[str] = mapped_column(String(32), default="HIGHER_IS_BETTER")  # HIGHER_IS_BETTER, LOWER_IS_BETTER, RANGE_BASED, BINARY
    target_value: Mapped[float] = mapped_column(Float, default=100.0)
    actual_value: Mapped[float] = mapped_column(Float, default=0.0)
    previous_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    benchmark_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    achievement_pct: Mapped[float] = mapped_column(Float, default=0.0)
    gap_to_target: Mapped[float] = mapped_column(Float, default=0.0)
    trend: Mapped[str] = mapped_column(String(32), default="STABLE")  # IMPROVING, STABLE, DECLINING
    status: Mapped[str] = mapped_column(String(32), default="ON_TRACK")  # ON_TRACK, AT_RISK, OFF_TRACK, ACHIEVED
    reporting_period: Mapped[str] = mapped_column(String(32), default="2026-Q1")
    reporting_frequency: Mapped[str] = mapped_column(String(32), default="QUARTERLY")  # MONTHLY, QUARTERLY, ANNUAL
    data_source: Mapped[str] = mapped_column(String(100), default="Departmental MIS Dashboard")
    verification_status: Mapped[str] = mapped_column(String(32), default="VERIFIED")
    responsible_unit: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    related_scheme_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    __table_args__ = (
        Index("ix_dept_ind_dept_cat", "department_code", "category"),
    )


class DepartmentDependencyModel(Base):
    """Interdepartmental dependencies tracking approvals, funds, land, and coordination."""
    __tablename__ = "department_dependencies"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    dependency_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    primary_department_code: Mapped[str] = mapped_column(String(32), index=True)
    supporting_department_code: Mapped[str] = mapped_column(String(32), index=True)
    related_project_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_scheme_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_commitment_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    dependency_type: Mapped[str] = mapped_column(String(64), index=True)  # APPROVAL, FUNDING, INFRASTRUCTURE, LAND_ACQUISITION, COORDINATION, PROCUREMENT, TECHNICAL_SUPPORT
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    severity: Mapped[str] = mapped_column(String(20), default="MEDIUM")  # CRITICAL, HIGH, MEDIUM, LOW
    status: Mapped[str] = mapped_column(String(32), default="PENDING")  # PENDING, RESOLVED, ESCALATED, OVERDUE
    initiated_date: Mapped[date] = mapped_column(Date)
    expected_resolution_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    resolved_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    __table_args__ = (
        Index("ix_dept_dep_pri_supp", "primary_department_code", "supporting_department_code"),
    )


class DepartmentBottleneckModel(Base):
    """Rules-based governance bottleneck detection."""
    __tablename__ = "department_bottlenecks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    bottleneck_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    related_project_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_commitment_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_scheme_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    bottleneck_type: Mapped[str] = mapped_column(String(64), index=True)  # PROJECT_DELAY, MILESTONE_OVERDUE, COMMITMENT_OVERDUE, TARGET_DEFICIT, DEPENDENCY_STALL, FINANCIAL_UNDERUTILIZATION
    severity: Mapped[str] = mapped_column(String(20), default="HIGH")  # CRITICAL, HIGH, MEDIUM, LOW
    detection_date: Mapped[date] = mapped_column(Date)
    triggering_rule: Mapped[str] = mapped_column(String(100))
    observed_issue: Mapped[str] = mapped_column(Text)
    inferred_bottleneck: Mapped[str] = mapped_column(Text)
    proposed_action: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), default="ACTIVE")  # ACTIVE, REVIEWED, RESOLVED, DISMISSED
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class DepartmentAlertItemModel(Base):
    """Departmental alert instances."""
    __tablename__ = "department_alerts_p6"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    alert_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    related_project_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_scheme_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_commitment_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    alert_type: Mapped[str] = mapped_column(String(64), index=True)  # PROJECT_DELAY, CM_COMMITMENT_OVERDUE, SCHEME_PERFORMANCE_CONCERN, TARGET_GAP, FINANCIAL_UTILIZATION_CONCERN, INTERDEPARTMENTAL_DEPENDENCY
    severity: Mapped[str] = mapped_column(String(20), default="MEDIUM")  # CRITICAL, WARNING, INFO
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    source: Mapped[str] = mapped_column(String(100), default="Automated Departmental Monitoring System")
    detection_date: Mapped[date] = mapped_column(Date)
    verification_status: Mapped[str] = mapped_column(String(32), default="RULE_BASED")  # VERIFIED, RULE_BASED, PENDING_VERIFICATION, DEMO_ALERT
    recommended_action: Mapped[str] = mapped_column(Text)
    resolution_status: Mapped[str] = mapped_column(String(32), default="OPEN")  # OPEN, IN_REVIEW, RESOLVED
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class DepartmentInsightModel(Base):
    """Rules-based intelligence insights for government departments."""
    __tablename__ = "department_insights"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    insight_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    severity: Mapped[str] = mapped_column(String(20), default="MEDIUM")
    insight_type: Mapped[str] = mapped_column(String(64))  # COMMITMENT_RISK, MILESTONE_SLIPPAGE, TARGET_DEFICIT, SCHEME_EXECUTION, INTERDEPT_DEPENDENCY, DATA_FRESHNESS
    classification: Mapped[str] = mapped_column(String(32), default="RULE-BASED")  # RULE-BASED, VERIFIED FACT, PENDING VERIFICATION, DEMO INSIGHT
    suggested_action: Mapped[str] = mapped_column(Text)
    detection_date: Mapped[date] = mapped_column(Date)
    related_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
