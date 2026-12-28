"""Database models for Economic & Investment Intelligence Module (Phase 7).
Supports investment pipeline, projects, milestones, industrial infrastructure,
bottlenecks, and rule-based investment opportunities.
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
    Index,
    func
)
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class InvestmentProposalModel(Base):
    """Core investment pipeline and industrial project entity."""
    __tablename__ = "investment_proposals"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    investment_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    project_name: Mapped[str] = mapped_column(String(255), index=True)
    investor_name: Mapped[str] = mapped_column(String(255), index=True)
    investor_category: Mapped[str] = mapped_column(String(64), default="DOMESTIC_LARGE")  # DOMESTIC_LARGE, FDI, MSME, STATE_PSU, STARTUP
    sector: Mapped[str] = mapped_column(String(100), index=True)
    subsector: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    division: Mapped[str] = mapped_column(String(64), index=True)
    project_location: Mapped[str] = mapped_column(String(255))
    investment_proposed_cr: Mapped[float] = mapped_column(Float, default=0.0)
    investment_approved_cr: Mapped[float] = mapped_column(Float, default=0.0)
    investment_realized_cr: Mapped[float] = mapped_column(Float, default=0.0)
    expected_employment: Mapped[int] = mapped_column(Integer, default=0)
    actual_employment: Mapped[int] = mapped_column(Integer, default=0)
    proposal_date: Mapped[date] = mapped_column(Date)
    approval_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    expected_completion_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    actual_completion_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    pipeline_stage: Mapped[str] = mapped_column(String(64), default="PROPOSAL_RECEIVED", index=True)  # INQUIRY, PROPOSAL_RECEIVED, UNDER_EVALUATION, APPROVED, SITE_IDENTIFIED, INFRASTRUCTURE_READY, IMPLEMENTATION, OPERATIONAL, COMPLETED, ON_HOLD, CANCELLED
    project_status: Mapped[str] = mapped_column(String(32), default="ON_TRACK", index=True)  # ON_TRACK, DELAYED, FAST_TRACKED, AT_RISK, COMPLETED
    progress_pct: Mapped[float] = mapped_column(Float, default=0.0)
    responsible_department_code: Mapped[str] = mapped_column(String(32), default="DEPT-IND", index=True)
    responsible_officer: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    sipb_clearance_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    data_source: Mapped[str] = mapped_column(String(150), default="SIPB Single Window Portal Bihar")
    verification_status: Mapped[str] = mapped_column(String(32), default="VERIFIED")  # VERIFIED, PENDING_VERIFICATION, PROVISIONAL
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    __table_args__ = (
        Index("ix_inv_sector_status", "sector", "project_status"),
        Index("ix_inv_district_stage", "district_code", "pipeline_stage"),
    )


class InvestmentMilestoneModel(Base):
    """Execution milestones for an industrial investment project."""
    __tablename__ = "investment_milestones"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    milestone_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    investment_id: Mapped[str] = mapped_column(String(64), index=True)
    milestone_name: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    planned_completion_date: Mapped[date] = mapped_column(Date)
    actual_completion_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    progress_pct: Mapped[float] = mapped_column(Float, default=0.0)
    status: Mapped[str] = mapped_column(String(32), default="PENDING")  # PENDING, IN_PROGRESS, COMPLETED, DELAYED
    responsible_agency: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    evidence_doc_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class IndustrialInfrastructureModel(Base):
    """Industrial zones, parks, and BIADA growth centers across Bihar."""
    __tablename__ = "industrial_infrastructure"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    infra_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    infra_type: Mapped[str] = mapped_column(String(64), index=True)  # INDUSTRIAL_GROWTH_CENTRE, MEGA_FOOD_PARK, TEXTILE_PARK, LOGISTICS_HUB, BIADA_ESTATE, PLUG_AND_PLAY_CENTRE
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    location: Mapped[str] = mapped_column(String(255))
    managing_authority: Mapped[str] = mapped_column(String(150), default="BIADA")
    total_land_acres: Mapped[float] = mapped_column(Float, default=0.0)
    allotted_land_acres: Mapped[float] = mapped_column(Float, default=0.0)
    vacant_land_acres: Mapped[float] = mapped_column(Float, default=0.0)
    power_capacity_mva: Mapped[float] = mapped_column(Float, default=0.0)
    water_supply_mld: Mapped[float] = mapped_column(Float, default=0.0)
    status: Mapped[str] = mapped_column(String(32), default="OPERATIONAL")  # OPERATIONAL, EXPANDING, UNDER_DEVELOPMENT, PLANNED
    occupancy_rate_pct: Mapped[float] = mapped_column(Float, default=0.0)
    active_units_count: Mapped[int] = mapped_column(Integer, default=0)
    data_source: Mapped[str] = mapped_column(String(150), default="BIADA GIS Portal")
    verification_status: Mapped[str] = mapped_column(String(32), default="VERIFIED")
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class InvestmentBottleneckModel(Base):
    """Bottlenecks and regulatory hurdles delaying industrial projects."""
    __tablename__ = "investment_bottlenecks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    bottleneck_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    investment_id: Mapped[str] = mapped_column(String(64), index=True)
    project_name: Mapped[str] = mapped_column(String(255))
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    category: Mapped[str] = mapped_column(String(64), index=True)  # LAND_ACQUISITION, POLLUTION_CLEARANCE, POWER_CONNECTIVITY, WATER_ALLOCATION, STATUTORY_APPROVAL, INCENTIVE_DISBURSEMENT, MUNICIPAL_NOC
    description: Mapped[str] = mapped_column(Text)
    severity: Mapped[str] = mapped_column(String(20), default="HIGH")  # CRITICAL, HIGH, MEDIUM, LOW
    identified_date: Mapped[date] = mapped_column(Date)
    expected_resolution_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    resolved_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="OPEN")  # OPEN, IN_PROGRESS, ESCALATED, RESOLVED
    resolution_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    triggering_rule: Mapped[str] = mapped_column(String(100))
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class InvestmentOpportunityModel(Base):
    """Rule-based industrial investment and cluster expansion opportunities."""
    __tablename__ = "investment_opportunities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    opportunity_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    category: Mapped[str] = mapped_column(String(64), index=True)  # LOW_INVESTMENT_GAP, SECTOR_CLUSTER_GROWTH, EXPORT_POTENTIAL, VALUE_CHAIN_ADDITION, INFRASTRUCTURE_READY
    district_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    sector: Mapped[str] = mapped_column(String(100), index=True)
    description: Mapped[str] = mapped_column(Text)
    supporting_indicators: Mapped[str] = mapped_column(Text)
    data_source: Mapped[str] = mapped_column(String(150), default="State Economic Survey & Industrial Analytics")
    date_identified: Mapped[date] = mapped_column(Date)
    review_status: Mapped[str] = mapped_column(String(32), default="IDENTIFIED")  # IDENTIFIED, UNDER_POLICY_STUDY, APPROVED_FOR_PROMOTION
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
