from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Float, Boolean, DateTime, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class FinancialRecordModel(Base):
    """Primary ledger of state financial transactions, allocations, and expenditures."""
    __tablename__ = "financial_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    record_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    financial_year: Mapped[str] = mapped_column(String(16), index=True)  # e.g. "2025-26"
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    department_name: Mapped[str] = mapped_column(String(150), index=True)
    scheme_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    scheme_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    budget_head: Mapped[str] = mapped_column(String(128), index=True)  # e.g. "2202 - General Education"
    budget_allocation_cr: Mapped[float] = mapped_column(Float, default=0.0)
    funds_released_cr: Mapped[float] = mapped_column(Float, default=0.0)
    expenditure_cr: Mapped[float] = mapped_column(Float, default=0.0)
    remaining_balance_cr: Mapped[float] = mapped_column(Float, default=0.0)
    release_date: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    reporting_period: Mapped[str] = mapped_column(String(32), index=True)  # e.g. "Q3 (Oct-Dec)"
    district_code: Mapped[Optional[str]] = mapped_column(String(16), nullable=True, index=True)
    district_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    source_of_data: Mapped[str] = mapped_column(String(150), default="Comprehensive Financial Management System (CFMS)")
    verification_status: Mapped[str] = mapped_column(String(32), default="Verified", index=True)
    remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class BudgetAllocationModel(Base):
    """Annual Budget Allocations across Departments and Budget Heads."""
    __tablename__ = "budget_allocations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    allocation_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    financial_year: Mapped[str] = mapped_column(String(16), index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    department_name: Mapped[str] = mapped_column(String(150), index=True)
    scheme_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    scheme_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    budget_head: Mapped[str] = mapped_column(String(128), index=True)
    original_allocation_cr: Mapped[float] = mapped_column(Float, default=0.0)
    revised_allocation_cr: Mapped[float] = mapped_column(Float, default=0.0)
    supplementary_cr: Mapped[float] = mapped_column(Float, default=0.0)
    growth_rate_pct: Mapped[float] = mapped_column(Float, default=0.0)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class FundReleaseRecordModel(Base):
    """Tranche and installment fund releases with sanction numbers and delay metrics."""
    __tablename__ = "fund_releases"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    release_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    financial_year: Mapped[str] = mapped_column(String(16), index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    department_name: Mapped[str] = mapped_column(String(150))
    scheme_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    scheme_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    sanction_order_number: Mapped[str] = mapped_column(String(128), index=True)
    allocated_amount_cr: Mapped[float] = mapped_column(Float, default=0.0)
    released_amount_cr: Mapped[float] = mapped_column(Float, default=0.0)
    pending_release_cr: Mapped[float] = mapped_column(Float, default=0.0)
    release_date: Mapped[str] = mapped_column(String(32))
    release_stage: Mapped[str] = mapped_column(String(32))  # e.g. "Tranche 1", "Tranche 2"
    status: Mapped[str] = mapped_column(String(32), index=True)  # Released, Pending, Delayed
    days_delayed: Mapped[int] = mapped_column(Integer, default=0)
    delay_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class SchemeFinancialModel(Base):
    """Financial and physical progress metrics for flagship government schemes."""
    __tablename__ = "scheme_financial_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    scheme_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    scheme_name: Mapped[str] = mapped_column(String(255), index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    department_name: Mapped[str] = mapped_column(String(150))
    scheme_category: Mapped[str] = mapped_column(String(64))  # Central Sponsored, State Scheme, NABARD RIDF
    budget_allocation_cr: Mapped[float] = mapped_column(Float, default=0.0)
    funds_released_cr: Mapped[float] = mapped_column(Float, default=0.0)
    expenditure_cr: Mapped[float] = mapped_column(Float, default=0.0)
    remaining_balance_cr: Mapped[float] = mapped_column(Float, default=0.0)
    financial_progress_pct: Mapped[float] = mapped_column(Float, default=0.0)
    physical_progress_pct: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    reporting_period: Mapped[str] = mapped_column(String(32))
    financial_risk_status: Mapped[str] = mapped_column(String(32), default="LOW_RISK", index=True)
    mismatch_signal: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    verification_status: Mapped[str] = mapped_column(String(32), default="Verified")
    source: Mapped[str] = mapped_column(String(150), default="CFMS / PFMS Bihar")
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class FinancialRiskModel(Base):
    """Rule-based automated risk detection engine alerts and audits."""
    __tablename__ = "financial_risks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    risk_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    risk_type: Mapped[str] = mapped_column(String(64), index=True)  # LOW_UTILIZATION, DELAYED_RELEASE, etc.
    risk_severity: Mapped[str] = mapped_column(String(16), index=True)  # CRITICAL, HIGH, MODERATE, LOW
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    department_name: Mapped[str] = mapped_column(String(150))
    scheme_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    scheme_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    district_code: Mapped[Optional[str]] = mapped_column(String(16), nullable=True, index=True)
    financial_year: Mapped[str] = mapped_column(String(16))
    reporting_period: Mapped[str] = mapped_column(String(32))
    triggering_rule: Mapped[str] = mapped_column(String(255))
    supporting_values: Mapped[str] = mapped_column(Text)
    source: Mapped[str] = mapped_column(String(150), default="State Financial Rule Engine")
    status: Mapped[str] = mapped_column(String(32), default="New", index=True)  # New, Under Review, Acknowledged, Resolved, Dismissed
    review_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    assigned_reviewer: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    detected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class FinancialAlertModel(Base):
    """Early warning alerts broadcasted to executive leadership."""
    __tablename__ = "financial_alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    alert_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    alert_category: Mapped[str] = mapped_column(String(64), index=True)
    severity: Mapped[str] = mapped_column(String(16), index=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    department_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    scheme_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    district_code: Mapped[Optional[str]] = mapped_column(String(16), nullable=True)
    financial_year: Mapped[str] = mapped_column(String(16))
    status: Mapped[str] = mapped_column(String(32), default="ACTIVE", index=True)  # ACTIVE, ACKNOWLEDGED, RESOLVED, DISMISSED
    action_required: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class FinancialDataSourceModel(Base):
    """Registry of verified treasury feeds, budget books, and PFMS linkages."""
    __tablename__ = "financial_data_sources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    source_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    source_name: Mapped[str] = mapped_column(String(150), unique=True)
    source_type: Mapped[str] = mapped_column(String(64))
    source_reference: Mapped[str] = mapped_column(String(255))
    source_date: Mapped[str] = mapped_column(String(32))
    last_imported_date: Mapped[str] = mapped_column(String(32))
    verification_status: Mapped[str] = mapped_column(String(32), default="Verified")
    data_quality_status: Mapped[str] = mapped_column(String(32), default="EXCELLENT")
    record_count: Mapped[int] = mapped_column(Integer, default=0)
    reviewer_name: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)


class DistrictFinancialModel(Base):
    """District financial roll-up summary for the 38 Bihar districts."""
    __tablename__ = "district_financial_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    district_code: Mapped[str] = mapped_column(String(16), unique=True, index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    division: Mapped[str] = mapped_column(String(100), index=True)
    total_allocation_cr: Mapped[float] = mapped_column(Float, default=0.0)
    funds_released_cr: Mapped[float] = mapped_column(Float, default=0.0)
    expenditure_cr: Mapped[float] = mapped_column(Float, default=0.0)
    remaining_balance_cr: Mapped[float] = mapped_column(Float, default=0.0)
    utilization_pct: Mapped[float] = mapped_column(Float, default=0.0)
    active_schemes_count: Mapped[int] = mapped_column(Integer, default=0)
    financial_risk_count: Mapped[int] = mapped_column(Integer, default=0)
    top_spending_department: Mapped[str] = mapped_column(String(150))
