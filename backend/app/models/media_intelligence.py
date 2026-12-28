from datetime import datetime, date
from typing import Optional
from sqlalchemy import String, Integer, Float, Boolean, DateTime, Date, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class MediaArticleModel(Base):
    """
    Media Article Record (Phase 9).
    Stores ingested/monitored news reports from print, digital, TV, and official media.
    """
    __tablename__ = "media_articles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    article_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    headline: Mapped[str] = mapped_column(String(500), index=True)
    summary: Mapped[str] = mapped_column(Text)
    content: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    # Source metadata
    source_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    source_name: Mapped[str] = mapped_column(String(128), index=True)
    source_type: Mapped[str] = mapped_column(String(64), index=True)  # Newspaper, Digital News, News Agency, TV News, Radio, Government Media, Public News Portal, Other
    source_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    
    # Publication & Ingestion Timestamps
    publication_date: Mapped[date] = mapped_column(Date, index=True)
    publication_time: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    ingestion_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
    language: Mapped[str] = mapped_column(String(32), default="Hindi")
    
    # Classification & Jurisdiction
    news_category: Mapped[str] = mapped_column(String(100), index=True)
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    division: Mapped[str] = mapped_column(String(64), index=True)
    department_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True, index=True)
    department_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    
    # Cross-module Links
    related_public_issue_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    related_announcement_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_grievance_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_project_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    
    # Analytical Attributes (Transparent & Non-invasive)
    sentiment: Mapped[str] = mapped_column(String(32), default="Neutral", index=True)  # Positive, Neutral, Negative, Mixed, Unknown
    severity: Mapped[str] = mapped_column(String(32), default="MODERATE", index=True)  # LOW, MODERATE, HIGH, CRITICAL
    verification_status: Mapped[str] = mapped_column(String(64), default="Unreviewed", index=True)
    # Unreviewed, Under Review, Verified, Partially Verified, Unverified, Contradicted by Evidence, Needs Further Investigation
    
    tags: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    processing_status: Mapped[str] = mapped_column(String(64), default="COMPLETED")  # PENDING, PROCESSING, COMPLETED, FAILED, DUPLICATE
    ingestion_method: Mapped[str] = mapped_column(String(64), default="MANUAL")  # RSS, API, IMPORT, MANUAL
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class MediaSourceModel(Base):
    """
    Configurable Media Source Registry.
    Tracks media channels, RSS/API feeds, collection health, and frequencies.
    """
    __tablename__ = "media_sources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    source_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    source_name: Mapped[str] = mapped_column(String(128), index=True)
    source_url: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    source_type: Mapped[str] = mapped_column(String(64), index=True)
    language: Mapped[str] = mapped_column(String(32), default="Hindi")
    coverage_region: Mapped[str] = mapped_column(String(128), default="Bihar Statewide")
    district_coverage: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="ACTIVE", index=True)  # ACTIVE, INACTIVE, ERROR, PAUSED
    collection_method: Mapped[str] = mapped_column(String(64), default="RSS")
    last_successful_collection: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    last_collection_attempt: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    collection_status: Mapped[str] = mapped_column(String(64), default="HEALTHY")  # HEALTHY, DEGRADED, FAILING, UNCONFIGURED
    articles_collected_count: Mapped[int] = mapped_column(Integer, default=0)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class PublicIssueModel(Base):
    """
    Public Issue Intelligence Master Record.
    Captures verified public issues synthesized from media reports, citizen concerns, and grievances.
    """
    __tablename__ = "public_issues"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    issue_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    issue_title: Mapped[str] = mapped_column(String(255), index=True)
    issue_description: Mapped[str] = mapped_column(Text)
    issue_category: Mapped[str] = mapped_column(String(100), index=True)
    issue_subcategory: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    
    # Geography & Department Accountability
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    division: Mapped[str] = mapped_column(String(64), index=True)
    related_location: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    department_name: Mapped[str] = mapped_column(String(128))
    
    # Lifecycle & Severity
    issue_origin: Mapped[str] = mapped_column(String(64), default="MEDIA_REPORT")
    first_identified_date: Mapped[date] = mapped_column(Date, index=True)
    last_updated_date: Mapped[date] = mapped_column(Date, index=True)
    status: Mapped[str] = mapped_column(String(64), default="Newly Identified", index=True)
    # Newly Identified, Under Review, Verified, Monitoring, Escalating, Response Required, Response in Progress, Resolved, Closed, Archived
    
    severity: Mapped[str] = mapped_column(String(32), default="MODERATE", index=True)  # LOW, MODERATE, HIGH, CRITICAL
    priority_score: Mapped[float] = mapped_column(Float, default=50.0)
    issue_trend: Mapped[str] = mapped_column(String(32), default="STABLE")  # RAPIDLY_ESCALATING, INCREASING, STABLE, DECREASING, DORMANT
    
    # Emerging & Surge Signals
    is_emerging: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    emerging_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    articles_count: Mapped[int] = mapped_column(Integer, default=1)
    unique_sources_count: Mapped[int] = mapped_column(Integer, default=1)
    districts_affected_count: Mapped[int] = mapped_column(Integer, default=1)
    
    # Cross-module relationships
    related_grievance_ids: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    related_announcement_ids: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    related_project_ids: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    # Government Response Status
    response_status: Mapped[str] = mapped_column(String(64), default="RESPONSE_REQUIRED", index=True)
    # NO_RESPONSE_NEEDED, RESPONSE_REQUIRED, UNDER_REVIEW, RESPONDED, ACTION_IN_PROGRESS, RESOLVED
    
    verification_status: Mapped[str] = mapped_column(String(64), default="Under Review", index=True)
    evidence_sources: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    review_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    cluster_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class IssueClusterModel(Base):
    """Synthesized Issue Cluster for Deduplication and Pattern Tracking."""
    __tablename__ = "public_issue_clusters"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    cluster_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    cluster_title: Mapped[str] = mapped_column(String(255), index=True)
    category: Mapped[str] = mapped_column(String(100), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    article_count: Mapped[int] = mapped_column(Integer, default=0)
    sources_count: Mapped[int] = mapped_column(Integer, default=0)
    first_detected_date: Mapped[date] = mapped_column(Date, index=True)
    latest_article_date: Mapped[date] = mapped_column(Date, index=True)
    status: Mapped[str] = mapped_column(String(64), default="MONITORING")
    severity: Mapped[str] = mapped_column(String(32), default="MODERATE")
    similarity_keywords: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    government_response_status: Mapped[str] = mapped_column(String(64), default="PENDING")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class GovernmentResponseModel(Base):
    """Documented Government Response & Remedial Action."""
    __tablename__ = "government_media_responses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    response_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    related_issue_id: Mapped[str] = mapped_column(String(64), index=True)
    related_article_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    department_name: Mapped[str] = mapped_column(String(128))
    response_description: Mapped[str] = mapped_column(Text)
    response_type: Mapped[str] = mapped_column(String(64), default="Official Statement", index=True)
    # Official Statement, Press Release, Administrative Action, Investigation, Field Visit, Service Restoration, Policy Response, Public Communication, Other
    response_date: Mapped[date] = mapped_column(Date, index=True)
    response_source: Mapped[str] = mapped_column(String(128))
    response_url: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    response_status: Mapped[str] = mapped_column(String(64), default="Response Identified", index=True)
    # Response Identified, Under Review, Verified, Linked to Issue, Monitoring, Completed
    action_type: Mapped[str] = mapped_column(String(64), default="COMMUNICATION")
    # COMMUNICATION, ADMINISTRATIVE_ACTION, ENFORCEMENT, POLICY_CHANGE, VERIFIED_RESOLUTION
    evidence: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    verification_status: Mapped[str] = mapped_column(String(64), default="Under Review")
    reviewer: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class ClaimVerificationModel(Base):
    """Claim Evidence Review and Fact Verification Workflow."""
    __tablename__ = "media_claim_verifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    verification_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    article_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    issue_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    claim_text: Mapped[str] = mapped_column(Text)
    claim_source: Mapped[str] = mapped_column(String(128))
    review_status: Mapped[str] = mapped_column(String(64), default="Under Review", index=True)
    # Unreviewed, Under Review, Verified, Partially Verified, Unverified, Contradicted by Evidence, Needs Further Investigation
    evidence_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    evidence_source: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    reviewer_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    review_date: Mapped[date] = mapped_column(Date, index=True)
    review_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    contradictory_points: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class MediaAlertModel(Base):
    """Public Issue and Media Early Warning Alert."""
    __tablename__ = "media_public_alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    alert_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    alert_type: Mapped[str] = mapped_column(String(64), index=True)
    # EMERGING_ISSUE, VOLUME_SURGE, CRITICAL_ISSUE, MULTI_DISTRICT_SPREAD, GRIEVANCE_CORRELATION, UNRESOLVED_RESPONSE, RECURRING_ISSUE, SOURCE_FAILURE, VERIFICATION_REQUIRED
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    related_issue_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    district_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True, index=True)
    district_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    department_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True, index=True)
    department_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    severity: Mapped[str] = mapped_column(String(32), default="HIGH", index=True)  # CRITICAL, HIGH, MEDIUM, LOW
    reason: Mapped[str] = mapped_column(Text)
    alert_timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
    status: Mapped[str] = mapped_column(String(32), default="ACTIVE", index=True)  # ACTIVE, ACKNOWLEDGED, UNDER_REVIEW, IN_PROGRESS, RESOLVED, DISMISSED
    review_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    assigned_role: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class IssueCategoryModel(Base):
    """Configurable Taxonomy Category for Media & Public Issues."""
    __tablename__ = "media_issue_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    category_code: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    category_name: Mapped[str] = mapped_column(String(128), index=True)
    description: Mapped[str] = mapped_column(Text)
    default_severity: Mapped[str] = mapped_column(String(32), default="MODERATE")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class MediaTimelineEventModel(Base):
    """Timeline Audit Events for Public Issue Tracking."""
    __tablename__ = "public_issue_timeline_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    issue_id: Mapped[str] = mapped_column(String(64), index=True)
    event_type: Mapped[str] = mapped_column(String(64))
    # IDENTIFIED, ARTICLE_LINKED, STATUS_CHANGE, ESCALATION, RESPONSE_RECORDED, VERIFICATION_UPDATED, RESOLVED
    from_status: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    to_status: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    action_by: Mapped[str] = mapped_column(String(128))
    remarks: Mapped[str] = mapped_column(Text)
    event_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
