"""FastAPI router endpoints for Departmental Intelligence Module (Phase 6).
Provides modular REST APIs for department directory, profile, schemes,
indicators, dependencies, bottlenecks, comparisons, and reporting.
"""

from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Query, HTTPException, Response

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.department_intelligence import (
    DepartmentKpiSummary,
    DepartmentOverviewItem,
    DepartmentSchemeItem,
    DepartmentIndicatorItem,
    DepartmentDependencyItem,
    DepartmentBottleneckItem,
    DepartmentAlertItem,
    DepartmentInsightItem,
    DepartmentProfileResponse,
    DepartmentComparisonResponse,
    DepartmentListResponse,
    SchemeListResponse,
    DepartmentDistrictExecutionResponse,
)
from app.services.department_intelligence_service import DepartmentIntelligenceService

router = APIRouter(prefix="/department-intelligence", tags=["Departmental Intelligence"])


def _metadata() -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(timezone.utc),
        version="1.0.0-phase6",
        environment="development",
        data_mode="DEMO_DATA",
    )


@router.get("/summary", response_model=ApiResponse[DepartmentKpiSummary])
async def get_departmental_summary():
    """Get high-level executive KPI summary across all government departments."""
    summary = DepartmentIntelligenceService.get_summary()
    return ApiResponse(
        success=True,
        message="Departmental intelligence summary retrieved successfully",
        data=summary,
        metadata=_metadata(),
    )


@router.get("/departments", response_model=ApiResponse[DepartmentListResponse])
async def get_departments(
    category: Optional[str] = Query(None, description="Filter by category (INFRASTRUCTURE, SOCIAL_SECTOR, GOVERNANCE, etc.)"),
    status: Optional[str] = Query(None, description="Filter by status (ON_TRACK, NEEDS_ATTENTION, CRITICAL_DELAY, EXCELLENT)"),
    search: Optional[str] = Query(None, description="Search keyword across name, code, designation"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=50, description="Items per page"),
):
    """Retrieve paginated and filtered list of Bihar government departments."""
    result = DepartmentIntelligenceService.get_departments(
        category=category,
        status=status,
        search=search,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(
        success=True,
        message="Departments retrieved successfully",
        data=result,
        metadata=_metadata(),
    )


@router.get("/departments/{department_id}", response_model=ApiResponse[DepartmentProfileResponse])
async def get_department_profile(department_id: str):
    """Get complete deep-dive profile of a department including all sub-resources."""
    profile = DepartmentIntelligenceService.get_department_profile(department_id)
    if not profile:
        raise HTTPException(status_code=404, detail=f"Department '{department_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Department profile for {department_id} retrieved successfully",
        data=profile,
        metadata=_metadata(),
    )


@router.get("/departments/{department_id}/summary", response_model=ApiResponse[DepartmentOverviewItem])
async def get_department_summary(department_id: str):
    """Get single department overview."""
    dept = DepartmentIntelligenceService.get_department(department_id)
    if not dept:
        raise HTTPException(status_code=404, detail=f"Department '{department_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Department summary for {department_id} retrieved successfully",
        data=dept,
        metadata=_metadata(),
    )


@router.get("/departments/{department_id}/indicators", response_model=ApiResponse[List[DepartmentIndicatorItem]])
async def get_department_indicators(department_id: str):
    """Get performance indicators for a specific department."""
    dept = DepartmentIntelligenceService.get_department(department_id)
    if not dept:
        raise HTTPException(status_code=404, detail=f"Department '{department_id}' not found")
    indicators = DepartmentIntelligenceService.get_department_indicators(department_id)
    return ApiResponse(
        success=True,
        message=f"Indicators for department {department_id} retrieved successfully",
        data=indicators,
        metadata=_metadata(),
    )


@router.get("/departments/{department_id}/projects", response_model=ApiResponse[List[Dict[str, Any]]])
async def get_department_projects(department_id: str):
    """Get public works projects associated with this department (Phase 5 link)."""
    dept = DepartmentIntelligenceService.get_department(department_id)
    if not dept:
        raise HTTPException(status_code=404, detail=f"Department '{department_id}' not found")
    projects = DepartmentIntelligenceService.get_department_projects(department_id)
    return ApiResponse(
        success=True,
        message=f"Projects for department {department_id} retrieved successfully",
        data=projects,
        metadata=_metadata(),
    )


@router.get("/departments/{department_id}/schemes", response_model=ApiResponse[List[DepartmentSchemeItem]])
async def get_department_schemes(department_id: str):
    """Get government schemes managed by this department."""
    dept = DepartmentIntelligenceService.get_department(department_id)
    if not dept:
        raise HTTPException(status_code=404, detail=f"Department '{department_id}' not found")
    schemes = DepartmentIntelligenceService.get_department_schemes(department_id)
    return ApiResponse(
        success=True,
        message=f"Schemes for department {department_id} retrieved successfully",
        data=schemes,
        metadata=_metadata(),
    )


@router.get("/departments/{department_id}/announcements", response_model=ApiResponse[List[Dict[str, Any]]])
async def get_department_announcements(department_id: str):
    """Get CM announcements assigned to this department (Phase 4 integration)."""
    dept = DepartmentIntelligenceService.get_department(department_id)
    if not dept:
        raise HTTPException(status_code=404, detail=f"Department '{department_id}' not found")
    announcements = DepartmentIntelligenceService.get_department_announcements(department_id)
    return ApiResponse(
        success=True,
        message=f"Announcements for department {department_id} retrieved successfully",
        data=announcements,
        metadata=_metadata(),
    )


@router.get("/departments/{department_id}/districts", response_model=ApiResponse[DepartmentDistrictExecutionResponse])
async def get_department_district_execution(department_id: str):
    """Get district-wise execution matrix across 38 Bihar districts for a department."""
    dept = DepartmentIntelligenceService.get_department(department_id)
    if not dept:
        raise HTTPException(status_code=404, detail=f"Department '{department_id}' not found")
    districts = DepartmentIntelligenceService.get_department_district_execution(department_id)
    return ApiResponse(
        success=True,
        message=f"District execution telemetry for department {department_id} retrieved successfully",
        data=districts,
        metadata=_metadata(),
    )


@router.get("/departments/{department_id}/financial-overview", response_model=ApiResponse[Dict[str, Any]])
async def get_department_financial_overview(department_id: str):
    """Get budget, expenditure, and utilization overview for a department."""
    dept = DepartmentIntelligenceService.get_department(department_id)
    if not dept:
        raise HTTPException(status_code=404, detail=f"Department '{department_id}' not found")
    financial = DepartmentIntelligenceService.get_department_financial_overview(department_id)
    return ApiResponse(
        success=True,
        message=f"Financial overview for department {department_id} retrieved successfully",
        data=financial,
        metadata=_metadata(),
    )


@router.get("/departments/{department_id}/alerts", response_model=ApiResponse[List[DepartmentAlertItem]])
async def get_department_alerts(
    department_id: str,
    severity: Optional[str] = Query(None, description="Filter by severity (CRITICAL, WARNING, INFO)"),
):
    """Get active alerts for a department."""
    dept = DepartmentIntelligenceService.get_department(department_id)
    if not dept:
        raise HTTPException(status_code=404, detail=f"Department '{department_id}' not found")
    alerts = DepartmentIntelligenceService.get_department_alerts(department_id, severity=severity)
    return ApiResponse(
        success=True,
        message=f"Alerts for department {department_id} retrieved successfully",
        data=alerts,
        metadata=_metadata(),
    )


@router.get("/departments/{department_id}/activity-feed", response_model=ApiResponse[List[Dict[str, Any]]])
async def get_department_activity_feed(department_id: str):
    """Get recent activity events for a department."""
    dept = DepartmentIntelligenceService.get_department(department_id)
    if not dept:
        raise HTTPException(status_code=404, detail=f"Department '{department_id}' not found")
    activity = DepartmentIntelligenceService.get_department_activity_feed(department_id)
    return ApiResponse(
        success=True,
        message=f"Activity feed for department {department_id} retrieved successfully",
        data=activity,
        metadata=_metadata(),
    )


@router.get("/schemes", response_model=ApiResponse[SchemeListResponse])
async def get_all_schemes(
    category: Optional[str] = Query(None, description="Filter by scheme category"),
    status: Optional[str] = Query(None, description="Filter by status (ACTIVE, UNDER_REVIEW, COMPLETED)"),
    search: Optional[str] = Query(None, description="Search keyword"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=50, description="Items per page"),
):
    """Get paginated and filtered list of state schemes."""
    schemes = DepartmentIntelligenceService.get_all_schemes(
        category=category,
        status=status,
        search=search,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(
        success=True,
        message="Schemes retrieved successfully",
        data=schemes,
        metadata=_metadata(),
    )


@router.get("/schemes/{scheme_id}", response_model=ApiResponse[DepartmentSchemeItem])
async def get_scheme(scheme_id: str):
    """Get single scheme detail."""
    scheme = DepartmentIntelligenceService.get_scheme(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail=f"Scheme '{scheme_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Scheme {scheme_id} retrieved successfully",
        data=scheme,
        metadata=_metadata(),
    )


@router.get("/indicators", response_model=ApiResponse[List[DepartmentIndicatorItem]])
async def get_all_indicators(
    category: Optional[str] = Query(None, description="Filter by indicator category"),
    department_code: Optional[str] = Query(None, description="Filter by department code"),
):
    """Get departmental performance indicators with directionality and target tracking."""
    indicators = DepartmentIntelligenceService.get_all_indicators(
        category=category,
        department_code=department_code,
    )
    return ApiResponse(
        success=True,
        message="Indicators retrieved successfully",
        data=indicators,
        metadata=_metadata(),
    )


@router.get("/dependencies", response_model=ApiResponse[List[DepartmentDependencyItem]])
async def get_dependencies(
    status: Optional[str] = Query(None, description="Filter by dependency status (PENDING, RESOLVED, ESCALATED)"),
    department_code: Optional[str] = Query(None, description="Filter by primary or supporting department code"),
):
    """Get interdepartmental dependencies."""
    dependencies = DepartmentIntelligenceService.get_dependencies(status=status, department_code=department_code)
    return ApiResponse(
        success=True,
        message="Dependencies retrieved successfully",
        data=dependencies,
        metadata=_metadata(),
    )


@router.get("/bottlenecks", response_model=ApiResponse[List[DepartmentBottleneckItem]])
async def get_bottlenecks(
    severity: Optional[str] = Query(None, description="Filter by severity (CRITICAL, HIGH, MEDIUM)"),
    department_code: Optional[str] = Query(None, description="Filter by department code"),
):
    """Get rules-based governance bottleneck detection records."""
    bottlenecks = DepartmentIntelligenceService.get_bottlenecks(severity=severity, department_code=department_code)
    return ApiResponse(
        success=True,
        message="Bottlenecks retrieved successfully",
        data=bottlenecks,
        metadata=_metadata(),
    )


@router.get("/alerts", response_model=ApiResponse[List[DepartmentAlertItem]])
async def get_all_alerts(
    severity: Optional[str] = Query(None, description="Filter by severity"),
    department_code: Optional[str] = Query(None, description="Filter by department code"),
):
    """Get departmental alerts across all departments."""
    alerts = DepartmentIntelligenceService.get_alerts(severity=severity, department_code=department_code)
    return ApiResponse(
        success=True,
        message="Departmental alerts retrieved successfully",
        data=alerts,
        metadata=_metadata(),
    )


@router.get("/insights", response_model=ApiResponse[List[DepartmentInsightItem]])
async def get_insights(
    severity: Optional[str] = Query(None, description="Filter by severity"),
    department_code: Optional[str] = Query(None, description="Filter by department code"),
):
    """Get rules-based governance insights and recommendations."""
    insights = DepartmentIntelligenceService.get_insights(severity=severity, department_code=department_code)
    return ApiResponse(
        success=True,
        message="Departmental insights retrieved successfully",
        data=insights,
        metadata=_metadata(),
    )


@router.get("/compare", response_model=ApiResponse[DepartmentComparisonResponse])
async def compare_departments(
    departments: List[str] = Query(..., description="List of department codes to compare (2 to 4)"),
):
    """Compare multiple departments side-by-side."""
    if len(departments) < 1:
        raise HTTPException(status_code=400, detail="Provide at least one department code to compare")
    comparison = DepartmentIntelligenceService.compare_departments(departments)
    return ApiResponse(
        success=True,
        message="Departmental comparison generated successfully",
        data=comparison,
        metadata=_metadata(),
    )


@router.get("/reports", response_model=ApiResponse[Dict[str, Any]])
async def get_reports_summary(
    report_type: Optional[str] = Query("OVERVIEW", description="Type of report: OVERVIEW, PERFORMANCE, SCHEMES, BUDGET, BOTTLENECK"),
    department_code: Optional[str] = Query(None, description="Optional department filter"),
):
    """Generate configurable governance report metadata and data summary."""
    summary = DepartmentIntelligenceService.get_summary()
    depts = DepartmentIntelligenceService.get_departments(page_size=50).departments
    return ApiResponse(
        success=True,
        message="Report summary generated successfully",
        data={
            "report_type": report_type,
            "department_code": department_code,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "summary": summary.model_dump(),
            "total_records": len(depts),
            "export_available": True,
            "data_mode": "DEMO_DATA / PROVISIONAL",
        },
        metadata=_metadata(),
    )


@router.get("/export/csv")
async def export_departments_csv():
    """Stream CSV export of all Bihar government departments."""
    csv_content = DepartmentIntelligenceService.export_csv()
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=bihar_departmental_intelligence.csv"
        },
    )
