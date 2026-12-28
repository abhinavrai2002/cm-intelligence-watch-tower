"""
Pydantic Schemas for Bihar CM Law & Order Watchtower.
"""

from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


class LawAndOrderKpis(BaseModel):
    active_critical_alerts: int = Field(4, description="Count of active critical law & order alerts")
    major_incidents: int = Field(12, description="Major incidents under active monitoring")
    avg_police_response_min: float = Field(11.18, description="Average emergency police response time in minutes")
    pending_investigations: int = Field(86, description="Total pending investigations across state")


class DistrictStatusItem(BaseModel):
    district_name: str
    status: str = Field(..., description="NORMAL, WATCH, or CRITICAL")
    status_label_hi: str
    status_label_en: str
    incident_count: int
    avg_response_min: float
    critical_alerts_count: int
    sp_name: str
    last_updated: str


class PriorityAlertItem(BaseModel):
    id: str
    title: str
    title_hi: str
    district: str
    timestamp: str
    severity: str = Field(..., description="HIGH, MEDIUM, or LOW")
    category: str
    status: str
    action_required: str
    assigned_officer: Optional[str] = None
    deadline: Optional[str] = None


class CrimeTrendMonth(BaseModel):
    month: str
    reported_crimes: int


class DistrictResponseTime(BaseModel):
    district: str
    response_min: float
    status: str  # optimal, normal, watch


class LawAndOrderActionRequest(BaseModel):
    alert_id: str
    action_type: str = Field(..., description="ASSIGN_OFFICER, SET_DEADLINE, or REVIEW_STATUS")
    assigned_officer: Optional[str] = None
    deadline: Optional[str] = None
    notes: Optional[str] = None


class LawAndOrderActionResponse(BaseModel):
    success: bool
    message: str
    alert_id: str
    updated_status: str
    assigned_officer: Optional[str]
    deadline: Optional[str]


class LawAndOrderSummaryResponse(BaseModel):
    kpis: LawAndOrderKpis
    district_statuses: List[DistrictStatusItem]
    priority_alerts: List[PriorityAlertItem]
    crime_trends: List[CrimeTrendMonth]
    crime_trend_delta_pct: float
    district_responses: List[DistrictResponseTime]
    total_districts: int
    critical_districts_count: int
    watch_districts_count: int
    normal_districts_count: int
    last_synced: str


class LiveTelemetryEvent(BaseModel):
    id: str
    type: str = Field(..., description="DIAL_112_DISPATCH, FIR_FILED, FLAG_MARCH, HOTSPOT_CLEARED, CASE_RESOLVED")
    title_hi: str
    title_en: str
    district: str
    timestamp: str
    severity: str = Field(..., description="INFO, WARNING, CRITICAL, SUCCESS")
    response_time_min: Optional[float] = None
    patrol_unit: Optional[str] = None


class CrimeBreakingNewsItem(BaseModel):
    id: str
    title: str
    district: str
    category: str = Field(..., description="HEINOUS, STF_ENCOUNTER, ARMS_SEIZURE, CYBER_CRIME, LIQUOR_SMUGGLING, EXTORTION, DIAL_112_ACTION")
    category_label_hi: str
    source: str
    relative_time: str
    severity: str = Field(..., description="CRITICAL, WARNING, SUCCESS")
    fir_or_dispatch_ref: Optional[str] = None
    link: Optional[str] = None
    pub_date: Optional[str] = None


class CrimeBreakingNewsResponse(BaseModel):
    success: bool = True
    total_items: int
    last_synced: str
    items: List[CrimeBreakingNewsItem]


class LiveTelemetryResponse(BaseModel):
    kpis: Dict[str, Any]
    live_events: List[LiveTelemetryEvent]
    district_quick_stats: Dict[str, int]
    sync_interval_sec: int
    last_sync_timestamp: str
    auto_sync_active: bool
    total_events_processed: int
    crime_breaking_news: Optional[List[CrimeBreakingNewsItem]] = None


class AutoSyncStatusResponse(BaseModel):
    status: str
    last_sync: str
    next_sync_in_sec: int
    total_events_processed: int
    active_patrol_vehicles: int

