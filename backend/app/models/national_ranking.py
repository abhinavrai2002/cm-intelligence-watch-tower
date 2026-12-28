from datetime import datetime
from typing import Optional, List
from sqlalchemy import String, Integer, Float, DateTime, Boolean, Text, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.session import Base


class NationalIndexModel(Base):
    __tablename__ = "national_indices"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    index_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(200), index=True)
    short_name: Mapped[str] = mapped_column(String(64), index=True)
    category: Mapped[str] = mapped_column(String(100), index=True)
    publisher: Mapped[str] = mapped_column(String(150), index=True)
    assessment_year: Mapped[str] = mapped_column(String(32), index=True)
    publication_date: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    
    # Ranking metrics
    bihar_rank: Mapped[int] = mapped_column(Integer, index=True)
    total_states: Mapped[int] = mapped_column(Integer, default=28)
    bihar_score: Mapped[float] = mapped_column(Float, default=0.0)
    score_scale: Mapped[str] = mapped_column(String(32), default="0-100")
    ranking_direction: Mapped[str] = mapped_column(String(32), default="LOWER_IS_BETTER")
    
    previous_rank: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    previous_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    rank_change: Mapped[int] = mapped_column(Integer, default=0)
    score_change: Mapped[float] = mapped_column(Float, default=0.0)
    trend: Mapped[str] = mapped_column(String(32), default="STABLE")  # IMPROVING, DECLINING, STABLE, NEW
    
    # Status & verification
    assessment_status: Mapped[str] = mapped_column(String(32), default="PUBLISHED")  # PUBLISHED, UPCOMING, HISTORICAL
    verification_status: Mapped[str] = mapped_column(String(32), default="DEMO_DATA")  # VERIFIED, PENDING_VERIFICATION, UNVERIFIED, DEMO_DATA
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    
    # Metadata & context
    data_source: Mapped[str] = mapped_column(String(200), default="National Portal")
    source_url: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    lead_department: Mapped[str] = mapped_column(String(150), default="Planning & Development")
    lead_department_code: Mapped[str] = mapped_column(String(32), default="PANDD")
    
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    performance_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    methodology_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class NationalIndexHistoryModel(Base):
    __tablename__ = "national_index_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    index_id: Mapped[str] = mapped_column(String(64), index=True)
    year: Mapped[str] = mapped_column(String(32), index=True)
    rank: Mapped[int] = mapped_column(Integer)
    total_states: Mapped[int] = mapped_column(Integer, default=28)
    score: Mapped[float] = mapped_column(Float)
    national_average: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    top_state: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    top_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)


class NationalIndexIndicatorModel(Base):
    __tablename__ = "national_index_indicators"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    indicator_code: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    index_id: Mapped[str] = mapped_column(String(64), index=True)
    indicator_name: Mapped[str] = mapped_column(String(200), index=True)
    category: Mapped[str] = mapped_column(String(100), index=True)
    weight_pct: Mapped[float] = mapped_column(Float, default=10.0)
    
    bihar_score: Mapped[float] = mapped_column(Float)
    benchmark_score: Mapped[float] = mapped_column(Float)
    unit: Mapped[str] = mapped_column(String(32), default="%")
    indicator_rank: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    previous_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    trend: Mapped[str] = mapped_column(String(32), default="STABLE")
    performance_status: Mapped[str] = mapped_column(String(32), default="NORMAL")  # STRONG, WEAK, NORMAL
    
    responsible_department: Mapped[str] = mapped_column(String(150))
    department_code: Mapped[str] = mapped_column(String(32))
    potential_intervention: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)


class NationalIndexStateResultModel(Base):
    __tablename__ = "national_index_state_results"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    index_id: Mapped[str] = mapped_column(String(64), index=True)
    state_code: Mapped[str] = mapped_column(String(16), index=True)
    state_name: Mapped[str] = mapped_column(String(100), index=True)
    assessment_year: Mapped[str] = mapped_column(String(32), index=True)
    rank: Mapped[int] = mapped_column(Integer, index=True)
    score: Mapped[float] = mapped_column(Float)
    category_group: Mapped[str] = mapped_column(String(32), default="NON_SPECIAL_CATEGORY")
    is_peer_comparison: Mapped[bool] = mapped_column(Boolean, default=False)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)


class NationalIndexCalendarModel(Base):
    __tablename__ = "national_index_calendar"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    index_id: Mapped[str] = mapped_column(String(64), index=True)
    index_name: Mapped[str] = mapped_column(String(200))
    publisher: Mapped[str] = mapped_column(String(150))
    expected_period: Mapped[str] = mapped_column(String(100))
    expected_date: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    responsible_department: Mapped[str] = mapped_column(String(150))
    preparation_status: Mapped[str] = mapped_column(String(64), default="PREPARATION_UNDERWAY")
    data_collection_status: Mapped[str] = mapped_column(String(64), default="IN_PROGRESS")
    last_assessment_year: Mapped[str] = mapped_column(String(32))
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_estimated_date: Mapped[bool] = mapped_column(Boolean, default=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)


class NationalIndexInsightModel(Base):
    __tablename__ = "national_index_insights"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    insight_code: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    insight_type: Mapped[str] = mapped_column(String(64), index=True)  # OPPORTUNITY, WARNING, CRITICAL, INFO
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text)
    severity: Mapped[str] = mapped_column(String(32), default="MEDIUM")  # CRITICAL, HIGH, MEDIUM, LOW
    related_index_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_index_name: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    related_department: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    action_label: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    action_route: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    is_rules_based: Mapped[bool] = mapped_column(Boolean, default=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    generated_date: Mapped[str] = mapped_column(String(32))
