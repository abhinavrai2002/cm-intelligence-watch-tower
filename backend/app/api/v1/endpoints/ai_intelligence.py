"""
Phase 13: AI Intelligence Layer FastAPI Endpoints
Routes for Assistant Chat, Conversation Management, Executive Insights,
Recommendations, Meeting Preparation, Document Intelligence, Risk Analysis,
Root Cause Exploration, and Administrative Usage Monitoring.
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query, UploadFile, File, Form, Depends

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.ai_intelligence import (
    AIConversationItem,
    AIConversationDetailItem,
    AIConversationCreateRequest,
    AIConversationUpdateRequest,
    AIChatRequest,
    AIChatResponse,
    AIInsightItem,
    AIInsightReviewRequest,
    AIRecommendationItem,
    AIRecommendationReviewRequest,
    AIMeetingBriefingItem,
    AIMeetingBriefingGenerateRequest,
    DocumentAnalysisItem,
    DocumentAskRequest,
    DocumentAskResponse,
    AIRiskAnalysisRequest,
    AIRiskAnalysisResponse,
    AIRootCauseRequest,
    AIRootCauseResponse,
    AIProviderConfigItem,
    AIProviderConfigUpdateRequest,
    AIUsageSummaryResponse,
    AIAdminStatusResponse,
    AIPageContextSummaryRequest,
    AIPageContextSummaryResponse,
    AIActionConfirmRequest,
    AIActionConfirmResponse,
    AIFeedbackCreateRequest,
    AIFeedbackItem,
)
from app.services.ai_intelligence_service import ai_intelligence_service

router = APIRouter(prefix="/ai", tags=["AI Intelligence Layer"])


def _metadata(processing_time_ms: float = 2.0) -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(),
        processing_time_ms=processing_time_ms,
        data_source="CM Intelligence Watchtower AI Reasoning Engine (Grounded in Cross-Module Telemetry)",
        is_demo_data=False,
    )


# =============================================================================
# 1. ASSISTANT & CONVERSATIONS
# =============================================================================

@router.post("/chat", response_model=ApiResponse[AIChatResponse])
async def ai_chat(req: AIChatRequest):
    """Executes state-grounded AI conversational reasoning with citations and tool execution."""
    res = await ai_intelligence_service.chat(req)
    return ApiResponse(data=res, metadata=_metadata(processing_time_ms=float(res.latency_ms)))


@router.get("/conversations", response_model=ApiResponse[List[AIConversationItem]])
def list_conversations(user_id: str = "admin-cm-office"):
    """Lists executive conversations with unread indicators and update timestamps."""
    convs = ai_intelligence_service.list_conversations(user_id)
    return ApiResponse(data=convs, metadata=_metadata())


@router.post("/conversations", response_model=ApiResponse[AIConversationItem])
def create_conversation(req: AIConversationCreateRequest):
    """Initializes a new executive query conversation session."""
    conv = ai_intelligence_service.create_conversation(req)
    return ApiResponse(data=conv, metadata=_metadata())


@router.get("/conversations/{conversation_id}", response_model=ApiResponse[AIConversationDetailItem])
def get_conversation_detail(conversation_id: str):
    """Retrieves full conversation history with source citations and tool execution traces."""
    conv = ai_intelligence_service.get_conversation(conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation session not found")
    return ApiResponse(data=conv, metadata=_metadata())


@router.put("/conversations/{conversation_id}", response_model=ApiResponse[AIConversationItem])
def update_conversation(conversation_id: str, req: AIConversationUpdateRequest):
    """Renames, pins, or archives a conversation session."""
    conv = ai_intelligence_service.update_conversation(conversation_id, req)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation session not found")
    return ApiResponse(data=conv, metadata=_metadata())


@router.delete("/conversations/{conversation_id}", response_model=ApiResponse[Dict[str, bool]])
def delete_conversation(conversation_id: str):
    """Permanently purges a conversation session."""
    ok = ai_intelligence_service.delete_conversation(conversation_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Conversation session not found")
    return ApiResponse(data={"success": True}, metadata=_metadata())


@router.post("/chat/context-summary", response_model=ApiResponse[AIPageContextSummaryResponse])
def get_page_context_summary(req: AIPageContextSummaryRequest):
    """Provides active page route context, summary badge, and tailored bilingual prompt chips."""
    res = ai_intelligence_service.get_page_context_summary(req)
    return ApiResponse(data=res, metadata=_metadata())


@router.post("/actions/confirm", response_model=ApiResponse[AIActionConfirmResponse])
def confirm_ai_action(req: AIActionConfirmRequest):
    """Confirms or cancels consequential action proposals (directives, reports, alerts)."""
    res = ai_intelligence_service.confirm_action(req)
    return ApiResponse(data=res, metadata=_metadata())


@router.post("/feedback", response_model=ApiResponse[AIFeedbackItem])
def submit_ai_feedback(req: AIFeedbackCreateRequest):
    """Submits user rating and quality feedback on an AI response."""
    res = ai_intelligence_service.record_feedback(req)
    return ApiResponse(data=res, metadata=_metadata())


# =============================================================================
# 2. EXECUTIVE INSIGHTS
# =============================================================================

@router.get("/insights", response_model=ApiResponse[List[AIInsightItem]])
def list_ai_insights(
    category: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    review_status: Optional[str] = Query(None),
):
    """Lists cross-module AI insights with severity, confidence, and review status."""
    insights = ai_intelligence_service.list_insights(category, severity, review_status)
    return ApiResponse(data=insights, metadata=_metadata())


@router.post("/insights/generate", response_model=ApiResponse[List[AIInsightItem]])
def generate_ai_insights():
    """Triggers autonomous cross-module correlation scan to surface new governance insights."""
    insights = ai_intelligence_service.generate_insights()
    return ApiResponse(data=insights, metadata=_metadata())


@router.get("/insights/{insight_id}", response_model=ApiResponse[AIInsightItem])
def get_ai_insight(insight_id: str):
    """Retrieves detailed insight breakdown with supporting metrics and records."""
    insights = [i for i in ai_intelligence_service.list_insights() if i.insight_id == insight_id]
    if not insights:
        raise HTTPException(status_code=404, detail="Insight not found")
    return ApiResponse(data=insights[0], metadata=_metadata())


@router.post("/insights/{insight_id}/review", response_model=ApiResponse[AIInsightItem])
def review_ai_insight(insight_id: str, req: AIInsightReviewRequest):
    """Records human review status (Acknowledged, Action Taken, Dismissed) for an insight."""
    ins = ai_intelligence_service.review_insight(insight_id, req)
    if not ins:
        raise HTTPException(status_code=404, detail="Insight not found")
    return ApiResponse(data=ins, metadata=_metadata())


# =============================================================================
# 3. AI RECOMMENDATIONS
# =============================================================================

@router.get("/recommendations", response_model=ApiResponse[List[AIRecommendationItem]])
def list_ai_recommendations(review_status: Optional[str] = Query(None)):
    """Lists actionable policy and administrative recommendations."""
    recs = ai_intelligence_service.list_recommendations(review_status)
    return ApiResponse(data=recs, metadata=_metadata())


@router.post("/recommendations/{recommendation_id}/review", response_model=ApiResponse[AIRecommendationItem])
def review_ai_recommendation(recommendation_id: str, req: AIRecommendationReviewRequest):
    """Updates review status of an executive recommendation."""
    rec = ai_intelligence_service.review_recommendation(recommendation_id, req)
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")
    return ApiResponse(data=rec, metadata=_metadata())


# =============================================================================
# 4. MEETING PREPARATION
# =============================================================================

@router.get("/meeting-preparation", response_model=ApiResponse[List[AIMeetingBriefingItem]])
def list_meeting_briefings():
    """Lists pre-compiled executive meeting preparation briefings."""
    briefings = ai_intelligence_service.list_meeting_briefings()
    return ApiResponse(data=briefings, metadata=_metadata())


@router.post("/meeting-preparation/generate", response_model=ApiResponse[AIMeetingBriefingItem])
def generate_meeting_briefing(req: AIMeetingBriefingGenerateRequest):
    """Synthesizes structured meeting briefing with questions for officials and follow-up items."""
    briefing = ai_intelligence_service.generate_meeting_briefing(req)
    return ApiResponse(data=briefing, metadata=_metadata())


@router.get("/meeting-preparation/{briefing_id}", response_model=ApiResponse[AIMeetingBriefingItem])
def get_meeting_briefing(briefing_id: str):
    """Retrieves full briefing dossier by ID."""
    briefing = ai_intelligence_service.get_meeting_briefing(briefing_id)
    if not briefing:
        raise HTTPException(status_code=404, detail="Briefing not found")
    return ApiResponse(data=briefing, metadata=_metadata())


# =============================================================================
# 5. DOCUMENT INTELLIGENCE
# =============================================================================

@router.get("/documents", response_model=ApiResponse[List[DocumentAnalysisItem]])
def list_documents():
    """Lists indexed government orders, policy circulars, and meeting minutes."""
    docs = ai_intelligence_service.list_documents()
    return ApiResponse(data=docs, metadata=_metadata())


@router.post("/documents/upload", response_model=ApiResponse[DocumentAnalysisItem])
def upload_document(
    filename: str = Form(...),
    file_type: str = Form("PDF"),
    category: str = Form("GOVERNMENT_ORDER"),
    department_code: Optional[str] = Form(None),
    extracted_text: Optional[str] = Form(None),
):
    """Uploads and indexes administrative document for entity extraction and semantic Q&A."""
    doc = ai_intelligence_service.upload_document(
        filename=filename,
        file_type=file_type,
        file_size_bytes=len(extracted_text.encode('utf-8')) if extracted_text else 256000,
        category=category,
        department_code=department_code,
        extracted_text=extracted_text,
    )
    return ApiResponse(data=doc, metadata=_metadata())


@router.get("/documents/{document_id}", response_model=ApiResponse[DocumentAnalysisItem])
def get_document(document_id: str):
    """Retrieves document executive summary, extracted entities, and action items."""
    doc = ai_intelligence_service.get_document(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return ApiResponse(data=doc, metadata=_metadata())


@router.post("/documents/{document_id}/ask", response_model=ApiResponse[DocumentAskResponse])
def ask_document(document_id: str, req: DocumentAskRequest):
    """Executes grounded question answering with page-level citations over an uploaded document."""
    res = ai_intelligence_service.ask_document(document_id, req.question)
    return ApiResponse(data=res, metadata=_metadata())


@router.delete("/documents/{document_id}", response_model=ApiResponse[Dict[str, bool]])
def delete_document(document_id: str):
    """Removes a document from the index."""
    ok = ai_intelligence_service.delete_document(document_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Document not found")
    return ApiResponse(data={"success": True}, metadata=_metadata())


# =============================================================================
# 6. RISK ANALYSIS & ROOT CAUSE EXPLORATION
# =============================================================================

@router.post("/risk-analysis", response_model=ApiResponse[AIRiskAnalysisResponse])
def analyze_risk(req: AIRiskAnalysisRequest):
    """Identifies emerging governance risks, delayed commitments, and fiscal divergence signals."""
    res = ai_intelligence_service.analyze_risk(req)
    return ApiResponse(data=res, metadata=_metadata())


@router.post("/root-cause-exploration", response_model=ApiResponse[AIRootCauseResponse])
def explore_root_cause(req: AIRootCauseRequest):
    """Explores contributing factors and observable facts for project delays and performance gaps."""
    res = ai_intelligence_service.explore_root_cause(req)
    return ApiResponse(data=res, metadata=_metadata())


# =============================================================================
# 7. AI ADMINISTRATION & USAGE MONITORING
# =============================================================================

@router.get("/admin/status", response_model=ApiResponse[AIAdminStatusResponse])
def get_ai_status():
    """Reports operational status of the AI Intelligence layer, active provider, and fallback state."""
    res = ai_intelligence_service.get_status()
    return ApiResponse(data=res, metadata=_metadata())


@router.get("/admin/usage", response_model=ApiResponse[AIUsageSummaryResponse])
def get_ai_usage():
    """Provides administrator audit telemetry: request volume, token usage, and latency."""
    res = ai_intelligence_service.get_usage()
    return ApiResponse(data=res, metadata=_metadata())


@router.get("/admin/configuration", response_model=ApiResponse[List[AIProviderConfigItem]])
def list_ai_configurations():
    """Lists all configured model providers, endpoints, and operational parameters."""
    res = ai_intelligence_service.list_configurations()
    return ApiResponse(data=res, metadata=_metadata())


@router.put("/admin/configuration/{provider_id}", response_model=ApiResponse[AIProviderConfigItem])
def update_ai_configuration(provider_id: str, req: AIProviderConfigUpdateRequest):
    """Updates operational parameters or primary model selection for a provider."""
    res = ai_intelligence_service.update_configuration(provider_id, req)
    if not res:
        raise HTTPException(status_code=404, detail="Provider configuration not found")
    return ApiResponse(data=res, metadata=_metadata())
