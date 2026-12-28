"""Executive Dashboard API Endpoints for CM Intelligence Watchtower (Phase 2)."""

from typing import Optional
from fastapi import APIRouter, Query, status

from app.schemas.common import ApiResponse
from app.schemas.dashboard import (
    ExecutiveDashboardSummary,
    AnnouncementOverviewResponse,
    DepartmentPerformanceResponse,
    GrievanceOverviewResponse,
    AlertsOverviewResponse,
    FinancialOverviewResponse,
    ActivityFeedResponse,
    DistrictMapResponse,
)
from app.schemas.media_intelligence import TrendingTopicsResponse
from app.services.media_intelligence_service import media_intelligence_service
from app.services.dashboard_service import DashboardService

router = APIRouter()


@router.get(
    "/dashboard/summary",
    response_model=ApiResponse[ExecutiveDashboardSummary],
    status_code=status.HTTP_200_OK,
    summary="Executive CM Dashboard Consolidated Summary",
    description="Delivers the master governance overview: 8 KPI cards, district telemetry, announcement status, development progress, departmental performance, grievances, alerts, and finances.",
)
async def get_dashboard_summary() -> ApiResponse[ExecutiveDashboardSummary]:
    summary = await DashboardService.get_dashboard_summary()
    return ApiResponse(
        success=True,
        message="Executive CM Dashboard telemetry retrieved successfully",
        data=summary,
    )


@router.get(
    "/dashboard/trending",
    response_model=ApiResponse[TrendingTopicsResponse],
    status_code=status.HTTP_200_OK,
    summary="Live Top 5 Trending Topics / Breaking News",
    description="Returns live breaking news and trending topics across Bihar, auto-updated from all platforms.",
)
async def get_dashboard_trending(
    refresh: bool = Query(False, description="Force immediate on-demand refresh"),
) -> ApiResponse[TrendingTopicsResponse]:
    trending = media_intelligence_service.get_trending_topics(force_refresh=refresh)
    return ApiResponse(
        success=True,
        message="Live Bihar Breaking News retrieved successfully",
        data=trending,
    )


@router.get(
    "/dashboard/breaking-news",
    response_model=ApiResponse[TrendingTopicsResponse],
    status_code=status.HTTP_200_OK,
    summary="Live Multi-Platform Bihar Breaking News",
    description="Returns real-time live breaking news across all platforms (X, YouTube, Press, TV, Govt).",
)
async def get_dashboard_breaking_news(
    refresh: bool = Query(False, description="Force immediate on-demand refresh from all platforms"),
) -> ApiResponse[TrendingTopicsResponse]:
    breaking = media_intelligence_service.get_trending_topics(force_refresh=refresh)
    return ApiResponse(
        success=True,
        message="Live Bihar Multi-Platform Breaking News retrieved successfully",
        data=breaking,
    )


@router.get(
    "/dashboard/announcements",
    response_model=ApiResponse[AnnouncementOverviewResponse],
    status_code=status.HTTP_200_OK,
    summary="CM Announcements Implementation Overview",
    description="Returns announcement completion metrics, status distribution, and list with search, status, priority, and department filters.",
)
async def get_dashboard_announcements(
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status (COMPLETED, IN_PROGRESS, DELAYED, NOT_STARTED)"),
    priority: Optional[str] = Query(None, description="Filter by priority (CRITICAL, HIGH, MEDIUM, LOW)"),
    department: Optional[str] = Query(None, description="Filter by department code or name"),
    search: Optional[str] = Query(None, description="Search announcement title, ID, or district coverage"),
    limit: int = Query(50, ge=1, le=100, description="Page limit"),
    offset: int = Query(0, ge=0, description="Page offset"),
) -> ApiResponse[AnnouncementOverviewResponse]:
    data = await DashboardService.get_announcements(
        status=status_filter,
        priority=priority,
        department=department,
        search=search,
        limit=limit,
        offset=offset,
    )
    return ApiResponse(
        success=True,
        message=f"Retrieved {data.total_filtered} announcements (completion: {data.completion_percentage}%)",
        data=data,
    )


@router.get(
    "/dashboard/departments",
    response_model=ApiResponse[DepartmentPerformanceResponse],
    status_code=status.HTTP_200_OK,
    summary="Departmental Performance Overview",
    description="Returns cross-departmental initiative counts, completion rates, budget utilization, and performance grades.",
)
async def get_dashboard_departments(
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status (ON_TRACK, ATTENTION, CRITICAL)"),
    search: Optional[str] = Query(None, description="Search by department name or minister"),
    sort_by: Optional[str] = Query("score", description="Sort by 'score', 'spend', or 'delayed'"),
) -> ApiResponse[DepartmentPerformanceResponse]:
    data = await DashboardService.get_department_performance(
        status=status_filter,
        search=search,
        sort_by=sort_by,
    )
    return ApiResponse(
        success=True,
        message=f"Retrieved performance metrics for {data.total_departments} government departments",
        data=data,
    )


@router.get(
    "/dashboard/grievances",
    response_model=ApiResponse[GrievanceOverviewResponse],
    status_code=status.HTTP_200_OK,
    summary="Public Grievances Overview",
    description="Returns citizen grievance intake, resolution velocity, priority breakdown, and sanitized recent cases from BPGRA and Janta Darbar.",
)
async def get_dashboard_grievances() -> ApiResponse[GrievanceOverviewResponse]:
    data = await DashboardService.get_grievances()
    return ApiResponse(
        success=True,
        message=f"Public grievance metrics retrieved (Resolution rate: {data.resolution_rate_pct}%)",
        data=data,
    )


@router.get(
    "/dashboard/alerts",
    response_model=ApiResponse[AlertsOverviewResponse],
    status_code=status.HTTP_200_OK,
    summary="Executive Alerts & Priority Watch items",
    description="Categorized alerts for critical project delays, deadline approaches, grievance escalations, department performance concerns, and disaster telemetry.",
)
async def get_dashboard_alerts(
    priority: Optional[str] = Query(None, description="Filter by priority (CRITICAL, HIGH, MEDIUM, LOW)"),
    alert_type: Optional[str] = Query(None, description="Filter by alert category"),
) -> ApiResponse[AlertsOverviewResponse]:
    data = await DashboardService.get_alerts(priority=priority, alert_type=alert_type)
    return ApiResponse(
        success=True,
        message=f"Retrieved {data.total_alerts} active executive alerts ({data.critical_alerts_count} critical)",
        data=data,
    )


@router.get(
    "/dashboard/financial-overview",
    response_model=ApiResponse[FinancialOverviewResponse],
    status_code=status.HTTP_200_OK,
    summary="Financial & Development Capital Expenditure Overview",
    description="Treasury cash flow liquidity, capital outlay ratio, departmental budget utilization comparisons, and flagship project financial burn rates.",
)
async def get_dashboard_financial_overview() -> ApiResponse[FinancialOverviewResponse]:
    data = await DashboardService.get_financial_overview()
    return ApiResponse(
        success=True,
        message=f"Financial intelligence retrieved (Utilization: {data.utilization_percentage}%)",
        data=data,
    )


@router.get(
    "/dashboard/activity-feed",
    response_model=ApiResponse[ActivityFeedResponse],
    status_code=status.HTTP_200_OK,
    summary="Executive Cross-Module Intelligence Feed",
    description="Chronological intelligence feed across announcements, districts, departments, alerts, grievances, and finances.",
)
async def get_dashboard_activity_feed(
    activity_type: Optional[str] = Query(None, description="Filter by activity type (ANNOUNCEMENT, DISTRICT, DEPARTMENT, ALERT, GRIEVANCE, FINANCE)"),
    limit: int = Query(20, ge=1, le=50, description="Limit records"),
) -> ApiResponse[ActivityFeedResponse]:
    data = await DashboardService.get_activity_feed(activity_type=activity_type, limit=limit)
    return ApiResponse(
        success=True,
        message=f"Retrieved {data.total_activities} recent intelligence activity items",
        data=data,
    )


@router.get(
    "/dashboard/districts",
    response_model=ApiResponse[DistrictMapResponse],
    status_code=status.HTTP_200_OK,
    summary="Bihar 38-District Geographic & Spatial Telemetry",
    description="Geographic coordinates, composite ranking, active grievances, pending announcements, and alert counts for all 38 districts of Bihar.",
)
async def get_dashboard_districts(
    division: Optional[str] = Query(None, description="Filter by administrative division"),
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by performance status"),
) -> ApiResponse[DistrictMapResponse]:
    data = await DashboardService.get_district_map_data(division=division, status=status_filter)
    return ApiResponse(
        success=True,
        message=f"Retrieved spatial telemetry for {data.total_districts} districts (State Average: {data.state_average_score})",
        data=data,
    )
