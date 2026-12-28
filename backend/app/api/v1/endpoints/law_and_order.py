"""
Endpoints for Bihar CM Law & Order Watchtower.
"""

from typing import List, Optional
from fastapi import APIRouter, Query, HTTPException, status
from app.schemas.law_and_order import (
    LawAndOrderSummaryResponse,
    DistrictStatusItem,
    PriorityAlertItem,
    LawAndOrderActionRequest,
    LawAndOrderActionResponse,
)
from app.services.law_and_order_service import law_and_order_service
from app.services.live_law_and_order_engine import live_law_and_order_engine

router = APIRouter()


@router.get(
    "/summary",
    response_model=dict,
    summary="Get Law & Order executive summary and district alert overview",
)
async def get_law_and_order_summary():
    """
    Returns executive KPIs (critical alerts, major incidents, response time, pending investigations),
    38-district status matrix, priority alerts, crime trends, and response performance.
    """
    summary = law_and_order_service.get_summary()
    return {
        "success": True,
        "message": "Law and Order summary retrieved successfully.",
        "data": summary.dict(),
    }


@router.get(
    "/districts",
    response_model=dict,
    summary="Get 38-district law & order status matrix",
)
async def get_districts_status(
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status: NORMAL, WATCH, or CRITICAL"),
):
    districts = law_and_order_service.get_districts(status=status_filter)
    return {
        "success": True,
        "message": f"Retrieved {len(districts)} district status records.",
        "data": [d.dict() for d in districts],
    }


@router.get(
    "/alerts",
    response_model=dict,
    summary="Get priority law and order alerts",
)
async def get_priority_alerts(
    district: Optional[str] = Query(None, description="Filter alerts by district"),
    severity: Optional[str] = Query(None, description="Filter alerts by severity: HIGH, MEDIUM, LOW"),
):
    alerts = law_and_order_service.get_alerts(district=district, severity=severity)
    return {
        "success": True,
        "message": f"Retrieved {len(alerts)} priority alerts.",
        "data": [a.dict() for a in alerts],
    }


@router.post(
    "/action",
    response_model=dict,
    summary="Execute CM action (Assign officer, set deadline, review status)",
)
async def execute_cm_action(request: LawAndOrderActionRequest):
    result = law_and_order_service.execute_cm_action(request)
    if not result.success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=result.message,
        )
    return {
        "success": True,
        "message": result.message,
        "data": result.dict(),
    }


@router.get(
    "/live-telemetry",
    response_model=dict,
    summary="Get autonomous live law & order telemetry feed, response metrics, and active patrol counts",
)
async def get_live_law_and_order_telemetry():
    """
    Returns real-time KPIs, Dial-112 active units, average response times,
    and a continuous stream of simulated field incidents and actions.
    """
    telemetry = live_law_and_order_engine.get_live_telemetry()
    return {
        "success": True,
        "message": "Live law and order telemetry retrieved successfully.",
        "data": telemetry.dict(),
    }


@router.get(
    "/auto-sync/status",
    response_model=dict,
    summary="Get background auto-sync telemetry engine health and countdown",
)
async def get_auto_sync_status():
    status_info = live_law_and_order_engine.get_auto_sync_status()
    return {
        "success": True,
        "message": "Auto-sync status retrieved successfully.",
        "data": status_info.dict(),
    }


@router.post(
    "/sync",
    response_model=dict,
    summary="Trigger immediate manual real-time telemetry synchronization",
)
async def trigger_manual_law_and_order_sync():
    result = live_law_and_order_engine.trigger_manual_sync()
    return {
        "success": True,
        "message": "Instant real-time telemetry sync completed successfully.",
        "data": result,
    }


@router.get(
    "/crime-breaking-news",
    response_model=dict,
    summary="Get real-time live Bihar crime breaking news (STF, heinous crime, arrests, cyber, contraband)",
)
async def get_crime_breaking_news(
    force_refresh: bool = Query(False, description="Bypass cache and force fresh RSS fetch"),
    category: Optional[str] = Query(None, description="Filter by category: HEINOUS, STF_ENCOUNTER, ARMS_SEIZURE, CYBER_CRIME, LIQUOR_SMUGGLING, EXTORTION, DIAL_112_ACTION"),
    district: Optional[str] = Query(None, description="Filter by district name"),
):
    news_resp = live_law_and_order_engine.get_crime_breaking_news(force_refresh=force_refresh)
    items = news_resp.items
    if category and category != "ALL":
        items = [it for it in items if it.category == category]
    if district and district != "ALL":
        items = [it for it in items if it.district.lower() == district.lower()]

    return {
        "success": True,
        "message": f"Retrieved {len(items)} crime breaking news items.",
        "data": {
            "total_items": len(items),
            "last_synced": news_resp.last_synced,
            "items": [it.dict() for it in items],
        },
    }

