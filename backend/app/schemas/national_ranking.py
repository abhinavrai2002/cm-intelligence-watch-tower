from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class NationalIndexKpiSummary(BaseModel):
    total_tracked_indices: int = Field(..., description="Total national rankings tracked")
    bihar_average_rank: float = Field(..., description="Bihar average rank position across tracked indices")
    indices_improving: int = Field(..., description="Number of indices showing rank improvement")
    indices_declining: int = Field(..., description="Number of indices showing rank decline")
    indices_attention_required: int = Field(..., description="Number of indices needing urgent intervention")
    upcoming_assessments_count: int = Field(..., description="Assessments scheduled in next 6-12 months")
    top_performing_index: str = Field(..., description="Highest ranked index for Bihar")
    lowest_performing_index: str = Field(..., description="Lowest ranked index for Bihar")
    last_updated: str = Field(..., description="Timestamp of telemetry refresh")
    is_demo_data: bool = True


class NationalIndexItem(BaseModel):
    index_id: str
    name: str
    short_name: str
    category: str
    publisher: str
    assessment_year: str
    publication_date: Optional[str] = None
    bihar_rank: int
    total_states: int = 28
    bihar_score: float
    score_scale: str = "0-100"
    ranking_direction: str = "LOWER_IS_BETTER"
    previous_rank: Optional[int] = None
    previous_score: Optional[float] = None
    rank_change: int = 0
    score_change: float = 0.0
    trend: str = "STABLE"  # IMPROVING, DECLINING, STABLE, NEW
    assessment_status: str = "PUBLISHED"  # PUBLISHED, UPCOMING, HISTORICAL
    verification_status: str = "DEMO_DATA"  # VERIFIED, PENDING_VERIFICATION, UNVERIFIED, DEMO_DATA
    data_source: str
    source_url: Optional[str] = None
    lead_department: str
    lead_department_code: str
    supporting_departments: List[str] = []
    description: Optional[str] = None
    performance_summary: Optional[str] = None
    weak_indicators_count: int = 0
    strong_indicators_count: int = 0
    is_demo: bool = True
    is_live_updated: bool = False
    live_update_badge: Optional[str] = None
    live_movement_text: Optional[str] = None
    last_synced_at: Optional[str] = None


class NationalIndexHistoryPoint(BaseModel):
    year: str
    rank: int
    total_states: int = 28
    score: float
    national_average: Optional[float] = None
    top_state: Optional[str] = None
    top_score: Optional[float] = None
    is_demo: bool = True


class NationalIndexIndicatorItem(BaseModel):
    indicator_code: str
    index_id: str
    indicator_name: str
    category: str
    weight_pct: float
    bihar_score: float
    benchmark_score: float
    unit: str = "%"
    indicator_rank: Optional[int] = None
    previous_score: Optional[float] = None
    trend: str = "STABLE"
    performance_status: str = "NORMAL"  # STRONG, WEAK, NORMAL
    responsible_department: str
    department_code: str
    potential_intervention: Optional[str] = None
    is_demo: bool = True


class StateComparisonItem(BaseModel):
    state_code: str
    state_name: str
    rank: int
    score: float
    is_bihar: bool = False
    rank_difference_vs_bihar: int = 0
    score_difference_vs_bihar: float = 0.0


class NationalIndexComparisonResponse(BaseModel):
    index_id: str
    index_name: str
    assessment_year: str
    score_scale: str
    is_comparable: bool = True
    comparability_notes: Optional[str] = None
    states: List[StateComparisonItem]
    national_benchmark_score: Optional[float] = None
    top_performer: Optional[str] = None


class ImprovementOpportunityItem(BaseModel):
    id: str
    index_id: str
    index_name: str
    opportunity_type: str  # RANK_DECLINE, NEAR_THRESHOLD, WEAK_INDICATOR, UPCOMING_ASSESSMENT, STAGNANT
    title: str
    current_position: str
    target_position: str
    gap_description: str
    primary_department: str
    department_code: str
    potential_impact: str
    recommended_action: str
    rule_trigger: str
    severity: str = "MEDIUM"  # CRITICAL, HIGH, MEDIUM, LOW
    is_rule_based: bool = True
    is_demo: bool = True


class NationalRankingInsightItem(BaseModel):
    insight_code: str
    insight_type: str  # DETERIORATION, IMPROVEMENT, SCORE_DECLINE, UPCOMING_ASSESSMENT, WEAK_INDICATOR, FRESHNESS_WARNING
    title: str
    description: str
    severity: str = "MEDIUM"  # CRITICAL, WARNING, OPPORTUNITY, INFO
    related_index_id: Optional[str] = None
    related_index_name: Optional[str] = None
    related_department: Optional[str] = None
    data_source: str
    generated_date: str
    action_label: Optional[str] = None
    action_route: Optional[str] = None
    is_rules_based: bool = True
    is_demo: bool = True


class AssessmentCalendarItem(BaseModel):
    index_id: str
    index_name: str
    publisher: str
    expected_period: str
    expected_date: Optional[str] = None
    responsible_department: str
    preparation_status: str  # ON_SCHEDULE, PREPARATION_UNDERWAY, DELAYED_SUBMISSION, COMPLETED
    data_collection_status: str  # IN_PROGRESS, NOT_STARTED, DATA_SUBMITTED
    last_assessment_year: str
    notes: Optional[str] = None
    is_estimated_date: bool = True
    is_demo: bool = True


class DepartmentRankingMappingItem(BaseModel):
    department_code: str
    department_name: str
    total_associated_indices: int
    total_indicators_monitored: int
    lead_indices: List[str]
    supporting_indices: List[str]
    is_provisional: bool = True


class SourceVerificationItem(BaseModel):
    source_id: str
    organization: str
    title: str
    source_url: Optional[str] = None
    publication_date: str
    data_collection_period: str
    verification_status: str  # VERIFIED, PENDING_VERIFICATION, UNVERIFIED, DEMO_DATA
    verified_by: Optional[str] = None
    indices_covered: List[str]
    notes: Optional[str] = None


class NationalRankingListResponse(BaseModel):
    total: int
    filtered: int
    page: int
    page_size: int
    total_pages: int
    indices: List[NationalIndexItem]


class NationalRankingSummaryResponse(BaseModel):
    kpi_summary: NationalIndexKpiSummary
    top_improving: List[NationalIndexItem]
    priority_attention: List[NationalIndexItem]
    upcoming_assessments: List[AssessmentCalendarItem]
    recent_insights: List[NationalRankingInsightItem]
    last_updated: str
    is_demo_data: bool = True


class NationalIndexDetailResponse(BaseModel):
    index: NationalIndexItem
    history: List[NationalIndexHistoryPoint]
    indicators: List[NationalIndexIndicatorItem]
    peer_states: List[StateComparisonItem]
    opportunities: List[ImprovementOpportunityItem]
    calendar_entry: Optional[AssessmentCalendarItem] = None
    is_demo_data: bool = True


class LiveRankingShiftAlert(BaseModel):
    id: str
    index_id: str
    title_hi: str
    title_en: str
    movement: str
    score_delta: str
    badge_color: str = "emerald"
    source: str
    timestamp: str
    lead_dept: str


class LiveRankingTelemetryResponse(BaseModel):
    is_automated: bool = True
    auto_sync_interval_seconds: int = 60
    last_sync_timestamp: str
    total_tracked_indices: int
    live_shift_alerts: List[LiveRankingShiftAlert]
    connected_portals: List[str]
    average_state_rank: float
    improving_indices_count: int
    priority_interventions_count: int
    total_live_updates_count: int

