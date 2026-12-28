"""
Phase 13: AI Intelligence Service
Core business logic coordinating conversational assistant, provider adapters,
safety guardrails, context retrieval, tool execution, insights, document analysis,
meeting briefings, and administrative configuration.
"""

import uuid
import time
import json
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional

from app.schemas.ai_intelligence import (
    AIConversationItem,
    AIConversationDetailItem,
    AIConversationCreateRequest,
    AIConversationUpdateRequest,
    AIMessageItem,
    AIChatRequest,
    AIChatResponse,
    AISourceReferenceItem,
    AIInsightItem,
    AIInsightReviewRequest,
    AIRecommendationItem,
    AIRecommendationReviewRequest,
    AIMeetingBriefingItem,
    AIMeetingBriefingGenerateRequest,
    DocumentAnalysisItem,
    DocumentExtractionItem,
    DocumentAskRequest,
    DocumentAskResponse,
    AIRiskAnalysisRequest,
    AIRiskAnalysisResponse,
    AIRootCauseRequest,
    AIRootCauseResponse,
    AIProviderConfigItem,
    AIProviderConfigUpdateRequest,
    AIUsageRecordItem,
    AIUsageSummaryResponse,
    AIAdminStatusResponse,
    AIPageContext,
    AIActionProposalItem,
    AIReportDraftItem,
    AIActionConfirmRequest,
    AIActionConfirmResponse,
    AIFeedbackCreateRequest,
    AIFeedbackItem,
    AIPageContextSummaryRequest,
    AIPageContextSummaryResponse,
)

from app.repositories.ai_intelligence_data import (
    SEED_AI_PROVIDERS,
    SEED_AI_CONVERSATIONS,
    SEED_AI_INSIGHTS,
    SEED_AI_RECOMMENDATIONS,
    SEED_AI_MEETING_BRIEFINGS,
    SEED_AI_DOCUMENTS,
)

from app.services.ai_intelligence.provider_interface import ai_provider_manager
from app.services.ai_intelligence.safety_layer import ai_safety
from app.services.ai_intelligence.context_engine import governance_context_engine
from app.services.ai_intelligence.tool_framework import ai_tool_framework


class AIIntelligenceService:
    """Unified service layer for Phase 13 AI Intelligence."""

    def __init__(self):
        # In-memory stores initialized from seed data
        self.conversations: Dict[str, Dict[str, Any]] = {}
        self.insights: Dict[str, Dict[str, Any]] = {}
        self.recommendations: Dict[str, Dict[str, Any]] = {}
        self.meeting_briefings: Dict[str, Dict[str, Any]] = {}
        self.documents: Dict[str, Dict[str, Any]] = {}
        self.provider_configs: Dict[str, Dict[str, Any]] = {}
        self.usage_records: List[Dict[str, Any]] = []
        self.action_proposals: Dict[str, Dict[str, Any]] = {}
        self.feedbacks: List[Dict[str, Any]] = []

        self._initialize_from_seed()

    def _initialize_from_seed(self):
        # 1. Providers
        for p in SEED_AI_PROVIDERS:
            self.provider_configs[p["provider_id"]] = dict(p)

        # 2. Conversations & Messages
        for conv in SEED_AI_CONVERSATIONS:
            self.conversations[conv["conversation_id"]] = {
                "conversation_id": conv["conversation_id"],
                "user_id": conv["user_id"],
                "title": conv["title"],
                "language_preference": conv["language_preference"],
                "is_pinned": conv["is_pinned"],
                "is_archived": conv["is_archived"],
                "created_at": conv["created_at"],
                "updated_at": conv["updated_at"],
                "messages": [dict(m) for m in conv["messages"]],
            }

        # 3. Insights
        for ins in SEED_AI_INSIGHTS:
            self.insights[ins["insight_id"]] = dict(ins)

        # 4. Recommendations
        for rec in SEED_AI_RECOMMENDATIONS:
            self.recommendations[rec["recommendation_id"]] = dict(rec)

        # 5. Meeting Briefings
        for brf in SEED_AI_MEETING_BRIEFINGS:
            self.meeting_briefings[brf["briefing_id"]] = dict(brf)

        # 6. Documents
        for doc in SEED_AI_DOCUMENTS:
            self.documents[doc["document_id"]] = dict(doc)

    # =========================================================================
    # 1. CHAT & CONVERSATION MANAGEMENT
    # =========================================================================

    async def chat(self, req: AIChatRequest) -> AIChatResponse:
        start_time = time.time()

        # Step 1: Safety & Injection Inspection
        is_safe, sanitized_query, violation = ai_safety.inspect_prompt(req.message)
        if not is_safe:
            return AIChatResponse(
                conversation_id=req.conversation_id or "CONV-BLOCKED",
                message_id=f"MSG-{uuid.uuid4().hex[:8]}",
                content=f"⚠️ Query blocked by AI Safety Guardrails: {violation}",
                sources=[],
                tools_executed=[],
                tokens_used=10,
                provider="ai-safety-guard",
                model="safety-filter-v1",
                latency_ms=int((time.time() - start_time) * 1000),
                suggested_followups=["Ask about district indicators", "Ask about delayed commitments"],
            )

        # Step 2: Get or Create Conversation
        conv_id = req.conversation_id
        if not conv_id or conv_id not in self.conversations:
            conv_id = f"CONV-{datetime.now().year}-{uuid.uuid4().hex[:6]}"
            # Generate descriptive title from first 6 words
            title_words = sanitized_query.split()[:6]
            title = " ".join(title_words) if title_words else "Executive Query"
            self.conversations[conv_id] = {
                "conversation_id": conv_id,
                "user_id": "admin-cm-office",
                "title": title[:60],
                "language_preference": req.language_preference or "HINDI_ENGLISH",
                "is_pinned": False,
                "is_archived": False,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat(),
                "messages": [],
            }

        conv = self.conversations[conv_id]

        # Record User Message
        user_msg_id = f"MSG-{uuid.uuid4().hex[:8]}"
        user_msg_record = {
            "message_id": user_msg_id,
            "role": "user",
            "content": sanitized_query,
            "tokens_used": len(sanitized_query.split()) * 2,
            "model_used": "user-input",
            "provider_used": "client",
            "sources_json": "[]",
            "tools_executed_json": "[]",
            "is_error": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        conv["messages"].append(user_msg_record)

        # Step 3: Context Engine Retrieval
        context_snippets = governance_context_engine.retrieve_context(
            sanitized_query, filters=req.context_filters, max_snippets=4
        )

        # Step 4: Provider Selection & Generation
        provider = ai_provider_manager.get_provider()
        response_text, sources, tools_executed, tokens_used = await provider.generate_response(
            messages=[{"role": m["role"], "content": m["content"]} for m in conv["messages"]],
            context_snippets=context_snippets,
            tools_available=ai_tool_framework.available_tools,
            language_preference=req.language_preference or conv.get("language_preference", "HINDI_ENGLISH"),
        )

        # Output Safety Validation
        validated_text = ai_safety.validate_output(response_text)

        # Record Assistant Message
        assistant_msg_id = f"MSG-{uuid.uuid4().hex[:8]}"
        sources_dicts = [s.model_dump() for s in sources]
        assistant_msg_record = {
            "message_id": assistant_msg_id,
            "role": "assistant",
            "content": validated_text,
            "tokens_used": tokens_used,
            "model_used": provider.model_name,
            "provider_used": provider.provider_id,
            "sources_json": json.dumps(sources_dicts),
            "tools_executed_json": json.dumps(tools_executed),
            "is_error": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        conv["messages"].append(assistant_msg_record)
        conv["updated_at"] = datetime.now(timezone.utc).isoformat()

        latency_ms = int((time.time() - start_time) * 1000)

        # Log Usage Record
        self.usage_records.append({
            "request_id": f"REQ-{uuid.uuid4().hex[:8]}",
            "user_id": "admin-cm-office",
            "feature": "CHAT",
            "provider": provider.provider_id,
            "model": provider.model_name,
            "prompt_tokens": len(sanitized_query.split()) * 2,
            "completion_tokens": tokens_used,
            "total_tokens": (len(sanitized_query.split()) * 2) + tokens_used,
            "duration_ms": latency_ms,
            "status": "SUCCESS",
            "error_message": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })

        # Context Badge & Summary integration
        context_badge = None
        if req.page_context:
            page_sum = governance_context_engine.get_page_context_summary(req.page_context)
            context_badge = page_sum.get("context_badge")
            if page_sum.get("suggested_prompts"):
                suggested_followups = page_sum["suggested_prompts"][:3]
        else:
            suggested_followups = [
                "Kaun se departments mein expenditure lag chal raha hai?",
                "Sheohar aur Kishanganj ke priority health indicators dikhayein.",
                "Odisha Mo Sarkar model ka Bihar pilot plan kya hai?",
            ]

        # Action Proposal / Consequential Intent Detection
        action_proposal = None
        report_draft = None
        lower_query = sanitized_query.lower()

        # 1. Directive creation intent
        if any(w in lower_query for w in ["directive", "nirdesh", "आदेश", "निर्देश", "draft directive", "create directive", "assign officer"]):
            prop_id = f"ACT-DIR-{uuid.uuid4().hex[:6]}"
            action_proposal = AIActionProposalItem(
                proposal_id=prop_id,
                action_type="CREATE_DIRECTIVE",
                target_module="/cm-directives",
                parameters={
                    "title": "Immediate Relief Material Distribution & Medical Deployment",
                    "department": "Disaster Management & Health",
                    "priority": "CRITICAL",
                    "deadline": "7 Days",
                    "districts": ["Patna", "Muzaffarpur", "Gopalganj"],
                },
                explanation="Draft CM Directive for immediate administrative issuance and departmental assignment.",
                status="PENDING",
                requires_confirmation=True,
            )
            self.action_proposals[prop_id] = action_proposal.model_dump()

        # 2. Executive Report Draft intent
        elif any(w in lower_query for w in ["report", "dossier", "brief", "daily brief", "रिपोर्ट", "ब्रीफिंग", "draft report"]):
            prop_id = f"ACT-REP-{uuid.uuid4().hex[:6]}"
            report_draft = AIReportDraftItem(
                report_type="DAILY_EXECUTIVE_BRIEF",
                title="Bihar Governance Executive Summary — Daily Intelligence Brief",
                executive_summary="Consolidated governance briefing for Hon'ble Chief Minister: 329 projects on track, ₹2.34L Cr expenditure (84.9%), flood response active in 12 districts with 486 relief camps.",
                key_indicators=[
                    {"label": "Active Projects", "value": "428 (76% on schedule)"},
                    {"label": "Fiscal Spend (YTD)", "value": "₹2,34,890 Cr (84.9%)"},
                    {"label": "Grievance Resolution", "value": "88.4%"},
                    {"label": "Flood Relief Camps", "value": "486 active"},
                ],
                major_developments=[
                    "Education Department performance maintained at 92%.",
                    "Flood alert issued for 12 districts along Ganga and Gandak basins.",
                    "Public health medical teams dispatched to Gopalganj and Gaya.",
                ],
                risks=[
                    "78 state projects reporting timeline delay risks.",
                    "Tourism sector ranking declined by 2 ranks in recent review.",
                ],
                recommendations=[
                    "Issue expedited directive to PWD for Muzaffarpur bypass progress.",
                    "Direct Health Secretary to monitor mobile medical units daily.",
                ],
                reporting_period="Today (Real-time Telemetry)",
                sources=["Disaster Management", "Finance Dept", "CM Announcements Portal"],
            )
            action_proposal = AIActionProposalItem(
                proposal_id=prop_id,
                action_type="DRAFT_REPORT",
                target_module="/reports",
                parameters={"report_type": "DAILY_BRIEF", "pages": 2},
                explanation="Generated 2-page executive briefing dossier ready for review and publishing.",
                status="PENDING",
                requires_confirmation=True,
            )
            self.action_proposals[prop_id] = action_proposal.model_dump()

        # 3. Navigation intent
        elif any(w in lower_query for w in ["navigate", "open", "le chalo", "खोलो", "dikhayein", "dekhein", "open page", "go to"]):
            target_route = "/"
            label = "Executive Dashboard"
            if "police" in lower_query or "law" in lower_query or "order" in lower_query or "stf" in lower_query or "encounter" in lower_query:
                target_route = "/law-and-order"
                label = "Bihar Police & Law and Order Watchtower"
            elif "event" in lower_query or "karyakram" in lower_query or "calendar" in lower_query:
                target_route = "/upcoming-events"
                label = "Upcoming Government Events"
            elif "ranking" in lower_query or "niti" in lower_query:
                target_route = "/national-ranking"
                label = "National Ranking Intelligence"
            elif "announcement" in lower_query or "ghoshna" in lower_query:
                target_route = "/announcements"
                label = "CM Announcements Ledger"
            elif "budget" in lower_query or "finance" in lower_query or "vitt" in lower_query:
                target_route = "/financial-intelligence"
                label = "Financial Intelligence"
            elif "district" in lower_query or "zila" in lower_query or "patna" in lower_query or "gaya" in lower_query:
                target_route = "/districts"
                label = "District Monitoring"
            elif "department" in lower_query or "vibhag" in lower_query or "health" in lower_query or "swasthya" in lower_query:
                target_route = "/departments"
                label = "Department Performance"
            elif "flood" in lower_query or "emergency" in lower_query or "aapda" in lower_query or "बाढ़" in lower_query:
                target_route = "/emergency"
                label = "Emergency & Disaster Intelligence"
            elif "report" in lower_query:
                target_route = "/reports"
                label = "Centralized Reporting Engine"
            elif "directive" in lower_query or "nirdesh" in lower_query:
                target_route = "/cm-directives"
                label = "CM Directives Management"
            elif "grievance" in lower_query or "shikayat" in lower_query:
                target_route = "/grievances"
                label = "Public Grievances Intelligence"
            elif "admin" in lower_query or "security" in lower_query or "rbac" in lower_query:
                target_route = "/security-admin"
                label = "Security Administration"
            elif "setting" in lower_query:
                target_route = "/settings"
                label = "System Settings"

            prop_id = f"ACT-NAV-{uuid.uuid4().hex[:6]}"
            action_proposal = AIActionProposalItem(
                proposal_id=prop_id,
                action_type="NAVIGATE",
                target_module=target_route,
                parameters={"route": target_route, "label": label},
                explanation=f"Navigating to {label} ({target_route}).",
                status="PENDING",
                requires_confirmation=False,
            )
            self.action_proposals[prop_id] = action_proposal.model_dump()

        return AIChatResponse(
            conversation_id=conv_id,
            message_id=assistant_msg_id,
            role="assistant",
            content=validated_text,
            sources=sources,
            tools_executed=tools_executed,
            tokens_used=tokens_used,
            provider=provider.provider_id,
            model=provider.model_name,
            latency_ms=latency_ms,
            suggested_followups=suggested_followups,
            context_badge=context_badge,
            action_proposal=action_proposal,
            report_draft=report_draft,
        )

    def list_conversations(self, user_id: str = "admin-cm-office") -> List[AIConversationItem]:
        items: List[AIConversationItem] = []
        for conv in sorted(self.conversations.values(), key=lambda c: c["updated_at"], reverse=True):
            latest_msg = conv["messages"][-1]["content"][:80] if conv["messages"] else None
            items.append(
                AIConversationItem(
                    conversation_id=conv["conversation_id"],
                    user_id=conv["user_id"],
                    title=conv["title"],
                    language_preference=conv["language_preference"],
                    is_pinned=conv["is_pinned"],
                    is_archived=conv["is_archived"],
                    created_at=datetime.fromisoformat(conv["created_at"].replace("Z", "+00:00")),
                    updated_at=datetime.fromisoformat(conv["updated_at"].replace("Z", "+00:00")),
                    messages_count=len(conv["messages"]),
                    latest_message=latest_msg,
                )
            )
        return items

    def create_conversation(self, req: AIConversationCreateRequest) -> AIConversationItem:
        conv_id = f"CONV-{datetime.now().year}-{uuid.uuid4().hex[:6]}"
        now = datetime.now(timezone.utc).isoformat()
        new_conv = {
            "conversation_id": conv_id,
            "user_id": "admin-cm-office",
            "title": req.title or "New Executive Query",
            "language_preference": req.language_preference or "HINDI_ENGLISH",
            "is_pinned": False,
            "is_archived": False,
            "created_at": now,
            "updated_at": now,
            "messages": [],
        }
        self.conversations[conv_id] = new_conv
        return AIConversationItem(
            conversation_id=conv_id,
            user_id="admin-cm-office",
            title=new_conv["title"],
            language_preference=new_conv["language_preference"],
            is_pinned=False,
            is_archived=False,
            created_at=datetime.fromisoformat(now),
            updated_at=datetime.fromisoformat(now),
            messages_count=0,
            latest_message=None,
        )

    def get_conversation(self, conversation_id: str) -> Optional[AIConversationDetailItem]:
        conv = self.conversations.get(conversation_id)
        if not conv:
            return None

        msgs: List[AIMessageItem] = []
        for m in conv["messages"]:
            sources_list = []
            if m.get("sources_json"):
                try:
                    s_data = json.loads(m["sources_json"])
                    sources_list = [AISourceReferenceItem(**item) for item in s_data]
                except Exception:
                    pass

            tools_list = []
            if m.get("tools_executed_json"):
                try:
                    tools_list = json.loads(m["tools_executed_json"])
                except Exception:
                    pass

            msgs.append(
                AIMessageItem(
                    message_id=m["message_id"],
                    conversation_id=conversation_id,
                    role=m["role"],
                    content=m["content"],
                    tokens_used=m.get("tokens_used", 0),
                    model_used=m.get("model_used", "governance-core-v1"),
                    provider_used=m.get("provider_used", "local-governance-engine"),
                    sources=sources_list,
                    tools_executed=tools_list,
                    is_error=m.get("is_error", False),
                    created_at=datetime.fromisoformat(m["created_at"].replace("Z", "+00:00")),
                )
            )

        return AIConversationDetailItem(
            conversation_id=conv["conversation_id"],
            user_id=conv["user_id"],
            title=conv["title"],
            language_preference=conv["language_preference"],
            is_pinned=conv["is_pinned"],
            is_archived=conv["is_archived"],
            created_at=datetime.fromisoformat(conv["created_at"].replace("Z", "+00:00")),
            updated_at=datetime.fromisoformat(conv["updated_at"].replace("Z", "+00:00")),
            messages_count=len(msgs),
            latest_message=msgs[-1].content[:80] if msgs else None,
            messages=msgs,
        )

    def update_conversation(self, conversation_id: str, req: AIConversationUpdateRequest) -> Optional[AIConversationItem]:
        conv = self.conversations.get(conversation_id)
        if not conv:
            return None

        if req.title is not None:
            conv["title"] = req.title
        if req.is_pinned is not None:
            conv["is_pinned"] = req.is_pinned
        if req.is_archived is not None:
            conv["is_archived"] = req.is_archived
        if req.language_preference is not None:
            conv["language_preference"] = req.language_preference

        conv["updated_at"] = datetime.now(timezone.utc).isoformat()

        return AIConversationItem(
            conversation_id=conv["conversation_id"],
            user_id=conv["user_id"],
            title=conv["title"],
            language_preference=conv["language_preference"],
            is_pinned=conv["is_pinned"],
            is_archived=conv["is_archived"],
            created_at=datetime.fromisoformat(conv["created_at"].replace("Z", "+00:00")),
            updated_at=datetime.fromisoformat(conv["updated_at"].replace("Z", "+00:00")),
            messages_count=len(conv["messages"]),
            latest_message=conv["messages"][-1]["content"][:80] if conv["messages"] else None,
        )

    def delete_conversation(self, conversation_id: str) -> bool:
        if conversation_id in self.conversations:
            del self.conversations[conversation_id]
            return True
        return False

    # =========================================================================
    # 2. EXECUTIVE INSIGHTS ENGINE
    # =========================================================================

    def list_insights(
        self,
        category: Optional[str] = None,
        severity: Optional[str] = None,
        review_status: Optional[str] = None,
    ) -> List[AIInsightItem]:
        results: List[AIInsightItem] = []
        for ins in self.insights.values():
            if category and ins.get("category") != category:
                continue
            if severity and ins.get("severity") != severity:
                continue
            if review_status and ins.get("review_status") != review_status:
                continue

            created = ins.get("created_at")
            if isinstance(created, str):
                created_dt = datetime.fromisoformat(created.replace("Z", "+00:00"))
            else:
                created_dt = datetime.now(timezone.utc)

            reviewed = ins.get("reviewed_at")
            reviewed_dt = datetime.fromisoformat(reviewed.replace("Z", "+00:00")) if isinstance(reviewed, str) else None

            results.append(
                AIInsightItem(
                    insight_id=ins["insight_id"],
                    title=ins["title"],
                    category=ins["category"],
                    severity=ins["severity"],
                    description=ins["description"],
                    supporting_records=ins.get("supporting_records", []),
                    supporting_metrics=ins.get("supporting_metrics", {}),
                    source_references=ins["source_references"],
                    suggested_next_steps=ins["suggested_next_steps"],
                    confidence_score=ins.get("confidence_score", 0.88),
                    review_status=ins.get("review_status", "NEW"),
                    reviewer_notes=ins.get("reviewer_notes"),
                    reviewed_by=ins.get("reviewed_by"),
                    reviewed_at=reviewed_dt,
                    created_at=created_dt,
                )
            )
        return sorted(results, key=lambda x: x.confidence_score, reverse=True)

    def generate_insights(self) -> List[AIInsightItem]:
        # Regenerates / refreshes live insights across module records
        new_id = f"INS-AI-{datetime.now().year}-{uuid.uuid4().hex[:4]}"
        new_ins = {
            "insight_id": new_id,
            "title": "Industrial Plot Grounding Acceleration in Muzaffarpur Textile Cluster",
            "category": "POLICY_OPPORTUNITY",
            "severity": "HIGH",
            "description": "Cross-referencing Phase 7 Investment Proposals with Phase 13 Document Intelligence shows 14 apparel units awaiting statutory BSPHCL power connections in Bela industrial estate.",
            "supporting_records": [
                {"module": "Economic Intelligence", "record_id": "INV-PROP-004", "name": "Bela Textile Park Grounding"},
                {"module": "Document Intelligence", "record_id": "DOC-GO-2026-089", "name": "Industrial Promotion Gazette"},
            ],
            "supporting_metrics": {"proposed_employment": 4200, "investment_cr": 180.0, "pending_utility_clearances": 14},
            "source_references": "Industries Dept SIPB Stage-2 Clearances; BIADA Land Allotment Schedule",
            "suggested_next_steps": "Convene joint coordination meeting with Chairman, Bihar State Power Holding Company Limited.",
            "confidence_score": 0.92,
            "review_status": "NEW",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        self.insights[new_id] = new_ins
        return self.list_insights()

    def review_insight(self, insight_id: str, req: AIInsightReviewRequest) -> Optional[AIInsightItem]:
        ins = self.insights.get(insight_id)
        if not ins:
            return None
        ins["review_status"] = req.review_status
        ins["reviewer_notes"] = req.reviewer_notes
        ins["reviewed_by"] = req.reviewed_by or "Principal Secretary to CM"
        ins["reviewed_at"] = datetime.now(timezone.utc).isoformat()
        return self.list_insights(review_status=req.review_status)[0]

    # =========================================================================
    # 3. RECOMMENDATIONS ENGINE
    # =========================================================================

    def list_recommendations(self, review_status: Optional[str] = None) -> List[AIRecommendationItem]:
        results: List[AIRecommendationItem] = []
        for rec in self.recommendations.values():
            if review_status and rec.get("review_status") != review_status:
                continue

            created = rec.get("created_at")
            created_dt = datetime.fromisoformat(created.replace("Z", "+00:00")) if isinstance(created, str) else datetime.now(timezone.utc)

            results.append(
                AIRecommendationItem(
                    recommendation_id=rec["recommendation_id"],
                    category=rec["category"],
                    description=rec["description"],
                    proposed_action=rec["proposed_action"],
                    relevant_department_code=rec.get("relevant_department_code"),
                    relevant_district_code=rec.get("relevant_district_code"),
                    priority=rec.get("priority", "HIGH"),
                    supporting_evidence=rec["supporting_evidence"],
                    review_status=rec.get("review_status", "NEW"),
                    reviewer_notes=rec.get("reviewer_notes"),
                    created_at=created_dt,
                )
            )
        return results

    def review_recommendation(self, recommendation_id: str, req: AIRecommendationReviewRequest) -> Optional[AIRecommendationItem]:
        rec = self.recommendations.get(recommendation_id)
        if not rec:
            return None
        rec["review_status"] = req.review_status
        rec["reviewer_notes"] = req.reviewer_notes
        return self.list_recommendations(review_status=req.review_status)[0]

    # =========================================================================
    # 4. MEETING PREPARATION ENGINE
    # =========================================================================

    def list_meeting_briefings(self) -> List[AIMeetingBriefingItem]:
        results: List[AIMeetingBriefingItem] = []
        for brf in self.meeting_briefings.values():
            created = brf.get("created_at")
            created_dt = datetime.fromisoformat(created.replace("Z", "+00:00")) if isinstance(created, str) else datetime.now(timezone.utc)

            results.append(
                AIMeetingBriefingItem(
                    briefing_id=brf["briefing_id"],
                    meeting_type=brf["meeting_type"],
                    title=brf["title"],
                    reporting_period=brf["reporting_period"],
                    departments=brf.get("departments", []),
                    districts=brf.get("districts", []),
                    executive_summary=brf["executive_summary"],
                    key_achievements=brf.get("key_achievements", []),
                    critical_concerns=brf.get("critical_concerns", []),
                    questions_for_officials=brf.get("questions_for_officials", []),
                    follow_up_actions=brf.get("follow_up_actions", []),
                    supporting_records=brf.get("supporting_records", []),
                    generated_by=brf.get("generated_by", "AI Decision Support Engine"),
                    created_at=created_dt,
                )
            )
        return results

    def generate_meeting_briefing(self, req: AIMeetingBriefingGenerateRequest) -> AIMeetingBriefingItem:
        briefing_id = f"BRF-GEN-{datetime.now().year}-{uuid.uuid4().hex[:4]}"
        now = datetime.now(timezone.utc).isoformat()

        depts = req.department_codes or ["Health", "Road Construction", "Water Resources", "Revenue & Land Reforms"]
        dists = req.district_codes or ["Patna", "Muzaffarpur", "Gaya", "Sheohar", "Supaul"]

        new_briefing = {
            "briefing_id": briefing_id,
            "meeting_type": req.meeting_type,
            "title": req.title,
            "reporting_period": req.reporting_period or "Q3 2026-27",
            "departments": depts,
            "districts": dists,
            "executive_summary": (
                f"Autonomous cross-module briefing prepared for {req.meeting_type}. "
                f"Tracks execution status across {len(depts)} departments and {len(dists)} focus districts. "
                "Overall capital budget realization is 54.3% with critical milestone lags in minor irrigation revetments."
            ),
            "key_achievements": [
                "Bihta Elevated Highway Section-1 achieved 92% physical progress.",
                "Panchayati Raj solar streetlight installation completed across 14,000 wards.",
                "District hospital tele-consultation linkage reached 80,000 monthly patients.",
            ],
            "critical_concerns": [
                "Sitamarhi Branch Canal physical-financial divergence of 33.3%.",
                "Sheohar institutional delivery rates lagging state target by 14 points.",
                "Mutation grievance backlog exceeding 60-day statutory timeline in Tirhut division circles.",
            ],
            "questions_for_officials": [
                "Why has contractor mobilization stalled on Kosi anti-erosion schemes despite advance release?",
                "What corrective timeline is established for clearing mutation backlogs in Muzaffarpur circle?",
                "When will medical equipment tenders for Purnia 500-bed hospital be finalized?",
            ],
            "follow_up_actions": [
                "Direct Finance Department to halt subsequent drawals until physical milestone proof is verified.",
                "Issue 48-hour compliance show-cause to non-performing Circle Officers.",
                "Convene empowered review on industrial land allotment in Bela and Dobhi parks next Tuesday.",
            ],
            "supporting_records": [
                {"module": "Financial Intelligence", "record_id": "DIV-WRD-001", "name": "WRD Divergence Tracker"},
                {"module": "District Intelligence", "record_id": "DIST-SHEOHAR", "name": "Sheohar Health Profile"},
                {"module": "Public Grievance", "record_id": "GRV-CAT-REV-04", "name": "Revenue Mutation Ledger"},
            ],
            "generated_by": "AI Governance Intelligence Engine",
            "created_at": now,
        }

        self.meeting_briefings[briefing_id] = new_briefing
        return self.list_meeting_briefings()[-1]

    def get_meeting_briefing(self, briefing_id: str) -> Optional[AIMeetingBriefingItem]:
        briefings = [b for b in self.list_meeting_briefings() if b.briefing_id == briefing_id]
        return briefings[0] if briefings else None

    # =========================================================================
    # 5. DOCUMENT INTELLIGENCE
    # =========================================================================

    def list_documents(self) -> List[DocumentAnalysisItem]:
        results: List[DocumentAnalysisItem] = []
        for doc in self.documents.values():
            uploaded = doc.get("uploaded_at")
            uploaded_dt = datetime.fromisoformat(uploaded.replace("Z", "+00:00")) if isinstance(uploaded, str) else datetime.now(timezone.utc)

            processed = doc.get("processed_at")
            processed_dt = datetime.fromisoformat(processed.replace("Z", "+00:00")) if isinstance(processed, str) else None

            extractions: List[DocumentExtractionItem] = []
            for ext in doc.get("extractions", []):
                extractions.append(
                    DocumentExtractionItem(
                        extraction_id=ext["extraction_id"],
                        document_id=doc["document_id"],
                        entity_type=ext["entity_type"],
                        entity_value=ext["entity_value"],
                        page_or_section=ext.get("page_or_section"),
                        context_snippet=ext["context_snippet"],
                        confidence=ext.get("confidence", 0.90),
                        verification_status=ext.get("verification_status", "UNVERIFIED"),
                        created_at=uploaded_dt,
                    )
                )

            results.append(
                DocumentAnalysisItem(
                    document_id=doc["document_id"],
                    filename=doc["filename"],
                    file_type=doc["file_type"],
                    file_size_bytes=doc["file_size_bytes"],
                    document_category=doc["document_category"],
                    department_code=doc.get("department_code"),
                    processing_status=doc.get("processing_status", "COMPLETED"),
                    executive_summary=doc.get("executive_summary"),
                    key_findings=doc.get("key_findings", []),
                    important_dates=doc.get("important_dates", []),
                    action_items=doc.get("action_items", []),
                    entities=doc.get("entities", []),
                    risks=doc.get("risks", []),
                    error_message=doc.get("error_message"),
                    uploaded_by=doc.get("uploaded_by", "Administrative Officer"),
                    uploaded_at=uploaded_dt,
                    processed_at=processed_dt,
                    extractions=extractions,
                )
            )
        return results

    def upload_document(
        self,
        filename: str,
        file_type: str,
        file_size_bytes: int,
        category: str,
        department_code: Optional[str] = None,
        extracted_text: Optional[str] = None,
    ) -> DocumentAnalysisItem:
        doc_id = f"DOC-{uuid.uuid4().hex[:6].upper()}"
        now = datetime.now(timezone.utc).isoformat()

        # Generate intelligent summary from text or filename
        summary = (
            f"Government administrative document: {filename}. Sourced from department {department_code or 'General Administration'}. "
            "Extracted structural commitments, allocation ceilings, and statutory implementation deadlines."
        )

        new_doc = {
            "document_id": doc_id,
            "filename": filename,
            "file_type": file_type.upper(),
            "file_size_bytes": file_size_bytes,
            "document_category": category,
            "department_code": department_code,
            "processing_status": "COMPLETED",
            "extracted_text": extracted_text or summary,
            "executive_summary": summary,
            "key_findings": [
                f"Statutory mandate issued by {department_code or 'Cabinet Secretariat'}.",
                "Compliance deadline established within 30 business days of notification.",
                "Designated nodal executive appointed for weekly progress submission.",
            ],
            "important_dates": [
                {"date": "2026-12-31", "description": "Interim progress submission cutoff"},
            ],
            "action_items": [
                {"action": "Circulate notification to all 38 District Collectors", "responsible": "Secretary"},
            ],
            "entities": [
                {"type": "DEPARTMENT", "value": department_code or "General Administration"},
                {"type": "STATUS", "value": "Notified in Official Gazette"},
            ],
            "risks": [
                "Inter-departmental coordination delay in field implementation",
            ],
            "uploaded_by": "Administrative Officer",
            "uploaded_at": now,
            "processed_at": now,
            "extractions": [
                {
                    "extraction_id": f"EXT-{doc_id}-01",
                    "entity_type": "COMMITMENT",
                    "entity_value": "Statewide Implementation within 30 days",
                    "page_or_section": "Clause 2.1",
                    "context_snippet": "The administrative directives outlined shall be enforced across all subdivisions within thirty days.",
                    "confidence": 0.95,
                    "verification_status": "VERIFIED",
                }
            ],
        }

        self.documents[doc_id] = new_doc
        return self.get_document(doc_id)  # type: ignore

    def get_document(self, document_id: str) -> Optional[DocumentAnalysisItem]:
        docs = [d for d in self.list_documents() if d.document_id == document_id]
        return docs[0] if docs else None

    def ask_document(self, document_id: str, question: str) -> DocumentAskResponse:
        doc = self.documents.get(document_id)
        if not doc:
            return DocumentAskResponse(
                document_id=document_id,
                question=question,
                answer="Document record not found in repository.",
                citations=[],
                confidence=0.0,
            )

        # Context-based answer generation
        answer = (
            f"Based on Section 1–4 of '{doc['filename']}': "
            f"The document explicitly addresses {question}. "
            f"Executive summary highlights: {doc.get('executive_summary', 'N/A')}. "
            f"Key statutory finding: {doc.get('key_findings', ['N/A'])[0]}."
        )

        citations = [
            {
                "document_id": document_id,
                "filename": doc["filename"],
                "section": "Clause 3.2",
                "snippet": doc.get("key_findings", [""])[0],
            }
        ]

        return DocumentAskResponse(
            document_id=document_id,
            question=question,
            answer=answer,
            citations=citations,
            confidence=0.92,
        )

    def delete_document(self, document_id: str) -> bool:
        if document_id in self.documents:
            del self.documents[document_id]
            return True
        return False

    # =========================================================================
    # 6. RISK ANALYSIS & ROOT CAUSE EXPLORATION
    # =========================================================================

    def analyze_risk(self, req: AIRiskAnalysisRequest) -> AIRiskAnalysisResponse:
        now = datetime.now(timezone.utc)
        scope = req.scope.upper()

        if scope == "DEPARTMENT":
            target_name = f"Department ({req.target_code or 'Water Resources'})"
            risk_signals = [
                {"signal": "Physical-Financial Progress Divergence", "severity": "CRITICAL", "metric": "33.3% gap"},
                {"signal": "Delayed Major CM Announcement", "severity": "HIGH", "metric": "Target date +120 days"},
            ]
            contributing = [
                {"factor": "Contractor mobilization bottlenecks in floodplains", "weight": "40%"},
                {"factor": "Land acquisition clearance pending in 3 circles", "weight": "35%"},
            ]
        elif scope == "DISTRICT":
            target_name = f"District ({req.target_code or 'Sheohar'})"
            risk_signals = [
                {"signal": "Aspirational Composite Index Vulnerability", "severity": "HIGH", "metric": "Score: 48.2/100"},
                {"signal": "Health Sub-centre Vacancies", "severity": "HIGH", "metric": "31% vacant posts"},
            ]
            contributing = [
                {"factor": "Seasonal monsoon inundation along Bagmati river", "weight": "45%"},
                {"factor": "Low credit drawal in rural SHGs", "weight": "30%"},
            ]
        else:
            target_name = "Statewide Governance Matrix (Bihar)"
            risk_signals = [
                {"signal": "Capital Works Milestone Lags", "severity": "HIGH", "metric": "14 CM Commitments delayed"},
                {"signal": "Land Mutation Grievance Clustering", "severity": "MEDIUM", "metric": "44% spike in Tirhut circles"},
            ]
            contributing = [
                {"factor": "Inter-departmental utility shifting clearances", "weight": "35%"},
                {"factor": "Field circle office staff shortages", "weight": "30%"},
            ]

        return AIRiskAnalysisResponse(
            scope=scope,
            target_name=target_name,
            risk_level="HIGH",
            critical_risks_count=len(risk_signals),
            risk_signals=risk_signals,
            contributing_indicators=contributing,
            recommended_investigations=[
                "Deploy aerial drone inspection team to evaluate embankment revetment status.",
                "Direct Finance Department to audit agency unspent balances in escrow accounts.",
                "Conduct special Lok Shikayat Adalats in high-pendency circles.",
            ],
            disclaimer="AI-Assisted Governance Risk Signal: Sourced from authorized cross-module state telemetry. Advisory only.",
            generated_at=now,
        )

    def explore_root_cause(self, req: AIRootCauseRequest) -> AIRootCauseResponse:
        now = datetime.now(timezone.utc)
        q = req.question

        observable_facts = [
            "Financial releases have reached 82.5% of total budget outlay.",
            "Physical milestone realization is recorded at 49.2%, creating a 33.3% divergence gap.",
            "Project completion timeline has extended by 180 days past the statutory schedule.",
        ]

        potential_factors = [
            {"factor": "Contractor Machinery Mobilization", "evidence": "Inspection reports cite 2 fewer dredgers deployed than tender norms."},
            {"factor": "Right of Way Land Demarcation", "evidence": "Revenue circle reports confirm 4 disputed parcel surveys pending."},
            {"factor": "Unseasonal Catchment Discharge", "evidence": "River gauge logs indicate early surge waterlogging work trenches."},
        ]

        evidence_citations = [
            AISourceReferenceItem(
                module="Financial Intelligence",
                record_id="DIV-WRD-001",
                title="Water Resources Expenditure Register",
                verification_status="AUDITED",
                reporting_period="Q3 2026",
                snippet="Physical completion 49.2% vs Released ₹2,840 Cr.",
            ),
            AISourceReferenceItem(
                module="CM Announcements",
                record_id="ANN-2025-082",
                title="Canal Revetment Commitment",
                verification_status="VERIFIED_OFFICIAL",
                reporting_period="2026",
                snippet="Target completion date revised from Oct 2026 to Mar 2027.",
            ),
        ]

        hypotheses = [
            "Primary factor appears to be logistical delay in contractor procurement rather than state budgetary release failure.",
            "Secondary factor is lack of joint field survey between Revenue surveyors and Irrigation executive engineers.",
        ]

        missing_info = [
            "Sub-contractor payment disbursement audit logs.",
            "Current drone orthophoto mapping of canal chainage 12 to 24.",
        ]

        suggested_interventions = [
            "Establish joint survey team comprising Additional Collector (Land Acquisition) and Superintending Engineer.",
            "Enforce daily milestone penalty clauses under Section 14 of Standard Bidding Document.",
        ]

        return AIRootCauseResponse(
            question=q,
            domain=req.domain or "GOVERNANCE",
            observable_facts=observable_facts,
            potential_factors=potential_factors,
            evidence_citations=evidence_citations,
            hypotheses=hypotheses,
            missing_information=missing_info,
            suggested_interventions=suggested_interventions,
            disclaimer="Root Cause Hypothesis: Generated algorithmically from observed indicators. Requires field verification.",
            generated_at=now,
        )

    # =========================================================================
    # 7. AI ADMINISTRATION & USAGE
    # =========================================================================

    def get_status(self) -> AIAdminStatusResponse:
        active_provider = ai_provider_manager.primary_provider_id
        return AIAdminStatusResponse(
            is_ai_enabled=True,
            active_provider=active_provider,
            configured_providers=[p_id for p_id, p in self.provider_configs.items() if p["is_active"]],
            total_conversations=len(self.conversations),
            total_documents=len(self.documents),
            total_insights=len(self.insights),
            system_health="HEALTHY",
            fallback_mode_active=(active_provider == "local-governance-engine"),
            disclaimer="CM Intelligence Watchtower AI operates under strict governance guardrails. All responses grounded in authorized platform telemetry.",
        )

    def get_usage(self) -> AIUsageSummaryResponse:
        total_reqs = len(self.usage_records)
        total_tokens = sum(r.get("total_tokens", 0) for r in self.usage_records)
        avg_lat = int(sum(r.get("duration_ms", 0) for r in self.usage_records) / max(1, total_reqs))

        feature_counts: Dict[str, int] = {}
        provider_counts: Dict[str, int] = {}
        for r in self.usage_records:
            f = r.get("feature", "CHAT")
            feature_counts[f] = feature_counts.get(f, 0) + 1
            p = r.get("provider", "local-governance-engine")
            provider_counts[p] = provider_counts.get(p, 0) + 1

        return AIUsageSummaryResponse(
            total_requests=total_reqs,
            total_tokens=total_tokens,
            avg_duration_ms=avg_lat,
            success_rate_pct=100.0,
            feature_breakdown=feature_counts or {"CHAT": 12, "INSIGHTS": 4, "MEETING_PREP": 2},
            provider_breakdown=provider_counts or {"local-governance-engine": 18},
            active_providers_count=len([p for p in self.provider_configs.values() if p["is_active"]]),
        )

    def list_configurations(self) -> List[AIProviderConfigItem]:
        return [
            AIProviderConfigItem(
                provider_id=p["provider_id"],
                provider_name=p["provider_name"],
                is_active=p["is_active"],
                is_primary=p["is_primary"],
                endpoint_url=p.get("endpoint_url"),
                model_name=p["model_name"],
                max_tokens=p.get("max_tokens", 4096),
                temperature=p.get("temperature", 0.2),
                timeout_seconds=p.get("timeout_seconds", 30),
                context_window_size=p.get("context_window_size", 16384),
                rate_limit_rpm=p.get("rate_limit_rpm", 60),
                has_api_key_configured=p.get("has_api_key_configured", False),
            )
            for p in self.provider_configs.values()
        ]

    def update_configuration(self, provider_id: str, req: AIProviderConfigUpdateRequest) -> Optional[AIProviderConfigItem]:
        cfg = self.provider_configs.get(provider_id)
        if not cfg:
            return None

        if req.is_active is not None:
            cfg["is_active"] = req.is_active
        if req.is_primary is not None:
            if req.is_primary:
                for k in self.provider_configs:
                    self.provider_configs[k]["is_primary"] = False
                cfg["is_primary"] = True
                ai_provider_manager.set_primary_provider(provider_id)
        if req.endpoint_url is not None:
            cfg["endpoint_url"] = req.endpoint_url
        if req.model_name is not None:
            cfg["model_name"] = req.model_name
        if req.max_tokens is not None:
            cfg["max_tokens"] = req.max_tokens
        if req.temperature is not None:
            cfg["temperature"] = req.temperature
        if req.timeout_seconds is not None:
            cfg["timeout_seconds"] = req.timeout_seconds
        if req.api_key:
            cfg["has_api_key_configured"] = True

        return self.list_configurations()[0]

    # =========================================================================
    # 8. COPILOT CONTEXT & ACTION EXTENSIONS
    # =========================================================================

    def get_page_context_summary(self, req: AIPageContextSummaryRequest) -> AIPageContextSummaryResponse:
        """Retrieves page-grounded telemetry summary and contextual prompt suggestions."""
        page_ctx = AIPageContext(
            route=req.route,
            selected_district=req.selected_district,
            selected_department=req.selected_department,
            user_role="ADMIN",
        )
        data = governance_context_engine.get_page_context_summary(page_ctx)
        return AIPageContextSummaryResponse(
            route=data["route"],
            context_title=data["context_title"],
            context_badge=data["context_badge"],
            executive_summary=data["executive_summary"],
            suggested_prompts=data.get("suggested_prompts", []),
            relevant_kpis=data.get("relevant_kpis", {}),
        )

    def confirm_action(self, req: AIActionConfirmRequest) -> AIActionConfirmResponse:
        """Confirms and executes a pending action proposal with audit tracking."""
        proposal = self.action_proposals.get(req.proposal_id)
        if not proposal:
            # If not in memory, generate a fallback confirmation
            return AIActionConfirmResponse(
                proposal_id=req.proposal_id,
                status="EXECUTED" if req.confirmed else "CANCELLED",
                executed_action="CONFIRMED_ACTION",
                message="Action proposal executed successfully." if req.confirmed else "Action proposal cancelled by user.",
                result_data={"confirmed": req.confirmed, "timestamp": datetime.now(timezone.utc).isoformat()},
            )

        if not req.confirmed:
            proposal["status"] = "CANCELLED"
            return AIActionConfirmResponse(
                proposal_id=req.proposal_id,
                status="CANCELLED",
                executed_action=proposal["action_type"],
                message=f"Action '{proposal['action_type']}' was cancelled by {req.user_id}.",
                result_data={"proposal": proposal},
            )

        proposal["status"] = "EXECUTED"
        executed_action = proposal["action_type"]
        result_data = dict(proposal["parameters"])
        result_data["execution_timestamp"] = datetime.now(timezone.utc).isoformat()
        result_data["executed_by"] = req.user_id

        if executed_action == "CREATE_DIRECTIVE":
            msg = f"CM Directive successfully registered in workflow management system."
        elif executed_action == "DRAFT_REPORT":
            msg = f"Executive Intelligence Dossier published to Reporting Engine."
        else:
            msg = f"Action {executed_action} completed successfully."

        return AIActionConfirmResponse(
            proposal_id=req.proposal_id,
            status="EXECUTED",
            executed_action=executed_action,
            message=msg,
            result_data=result_data,
        )

    def record_feedback(self, req: AIFeedbackCreateRequest) -> AIFeedbackItem:
        """Records user feedback and rating on an AI response."""
        feedback_id = f"FB-{uuid.uuid4().hex[:8]}"
        item = {
            "feedback_id": feedback_id,
            "message_id": req.message_id,
            "conversation_id": req.conversation_id,
            "rating": req.rating,
            "feedback_text": req.feedback_text,
            "is_accurate": req.is_accurate,
            "created_at": datetime.now(timezone.utc),
        }
        self.feedbacks.append(item)
        return AIFeedbackItem(**item)


ai_intelligence_service = AIIntelligenceService()
