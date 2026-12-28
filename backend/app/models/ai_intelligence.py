"""
Phase 13: AI Intelligence Layer Database Models
SQLAlchemy 2.0 models for conversational governance assistant, cross-module context,
executive insights, document intelligence, meeting prep, and audit.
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
)
from sqlalchemy.orm import relationship
from app.db.base import Base


class AIConversationModel(Base):
    __tablename__ = "ai_conversations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    conversation_id = Column(String(64), unique=True, nullable=False, index=True)
    user_id = Column(String(64), nullable=False, default="admin-cm-office", index=True)
    title = Column(String(255), nullable=False, default="New Executive Query")
    language_preference = Column(String(20), nullable=False, default="HINDI_ENGLISH")
    is_pinned = Column(Boolean, nullable=False, default=False)
    is_archived = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    messages = relationship("AIMessageModel", back_populates="conversation", cascade="all, delete-orphan", order_by="AIMessageModel.created_at")

    __table_args__ = (
        Index("idx_ai_conv_user_updated", "user_id", "updated_at"),
    )


class AIMessageModel(Base):
    __tablename__ = "ai_messages"

    id = Column(Integer, primary_key=True, autoincrement=True)
    message_id = Column(String(64), unique=True, nullable=False, index=True)
    conversation_id = Column(String(64), ForeignKey("ai_conversations.conversation_id", ondelete="CASCADE"), nullable=False, index=True)
    role = Column(String(20), nullable=False)  # user, assistant, system, tool
    content = Column(Text, nullable=False)
    tokens_used = Column(Integer, nullable=False, default=0)
    model_used = Column(String(64), nullable=False, default="governance-core-v1")
    provider_used = Column(String(64), nullable=False, default="local-governance-engine")
    sources_json = Column(Text, nullable=True)  # List of {module, record_id, title, url, verification_status}
    tools_executed_json = Column(Text, nullable=True)  # List of tools invoked
    is_error = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    conversation = relationship("AIConversationModel", back_populates="messages")

    __table_args__ = (
        Index("idx_ai_msg_conv_created", "conversation_id", "created_at"),
    )


class AIProviderConfigurationModel(Base):
    __tablename__ = "ai_provider_configurations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    provider_id = Column(String(64), unique=True, nullable=False, index=True)
    provider_name = Column(String(100), nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)
    is_primary = Column(Boolean, nullable=False, default=False)
    endpoint_url = Column(String(255), nullable=True)
    model_name = Column(String(100), nullable=False)
    max_tokens = Column(Integer, nullable=False, default=4096)
    temperature = Column(Float, nullable=False, default=0.2)
    timeout_seconds = Column(Integer, nullable=False, default=30)
    context_window_size = Column(Integer, nullable=False, default=16384)
    rate_limit_rpm = Column(Integer, nullable=False, default=60)
    has_api_key_configured = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))


class AIUsageRecordModel(Base):
    __tablename__ = "ai_usage_records"

    id = Column(Integer, primary_key=True, autoincrement=True)
    request_id = Column(String(64), unique=True, nullable=False, index=True)
    user_id = Column(String(64), nullable=False, default="admin", index=True)
    feature = Column(String(64), nullable=False)  # CHAT, INSIGHTS, MEETING_PREP, DOCUMENT_INTELLIGENCE, ROOT_CAUSE, RISK_ANALYSIS
    provider = Column(String(64), nullable=False)
    model = Column(String(64), nullable=False)
    prompt_tokens = Column(Integer, nullable=False, default=0)
    completion_tokens = Column(Integer, nullable=False, default=0)
    total_tokens = Column(Integer, nullable=False, default=0)
    duration_ms = Column(Integer, nullable=False, default=0)
    status = Column(String(20), nullable=False, default="SUCCESS")  # SUCCESS, FAILED, FALLBACK_USED
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        Index("idx_ai_usage_feature_created", "feature", "created_at"),
    )


class AIInsightModel(Base):
    __tablename__ = "ai_insights"

    id = Column(Integer, primary_key=True, autoincrement=True)
    insight_id = Column(String(64), unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=False)
    category = Column(String(64), nullable=False)  # BOTTLENECK, DELAYED_COMMITMENT, DISTRICT_GAP, FINANCIAL_UNDERUTILIZATION, GRIEVANCE_SURGE, EMERGENCY_GAP, POLICY_OPPORTUNITY
    severity = Column(String(20), nullable=False, default="MEDIUM")  # CRITICAL, HIGH, MEDIUM, LOW
    description = Column(Text, nullable=False)
    supporting_records_json = Column(Text, nullable=True)
    supporting_metrics_json = Column(Text, nullable=True)
    source_references = Column(Text, nullable=False)
    suggested_next_steps = Column(Text, nullable=False)
    confidence_score = Column(Float, nullable=False, default=0.88)
    review_status = Column(String(20), nullable=False, default="NEW")  # NEW, UNDER_REVIEW, ACKNOWLEDGED, ACTION_TAKEN, DISMISSED
    reviewer_notes = Column(Text, nullable=True)
    reviewed_by = Column(String(100), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        Index("idx_ai_insight_cat_sev", "category", "severity"),
    )


class AIRecommendationModel(Base):
    __tablename__ = "ai_recommendations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    recommendation_id = Column(String(64), unique=True, nullable=False, index=True)
    category = Column(String(64), nullable=False)
    description = Column(Text, nullable=False)
    proposed_action = Column(Text, nullable=False)
    relevant_department_code = Column(String(64), nullable=True)
    relevant_district_code = Column(String(64), nullable=True)
    priority = Column(String(20), nullable=False, default="HIGH")  # URGENT, HIGH, MEDIUM, ROUTINE
    supporting_evidence = Column(Text, nullable=False)
    review_status = Column(String(20), nullable=False, default="NEW")  # NEW, UNDER_REVIEW, APPROVED, DISMISSED
    reviewer_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class AIMeetingBriefingModel(Base):
    __tablename__ = "ai_meeting_briefings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    briefing_id = Column(String(64), unique=True, nullable=False, index=True)
    meeting_type = Column(String(100), nullable=False)  # Cabinet Review, Chief Secretary Weekly, District Collectors Conference
    title = Column(String(255), nullable=False)
    reporting_period = Column(String(100), nullable=False)
    departments_json = Column(Text, nullable=True)
    districts_json = Column(Text, nullable=True)
    executive_summary = Column(Text, nullable=False)
    key_achievements_json = Column(Text, nullable=True)
    critical_concerns_json = Column(Text, nullable=True)
    questions_for_officials_json = Column(Text, nullable=True)
    follow_up_actions_json = Column(Text, nullable=True)
    supporting_records_json = Column(Text, nullable=True)
    generated_by = Column(String(100), nullable=False, default="AI Decision Support Engine")
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class DocumentAnalysisModel(Base):
    __tablename__ = "ai_document_analyses"

    id = Column(Integer, primary_key=True, autoincrement=True)
    document_id = Column(String(64), unique=True, nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    file_type = Column(String(20), nullable=False)  # PDF, DOCX, TXT, CSV, XLSX
    file_size_bytes = Column(Integer, nullable=False)
    document_category = Column(String(100), nullable=False)  # GOVERNMENT_ORDER, POLICY_CIRCULAR, MINUTES_OF_MEETING, DEPARTMENTAL_REPORT, BUDGET_MEMO, CAG_AUDIT
    department_code = Column(String(64), nullable=True)
    processing_status = Column(String(20), nullable=False, default="PENDING")  # PENDING, PROCESSING, COMPLETED, FAILED
    extracted_text = Column(Text, nullable=True)
    executive_summary = Column(Text, nullable=True)
    key_findings_json = Column(Text, nullable=True)
    important_dates_json = Column(Text, nullable=True)
    action_items_json = Column(Text, nullable=True)
    entities_json = Column(Text, nullable=True)  # Extracted departments, districts, schemes, amounts
    risks_json = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)
    uploaded_by = Column(String(100), nullable=False, default="Administrative Officer")
    uploaded_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    processed_at = Column(DateTime(timezone=True), nullable=True)

    extractions = relationship("DocumentExtractionModel", back_populates="document", cascade="all, delete-orphan")


class DocumentExtractionModel(Base):
    __tablename__ = "ai_document_extractions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    extraction_id = Column(String(64), unique=True, nullable=False, index=True)
    document_id = Column(String(64), ForeignKey("ai_document_analyses.document_id", ondelete="CASCADE"), nullable=False, index=True)
    entity_type = Column(String(64), nullable=False)  # DEPARTMENT, DISTRICT, SCHEME, BUDGET_AMOUNT, DEADLINE, COMMITMENT, RISK
    entity_value = Column(String(255), nullable=False)
    page_or_section = Column(String(64), nullable=True)
    context_snippet = Column(Text, nullable=False)
    confidence = Column(Float, nullable=False, default=0.90)
    verification_status = Column(String(20), nullable=False, default="UNVERIFIED")  # UNVERIFIED, VERIFIED, FLAGGED
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    document = relationship("DocumentAnalysisModel", back_populates="extractions")


class AIRequestAuditModel(Base):
    __tablename__ = "ai_request_audits"

    id = Column(Integer, primary_key=True, autoincrement=True)
    audit_id = Column(String(64), unique=True, nullable=False, index=True)
    user_id = Column(String(64), nullable=False, default="admin", index=True)
    action = Column(String(64), nullable=False)
    endpoint = Column(String(255), nullable=False)
    ip_address = Column(String(64), nullable=True)
    safety_check_passed = Column(Boolean, nullable=False, default=True)
    prompt_injection_flagged = Column(Boolean, nullable=False, default=False)
    pii_sanitized = Column(Boolean, nullable=False, default=False)
    details_json = Column(Text, nullable=True)
    timestamp = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        Index("idx_ai_audit_user_time", "user_id", "timestamp"),
    )


class AIContextReferenceModel(Base):
    __tablename__ = "ai_context_references"

    id = Column(Integer, primary_key=True, autoincrement=True)
    reference_id = Column(String(64), unique=True, nullable=False, index=True)
    message_id = Column(String(64), nullable=False, index=True)
    module_name = Column(String(100), nullable=False)
    record_id = Column(String(64), nullable=False)
    record_title = Column(String(255), nullable=False)
    url = Column(String(255), nullable=True)
    verification_status = Column(String(50), nullable=False, default="VERIFIED_OFFICIAL")
    reporting_period = Column(String(50), nullable=True)
    snippet = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class AIFeedbackModel(Base):
    __tablename__ = "ai_feedback"

    id = Column(Integer, primary_key=True, autoincrement=True)
    feedback_id = Column(String(64), unique=True, nullable=False, index=True)
    message_id = Column(String(64), nullable=False, index=True)
    conversation_id = Column(String(64), nullable=False, index=True)
    user_id = Column(String(64), nullable=False, default="admin-cm-office", index=True)
    rating = Column(String(20), nullable=False)  # THUMBS_UP, THUMBS_DOWN, 1..5
    feedback_text = Column(Text, nullable=True)
    is_accurate = Column(Boolean, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class AIActionProposalModel(Base):
    __tablename__ = "ai_action_proposals"

    id = Column(Integer, primary_key=True, autoincrement=True)
    proposal_id = Column(String(64), unique=True, nullable=False, index=True)
    conversation_id = Column(String(64), nullable=False, index=True)
    message_id = Column(String(64), nullable=True, index=True)
    action_type = Column(String(64), nullable=False)  # NAVIGATE, OPEN_RECORD, CREATE_DIRECTIVE, DRAFT_REPORT, APPLY_FILTER, ESCALATE
    target_module = Column(String(64), nullable=False)
    parameters_json = Column(Text, nullable=False, default="{}")
    explanation = Column(Text, nullable=False)
    status = Column(String(30), nullable=False, default="PENDING")  # PENDING, CONFIRMED, EXECUTED, REJECTED, CANCELLED
    requires_confirmation = Column(Boolean, nullable=False, default=True)
    user_id = Column(String(64), nullable=False, default="admin-cm-office")
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    executed_at = Column(DateTime(timezone=True), nullable=True)

