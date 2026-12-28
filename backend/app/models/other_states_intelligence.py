from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Float, Boolean, DateTime, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class IndianStateModel(Base):
    """Indian State & Union Territory directory with governance metadata."""
    __tablename__ = "indian_states"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    state_code: Mapped[str] = mapped_column(String(8), unique=True, index=True)  # e.g. "MH", "KA", "TN", "KL"
    state_name: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    state_type: Mapped[str] = mapped_column(String(32), default="STATE", index=True)  # STATE, UNION_TERRITORY
    region: Mapped[str] = mapped_column(String(32), index=True)  # WEST, SOUTH, NORTH, EAST, CENTRAL, NORTH_EAST
    capital: Mapped[str] = mapped_column(String(100))
    population_cr: Mapped[float] = mapped_column(Float, default=0.0)
    governance_index_score: Mapped[float] = mapped_column(Float, default=0.0)
    innovations_count: Mapped[int] = mapped_column(Integer, default=0)
    active_pilots_count: Mapped[int] = mapped_column(Integer, default=0)
    lead_sectors: Mapped[str] = mapped_column(String(255), default="")
    portal_url: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)


class InnovationSectorModel(Base):
    """Sectors and categories of public governance innovations."""
    __tablename__ = "innovation_sectors"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    sector_code: Mapped[str] = mapped_column(String(32), unique=True, index=True)  # e.g. "AGR", "EDU", "HLT", "DIG"
    sector_name: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    description: Mapped[str] = mapped_column(Text)
    bihar_priority_level: Mapped[str] = mapped_column(String(32), default="HIGH", index=True)  # CRITICAL, HIGH, MEDIUM
    innovations_count: Mapped[int] = mapped_column(Integer, default=0)
    icon_name: Mapped[str] = mapped_column(String(64), default="Layers")


class InnovationModel(Base):
    """Primary register of innovative governance practices from other Indian states."""
    __tablename__ = "other_state_innovations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    innovation_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)  # e.g. "INN-KL-2024-001"
    title: Mapped[str] = mapped_column(String(255), index=True)
    origin_state_code: Mapped[str] = mapped_column(String(8), index=True)
    origin_state_name: Mapped[str] = mapped_column(String(100), index=True)
    origin_department: Mapped[str] = mapped_column(String(150), index=True)
    sector_code: Mapped[str] = mapped_column(String(32), index=True)
    sector_name: Mapped[str] = mapped_column(String(100), index=True)
    subsector: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    description: Mapped[str] = mapped_column(Text)
    problem_addressed: Mapped[str] = mapped_column(Text)
    implementation_model: Mapped[str] = mapped_column(Text)
    target_beneficiaries: Mapped[str] = mapped_column(Text)
    key_outcomes: Mapped[str] = mapped_column(Text)
    evidence_of_results: Mapped[str] = mapped_column(Text)
    cost_information: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    implementation_period: Mapped[str] = mapped_column(String(64), default="2022-Present")
    source_references: Mapped[str] = mapped_column(Text)
    source_date: Mapped[str] = mapped_column(String(32), default="2024-01-15")
    verification_status: Mapped[str] = mapped_column(String(64), default="Source Verified", index=True)
    bihar_relevance_score: Mapped[float] = mapped_column(Float, default=75.0, index=True)
    bihar_relevance_level: Mapped[str] = mapped_column(String(32), default="HIGH", index=True)  # CRITICAL, HIGH, MODERATE, LOW
    adaptability_status: Mapped[str] = mapped_column(String(64), default="ADAPTABLE", index=True)
    evaluation_status: Mapped[str] = mapped_column(String(64), default="Under Evaluation", index=True)
    assigned_department_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True, index=True)
    assigned_department_name: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    tags: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    lessons_learned: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    scalability_assessment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class InnovationAssessmentModel(Base):
    """Multi-criteria Bihar relevance and feasibility assessment."""
    __tablename__ = "innovation_assessments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    assessment_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    innovation_id: Mapped[str] = mapped_column(String(64), index=True)
    evaluator_name: Mapped[str] = mapped_column(String(100))
    evaluator_role: Mapped[str] = mapped_column(String(100), default="Senior Policy Analyst")
    relevance_to_priorities: Mapped[float] = mapped_column(Float, default=8.0)  # 0 - 10
    problem_similarity: Mapped[float] = mapped_column(Float, default=8.0)
    demographic_fit: Mapped[float] = mapped_column(Float, default=7.5)
    administrative_feasibility: Mapped[float] = mapped_column(Float, default=7.0)
    financial_feasibility: Mapped[float] = mapped_column(Float, default=7.5)
    tech_readiness: Mapped[float] = mapped_column(Float, default=8.0)
    legal_feasibility: Mapped[float] = mapped_column(Float, default=8.5)
    composite_relevance_score: Mapped[float] = mapped_column(Float, default=78.0, index=True)
    supporting_rationale: Mapped[str] = mapped_column(Text)
    local_adaptation_requirements: Mapped[str] = mapped_column(Text)
    implementation_risks: Mapped[str] = mapped_column(Text)
    recommendation: Mapped[str] = mapped_column(String(64), default="PILOT_RECOMMENDED", index=True)
    assessment_date: Mapped[str] = mapped_column(String(32), default="2025-01-20")
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class InnovationAdaptationPlanModel(Base):
    """Operational adaptation roadmap for adopting an innovation in Bihar."""
    __tablename__ = "innovation_adaptation_plans"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    plan_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    innovation_id: Mapped[str] = mapped_column(String(64), index=True)
    title: Mapped[str] = mapped_column(String(255))
    bihar_department_code: Mapped[str] = mapped_column(String(32), index=True)
    bihar_department_name: Mapped[str] = mapped_column(String(150))
    pilot_district_code: Mapped[str] = mapped_column(String(32), index=True)  # Phase 5 district code
    pilot_district_name: Mapped[str] = mapped_column(String(100))
    implementing_agency: Mapped[str] = mapped_column(String(150))
    adaptation_objectives: Mapped[str] = mapped_column(Text)
    required_policy_changes: Mapped[str] = mapped_column(Text)
    resource_requirements: Mapped[str] = mapped_column(Text)
    estimated_budget_cr: Mapped[float] = mapped_column(Float, default=0.0)
    timeline_months: Mapped[int] = mapped_column(Integer, default=6)
    target_beneficiaries_count: Mapped[int] = mapped_column(Integer, default=50000)
    success_indicators: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(64), default="APPROVED", index=True)
    assigned_officer: Mapped[str] = mapped_column(String(100))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class InnovationPilotModel(Base):
    """Live pilot project execution and milestone telemetry in Bihar."""
    __tablename__ = "innovation_pilots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    pilot_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    innovation_id: Mapped[str] = mapped_column(String(64), index=True)
    plan_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    pilot_title: Mapped[str] = mapped_column(String(255))
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100))
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    department_name: Mapped[str] = mapped_column(String(150))
    start_date: Mapped[str] = mapped_column(String(32))
    end_date: Mapped[str] = mapped_column(String(32))
    milestones_total: Mapped[int] = mapped_column(Integer, default=5)
    milestones_completed: Mapped[int] = mapped_column(Integer, default=3)
    progress_pct: Mapped[float] = mapped_column(Float, default=60.0)
    allocated_budget_cr: Mapped[float] = mapped_column(Float, default=5.0)
    expenditure_cr: Mapped[float] = mapped_column(Float, default=3.2)
    beneficiaries_reached: Mapped[int] = mapped_column(Integer, default=24000)
    pilot_status: Mapped[str] = mapped_column(String(64), default="ACTIVE", index=True)
    key_findings: Mapped[str] = mapped_column(Text)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)


class InnovationSourceModel(Base):
    """Official government portals and publications documenting innovations."""
    __tablename__ = "innovation_sources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    source_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    source_title: Mapped[str] = mapped_column(String(255))
    publisher: Mapped[str] = mapped_column(String(150))
    state_code: Mapped[str] = mapped_column(String(8), index=True)
    source_type: Mapped[str] = mapped_column(String(64), index=True)
    source_url: Mapped[str] = mapped_column(String(255))
    publication_date: Mapped[str] = mapped_column(String(32))
    retrieval_date: Mapped[str] = mapped_column(String(32))
    verification_status: Mapped[str] = mapped_column(String(64), default="Verified")
    related_innovation_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    source_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)


class InnovationEvidenceModel(Base):
    """Independent evaluations, outcome audits, and survey evidence."""
    __tablename__ = "innovation_evidence"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    evidence_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    innovation_id: Mapped[str] = mapped_column(String(64), index=True)
    evidence_type: Mapped[str] = mapped_column(String(64), index=True)
    source_reference: Mapped[str] = mapped_column(String(255))
    outcome_evidence: Mapped[str] = mapped_column(Text)
    evaluation_methodology: Mapped[str] = mapped_column(Text)
    verification_status: Mapped[str] = mapped_column(String(64), default="Evidence Reviewed", index=True)
    reviewer_name: Mapped[str] = mapped_column(String(100))
    review_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    verification_date: Mapped[str] = mapped_column(String(32), default="2025-01-10")


class InnovationStatusHistoryModel(Base):
    """Audit trail of status transitions throughout the evaluation pipeline."""
    __tablename__ = "innovation_status_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    innovation_id: Mapped[str] = mapped_column(String(64), index=True)
    previous_status: Mapped[str] = mapped_column(String(64))
    new_status: Mapped[str] = mapped_column(String(64))
    changed_by: Mapped[str] = mapped_column(String(100))
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    changed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
