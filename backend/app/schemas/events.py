"""
Schemas for Bihar Government Upcoming Events & Programs Intelligence.
"""

from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from pydantic import BaseModel, Field


class GovtEventItem(BaseModel):
    id: str = Field(..., description="Unique event identifier (e.g., EVT-BIH-01)")
    title_hi: str = Field(..., description="Event title in Hindi")
    title_en: str = Field(..., description="Event title in English")
    category: str = Field(..., description="Category code (CABINET, INAUGURATION, EMPLOYMENT, etc.)")
    category_label_hi: str = Field(..., description="Category label in Hindi")
    event_date: str = Field(..., description="Event date (YYYY-MM-DD)")
    event_time: str = Field(..., description="Event time string with IST")
    days_remaining: int = Field(..., description="Calculated countdown in days")
    countdown_label: str = Field(..., description="Display countdown string (e.g., '3 दिन शेष')")
    venue: str = Field(..., description="Event venue")
    district: str = Field(..., description="District name (Patna, Gaya, Nalanda, etc.)")
    lead_department: str = Field(..., description="Organizing department name")
    lead_department_code: str = Field(..., description="Organizing department short code")
    presided_by: str = Field(..., description="Chief guest / leader presiding the event")
    status: str = Field(..., description="Event status: CONFIRMED, PREPARATIONS_UNDERWAY, SCHEDULED, UPCOMING")
    status_label_hi: str = Field(..., description="Status badge in Hindi")
    agenda_points: List[str] = Field(default_factory=list, description="Key agenda points to be executed")
    expected_attendees: str = Field(..., description="Expected crowd / delegates")
    key_initiatives: List[str] = Field(default_factory=list, description="Key schemes/initiatives involved")
    priority_level: str = Field(default="HIGH", description="CRITICAL, HIGH, STANDARD")
    is_cm_event: bool = Field(default=True, description="Whether Hon'ble CM is attending in person")
    coordinating_officer: str = Field(..., description="Coordinating nodal officer designation")
    livestream_available: bool = Field(default=True, description="Whether live webcast will be broadcast")


class GovtEventsSummary(BaseModel):
    total_upcoming_events: int
    cm_events_count: int
    confirmed_events_count: int
    this_week_events_count: int
    this_month_events_count: int
    participating_departments_count: int
    covered_districts_count: int
    categories_breakdown: Dict[str, int]
    last_updated: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class GovtEventsListResponse(BaseModel):
    total: int
    filtered: int
    categories: List[str]
    districts: List[str]
    events: List[GovtEventItem]
    summary: GovtEventsSummary
