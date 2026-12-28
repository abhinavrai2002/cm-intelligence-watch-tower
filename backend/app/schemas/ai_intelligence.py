"""
Phase 13: AI Intelligence Layer Pydantic Schemas
Strict typing for chat, context retrieval, tool execution, insights,
meeting briefings, document intelligence, and administrative usage monitoring.
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


# Source reference
class AISourceReferenceItem(BaseModel):
    module: str
    record_id: str
    title: str
    url: Optional[str] = None
    verification_status: Optional[str] = "VERIFIED_OFFICIAL"
    reporting_period: Optional[str] = None
    snippet: Optional[str] = None


# Messages & Chat
class AIMessageItem(BaseModel):
    message_id: str
    conversation_id: str
    role: str  # user, assistant, system, tool
    content: str
    tokens_used: int = 0
    model_used: str = "governance-core-v1"
    provider_used: str = "local-governance-engine"
    sources: List[AISourceReferenceItem] = []
    tools_executed: List[str] = []
    is_error: bool = False
    created_at: datetime


class AIConversationItem(BaseModel):
    conversation_id: str
    user_id: str
    title: str
    language_preference: str = "HINDI_ENGLISH"
    is_pinned: bool = False
    is_archived: bool = False
    created_at: datetime
    updated_at: datetime
    messages_count: int = 0
    latest_message: Optional[str] = None


class AIConversationDetailItem(AIConversationItem):
    messages: List[AIMessageItem] = []


class AIConversationCreateRequest(BaseModel):
    title: Optional[str] = "New Executive Query"
    language_preference: Optional[str] = "HINDI_ENGLISH"


class AIConversationUpdateRequest(BaseModel):
    title: Optional[str] = None
    is_pinned: Optional[bool] = None
    is_archived: Optional[bool] = None
    language_preference: Optional[str] = None


class AIPageContext(BaseModel):
    route: str = "/"
    title: Optional[str] = None
    selected_district: Optional[str] = None
    selected_department: Optional[str] = None
    selected_record_id: Optional[str] = None
    current_filters: Optional[Dict[str, Any]] = None
    reporting_period: Optional[str] = None
    fiscal_year: Optional[str] = None
    user_role: Optional[str] = "ADMIN"


class AIActionProposalItem(BaseModel):
    proposal_id: str
    action_type: str  # NAVIGATE, OPEN_RECORD, CREATE_DIRECTIVE, DRAFT_REPORT, APPLY_FILTER, ESCALATE
    target_module: str
    parameters: Dict[str, Any] = {}
    explanation: str
    status: str = "PENDING"
    requires_confirmation: bool = True


class AIReportDraftItem(BaseModel):
    report_type: str
    title: str
    executive_summary: str
    key_indicators: List[Dict[str, Any]] = []
    major_developments: List[str] = []
    risks: List[str] = []
    recommendations: List[str] = []
    reporting_period: Optional[str] = None
    sources: List[str] = []


class AIActionConfirmRequest(BaseModel):
    proposal_id: str
    confirmed: bool = True
    user_id: str = "admin-cm-office"
    modified_parameters: Optional[Dict[str, Any]] = None


class AIActionConfirmResponse(BaseModel):
    proposal_id: str
    status: str  # EXECUTED, CANCELLED, REJECTED
    executed_action: str
    message: str
    result_data: Optional[Dict[str, Any]] = None


class AIFeedbackCreateRequest(BaseModel):
    message_id: str
    conversation_id: str
    rating: str  # THUMBS_UP, THUMBS_DOWN, 1..5
    feedback_text: Optional[str] = None
    is_accurate: Optional[bool] = None


class AIFeedbackItem(BaseModel):
    feedback_id: str
    message_id: str
    conversation_id: str
    rating: str
    feedback_text: Optional[str] = None
    is_accurate: Optional[bool] = None
    created_at: datetime


class AIPageContextSummaryRequest(BaseModel):
    route: str = "/"
    selected_district: Optional[str] = None
    selected_department: Optional[str] = None
    user_id: Optional[str] = "admin-cm-office"


class AIPageContextSummaryResponse(BaseModel):
    route: str
    context_title: str
    context_badge: str
    executive_summary: str
    suggested_prompts: List[str] = []
    relevant_kpis: Dict[str, Any] = {}


class AIChatRequest(BaseModel):
    conversation_id: Optional[str] = None
    message: str
    language_preference: Optional[str] = "HINDI_ENGLISH"  # HINDI, ENGLISH, HINGLISH
    context_filters: Optional[Dict[str, Any]] = None
    page_context: Optional[AIPageContext] = None
    stream: Optional[bool] = False


class AIChatResponse(BaseModel):
    conversation_id: str
    message_id: str
    role: str = "assistant"
    content: str
    sources: List[AISourceReferenceItem] = []
    tools_executed: List[str] = []
    tokens_used: int = 0
    provider: str = "local-governance-engine"
    model: str = "governance-core-v1"
    latency_ms: int = 0
    suggested_followups: List[str] = []
    context_badge: Optional[str] = None
    action_proposal: Optional[AIActionProposalItem] = None
    report_draft: Optional[AIReportDraftItem] = None


# Insights & Risks
class AIInsightItem(BaseModel):
    insight_id: str
    title: str
    category: str
    severity: str
    description: str
    supporting_records: List[Dict[str, Any]] = []
    supporting_metrics: Dict[str, Any] = {}
    source_references: str
    suggested_next_steps: str
    confidence_score: float = 0.88
    review_status: str = "NEW"
    reviewer_notes: Optional[str] = None
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime


class AIInsightReviewRequest(BaseModel):
    review_status: str  # NEW, UNDER_REVIEW, ACKNOWLEDGED, ACTION_TAKEN, DISMISSED
    reviewer_notes: Optional[str] = None
    reviewed_by: Optional[str] = "Principal Secretary"


class AIRecommendationItem(BaseModel):
    recommendation_id: str
    category: str
    description: str
    proposed_action: str
    relevant_department_code: Optional[str] = None
    relevant_district_code: Optional[str] = None
    priority: str = "HIGH"
    supporting_evidence: str
    review_status: str = "NEW"
    reviewer_notes: Optional[str] = None
    created_at: datetime


class AIRecommendationReviewRequest(BaseModel):
    review_status: str  # NEW, UNDER_REVIEW, APPROVED, DISMISSED
    reviewer_notes: Optional[str] = None


# Meeting Preparation
class AIMeetingBriefingItem(BaseModel):
    briefing_id: str
    meeting_type: str
    title: str
    reporting_period: str
    departments: List[str] = []
    districts: List[str] = []
    executive_summary: str
    key_achievements: List[str] = []
    critical_concerns: List[str] = []
    questions_for_officials: List[str] = []
    follow_up_actions: List[str] = []
    supporting_records: List[Dict[str, Any]] = []
    generated_by: str = "AI Decision Support Engine"
    created_at: datetime


class AIMeetingBriefingGenerateRequest(BaseModel):
    meeting_type: str  # Cabinet Review, Chief Secretary Weekly, District Collectors Conference
    title: str
    reporting_period: Optional[str] = "Current Quarter (Q3 2026-27)"
    department_codes: Optional[List[str]] = None
    district_codes: Optional[List[str]] = None
    priority_topics: Optional[List[str]] = None


# Document Intelligence
class DocumentExtractionItem(BaseModel):
    extraction_id: str
    document_id: str
    entity_type: str  # DEPARTMENT, DISTRICT, SCHEME, BUDGET_AMOUNT, DEADLINE, COMMITMENT, RISK
    entity_value: str
    page_or_section: Optional[str] = None
    context_snippet: str
    confidence: float = 0.90
    verification_status: str = "UNVERIFIED"
    created_at: datetime


class DocumentAnalysisItem(BaseModel):
    document_id: str
    filename: str
    file_type: str
    file_size_bytes: int
    document_category: str
    department_code: Optional[str] = None
    processing_status: str = "PENDING"
    executive_summary: Optional[str] = None
    key_findings: List[str] = []
    important_dates: List[Dict[str, str]] = []
    action_items: List[Dict[str, str]] = []
    entities: List[Dict[str, Any]] = []
    risks: List[str] = []
    error_message: Optional[str] = None
    uploaded_by: str = "Administrative Officer"
    uploaded_at: datetime
    processed_at: Optional[datetime] = None
    extractions: List[DocumentExtractionItem] = []


class DocumentAskRequest(BaseModel):
    question: str


class DocumentAskResponse(BaseModel):
    document_id: str
    question: str
    answer: str
    citations: List[Dict[str, Any]] = []
    confidence: float = 0.90


# Risk & Root Cause
class AIRiskAnalysisRequest(BaseModel):
    scope: str = "STATEWIDE"  # STATEWIDE, DEPARTMENT, DISTRICT, PROJECT
    target_code: Optional[str] = None


class AIRiskAnalysisResponse(BaseModel):
    scope: str
    target_name: str
    risk_level: str  # CRITICAL, HIGH, MODERATE, LOW
    critical_risks_count: int
    risk_signals: List[Dict[str, Any]] = []
    contributing_indicators: List[Dict[str, Any]] = []
    recommended_investigations: List[str] = []
    disclaimer: str
    generated_at: datetime


class AIRootCauseRequest(BaseModel):
    question: str
    domain: Optional[str] = "GOVERNANCE"  # FINANCIAL, PROJECT_DELAY, GRIEVANCE, DISTRICT_GAP
    entity_code: Optional[str] = None


class AIRootCauseResponse(BaseModel):
    question: str
    domain: str
    observable_facts: List[str] = []
    potential_factors: List[Dict[str, Any]] = []
    evidence_citations: List[AISourceReferenceItem] = []
    hypotheses: List[str] = []
    missing_information: List[str] = []
    suggested_interventions: List[str] = []
    disclaimer: str
    generated_at: datetime


# AI Administration & Usage
class AIProviderConfigItem(BaseModel):
    provider_id: str
    provider_name: str
    is_active: bool
    is_primary: bool
    endpoint_url: Optional[str] = None
    model_name: str
    max_tokens: int = 4096
    temperature: float = 0.2
    timeout_seconds: int = 30
    context_window_size: int = 16384
    rate_limit_rpm: int = 60
    has_api_key_configured: bool = False


class AIProviderConfigUpdateRequest(BaseModel):
    is_active: Optional[bool] = None
    is_primary: Optional[bool] = None
    endpoint_url: Optional[str] = None
    model_name: Optional[str] = None
    max_tokens: Optional[int] = None
    temperature: Optional[float] = None
    timeout_seconds: Optional[int] = None
    api_key: Optional[str] = None  # Write-only credential update


class AIUsageRecordItem(BaseModel):
    request_id: str
    user_id: str
    feature: str
    provider: str
    model: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    duration_ms: int
    status: str
    error_message: Optional[str] = None
    created_at: datetime


class AIUsageSummaryResponse(BaseModel):
    total_requests: int
    total_tokens: int
    avg_duration_ms: int
    success_rate_pct: float
    feature_breakdown: Dict[str, int]
    provider_breakdown: Dict[str, int]
    active_providers_count: int


class AIAdminStatusResponse(BaseModel):
    is_ai_enabled: bool = True
    active_provider: str = "local-governance-engine"
    configured_providers: List[str] = []
    total_conversations: int = 0
    total_documents: int = 0
    total_insights: int = 0
    system_health: str = "HEALTHY"
    fallback_mode_active: bool = False
    disclaimer: str
