import io
import csv
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Query, HTTPException, Response
from fastapi.responses import StreamingResponse

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.national_ranking import (
    NationalIndexItem,
    NationalIndexHistoryPoint,
    NationalIndexIndicatorItem,
    NationalIndexComparisonResponse,
    ImprovementOpportunityItem,
    NationalRankingInsightItem,
    AssessmentCalendarItem,
    DepartmentRankingMappingItem,
    SourceVerificationItem,
    NationalRankingListResponse,
    NationalRankingSummaryResponse,
    NationalIndexDetailResponse,
    LiveRankingTelemetryResponse,
)
from app.services.national_ranking_service import NationalRankingService
from app.services.live_national_ranking_engine import live_national_ranking_engine

router = APIRouter(prefix="/national-rankings", tags=["National Ranking Intelligence"])


def _metadata() -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(timezone.utc),
        version="1.0.0-phase3",
        environment="development",
        data_mode="DEMO_DATA",
    )


@router.get("/summary", response_model=ApiResponse[NationalRankingSummaryResponse])
async def get_national_rankings_summary():
    """Get high-level executive KPI summary and highlight lists for National Rankings."""
    summary_data = NationalRankingService.get_summary()
    return ApiResponse(
        success=True,
        message="National ranking executive summary retrieved successfully",
        data=summary_data,
        metadata=_metadata(),
    )


@router.get("/live-telemetry", response_model=ApiResponse[LiveRankingTelemetryResponse])
async def get_national_ranking_live_telemetry():
    """Get autonomous live telemetry status, connected central portals, and breaking shift alerts."""
    telemetry = live_national_ranking_engine.get_live_telemetry()
    return ApiResponse(
        success=True,
        message="Live national ranking telemetry retrieved successfully",
        data=telemetry,
        metadata=_metadata(),
    )


@router.post("/sync")
async def trigger_live_ranking_sync():
    """Trigger on-demand live synchronization sweep against central ministries and portals."""
    result = live_national_ranking_engine.auto_sync_live_rankings()
    telemetry = live_national_ranking_engine.get_live_telemetry()
    return ApiResponse(
        success=True,
        message=result["message"],
        data={
            "sync_result": result,
            "telemetry": telemetry,
        },
        metadata=_metadata(),
    )


@router.get("/categories", response_model=ApiResponse[List[str]])
async def get_ranking_categories():
    """Get unique categories of tracked national indices."""
    cats = NationalRankingService.get_categories()
    return ApiResponse(
        success=True,
        message="Categories retrieved successfully",
        data=cats,
        metadata=_metadata(),
    )


@router.get("/publishers", response_model=ApiResponse[List[str]])
async def get_ranking_publishers():
    """Get unique publishing bodies of tracked national indices."""
    pubs = NationalRankingService.get_publishers()
    return ApiResponse(
        success=True,
        message="Publishers retrieved successfully",
        data=pubs,
        metadata=_metadata(),
    )


@router.get("/years", response_model=ApiResponse[List[str]])
async def get_ranking_years():
    """Get assessment years available in the registry."""
    years = NationalRankingService.get_years()
    return ApiResponse(
        success=True,
        message="Assessment years retrieved successfully",
        data=years,
        metadata=_metadata(),
    )


@router.get("/opportunities", response_model=ApiResponse[List[ImprovementOpportunityItem]])
async def get_improvement_opportunities(
    severity: Optional[str] = Query(None, description="Filter by severity: CRITICAL, HIGH, MEDIUM, LOW"),
    opportunity_type: Optional[str] = Query(None, description="Filter by type: RANK_DECLINE, NEAR_THRESHOLD, WEAK_INDICATOR, UPCOMING_ASSESSMENT, STAGNANT"),
):
    """Get rules-based gap analyses and strategic ranking improvement opportunities."""
    opps = NationalRankingService.get_opportunities(severity=severity, opportunity_type=opportunity_type)
    return ApiResponse(
        success=True,
        message="Improvement opportunities retrieved successfully",
        data=opps,
        metadata=_metadata(),
    )


@router.get("/insights", response_model=ApiResponse[List[NationalRankingInsightItem]])
async def get_ranking_insights(
    severity: Optional[str] = Query(None, description="Filter by severity"),
    insight_type: Optional[str] = Query(None, description="Filter by type"),
):
    """Get executive policy alerts and automated ranking signals."""
    insights = NationalRankingService.get_insights(severity=severity, insight_type=insight_type)
    return ApiResponse(
        success=True,
        message="Ranking insights retrieved successfully",
        data=insights,
        metadata=_metadata(),
    )


@router.get("/calendar", response_model=ApiResponse[List[AssessmentCalendarItem]])
async def get_assessment_calendar(
    department: Optional[str] = Query(None, description="Filter by responsible department"),
    status: Optional[str] = Query(None, description="Filter by preparation status"),
):
    """Get upcoming assessment schedule and data collection readiness."""
    calendar = NationalRankingService.get_calendar(department=department, status=status)
    return ApiResponse(
        success=True,
        message="Assessment calendar retrieved successfully",
        data=calendar,
        metadata=_metadata(),
    )


@router.get("/departments", response_model=ApiResponse[List[DepartmentRankingMappingItem]])
async def get_department_rankings_mapping():
    """Get department influence mapping across national indices and indicators."""
    mappings = NationalRankingService.get_department_mappings()
    return ApiResponse(
        success=True,
        message="Department rankings mapping retrieved successfully",
        data=mappings,
        metadata=_metadata(),
    )


@router.get("/sources", response_model=ApiResponse[List[SourceVerificationItem]])
async def get_sources_registry(
    verification_status: Optional[str] = Query(None, description="Filter by verification status"),
):
    """Get data source provenance, publication references, and verification tags."""
    sources = NationalRankingService.get_sources(verification_status=verification_status)
    return ApiResponse(
        success=True,
        message="Sources registry retrieved successfully",
        data=sources,
        metadata=_metadata(),
    )


@router.get("/compare", response_model=ApiResponse[NationalIndexComparisonResponse])
async def compare_states(
    index_id: str = Query("NAT-SDG-01", description="Index ID to compare states on"),
    states: Optional[List[str]] = Query(None, description="State codes to compare (e.g. BR, UP, JH, WB)"),
):
    """Multi-state comparative benchmarking for a specific national index."""
    comparison = NationalRankingService.compare_states(index_id=index_id, state_codes=states)
    return ApiResponse(
        success=True,
        message=f"State comparison for {index_id} retrieved successfully",
        data=comparison,
        metadata=_metadata(),
    )


@router.get("/export/csv")
async def export_rankings_csv(
    category: Optional[str] = Query(None),
    publisher: Optional[str] = Query(None),
    year: Optional[str] = Query(None),
    trend: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
):
    """Export filtered national rankings to a CSV format stream."""
    data_list = NationalRankingService.get_indices(
        category=category,
        publisher=publisher,
        year=year,
        trend=trend,
        search=search,
        page=1,
        page_size=1000,
    )
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header row
    writer.writerow([
        "Index ID",
        "Index Name",
        "Category",
        "Publisher",
        "Assessment Year",
        "Bihar Rank",
        "Total States",
        "Bihar Score",
        "Score Scale",
        "Previous Rank",
        "Rank Change",
        "Trend",
        "Lead Department",
        "Verification Status",
        "Data Mode"
    ])
    
    for idx in data_list.indices:
        writer.writerow([
            idx.index_id,
            idx.name,
            idx.category,
            idx.publisher,
            idx.assessment_year,
            idx.bihar_rank,
            idx.total_states,
            idx.bihar_score,
            idx.score_scale,
            idx.previous_rank if idx.previous_rank is not None else "N/A",
            idx.rank_change,
            idx.trend,
            idx.lead_department,
            idx.verification_status,
            "DEMO DATA"
        ])
        
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=bihar_national_rankings.csv"}
    )


@router.get("", response_model=ApiResponse[NationalRankingListResponse])
async def list_national_rankings(
    category: Optional[str] = Query(None, description="Filter by category"),
    publisher: Optional[str] = Query(None, description="Filter by publishing organisation"),
    year: Optional[str] = Query(None, description="Filter by assessment year"),
    trend: Optional[str] = Query(None, description="Filter by trend: IMPROVING, DECLINING, STABLE"),
    verification_status: Optional[str] = Query(None, description="Filter by verification: VERIFIED, PENDING_VERIFICATION, DEMO_DATA"),
    search: Optional[str] = Query(None, description="Search by name, ID, or department"),
    sort_by: str = Query("rank", description="Field to sort by: rank, score, rank_change, name, year"),
    sort_order: str = Query("asc", description="Sort order: asc, desc"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Items per page"),
):
    """List tracked national indices with multi-dimensional filtering, searching, and sorting."""
    result = NationalRankingService.get_indices(
        category=category,
        publisher=publisher,
        year=year,
        trend=trend,
        verification_status=verification_status,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(
        success=True,
        message="National rankings retrieved successfully",
        data=result,
        metadata=_metadata(),
    )


@router.get("/{index_id}", response_model=ApiResponse[NationalIndexDetailResponse])
async def get_national_index_detail(index_id: str):
    """Get full deep-dive dossier for a single national ranking index."""
    detail = NationalRankingService.get_index_detail(index_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"National index with ID '{index_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Index details for {index_id} retrieved successfully",
        data=detail,
        metadata=_metadata(),
    )


@router.get("/{index_id}/history", response_model=ApiResponse[List[NationalIndexHistoryPoint]])
async def get_index_history(index_id: str):
    """Get multi-year historical trajectories for an index."""
    history = NationalRankingService.get_index_history(index_id)
    return ApiResponse(
        success=True,
        message=f"History for {index_id} retrieved successfully",
        data=history,
        metadata=_metadata(),
    )


@router.get("/{index_id}/indicators", response_model=ApiResponse[List[NationalIndexIndicatorItem]])
async def get_index_indicators(
    index_id: str,
    status: Optional[str] = Query(None, description="Filter by status: STRONG, WEAK, NORMAL"),
):
    """Get sub-indicator breakdown for a national index."""
    indicators = NationalRankingService.get_index_indicators(index_id, status_filter=status)
    return ApiResponse(
        success=True,
        message=f"Indicators for {index_id} retrieved successfully",
        data=indicators,
        metadata=_metadata(),
    )


@router.get("/{index_id}/states", response_model=ApiResponse[NationalIndexComparisonResponse])
async def get_index_states(index_id: str):
    """Get state comparison breakdown for an index."""
    states_data = NationalRankingService.get_index_states(index_id)
    return ApiResponse(
        success=True,
        message=f"State comparisons for {index_id} retrieved successfully",
        data=states_data,
        metadata=_metadata(),
    )
