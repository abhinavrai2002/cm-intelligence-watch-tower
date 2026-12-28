from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query, Response
from fastapi.responses import PlainTextResponse

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.media_intelligence import (
    MediaOverviewKpis,
    MediaArticleItem,
    MediaArticleCreateRequest,
    MediaArticleUpdateRequest,
    MediaSourceItem,
    MediaSourceCreateRequest,
    MediaSourceUpdateRequest,
    PublicIssueItem,
    PublicIssueCreateRequest,
    PublicIssueStatusRequest,
    IssueClusterItem,
    GovernmentResponseItem,
    GovernmentResponseCreateRequest,
    ClaimVerificationItem,
    ClaimVerificationCreateRequest,
    MediaAlertItem,
    DistrictMediaItem,
    DepartmentMediaItem,
    NarrativeThemeItem,
    IssueCategoryItem,
    MediaDetailResponse,
    PublicIssueDetailResponse,
    MediaArticleListResponse,
    PublicIssueListResponse,
    TrendingTopicsResponse,
)
from app.services.media_intelligence_service import media_intelligence_service

router = APIRouter(prefix="/media-intelligence", tags=["Media & Public Issue Intelligence"])


def _metadata(processing_time_ms: float = 2.5) -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(),
        processing_time_ms=processing_time_ms,
        data_source="Media & Public Issue Surveillance Engine / IPRD State Media Cell",
        is_demo_data=True,
    )


# 1. Overview & High-level Intelligence
@router.get("/trending", response_model=ApiResponse[TrendingTopicsResponse])
def get_trending_topics(refresh: bool = Query(False, description="Force on-demand refresh within 4-hour cycle")):
    """
    Delivers Bihar Top 5 (and expanded) trending topics, auto-rotated in 4-hour cycles.
    Captures live volume, sentiment, platform breakdown, and velocity deltas.
    """
    data = media_intelligence_service.get_trending_topics(force_refresh=refresh)
    return ApiResponse(
        success=True,
        message="Live Top 5 Bihar Trending Topics retrieved successfully (4-Hour Cycle)",
        data=data,
        metadata=_metadata()
    )


@router.get("/trending/articles")
def get_trending_articles():
    """
    Returns authentic live articles collected from regional news publishers
    (Dainik Jagran, Prabhat Khabar, Dainik Bhaskar, ABP News, India TV, PM India).
    """
    from app.services.live_trending_engine import live_bihar_trending_engine
    articles = live_bihar_trending_engine.get_raw_articles()
    return ApiResponse(
        success=True,
        message="Authentic regional news headlines retrieved successfully",
        data={"articles": articles, "total": len(articles)},
        metadata=_metadata()
    )


@router.get("/overview", response_model=ApiResponse[MediaOverviewKpis])
def get_overview():
    """Retrieve executive KPIs for media monitoring, issues, and response status."""
    kpis = media_intelligence_service.get_overview_kpis()
    return ApiResponse(success=True, data=kpis, metadata=_metadata())


@router.get("/analytics", response_model=ApiResponse[Dict[str, Any]])
def get_analytics():
    """Consolidated media intelligence distributions and trends for Recharts visualizers."""
    kpis = media_intelligence_service.get_overview_kpis()
    categories = media_intelligence_service.get_categories()
    districts = media_intelligence_service.get_district_analytics()
    departments = media_intelligence_service.get_department_analytics()
    sentiment = media_intelligence_service.get_sentiment_analysis()

    # Recharts formatted aggregations
    coverage_trend = [
        {"date": "18 Nov", "articles": 42, "issues": 3},
        {"date": "19 Nov", "articles": 48, "issues": 4},
        {"date": "20 Nov", "articles": 55, "issues": 5},
        {"date": "21 Nov", "articles": 50, "issues": 3},
        {"date": "22 Nov", "articles": 62, "issues": 6},
        {"date": "23 Nov", "articles": 78, "issues": 7},
        {"date": "24 Nov", "articles": 94, "issues": 8},
    ]

    severity_dist = [
        {"name": "CRITICAL", "value": 1, "color": "#ef4444"},
        {"name": "HIGH", "value": 4, "color": "#f97316"},
        {"name": "MODERATE", "value": 3, "color": "#eab308"},
        {"name": "LOW", "value": 2, "color": "#22c55e"},
    ]

    source_type_dist = [
        {"type": "Newspaper", "count": 1607},
        {"type": "Digital News", "count": 735},
        {"type": "Government Media", "count": 726},
        {"type": "News Agency", "count": 185},
        {"type": "TV News", "count": 142},
    ]

    return ApiResponse(
        success=True,
        data={
            "kpis": kpis.model_dump(),
            "coverage_trend": coverage_trend,
            "severity_distribution": severity_dist,
            "source_type_distribution": source_type_dist,
            "sentiment_summary": sentiment,
            "top_districts": sorted(districts, key=lambda x: x.active_issues, reverse=True)[:5],
            "top_departments": sorted(departments, key=lambda x: x.active_issues, reverse=True)[:5],
        },
        metadata=_metadata(),
    )


@router.get("/alerts", response_model=ApiResponse[List[MediaAlertItem]])
def get_alerts(status: Optional[str] = Query(None)):
    """Retrieve active media and public issue alerts."""
    alerts = media_intelligence_service.get_alerts(status=status)
    return ApiResponse(success=True, data=alerts, metadata=_metadata())


@router.put("/alerts/{alert_id}/status", response_model=ApiResponse[MediaAlertItem])
def update_alert_status(alert_id: str, payload: Dict[str, Any]):
    """Update status of a media alert (e.g. ACKNOWLEDGED, RESOLVED)."""
    status = payload.get("status", "ACKNOWLEDGED")
    notes = payload.get("review_notes")
    res = media_intelligence_service.update_alert_status(alert_id, status, notes)
    if not res:
        raise HTTPException(status_code=404, detail=f"Alert {alert_id} not found")
    return ApiResponse(success=True, data=res, metadata=_metadata())


# 2. News Article Register & Ingestion
@router.get("/articles", response_model=ApiResponse[MediaArticleListResponse])
def get_articles(
    district: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    source: Optional[str] = Query(None),
    language: Optional[str] = Query(None),
    sentiment: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    verification_status: Optional[str] = Query(None),
    related_issue_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    sort_by: str = Query("publication_date"),
    sort_order: str = Query("desc"),
):
    """Search and filter monitored news articles across Bihar."""
    res = media_intelligence_service.get_articles(
        district=district,
        department=department,
        category=category,
        source=source,
        language=language,
        sentiment=sentiment,
        severity=severity,
        verification_status=verification_status,
        related_issue_id=related_issue_id,
        search=search,
        page=page,
        page_size=page_size,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.post("/articles", response_model=ApiResponse[MediaArticleItem], status_code=201)
def create_article(req: MediaArticleCreateRequest):
    """Manually register or import a news article into the surveillance engine."""
    res = media_intelligence_service.create_article(req)
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.get("/articles/export/csv")
def export_articles_csv():
    """Download full article register as CSV."""
    csv_data = media_intelligence_service.export_articles_csv()
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=bihar_media_articles_export.csv"},
    )


@router.get("/articles/{article_id}", response_model=ApiResponse[MediaDetailResponse])
def get_article(article_id: str):
    """Retrieve full audit detail, linked issue, verifications, and responses for an article."""
    res = media_intelligence_service.get_article(article_id)
    if not res:
        raise HTTPException(status_code=404, detail=f"Article {article_id} not found")
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.put("/articles/{article_id}", response_model=ApiResponse[MediaArticleItem])
def update_article(article_id: str, req: MediaArticleUpdateRequest):
    """Update metadata, linked issue, or verification tags for an article."""
    res = media_intelligence_service.update_article(article_id, req)
    if not res:
        raise HTTPException(status_code=404, detail=f"Article {article_id} not found")
    return ApiResponse(success=True, data=res, metadata=_metadata())


# 3. Media Sources Registry & Management
@router.get("/sources", response_model=ApiResponse[List[MediaSourceItem]])
def get_sources():
    """List all configured media channels, portals, RSS feeds, and API sources."""
    sources = media_intelligence_service.get_sources()
    return ApiResponse(success=True, data=sources, metadata=_metadata())


@router.post("/sources", response_model=ApiResponse[MediaSourceItem], status_code=201)
def create_source(req: MediaSourceCreateRequest):
    """Configure a new media source for monitoring."""
    res = media_intelligence_service.create_source(req)
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.put("/sources/{source_id}", response_model=ApiResponse[MediaSourceItem])
def update_source(source_id: str, req: MediaSourceUpdateRequest):
    """Update settings or status of an existing media source."""
    res = media_intelligence_service.update_source(source_id, req)
    if not res:
        raise HTTPException(status_code=404, detail=f"Source {source_id} not found")
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.post("/sources/{source_id}/collect", response_model=ApiResponse[Dict[str, Any]])
def collect_source(source_id: str):
    """Trigger manual collection / feed health probe for a source."""
    res = media_intelligence_service.collect_source(source_id)
    if not res.get("success"):
        raise HTTPException(status_code=404, detail=res.get("message", "Source not found"))
    return ApiResponse(success=True, data=res, metadata=_metadata())


# 4. Public Issues Lifecycle & Tracking
@router.get("/issues", response_model=ApiResponse[PublicIssueListResponse])
def get_issues(
    category: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    is_emerging: Optional[bool] = Query(None),
    response_status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    sort_by: str = Query("priority_score"),
    sort_order: str = Query("desc"),
):
    """Search and filter public issues synthesized from media reports and field telemetry."""
    res = media_intelligence_service.get_issues(
        category=category,
        district=district,
        department=department,
        status=status,
        severity=severity,
        is_emerging=is_emerging,
        response_status=response_status,
        search=search,
        page=page,
        page_size=page_size,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.post("/issues", response_model=ApiResponse[PublicIssueItem], status_code=201)
def create_issue(req: PublicIssueCreateRequest):
    """Create a new public issue directly or from an escalated media report."""
    res = media_intelligence_service.create_issue(req)
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.get("/issues/{issue_id}", response_model=ApiResponse[PublicIssueDetailResponse])
def get_issue(issue_id: str):
    """Retrieve full audit detail, timeline, linked articles, and official responses for an issue."""
    res = media_intelligence_service.get_issue(issue_id)
    if not res:
        raise HTTPException(status_code=404, detail=f"Public issue {issue_id} not found")
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.put("/issues/{issue_id}/status", response_model=ApiResponse[PublicIssueItem])
def update_issue_status(issue_id: str, req: PublicIssueStatusRequest):
    """Transition public issue lifecycle status (e.g. Under Review, Escalating, Resolved)."""
    res = media_intelligence_service.update_issue_status(issue_id, req)
    if not res:
        raise HTTPException(status_code=404, detail=f"Public issue {issue_id} not found")
    return ApiResponse(success=True, data=res, metadata=_metadata())


# 5. Issue Clustering & Duplicate Detection
@router.get("/clusters", response_model=ApiResponse[List[IssueClusterItem]])
def get_clusters():
    """Retrieve synthesized issue clusters with article counts and common keywords."""
    clusters = media_intelligence_service.get_clusters()
    return ApiResponse(success=True, data=clusters, metadata=_metadata())


@router.post("/clusters/{cluster_id}/associate", response_model=ApiResponse[Dict[str, Any]])
def associate_cluster(cluster_id: str, payload: Dict[str, Any]):
    """Associate a news article with a specific issue cluster."""
    article_id = payload.get("article_id")
    if not article_id:
        raise HTTPException(status_code=400, detail="article_id is required")
    res = media_intelligence_service.associate_cluster(cluster_id, article_id)
    if not res.get("success"):
        raise HTTPException(status_code=404, detail=res.get("message"))
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.post("/clusters/merge", response_model=ApiResponse[Dict[str, Any]])
def merge_clusters(payload: Dict[str, Any]):
    """Merge two related clusters."""
    src = payload.get("source_cluster_id")
    tgt = payload.get("target_cluster_id")
    if not src or not tgt:
        raise HTTPException(status_code=400, detail="source_cluster_id and target_cluster_id are required")
    res = media_intelligence_service.merge_clusters(src, tgt)
    if not res.get("success"):
        raise HTTPException(status_code=404, detail=res.get("message"))
    return ApiResponse(success=True, data=res, metadata=_metadata())


# 6. Emerging Issues & Detection Engine
@router.get("/emerging-issues", response_model=ApiResponse[List[PublicIssueItem]])
def get_emerging_issues():
    """Retrieve issues flagged as emerging by volume surge, source spread, or grievance links."""
    emerging = media_intelligence_service.get_emerging_issues()
    return ApiResponse(success=True, data=emerging, metadata=_metadata())


@router.get("/emerging-issues/rules", response_model=ApiResponse[List[Dict[str, Any]]])
def get_emerging_rules():
    """Inspect transparent algorithmic rules and thresholds governing emerging issue detection."""
    rules = media_intelligence_service.get_emerging_rules()
    return ApiResponse(success=True, data=rules, metadata=_metadata())


# 7. Geographic & Departmental Intelligence
@router.get("/analytics/districts", response_model=ApiResponse[List[DistrictMediaItem]])
def get_district_analytics():
    """Retrieve media articles, issues, and response rates across all 38 Bihar districts."""
    districts = media_intelligence_service.get_district_analytics()
    return ApiResponse(success=True, data=districts, metadata=_metadata())


@router.get("/analytics/departments", response_model=ApiResponse[List[DepartmentMediaItem]])
def get_department_analytics():
    """Retrieve media articles, issues, and response rates across government departments."""
    departments = media_intelligence_service.get_department_analytics()
    return ApiResponse(success=True, data=departments, metadata=_metadata())


# 8. Narratives & Transparent Sentiment Analysis
@router.get("/narratives", response_model=ApiResponse[List[NarrativeThemeItem]])
def get_narratives():
    """Retrieve major recurring public narrative themes and sentiment breakdowns."""
    narratives = media_intelligence_service.get_narratives()
    return ApiResponse(success=True, data=narratives, metadata=_metadata())


@router.get("/sentiment", response_model=ApiResponse[Dict[str, Any]])
def get_sentiment():
    """Retrieve transparent sentiment distribution with methodological guardrails."""
    sentiment = media_intelligence_service.get_sentiment_analysis()
    return ApiResponse(success=True, data=sentiment, metadata=_metadata())


# 9. Government Response Tracking
@router.get("/responses", response_model=ApiResponse[List[GovernmentResponseItem]])
def get_responses(issue_id: Optional[str] = Query(None)):
    """Retrieve documented government responses, rebuttals, and administrative actions."""
    responses = media_intelligence_service.get_responses(issue_id=issue_id)
    return ApiResponse(success=True, data=responses, metadata=_metadata())


@router.post("/responses", response_model=ApiResponse[GovernmentResponseItem], status_code=201)
def create_response(req: GovernmentResponseCreateRequest):
    """Log official statement, press release, or field action from a department PRO."""
    res = media_intelligence_service.create_response(req)
    return ApiResponse(success=True, data=res, metadata=_metadata())


# 10. Misinformation & Verification Workflows
@router.get("/verification", response_model=ApiResponse[List[ClaimVerificationItem]])
def get_verifications(issue_id: Optional[str] = Query(None)):
    """Retrieve evidence reviews, fact-checks, and claim verification records."""
    verifications = media_intelligence_service.get_verifications(issue_id=issue_id)
    return ApiResponse(success=True, data=verifications, metadata=_metadata())


@router.post("/verification", response_model=ApiResponse[ClaimVerificationItem], status_code=201)
def create_verification(req: ClaimVerificationCreateRequest):
    """Submit a claim for fact-check and evidence review."""
    res = media_intelligence_service.create_verification(req)
    return ApiResponse(success=True, data=res, metadata=_metadata())


# 11. Categories & Executive Briefing
@router.get("/categories", response_model=ApiResponse[List[IssueCategoryItem]])
def get_categories():
    """List configurable media taxonomy categories."""
    cats = media_intelligence_service.get_categories()
    return ApiResponse(success=True, data=cats, metadata=_metadata())


@router.get("/reports", response_model=ApiResponse[Dict[str, Any]])
def get_reports(
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
):
    """Generate executive media intelligence summary report for CM and Chief Secretary review."""
    report = media_intelligence_service.get_reports_summary(date_from=date_from, date_to=date_to)
    return ApiResponse(success=True, data=report, metadata=_metadata())
