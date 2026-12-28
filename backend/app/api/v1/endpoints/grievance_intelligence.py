from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, HTTPException, Query, Response, status
from fastapi.responses import PlainTextResponse

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.grievance_intelligence import (
    GrievanceOverviewKpis,
    GrievanceRecordItem,
    GrievanceCreateRequest,
    GrievanceUpdateRequest,
    GrievanceAssignRequest,
    GrievanceStatusRequest,
    GrievanceResolveRequest,
    GrievanceVerifyRequest,
    GrievanceReopenRequest,
    GrievanceEscalateRequest,
    GrievanceFeedbackRequest,
    GrievanceTimelineItem,
    GrievanceEscalationItem,
    GrievanceRecurringClusterItem,
    GrievanceAlertItem,
    GrievanceCategoryItem,
    GrievanceDetailResponse,
    GrievanceListResponse,
    DistrictGrievanceItem,
    DepartmentGrievanceItem,
    SlaMonitoringResponse,
    GrievanceHotspotsResponse,
)
from app.services.grievance_intelligence_service import grievance_intelligence_service

router = APIRouter(prefix="/grievance-intelligence", tags=["Public Grievance Intelligence"])


def _metadata() -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(timezone.utc),
        version="1.0.0-phase8",
        environment="development",
        data_mode="DEMO_DATA",
    )


@router.get("/overview", response_model=ApiResponse[GrievanceOverviewKpis])
async def get_grievance_overview_kpis():
    """Executive KPI summary across Bihar citizen grievances."""
    kpis = grievance_intelligence_service.get_overview_kpis()
    return ApiResponse(
        success=True,
        message="Public Grievance Intelligence overview KPIs retrieved successfully",
        data=kpis,
        metadata=_metadata(),
    )


@router.get("/register", response_model=ApiResponse[GrievanceListResponse])
@router.get("/grievances", response_model=ApiResponse[GrievanceListResponse])
async def get_grievances_register(
    category: Optional[str] = Query(None, description="Filter by category code or name"),
    district: Optional[str] = Query(None, description="Filter by district code or name"),
    department: Optional[str] = Query(None, description="Filter by department code or name"),
    priority: Optional[str] = Query(None, description="Filter by priority (CRITICAL, HIGH, MEDIUM, LOW)"),
    status: Optional[str] = Query(None, description="Filter by grievance status"),
    sla_status: Optional[str] = Query(None, description="Filter by SLA status (WITHIN_SLA, BREACHED)"),
    is_overdue: Optional[bool] = Query(None, description="Filter overdue status"),
    is_escalated: Optional[bool] = Query(None, description="Filter escalated status"),
    search: Optional[str] = Query(None, description="Search keyword in subject, details, or ID"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Page size"),
    sort_by: str = Query("registration_date", description="Field to sort by"),
    sort_order: str = Query("desc", description="Sort order (asc or desc)"),
):
    """Retrieve filtered, searchable, and paginated public grievances register."""
    result = grievance_intelligence_service.get_grievances(
        category=category,
        district=district,
        department=department,
        priority=priority,
        status=status,
        sla_status=sla_status,
        is_overdue=is_overdue,
        is_escalated=is_escalated,
        search=search,
        page=page,
        page_size=page_size,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    return ApiResponse(
        success=True,
        message=f"Retrieved {len(result.grievances)} grievances (page {page} of {result.total_pages})",
        data=result,
        metadata=_metadata(),
    )


@router.post("/register", response_model=ApiResponse[GrievanceRecordItem], status_code=status.HTTP_201_CREATED)
@router.post("/grievances", response_model=ApiResponse[GrievanceRecordItem], status_code=status.HTTP_201_CREATED)
async def register_grievance(payload: GrievanceCreateRequest):
    """Register a new citizen grievance with masked privacy information."""
    created = grievance_intelligence_service.create_grievance(payload)
    return ApiResponse(
        success=True,
        message=f"Grievance {created.grievance_id} registered successfully",
        data=created,
        metadata=_metadata(),
    )


@router.get("/grievances/{grievance_id}", response_model=ApiResponse[GrievanceDetailResponse])
async def get_grievance_detail(grievance_id: str):
    """Retrieve complete grievance profile with timeline, escalations, and alerts."""
    detail = grievance_intelligence_service.get_grievance_detail(grievance_id)
    if not detail:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Grievance with ID '{grievance_id}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"Grievance profile for {grievance_id} retrieved successfully",
        data=detail,
        metadata=_metadata(),
    )


@router.patch("/grievances/{grievance_id}", response_model=ApiResponse[GrievanceRecordItem])
async def update_grievance(grievance_id: str, payload: GrievanceUpdateRequest):
    """Update grievance attributes such as priority, officer, or address."""
    updated = grievance_intelligence_service.update_grievance(grievance_id, payload)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Grievance with ID '{grievance_id}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"Grievance {grievance_id} updated successfully",
        data=updated,
        metadata=_metadata(),
    )


@router.post("/grievances/{grievance_id}/assign", response_model=ApiResponse[GrievanceRecordItem])
async def assign_grievance(grievance_id: str, payload: GrievanceAssignRequest):
    """Assign or reassign an officer to the grievance."""
    assigned = grievance_intelligence_service.assign_grievance(grievance_id, payload)
    if not assigned:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Grievance with ID '{grievance_id}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"Grievance {grievance_id} assigned to {payload.assigned_officer}",
        data=assigned,
        metadata=_metadata(),
    )


@router.post("/grievances/{grievance_id}/status", response_model=ApiResponse[GrievanceRecordItem])
async def update_grievance_status(grievance_id: str, payload: GrievanceStatusRequest):
    """Update status of a grievance with audit remark."""
    updated = grievance_intelligence_service.update_status(grievance_id, payload)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Grievance with ID '{grievance_id}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"Grievance {grievance_id} status updated to {payload.status}",
        data=updated,
        metadata=_metadata(),
    )


@router.post("/grievances/{grievance_id}/resolve", response_model=ApiResponse[GrievanceRecordItem])
async def resolve_grievance(grievance_id: str, payload: GrievanceResolveRequest):
    """Submit resolution for a grievance, transitioning to PENDING_VERIFICATION."""
    resolved = grievance_intelligence_service.resolve_grievance(grievance_id, payload)
    if not resolved:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Grievance with ID '{grievance_id}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"Resolution recorded for {grievance_id}. Awaiting independent verification.",
        data=resolved,
        metadata=_metadata(),
    )


@router.post("/grievances/{grievance_id}/verify", response_model=ApiResponse[GrievanceRecordItem])
async def verify_grievance_resolution(grievance_id: str, payload: GrievanceVerifyRequest):
    """Verify or reject resolution of a grievance."""
    verified = grievance_intelligence_service.verify_resolution(grievance_id, payload)
    if not verified:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Grievance with ID '{grievance_id}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"Verification decision '{payload.verification_status}' recorded for {grievance_id}",
        data=verified,
        metadata=_metadata(),
    )


@router.post("/grievances/{grievance_id}/reopen", response_model=ApiResponse[GrievanceRecordItem])
async def reopen_grievance(grievance_id: str, payload: GrievanceReopenRequest):
    """Reopen a previously resolved or closed grievance."""
    reopened = grievance_intelligence_service.reopen_grievance(grievance_id, payload)
    if not reopened:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Grievance with ID '{grievance_id}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"Grievance {grievance_id} reopened successfully",
        data=reopened,
        metadata=_metadata(),
    )


@router.post("/grievances/{grievance_id}/escalate", response_model=ApiResponse[GrievanceEscalationItem])
async def escalate_grievance(grievance_id: str, payload: GrievanceEscalateRequest):
    """Escalate a grievance to a higher administrative level."""
    escalation = grievance_intelligence_service.escalate_grievance(grievance_id, payload)
    if not escalation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Grievance with ID '{grievance_id}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"Grievance {grievance_id} escalated to Level {payload.escalation_level} ({payload.escalated_to_role})",
        data=escalation,
        metadata=_metadata(),
    )


@router.post("/grievances/{grievance_id}/feedback", response_model=ApiResponse[GrievanceRecordItem])
async def submit_citizen_feedback(grievance_id: str, payload: GrievanceFeedbackRequest):
    """Record citizen satisfaction rating (1-5) and feedback comment."""
    feedback = grievance_intelligence_service.submit_feedback(grievance_id, payload)
    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Grievance with ID '{grievance_id}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"Citizen feedback rating {payload.rating}/5 recorded for {grievance_id}",
        data=feedback,
        metadata=_metadata(),
    )


@router.get("/categories", response_model=ApiResponse[List[GrievanceCategoryItem]])
async def get_grievance_categories():
    """Retrieve all configurable grievance taxonomy categories."""
    cats = grievance_intelligence_service.get_categories()
    return ApiResponse(
        success=True,
        message=f"Retrieved {len(cats)} grievance categories",
        data=cats,
        metadata=_metadata(),
    )


@router.get("/analytics/districts", response_model=ApiResponse[List[DistrictGrievanceItem]])
async def get_district_grievance_analytics():
    """Retrieve 38-District grievance volume, resolution, and SLA metrics."""
    districts = grievance_intelligence_service.get_districts()
    return ApiResponse(
        success=True,
        message=f"Retrieved grievance telemetry for {len(districts)} districts",
        data=districts,
        metadata=_metadata(),
    )


@router.get("/analytics/departments", response_model=ApiResponse[List[DepartmentGrievanceItem]])
async def get_department_grievance_analytics():
    """Retrieve department-level grievance workload, backlog, and SLA performance."""
    departments = grievance_intelligence_service.get_departments()
    return ApiResponse(
        success=True,
        message=f"Retrieved grievance telemetry for {len(departments)} departments",
        data=departments,
        metadata=_metadata(),
    )


@router.get("/sla/monitoring", response_model=ApiResponse[SlaMonitoringResponse])
async def get_sla_monitoring():
    """Retrieve SLA compliance analytics by priority, category, and department."""
    sla = grievance_intelligence_service.get_sla_monitoring()
    return ApiResponse(
        success=True,
        message="SLA monitoring telemetry retrieved successfully",
        data=sla,
        metadata=_metadata(),
    )


@router.get("/escalations", response_model=ApiResponse[List[GrievanceEscalationItem]])
async def get_active_escalations():
    """Retrieve active administrative escalations."""
    escs = grievance_intelligence_service.get_escalations()
    return ApiResponse(
        success=True,
        message=f"Retrieved {len(escs)} active escalations",
        data=escs,
        metadata=_metadata(),
    )


@router.get("/recurring-issues", response_model=ApiResponse[List[GrievanceRecurringClusterItem]])
async def get_recurring_issues():
    """Retrieve identified recurring complaint clusters and recommended policy actions."""
    clusters = grievance_intelligence_service.get_recurring_issues()
    return ApiResponse(
        success=True,
        message=f"Retrieved {len(clusters)} recurring complaint clusters",
        data=clusters,
        metadata=_metadata(),
    )


@router.get("/hotspots", response_model=ApiResponse[GrievanceHotspotsResponse])
async def get_grievance_hotspots():
    """Retrieve detected grievance hotspots across districts, departments, and SLA breaches."""
    hotspots = grievance_intelligence_service.get_hotspots()
    return ApiResponse(
        success=True,
        message="Grievance hotspot telemetry retrieved successfully",
        data=hotspots,
        metadata=_metadata(),
    )


@router.get("/alerts", response_model=ApiResponse[List[GrievanceAlertItem]])
async def get_grievance_alerts():
    """Retrieve executive alerts for grievance surges and critical delays."""
    alerts = grievance_intelligence_service.get_alerts()
    return ApiResponse(
        success=True,
        message=f"Retrieved {len(alerts)} grievance alerts",
        data=alerts,
        metadata=_metadata(),
    )


@router.get("/reports")
async def get_grievance_reports():
    """Retrieve synthesized executive grievance briefing."""
    report = grievance_intelligence_service.get_reports()
    return ApiResponse(
        success=True,
        message="Executive grievance report generated successfully",
        data=report,
        metadata=_metadata(),
    )


@router.get("/export/csv")
async def export_grievances_csv(
    category: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
):
    """Export filtered grievance records as CSV."""
    csv_data = grievance_intelligence_service.export_csv(
        category=category,
        district=district,
        department=department,
        status=status,
    )
    return PlainTextResponse(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=bihar_grievances_report.csv"},
    )
