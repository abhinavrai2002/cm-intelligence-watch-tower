import io
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Query, HTTPException, Response

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.announcement import (
    AnnouncementKpiSummary,
    AnnouncementItem,
    AnnouncementCreateRequest,
    AnnouncementUpdateRequest,
    ProgressUpdateCreateRequest,
    ProgressUpdateItem,
    EvidenceCreateRequest,
    EvidenceItem,
    VerificationActionRequest,
    AssignmentUpdateRequest,
    TimelineEventItem,
    AnnouncementRiskItem,
    AnnouncementAlertItem,
    DepartmentAnnouncementSummaryItem,
    DistrictAnnouncementSummaryItem,
    AnnouncementListResponse,
    AnnouncementDetailResponse,
)
from app.services.announcement_service import AnnouncementService
from app.services.live_announcement_engine import live_bihar_announcement_engine

router = APIRouter(prefix="/announcements", tags=["CM Announcement Intelligence"])


def _metadata() -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(timezone.utc),
        version="1.0.0-phase4",
        environment="development",
        data_mode="DEMO_DATA",
    )


@router.post("/auto-sync", response_model=ApiResponse[Dict[str, Any]])
async def trigger_auto_sync():
    """
    Triggers the Live Bihar Announcement Engine to automatically sweep official press
    releases and news feeds for newly announced Chief Minister commitments and cabinet decisions.
    Newly discovered announcements are automatically registered in the active registry.
    """
    result = live_bihar_announcement_engine.auto_sync_new_announcements()
    return ApiResponse(
        success=True,
        message=f"Live Announcement Auto-Sync completed: {result['new_announcements_count']} new declarations registered",
        data=result,
        metadata=_metadata(),
    )


@router.get("/auto-sync/status", response_model=ApiResponse[Dict[str, Any]])
async def get_auto_sync_status():
    """Returns the operational status of the Live Bihar Announcement Engine."""
    status_data = live_bihar_announcement_engine.get_status()
    return ApiResponse(
        success=True,
        message="Live Announcement Engine status retrieved successfully",
        data=status_data,
        metadata=_metadata(),
    )


@router.get("/summary", response_model=ApiResponse[AnnouncementKpiSummary])
async def get_announcement_summary():
    """Get executive KPI metrics for CM announcements & commitments."""
    data = AnnouncementService.get_summary()
    return ApiResponse(
        success=True,
        message="CM announcements summary retrieved successfully",
        data=data,
        metadata=_metadata(),
    )


@router.get("/categories", response_model=ApiResponse[List[Dict[str, str]]])
async def get_announcement_categories():
    """Get the 18 extensible commitment sector categories."""
    categories = AnnouncementService.get_categories()
    return ApiResponse(
        success=True,
        message="Announcement categories retrieved successfully",
        data=categories,
        metadata=_metadata(),
    )


@router.get("/sources", response_model=ApiResponse[List[Dict[str, Any]]])
async def get_announcement_sources():
    """Get tracked announcement sources and counts."""
    sources = AnnouncementService.get_sources()
    return ApiResponse(
        success=True,
        message="Announcement sources retrieved successfully",
        data=sources,
        metadata=_metadata(),
    )


@router.get("/risks", response_model=ApiResponse[List[AnnouncementRiskItem]])
async def get_all_announcement_risks():
    """Get all rules-based risk alerts across announcements."""
    risks = AnnouncementService.get_announcement_risks()
    return ApiResponse(
        success=True,
        message="Announcement risk analysis items retrieved successfully",
        data=risks,
        metadata=_metadata(),
    )


@router.get("/alerts", response_model=ApiResponse[List[AnnouncementAlertItem]])
async def get_announcement_alerts(
    severity: Optional[str] = Query(None, description="Filter by severity: CRITICAL, WARNING, INFO")
):
    """Get operational delay alerts and bottlenecks."""
    alerts = AnnouncementService.get_alerts(severity=severity)
    return ApiResponse(
        success=True,
        message="Announcement delay alerts retrieved successfully",
        data=alerts,
        metadata=_metadata(),
    )


@router.get("/departments/summary", response_model=ApiResponse[List[DepartmentAnnouncementSummaryItem]])
async def get_department_announcements_summary():
    """Get departmental breakdown of CM commitments, progress %, and completion rate."""
    dept_summary = AnnouncementService.get_departments_summary()
    return ApiResponse(
        success=True,
        message="Department announcements summary retrieved successfully",
        data=dept_summary,
        metadata=_metadata(),
    )


@router.get("/districts/summary", response_model=ApiResponse[List[DistrictAnnouncementSummaryItem]])
async def get_district_announcements_summary():
    """Get district-wise commitment breakdown across all 38 Bihar districts."""
    dist_summary = AnnouncementService.get_districts_summary()
    return ApiResponse(
        success=True,
        message="District announcements summary retrieved successfully",
        data=dist_summary,
        metadata=_metadata(),
    )


@router.get("/verification-queue", response_model=ApiResponse[Dict[str, Any]])
async def get_verification_queue():
    """Get verification queue for sources, completion audits, and evidence documents."""
    queue = AnnouncementService.get_verification_queue()
    return ApiResponse(
        success=True,
        message="Verification queue retrieved successfully",
        data=queue,
        metadata=_metadata(),
    )


@router.get("/deadlines", response_model=ApiResponse[List[Dict[str, Any]]])
async def get_upcoming_and_overdue_deadlines():
    """Get commitment deadlines sorted by days remaining."""
    deadlines = AnnouncementService.get_deadlines()
    return ApiResponse(
        success=True,
        message="Announcement deadlines retrieved successfully",
        data=deadlines,
        metadata=_metadata(),
    )


@router.get("/export/csv")
async def export_announcements_csv(
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
):
    """Export filtered announcement register as CSV format."""
    csv_data = AnnouncementService.export_csv(
        status=status,
        priority=priority,
        department=department,
        search=search,
    )
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename=cm_announcements_{datetime.now(timezone.utc).strftime('%Y%m%d')}.csv"
        },
    )


@router.get("", response_model=ApiResponse[AnnouncementListResponse])
async def list_announcements(
    status: Optional[str] = Query(None, description="Filter by status: e.g. IN_PROGRESS, COMPLETED, DELAYED"),
    priority: Optional[str] = Query(None, description="Filter by priority: CRITICAL, HIGH, MEDIUM, LOW"),
    category: Optional[str] = Query(None, description="Filter by category code"),
    department: Optional[str] = Query(None, description="Filter by department name or code"),
    district: Optional[str] = Query(None, description="Filter by district name"),
    risk: Optional[str] = Query(None, description="Filter by risk level"),
    verification_status: Optional[str] = Query(None, description="Filter by source verification status"),
    search: Optional[str] = Query(None, description="Search keyword in title, summary, ID, or officer"),
    sort_by: str = Query("deadline", description="Sort field: deadline, progress, priority, announced_date, budget"),
    sort_order: str = Query("asc", description="Sort order: asc, desc"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Page size"),
):
    """Get paginated, filtered, and searchable register of CM announcements."""
    data = AnnouncementService.get_announcements(
        status=status,
        priority=priority,
        category=category,
        department=department,
        district=district,
        risk=risk,
        verification_status=verification_status,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(
        success=True,
        message="Announcements register retrieved successfully",
        data=data,
        metadata=_metadata(),
    )


@router.post("", response_model=ApiResponse[AnnouncementItem], status_code=201)
async def create_announcement(req: AnnouncementCreateRequest):
    """Register a new CM announcement or commitment into the system."""
    item = AnnouncementService.create_announcement(req)
    return ApiResponse(
        success=True,
        message=f"Announcement {item.announcement_id} created successfully",
        data=item,
        metadata=_metadata(),
    )


@router.get("/{announcement_id}", response_model=ApiResponse[AnnouncementDetailResponse])
async def get_announcement_detail(announcement_id: str):
    """Get full profile details for a specific announcement including timeline, progress, and evidence."""
    detail = AnnouncementService.get_announcement_detail(announcement_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Announcement '{announcement_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Announcement {announcement_id} details retrieved successfully",
        data=detail,
        metadata=_metadata(),
    )


@router.put("/{announcement_id}", response_model=ApiResponse[AnnouncementItem])
@router.patch("/{announcement_id}", response_model=ApiResponse[AnnouncementItem])
async def update_announcement(announcement_id: str, req: AnnouncementUpdateRequest):
    """Update core attributes of an existing announcement."""
    item = AnnouncementService.update_announcement(announcement_id, req)
    if not item:
        raise HTTPException(status_code=404, detail=f"Announcement '{announcement_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Announcement {announcement_id} updated successfully",
        data=item,
        metadata=_metadata(),
    )


@router.get("/{announcement_id}/timeline", response_model=ApiResponse[List[TimelineEventItem]])
async def get_announcement_timeline(announcement_id: str):
    """Get chronological timeline of events and milestones for an announcement."""
    detail = AnnouncementService.get_announcement_detail(announcement_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Announcement '{announcement_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Announcement {announcement_id} timeline retrieved successfully",
        data=detail.timeline,
        metadata=_metadata(),
    )


@router.get("/{announcement_id}/progress-history", response_model=ApiResponse[List[ProgressUpdateItem]])
async def get_announcement_progress_history(announcement_id: str):
    """Get progress updates history for an announcement."""
    detail = AnnouncementService.get_announcement_detail(announcement_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Announcement '{announcement_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Announcement {announcement_id} progress history retrieved successfully",
        data=detail.progress_history,
        metadata=_metadata(),
    )


@router.post("/{announcement_id}/progress-updates", response_model=ApiResponse[ProgressUpdateItem], status_code=201)
async def add_progress_update(announcement_id: str, req: ProgressUpdateCreateRequest):
    """Submit a progress percentage milestone update with notes and evidence flag."""
    try:
        update_item = AnnouncementService.add_progress_update(announcement_id, req)
        return ApiResponse(
            success=True,
            message="Progress update recorded successfully",
            data=update_item,
            metadata=_metadata(),
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{announcement_id}/assignments", response_model=ApiResponse[AnnouncementItem])
async def update_announcement_assignments(announcement_id: str, req: AssignmentUpdateRequest):
    """Assign or reassign responsible department and nodal officer."""
    try:
        updated = AnnouncementService.update_assignments(announcement_id, req)
        return ApiResponse(
            success=True,
            message=f"Department and officer assignment updated for {announcement_id}",
            data=updated,
            metadata=_metadata(),
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{announcement_id}/evidence", response_model=ApiResponse[List[EvidenceItem]])
async def get_announcement_evidence(announcement_id: str):
    """Get evidence repository records for an announcement."""
    detail = AnnouncementService.get_announcement_detail(announcement_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Announcement '{announcement_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Announcement {announcement_id} evidence retrieved successfully",
        data=detail.evidence,
        metadata=_metadata(),
    )


@router.post("/{announcement_id}/evidence", response_model=ApiResponse[EvidenceItem], status_code=201)
async def submit_announcement_evidence(announcement_id: str, req: EvidenceCreateRequest):
    """Submit a document, geo-tagged photo, or third-party verification report as evidence."""
    try:
        ev_item = AnnouncementService.add_evidence(announcement_id, req)
        return ApiResponse(
            success=True,
            message="Evidence attached and submitted for review",
            data=ev_item,
            metadata=_metadata(),
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{announcement_id}/verification", response_model=ApiResponse[Dict[str, Any]])
async def perform_announcement_verification(announcement_id: str, req: VerificationActionRequest):
    """Perform verification audit action on source authenticity, completion claim, or evidence."""
    try:
        result = AnnouncementService.perform_verification(announcement_id, req)
        return ApiResponse(
            success=True,
            message=result["message"],
            data=result,
            metadata=_metadata(),
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{announcement_id}/risks", response_model=ApiResponse[List[AnnouncementRiskItem]])
async def get_announcement_risks(announcement_id: str):
    """Get rules-based risk assessment items for a specific announcement."""
    risks = AnnouncementService.get_announcement_risks(announcement_id)
    return ApiResponse(
        success=True,
        message=f"Risks for {announcement_id} retrieved successfully",
        data=risks,
        metadata=_metadata(),
    )
