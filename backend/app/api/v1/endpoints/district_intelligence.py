from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Query, HTTPException, Response

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.district_intelligence import (
    DistrictKpiSummary,
    DivisionDetail,
    DistrictOverviewItem,
    DistrictIndicatorItem,
    DistrictProjectItem,
    DistrictAlertItem,
    DistrictInsightItem,
    DistrictComparisonResponse,
    DivisionComparisonResponse,
    DistrictProfileResponse,
    DistrictListResponse,
    ProjectListResponse,
    ProjectCreateRequest,
    ProjectUpdateRequest,
)
from app.services.district_intelligence_service import DistrictIntelligenceService

router = APIRouter(prefix="/district-intelligence", tags=["District & Divisional Intelligence"])


def _metadata() -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(timezone.utc),
        version="1.0.0-phase5",
        environment="development",
        data_mode="DEMO_DATA",
    )


@router.get("/summary", response_model=ApiResponse[DistrictKpiSummary])
async def get_district_intelligence_summary():
    """Get high-level executive KPI summary across 38 districts and 9 divisions."""
    summary_data = DistrictIntelligenceService.get_summary()
    return ApiResponse(
        success=True,
        message="District & Divisional intelligence summary retrieved successfully",
        data=summary_data,
        metadata=_metadata(),
    )


@router.get("/divisions", response_model=ApiResponse[List[DivisionDetail]])
async def list_divisions():
    """Get all 9 administrative divisions of Bihar with aggregated telemetry."""
    divisions = DistrictIntelligenceService.get_divisions()
    return ApiResponse(
        success=True,
        message="9 administrative divisions retrieved successfully",
        data=divisions,
        metadata=_metadata(),
    )


@router.get("/divisions/{division_code}", response_model=ApiResponse[DivisionDetail])
async def get_division_detail(division_code: str):
    """Get specific division details and district assignments."""
    div = DistrictIntelligenceService.get_division(division_code)
    if not div:
        raise HTTPException(status_code=404, detail=f"Division '{division_code}' not found")
    return ApiResponse(
        success=True,
        message=f"Division {div.division_name} retrieved successfully",
        data=div,
        metadata=_metadata(),
    )


@router.get("/compare/divisions", response_model=ApiResponse[DivisionComparisonResponse])
async def compare_all_divisions():
    """Compare all 9 administrative divisions across projects, commitments, and grievances."""
    res = DistrictIntelligenceService.compare_divisions()
    return ApiResponse(
        success=True,
        message="Divisional comparative analysis retrieved successfully",
        data=res,
        metadata=_metadata(),
    )


@router.get("/compare/districts", response_model=ApiResponse[DistrictComparisonResponse])
async def compare_selected_districts(
    districts: List[str] = Query(..., description="List of district codes or names to compare (e.g. BR-PAT, BR-GAY)")
):
    """Compare selected districts across development indicators, projects, and execution velocity."""
    res = DistrictIntelligenceService.compare_districts(districts)
    return ApiResponse(
        success=True,
        message=f"Compared {len(res.districts)} districts successfully",
        data=res,
        metadata=_metadata(),
    )


@router.get("/alerts", response_model=ApiResponse[List[DistrictAlertItem]])
async def get_all_district_alerts(
    district: Optional[str] = Query(None, description="Filter by district code or name"),
    severity: Optional[str] = Query(None, description="Filter by severity: CRITICAL, WARNING, INFO"),
):
    """Get operational delay alerts and bottlenecks across districts."""
    alerts = DistrictIntelligenceService.get_district_alerts(district_code_or_name=district, severity=severity)
    return ApiResponse(
        success=True,
        message="District alerts retrieved successfully",
        data=alerts,
        metadata=_metadata(),
    )


@router.get("/insights", response_model=ApiResponse[List[DistrictInsightItem]])
async def get_district_insights(
    district: Optional[str] = Query(None, description="Filter by district code or name"),
    severity: Optional[str] = Query(None, description="Filter by severity: CRITICAL, HIGH, MEDIUM, LOW"),
):
    """Get rules-based district governance intelligence insights and intervention directives."""
    insights = DistrictIntelligenceService.get_insights(district_code_or_name=district, severity=severity)
    return ApiResponse(
        success=True,
        message="District governance insights retrieved successfully",
        data=insights,
        metadata=_metadata(),
    )


@router.get("/geo-data", response_model=ApiResponse[Dict[str, Any]])
async def get_district_geo_data():
    """Get spatial centroids and district telemetry for map visualization."""
    geo = DistrictIntelligenceService.get_geo_data()
    return ApiResponse(
        success=True,
        message="District spatial telemetry retrieved successfully",
        data=geo,
        metadata=_metadata(),
    )


@router.get("/export/csv")
async def export_districts_csv(
    division: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
):
    """Export filtered district governance metrics as CSV."""
    csv_data = DistrictIntelligenceService.export_csv(division=division, status=status)
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename=bihar_districts_{datetime.now(timezone.utc).strftime('%Y%m%d')}.csv"
        },
    )


@router.get("/districts", response_model=ApiResponse[DistrictListResponse])
async def list_districts(
    division: Optional[str] = Query(None, description="Filter by division name: e.g. Patna, Tirhut"),
    status: Optional[str] = Query(None, description="Filter by status: EXCELLENT, NORMAL, NEEDS_ATTENTION"),
    search: Optional[str] = Query(None, description="Search keyword in district name, code, or headquarters"),
    sort_by: str = Query("rank", description="Sort by: rank, name, score, progress, grievances"),
    sort_order: str = Query("asc", description="Sort order: asc, desc"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Page size"),
):
    """Get paginated, filtered register of all 38 Bihar districts with composite KPIs."""
    res = DistrictIntelligenceService.get_districts(
        division=division,
        status=status,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(
        success=True,
        message="Districts register retrieved successfully",
        data=res,
        metadata=_metadata(),
    )


@router.get("/districts/{district_id}", response_model=ApiResponse[DistrictProfileResponse])
async def get_district_profile(district_id: str):
    """Get comprehensive governance profile for a specific district."""
    profile = DistrictIntelligenceService.get_district_profile(district_id)
    if not profile:
        raise HTTPException(status_code=404, detail=f"District '{district_id}' not found")
    return ApiResponse(
        success=True,
        message=f"District profile for {profile.district.name} retrieved successfully",
        data=profile,
        metadata=_metadata(),
    )


@router.get("/districts/{district_id}/summary", response_model=ApiResponse[Dict[str, Any]])
async def get_district_summary(district_id: str):
    """Get quick metric summary for a specific district (for hover cards/popups)."""
    summ = DistrictIntelligenceService.get_district_summary(district_id)
    if not summ:
        raise HTTPException(status_code=404, detail=f"District '{district_id}' not found")
    return ApiResponse(
        success=True,
        message=f"District summary for {district_id} retrieved successfully",
        data=summ,
        metadata=_metadata(),
    )


@router.get("/districts/{district_id}/indicators", response_model=ApiResponse[List[DistrictIndicatorItem]])
async def get_district_indicators(
    district_id: str,
    category: Optional[str] = Query(None, description="Filter indicators by category: INFRASTRUCTURE, HEALTH, EDUCATION, etc.")
):
    """Get multi-sector governance indicators for a specific district."""
    indicators = DistrictIntelligenceService.get_district_indicators(district_id, category=category)
    return ApiResponse(
        success=True,
        message=f"Indicators for district {district_id} retrieved successfully",
        data=indicators,
        metadata=_metadata(),
    )


@router.get("/districts/{district_id}/projects", response_model=ApiResponse[List[DistrictProjectItem]])
async def get_district_projects(
    district_id: str,
    status: Optional[str] = Query(None, description="Filter projects by status: IN_PROGRESS, COMPLETED, DELAYED"),
    category: Optional[str] = Query(None, description="Filter by project category"),
):
    """Get development projects located in or assigned to a specific district."""
    projects = DistrictIntelligenceService.get_district_projects(district_id, status=status, category=category)
    return ApiResponse(
        success=True,
        message=f"Projects for district {district_id} retrieved successfully",
        data=projects,
        metadata=_metadata(),
    )


@router.get("/districts/{district_id}/announcements", response_model=ApiResponse[List[Dict[str, Any]]])
async def get_district_announcements(district_id: str):
    """Get Chief Minister announcements and promises mapped to this district (integrating Phase 4)."""
    announcements = DistrictIntelligenceService.get_district_announcements(district_id)
    return ApiResponse(
        success=True,
        message=f"CM announcements for district {district_id} retrieved successfully",
        data=announcements,
        metadata=_metadata(),
    )


@router.get("/districts/{district_id}/departments", response_model=ApiResponse[List[Dict[str, Any]]])
async def get_district_departments(district_id: str):
    """Get departmental performance and task execution within this district."""
    depts = DistrictIntelligenceService.get_district_departments(district_id)
    return ApiResponse(
        success=True,
        message=f"Departmental performance for district {district_id} retrieved successfully",
        data=depts,
        metadata=_metadata(),
    )


@router.get("/districts/{district_id}/grievances", response_model=ApiResponse[Dict[str, Any]])
async def get_district_grievances(district_id: str):
    """Get public grievance metrics and resolution rate for this district."""
    grievances = DistrictIntelligenceService.get_district_grievances(district_id)
    return ApiResponse(
        success=True,
        message=f"Grievances overview for district {district_id} retrieved successfully",
        data=grievances,
        metadata=_metadata(),
    )


@router.get("/districts/{district_id}/financial-overview", response_model=ApiResponse[Dict[str, Any]])
async def get_district_financial_overview(district_id: str):
    """Get financial budget allocation and utilization for this district."""
    fin = DistrictIntelligenceService.get_district_financial_overview(district_id)
    return ApiResponse(
        success=True,
        message=f"Financial overview for district {district_id} retrieved successfully",
        data=fin,
        metadata=_metadata(),
    )


@router.get("/districts/{district_id}/alerts", response_model=ApiResponse[List[DistrictAlertItem]])
async def get_district_specific_alerts(district_id: str):
    """Get operational delay and escalation alerts for this district."""
    alerts = DistrictIntelligenceService.get_district_alerts(district_id)
    return ApiResponse(
        success=True,
        message=f"Alerts for district {district_id} retrieved successfully",
        data=alerts,
        metadata=_metadata(),
    )


@router.get("/districts/{district_id}/activity-feed", response_model=ApiResponse[List[Dict[str, Any]]])
async def get_district_activity_feed(district_id: str):
    """Get recent operational activity stream for this district."""
    feed = DistrictIntelligenceService.get_district_activity_feed(district_id)
    return ApiResponse(
        success=True,
        message=f"Activity feed for district {district_id} retrieved successfully",
        data=feed,
        metadata=_metadata(),
    )


# ---------------------------------------------------------------------------
# Project Register Endpoints
# ---------------------------------------------------------------------------
@router.get("/projects", response_model=ApiResponse[ProjectListResponse])
async def list_projects(
    district: Optional[str] = Query(None, description="Filter by district code or name"),
    division: Optional[str] = Query(None, description="Filter by division name"),
    department: Optional[str] = Query(None, description="Filter by department code or name"),
    category: Optional[str] = Query(None, description="Filter by project category: CONNECTIVITY, HEALTHCARE, etc."),
    status: Optional[str] = Query(None, description="Filter by status: IN_PROGRESS, COMPLETED, DELAYED"),
    search: Optional[str] = Query(None, description="Search keyword in project title, ID, or district"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Page size"),
):
    """Get paginated, filtered register of district development projects."""
    res = DistrictIntelligenceService.get_projects(
        district_code=district,
        division=division,
        department=department,
        category=category,
        status=status,
        search=search,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(
        success=True,
        message="District development projects register retrieved successfully",
        data=res,
        metadata=_metadata(),
    )


@router.post("/projects", response_model=ApiResponse[DistrictProjectItem], status_code=201)
async def create_project(req: ProjectCreateRequest):
    """Register a new district development public works project."""
    item = DistrictIntelligenceService.create_project(req)
    return ApiResponse(
        success=True,
        message=f"Project {item.project_id} created successfully",
        data=item,
        metadata=_metadata(),
    )


@router.get("/projects/{project_id}", response_model=ApiResponse[DistrictProjectItem])
async def get_project_detail(project_id: str):
    """Get full details of a specific district development project."""
    p = DistrictIntelligenceService.get_project(project_id)
    if not p:
        raise HTTPException(status_code=404, detail=f"Project '{project_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Project {project_id} retrieved successfully",
        data=p,
        metadata=_metadata(),
    )


@router.put("/projects/{project_id}", response_model=ApiResponse[DistrictProjectItem])
@router.patch("/projects/{project_id}", response_model=ApiResponse[DistrictProjectItem])
async def update_project(project_id: str, req: ProjectUpdateRequest):
    """Update execution progress, status, or expenditure of a district project."""
    p = DistrictIntelligenceService.update_project(project_id, req)
    if not p:
        raise HTTPException(status_code=404, detail=f"Project '{project_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Project {project_id} updated successfully",
        data=p,
        metadata=_metadata(),
    )
