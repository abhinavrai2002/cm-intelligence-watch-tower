from datetime import date, datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class MediaOverviewKpis(BaseModel):
    """Executive KPI summary for Media & Public Issue Intelligence."""
    total_monitored_articles: int
    articles_today: int
    articles_this_week: int
    articles_this_month: int
    active_public_issues: int
    emerging_issues: int
    escalating_issues: int
    critical_issues: int
    issues_requiring_response: int
    issues_with_documented_response: int
    districts_with_active_issues: int
    departments_associated_count: int
    unreviewed_claims_count: int
    healthy_sources_count: int
    last_synced: str
    is_demo_data: bool = True


class MediaArticleItem(BaseModel):
    """Monitored Media Article Record."""
    id: int
    article_id: str
    headline: str
    summary: str
    content: Optional[str] = None
    source_id: Optional[str] = None
    source_name: str
    source_type: str
    source_url: Optional[str] = None
    publication_date: str
    publication_time: Optional[str] = None
    ingestion_date: str
    language: str
    news_category: str
    district_code: str
    district_name: str
    division: str
    department_code: Optional[str] = None
    department_name: Optional[str] = None
    related_public_issue_id: Optional[str] = None
    related_announcement_id: Optional[str] = None
    related_grievance_id: Optional[str] = None
    related_project_id: Optional[str] = None
    sentiment: str
    severity: str
    verification_status: str
    tags: Optional[str] = None
    processing_status: str
    ingestion_method: str
    is_demo: bool = True


class MediaArticleCreateRequest(BaseModel):
    """Input payload to register or ingest a new media article."""
    headline: str = Field(..., min_length=5, max_length=500)
    summary: str = Field(..., min_length=10)
    content: Optional[str] = None
    source_name: str = Field(..., min_length=2, max_length=128)
    source_type: str = "Digital News"
    source_url: Optional[str] = None
    publication_date: Optional[str] = None
    language: str = "Hindi"
    news_category: str
    district_code: str
    district_name: str
    division: Optional[str] = None
    department_code: Optional[str] = None
    department_name: Optional[str] = None
    related_public_issue_id: Optional[str] = None
    sentiment: str = "Neutral"
    severity: str = "MODERATE"
    tags: Optional[str] = None
    ingestion_method: str = "MANUAL"


class MediaArticleUpdateRequest(BaseModel):
    """Update media article metadata and linkages."""
    headline: Optional[str] = None
    summary: Optional[str] = None
    sentiment: Optional[str] = None
    severity: Optional[str] = None
    verification_status: Optional[str] = None
    related_public_issue_id: Optional[str] = None
    department_code: Optional[str] = None
    department_name: Optional[str] = None
    tags: Optional[str] = None


class MediaSourceItem(BaseModel):
    """Configured Media Source Record."""
    id: int
    source_id: str
    source_name: str
    source_url: Optional[str] = None
    source_type: str
    language: str
    coverage_region: str
    district_coverage: Optional[str] = None
    status: str
    collection_method: str
    last_successful_collection: Optional[str] = None
    last_collection_attempt: Optional[str] = None
    collection_status: str
    articles_collected_count: int
    notes: Optional[str] = None


class MediaSourceCreateRequest(BaseModel):
    """Add a new monitored media source."""
    source_name: str = Field(..., min_length=2, max_length=128)
    source_url: Optional[str] = None
    source_type: str = "Digital News"
    language: str = "Hindi"
    coverage_region: str = "Bihar Statewide"
    collection_method: str = "RSS"
    notes: Optional[str] = None


class MediaSourceUpdateRequest(BaseModel):
    """Update media source settings."""
    source_name: Optional[str] = None
    source_url: Optional[str] = None
    status: Optional[str] = None
    collection_status: Optional[str] = None
    notes: Optional[str] = None


class PublicIssueItem(BaseModel):
    """Public Issue Master Record."""
    id: int
    issue_id: str
    issue_title: str
    issue_description: str
    issue_category: str
    issue_subcategory: Optional[str] = None
    district_code: str
    district_name: str
    division: str
    related_location: Optional[str] = None
    department_code: str
    department_name: str
    issue_origin: str
    first_identified_date: str
    last_updated_date: str
    status: str
    severity: str
    priority_score: float
    issue_trend: str
    is_emerging: bool
    emerging_reason: Optional[str] = None
    articles_count: int
    unique_sources_count: int
    districts_affected_count: int
    related_grievance_ids: Optional[str] = None
    related_announcement_ids: Optional[str] = None
    related_project_ids: Optional[str] = None
    response_status: str
    verification_status: str
    evidence_sources: Optional[str] = None
    review_notes: Optional[str] = None
    cluster_id: Optional[str] = None
    is_demo: bool = True


class PublicIssueCreateRequest(BaseModel):
    """Create a new public issue directly or from an article."""
    issue_title: str = Field(..., min_length=5, max_length=255)
    issue_description: str = Field(..., min_length=10)
    issue_category: str
    issue_subcategory: Optional[str] = None
    district_code: str
    district_name: str
    division: Optional[str] = None
    related_location: Optional[str] = None
    department_code: str
    department_name: str
    severity: str = "MODERATE"
    issue_origin: str = "MEDIA_REPORT"
    related_article_id: Optional[str] = None
    related_grievance_id: Optional[str] = None
    related_announcement_id: Optional[str] = None


class PublicIssueStatusRequest(BaseModel):
    """Transition public issue lifecycle status."""
    status: str
    remarks: str
    action_by: Optional[str] = "Admin / Media Cell"
    severity: Optional[str] = None


class IssueClusterItem(BaseModel):
    """Clustered related issues/articles."""
    id: int
    cluster_id: str
    cluster_title: str
    category: str
    district_name: str
    article_count: int
    sources_count: int
    first_detected_date: str
    latest_article_date: str
    status: str
    severity: str
    similarity_keywords: Optional[str] = None
    government_response_status: str


class GovernmentResponseItem(BaseModel):
    """Documented official action or communication."""
    id: int
    response_id: str
    related_issue_id: str
    related_article_id: Optional[str] = None
    department_code: str
    department_name: str
    response_description: str
    response_type: str
    response_date: str
    response_source: str
    response_url: Optional[str] = None
    response_status: str
    action_type: str
    evidence: Optional[str] = None
    verification_status: str
    reviewer: Optional[str] = None
    remarks: Optional[str] = None


class GovernmentResponseCreateRequest(BaseModel):
    """Log an official government response."""
    related_issue_id: str
    related_article_id: Optional[str] = None
    department_code: str
    department_name: str
    response_description: str = Field(..., min_length=10)
    response_type: str = "Official Statement"
    action_type: str = "COMMUNICATION"
    response_source: str = "Department PRO Press Note"
    response_url: Optional[str] = None
    evidence: Optional[str] = None
    remarks: Optional[str] = None


class ClaimVerificationItem(BaseModel):
    """Evidence review and fact-check verification item."""
    id: int
    verification_id: str
    article_id: Optional[str] = None
    issue_id: Optional[str] = None
    claim_text: str
    claim_source: str
    review_status: str
    evidence_text: Optional[str] = None
    evidence_source: Optional[str] = None
    reviewer_name: Optional[str] = None
    review_date: str
    review_notes: Optional[str] = None
    contradictory_points: Optional[str] = None
    is_demo: bool = True


class ClaimVerificationCreateRequest(BaseModel):
    """Submit a claim for verification review."""
    article_id: Optional[str] = None
    issue_id: Optional[str] = None
    claim_text: str = Field(..., min_length=5)
    claim_source: str
    review_status: str = "Under Review"
    evidence_text: Optional[str] = None
    evidence_source: Optional[str] = None
    reviewer_name: Optional[str] = "Fact-Check Cell"
    review_notes: Optional[str] = None
    contradictory_points: Optional[str] = None


class MediaAlertItem(BaseModel):
    """Early warning public issue notification."""
    id: int
    alert_id: str
    alert_type: str
    title: str
    description: str
    related_issue_id: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    department_code: Optional[str] = None
    department_name: Optional[str] = None
    severity: str
    reason: str
    alert_timestamp: str
    status: str
    review_notes: Optional[str] = None
    assigned_role: Optional[str] = None


class MediaTimelineItem(BaseModel):
    """Chronological event log for an issue."""
    id: int
    issue_id: str
    event_type: str
    from_status: Optional[str] = None
    to_status: Optional[str] = None
    action_by: str
    remarks: str
    event_date: str


class DistrictMediaItem(BaseModel):
    """District level media and issue intelligence roll-up."""
    district_code: str
    district_name: str
    division: str
    total_articles: int
    active_issues: int
    emerging_issues: int
    critical_issues: int
    grievance_linked_issues: int
    response_rate_pct: float
    top_category: str


class DepartmentMediaItem(BaseModel):
    """Department level media and issue intelligence roll-up."""
    department_code: str
    department_name: str
    total_articles: int
    active_issues: int
    critical_issues: int
    responses_documented: int
    verified_resolutions: int
    response_rate_pct: float
    top_recurring_issue: str


class NarrativeThemeItem(BaseModel):
    """Recurring public narrative theme."""
    narrative_id: str
    theme_title: str
    category: str
    articles_count: int
    districts_count: int
    sentiment_breakdown: Dict[str, int]
    trend: str
    sample_headlines: List[str]


class IssueCategoryItem(BaseModel):
    """Taxonomy category for media issues."""
    category_code: str
    category_name: str
    description: str
    default_severity: str
    is_active: bool = True


class MediaDetailResponse(BaseModel):
    """Full detail view for a monitored news article."""
    article: MediaArticleItem
    related_issue: Optional[PublicIssueItem] = None
    timeline: List[MediaTimelineItem] = []
    verifications: List[ClaimVerificationItem] = []
    responses: List[GovernmentResponseItem] = []


class PublicIssueDetailResponse(BaseModel):
    """Full detail view for a public issue."""
    issue: PublicIssueItem
    related_articles: List[MediaArticleItem] = []
    timeline: List[MediaTimelineItem] = []
    responses: List[GovernmentResponseItem] = []
    verifications: List[ClaimVerificationItem] = []


class MediaArticleListResponse(BaseModel):
    """Paginated list of media articles."""
    items: List[MediaArticleItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class PublicIssueListResponse(BaseModel):
    """Paginated list of public issues."""
    items: List[PublicIssueItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class TrendingTopicItem(BaseModel):
    """Live breaking news and trending topic record with multi-platform telemetry."""
    id: int
    rank: int
    title: str
    english_title: str
    category: str
    mention_volume: str
    velocity: str
    sentiment: str  # POSITIVE, NEUTRAL, CRITICAL
    sentiment_score: float
    platform: str
    trending_status: str  # RISING, VIRAL, PEAKING, STABLE, BREAKING
    href: str
    department: Optional[str] = None
    district: Optional[str] = None
    summary: Optional[str] = None
    source_url: Optional[str] = None
    pub_time: Optional[str] = None
    platform_type: Optional[str] = "PRESS"  # TWITTER, YOUTUBE, PRESS, TV, GOV, SOCIAL
    platform_icon: Optional[str] = None
    is_breaking: Optional[bool] = True


class TrendingTopicsResponse(BaseModel):
    """Live auto-updated breaking news & trending topics collection from all platforms."""
    items: List[TrendingTopicItem]
    total: int
    current_cycle_slot: str
    last_updated: str
    next_update_due: str
    cycle_hours: int = 4
    sentiment_breakdown: Dict[str, int]
    headline: Optional[str] = "बिहार लाइव ब्रेकिंग न्यूज़"
    platforms_monitored: Optional[List[str]] = [
        "𝕏 (Twitter)",
        "YouTube Live",
        "Dainik Jagran",
        "Prabhat Khabar",
        "Live Hindustan",
        "Amar Ujala",
        "Aaj Tak / India TV",
        "PIB / IPRD Bihar",
    ]
    active_sources_count: Optional[int] = 8

