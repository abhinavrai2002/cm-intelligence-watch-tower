"""
Service for Bihar Government Upcoming Programs & High-Priority Events.
"""

from typing import List, Optional, Dict, Any
from app.repositories.events_data import get_demo_govt_events
from app.schemas.events import (
    GovtEventItem,
    GovtEventsSummary,
    GovtEventsListResponse,
)


class EventsService:
    @staticmethod
    def get_summary() -> GovtEventsSummary:
        events = get_demo_govt_events()
        total = len(events)
        cm_events = sum(1 for e in events if e.get("is_cm_event", False))
        confirmed = sum(1 for e in events if e.get("status") == "CONFIRMED")
        this_week = sum(1 for e in events if e.get("days_remaining", 99) <= 7)
        this_month = sum(1 for e in events if e.get("days_remaining", 99) <= 30)
        depts = len(set(e.get("lead_department_code") for e in events))
        districts = len(set(e.get("district") for e in events))

        cat_breakdown: Dict[str, int] = {}
        for e in events:
            cat = e.get("category", "OTHER")
            cat_breakdown[cat] = cat_breakdown.get(cat, 0) + 1

        return GovtEventsSummary(
            total_upcoming_events=total,
            cm_events_count=cm_events,
            confirmed_events_count=confirmed,
            this_week_events_count=this_week,
            this_month_events_count=this_month,
            participating_departments_count=depts,
            covered_districts_count=districts,
            categories_breakdown=cat_breakdown,
        )

    @classmethod
    def get_events(
        cls,
        category: Optional[str] = None,
        district: Optional[str] = None,
        status: Optional[str] = None,
        timeframe: Optional[str] = None,  # "WEEK", "MONTH", "ALL"
        search: Optional[str] = None,
    ) -> GovtEventsListResponse:
        all_events = get_demo_govt_events()
        filtered = list(all_events)

        if category and category.upper() != "ALL":
            cat_upper = category.upper()
            filtered = [
                e for e in filtered
                if e["category"].upper() == cat_upper
                or cat_upper in e["category_label_hi"]
            ]

        if district and district.upper() != "ALL":
            filtered = [e for e in filtered if e["district"].lower() == district.lower()]

        if status and status.upper() != "ALL":
            filtered = [e for e in filtered if e["status"].upper() == status.upper()]

        if timeframe and timeframe.upper() != "ALL":
            if timeframe.upper() == "WEEK":
                filtered = [e for e in filtered if e.get("days_remaining", 99) <= 7]
            elif timeframe.upper() == "MONTH":
                filtered = [e for e in filtered if e.get("days_remaining", 99) <= 30]

        if search:
            q = search.lower().strip()
            filtered = [
                e for e in filtered
                if q in e["title_hi"].lower()
                or q in e["title_en"].lower()
                or q in e["venue"].lower()
                or q in e["district"].lower()
                or q in e["lead_department"].lower()
                or q in e["presided_by"].lower()
            ]

        # Sort by days_remaining ascending
        filtered.sort(key=lambda x: x.get("days_remaining", 99))

        all_categories = sorted(list(set(e["category"] for e in all_events)))
        all_districts = sorted(list(set(e["district"] for e in all_events)))

        event_items = [GovtEventItem(**e) for e in filtered]
        summary = cls.get_summary()

        return GovtEventsListResponse(
            total=len(all_events),
            filtered=len(filtered),
            categories=all_categories,
            districts=all_districts,
            events=event_items,
            summary=summary,
        )

    @staticmethod
    def get_event_by_id(event_id: str) -> Optional[GovtEventItem]:
        events = get_demo_govt_events()
        for e in events:
            if e["id"].upper() == event_id.upper():
                return GovtEventItem(**e)
        return None
        for e in DEMO_GOVT_EVENTS:
            if e["id"].upper() == event_id.upper():
                return GovtEventItem(**e)
        return None
