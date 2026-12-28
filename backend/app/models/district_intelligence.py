"""District & Divisional Intelligence Database Models (Phase 5).

Supports 9 administrative divisions and 38 districts of Bihar,
indicators, district development projects, alerts, and rules-based insights.
"""

from datetime import datetime
from typing import Optional
from sqlalchemy import (
    String,
    Integer,
    Float,
    DateTime,
    Text,
    Boolean,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class DivisionModel(Base):
    """9 Administrative Divisions of Bihar."""
    __tablename__ = "divisions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    division_code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(100), index=True)
    headquarters: Mapped[str] = mapped_column(String(100))
    district_count: Mapped[int] = mapped_column(Integer, default=0)
    average_kpi_score: Mapped[float] = mapped_column(Float, default=0.0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class DistrictIndicatorModel(Base):
    """Extensible Governance & Development Indicators across 38 Districts."""
    __tablename__ = "district_indicators"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    indicator_id: Mapped[str] = mapped_column(String(64), index=True)
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    name: Mapped[str] = mapped_column(String(255))
    category: Mapped[str] = mapped_column(String(64), index=True)
    value: Mapped[float] = mapped_column(Float)
    unit: Mapped[str] = mapped_column(String(32))
    benchmark: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    trend: Mapped[str] = mapped_column(String(16), default="STABLE")  # IMPROVING, STABLE, DECLINING
    previous_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    reporting_period: Mapped[str] = mapped_column(String(32), default="2026-Q1")
    data_source: Mapped[str] = mapped_column(String(255), default="Bihar State Planning Board")
    responsible_department: Mapped[str] = mapped_column(String(100))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class DistrictProjectModel(Base):
    """District-level Development Projects & Public Works."""
    __tablename__ = "district_projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    project_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255), index=True)
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    division: Mapped[str] = mapped_column(String(100), index=True)
    department: Mapped[str] = mapped_column(String(100))
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    project_category: Mapped[str] = mapped_column(String(64), index=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    start_date: Mapped[str] = mapped_column(String(32))
    target_completion_date: Mapped[str] = mapped_column(String(32))
    revised_completion_date: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    sanctioned_budget_cr: Mapped[float] = mapped_column(Float, default=0.0)
    expenditure_cr: Mapped[float] = mapped_column(Float, default=0.0)
    progress_pct: Mapped[float] = mapped_column(Float, default=0.0)
    status: Mapped[str] = mapped_column(String(32), default="IN_PROGRESS")  # IN_PROGRESS, COMPLETED, DELAYED, PLANNED, ON_HOLD
    risk_level: Mapped[str] = mapped_column(String(16), default="LOW")  # CRITICAL, HIGH, MEDIUM, LOW
    nodal_officer: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class DistrictAlertModel(Base):
    """District-specific Operational Delays & Escalations."""
    __tablename__ = "district_alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    alert_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    division: Mapped[str] = mapped_column(String(100))
    alert_type: Mapped[str] = mapped_column(String(64))  # PROJECT_DELAY, CM_COMMITMENT_OVERDUE, GRIEVANCE_ESCALATION, DISASTER_EMERGENCY, DATA_DELAY, FINANCIAL_UTILIZATION
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    severity: Mapped[str] = mapped_column(String(16), default="INFO")  # CRITICAL, WARNING, INFO
    detected_date: Mapped[str] = mapped_column(String(32))
    source: Mapped[str] = mapped_column(String(100))
    verification_status: Mapped[str] = mapped_column(String(32), default="RULE_BASED")
    related_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    recommended_action: Mapped[str] = mapped_column(Text)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class DistrictInsightModel(Base):
    """Rules-Based District Governance Intelligence Insights."""
    __tablename__ = "district_insights"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    insight_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    intelligence_type: Mapped[str] = mapped_column(String(64))
    severity: Mapped[str] = mapped_column(String(16))  # CRITICAL, HIGH, MEDIUM, LOW
    reason: Mapped[str] = mapped_column(Text)
    triggered_rule: Mapped[str] = mapped_column(String(100))
    data_source: Mapped[str] = mapped_column(String(100))
    detection_date: Mapped[str] = mapped_column(String(32))
    recommended_action: Mapped[str] = mapped_column(Text)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
