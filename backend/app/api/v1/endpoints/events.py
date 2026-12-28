"""
Endpoints for Bihar Government Upcoming Programs & High-Priority Events Intelligence.
"""

from typing import Optional
from fastapi import APIRouter, status, HTTPException, Query
from app.schemas.common import ApiResponse
from app.schemas.events import (
    GovtEventItem,
    GovtEventsSummary,
    GovtEventsListResponse,
)
from app.services.events_service import EventsService

router = APIRouter()


@router.get(
    "/events/upcoming",
    response_model=ApiResponse[GovtEventsListResponse],
    status_code=status.HTTP_200_OK,
    summary="Get Upcoming Bihar Government Events & Programs",
    description="Returns high-priority scheduled Bihar government programs, cabinet meetings, summits, and inaugurations with countdowns and briefing details.",
)
async def get_upcoming_events(
    category: Optional[str] = Query(None, description="Filter by event category"),
    district: Optional[str] = Query(None, description="Filter by district"),
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status"),
    timeframe: Optional[str] = Query(None, description="Filter by timeframe (WEEK, MONTH, ALL)"),
    search: Optional[str] = Query(None, description="Search term across title, venue, or department"),
) -> ApiResponse[GovtEventsListResponse]:
    data = EventsService.get_events(
        category=category,
        district=district,
        status=status_filter,
        timeframe=timeframe,
        search=search,
    )
    return ApiResponse(
        data=data,
        message="Upcoming Bihar government events retrieved successfully.",
    )


@router.get(
    "/events/summary",
    response_model=ApiResponse[GovtEventsSummary],
    status_code=status.HTTP_200_OK,
    summary="Get Upcoming Events Summary Metrics",
    description="Returns aggregate metrics including countdowns, CM events count, and category breakdown.",
)
async def get_events_summary() -> ApiResponse[GovtEventsSummary]:
    summary = EventsService.get_summary()
    return ApiResponse(
        data=summary,
        message="Events summary retrieved successfully.",
    )


@router.get(
    "/events/{event_id}",
    response_model=ApiResponse[GovtEventItem],
    status_code=status.HTTP_200_OK,
    summary="Get Detailed Event Dossier",
    description="Returns comprehensive briefing points, agenda, and coordination officers for a specific event.",
)
async def get_event_detail(event_id: str) -> ApiResponse[GovtEventItem]:
    event = EventsService.get_event_by_id(event_id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Government event '{event_id}' not found.",
        )
    return ApiResponse(
        data=event,
        message="Event dossier retrieved successfully.",
    )
