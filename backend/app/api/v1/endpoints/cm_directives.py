"""
Phase 14: CM Directives & Workflow Management FastAPI Endpoints
Routes for directive registry, assignments, task management, progress tracking,
evidence review, verification queue, escalations, review meetings, and analytics.
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query, Response
from fastapi.responses import PlainTextResponse

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.cm_directives import (
    DirectiveOverviewKpis,
    CMDirectiveItem,
    CMDirectiveDetailItem,
    CMDirectiveCreateRequest,
    CMDirectiveUpdateRequest,
    CMDirectiveListResponse,
    DirectiveTransitionRequest,
    DirectiveStatusHistoryItem,
    DirectiveAssignmentItem,
    DirectiveAssignmentCreateRequest,
    DirectiveTaskItem,
    DirectiveTaskCreateRequest,
    DirectiveTaskUpdateRequest,
    DirectiveProgressUpdateItem,
    DirectiveProgressUpdateRequest,
    DirectiveEvidenceItem,
    DirectiveEvidenceCreateRequest,
    DirectiveEvidenceReviewRequest,
    DirectiveVerificationItem,
    DirectiveVerificationCreateRequest,
    DirectiveEscalationItem,
    DirectiveEscalationResolveRequest,
    DirectiveReviewMeetingItem,
    DirectiveReviewMeetingCreateRequest,
    DirectiveAnalyticsResponse,
    DirectiveReportItem,
)
from app.services.cm_directives_service import cm_directives_service

router = APIRouter(prefix="/cm-directives", tags=["CM Directives & Workflow Management"])


def _metadata(processing_time_ms: float = 2.0) -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(),
        processing_time_ms=processing_time_ms,
        data_source="CM Directive Monitoring & Decision Compliance Registry (Phase 14)",
        is_demo_data=True,
    )


# 1. Executive Dashboard & KPIs
@router.get("/dashboard", response_model=ApiResponse[Dict[str, Any]])
def get_dashboard_summary():
    """Retrieve CM Directives executive dashboard: KPIs, priority directives, overdue items, and department performance."""
    data = cm_directives_service.get_dashboard_summary()
    return ApiResponse(data=data, metadata=_metadata())


@router.get("/kpis", response_model=ApiResponse[DirectiveOverviewKpis])
def get_kpis():
    """Retrieve live directive count summary cards."""
    data = cm_directives_service.get_kpis()
    return ApiResponse(data=data, metadata=_metadata())


@router.get("/export/csv", response_class=PlainTextResponse)
def export_directives_csv():
    """Exports all directive records in CSV format."""
    csv_data = cm_directives_service.export_csv()
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=bihar_cm_directives_register.csv"},
    )


# 2. Verification Queue
@router.get("/verification-queue", response_model=ApiResponse[List[CMDirectiveItem]])
def get_verification_queue():
    """Lists directives pending executive verification or field audit."""
    items = cm_directives_service.get_verification_queue()
    return ApiResponse(data=items, metadata=_metadata())


# 3. Escalations
@router.get("/escalations", response_model=ApiResponse[List[DirectiveEscalationItem]])
def get_escalations(status: Optional[str] = Query(None)):
    """Lists active and historical directive escalations."""
    items = cm_directives_service.get_escalations(status)
    return ApiResponse(data=items, metadata=_metadata())


@router.post("/escalations/{escalation_id}/resolve", response_model=ApiResponse[DirectiveEscalationItem])
def resolve_escalation(escalation_id: str, req: DirectiveEscalationResolveRequest):
    """Records administrative resolution notes for an escalated directive."""
    res = cm_directives_service.resolve_escalation(escalation_id, req)
    if not res:
        raise HTTPException(status_code=404, detail="Escalation record not found")
    return ApiResponse(data=res, metadata=_metadata())


# 4. Review Meetings
@router.get("/meetings", response_model=ApiResponse[List[DirectiveReviewMeetingItem]])
def list_review_meetings():
    """Lists directive review meetings chaired by Chief Minister or Chief Secretary."""
    meetings = cm_directives_service.list_review_meetings()
    return ApiResponse(data=meetings, metadata=_metadata())


@router.post("/meetings", response_model=ApiResponse[DirectiveReviewMeetingItem])
def create_review_meeting(req: DirectiveReviewMeetingCreateRequest):
    """Records a new directive review meeting session."""
    meeting = cm_directives_service.create_review_meeting(req)
    return ApiResponse(data=meeting, metadata=_metadata())


@router.get("/meetings/{meeting_id}", response_model=ApiResponse[DirectiveReviewMeetingItem])
def get_review_meeting(meeting_id: str):
    """Retrieves review meeting summary, decisions, and follow-up action items."""
    meeting = cm_directives_service.get_review_meeting(meeting_id)
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting record not found")
    return ApiResponse(data=meeting, metadata=_metadata())


# 5. Analytics & Reports
@router.get("/analytics", response_model=ApiResponse[DirectiveAnalyticsResponse])
def get_analytics():
    """Provides departmental completion rates, overdue trends, and priority distribution."""
    analytics = cm_directives_service.get_analytics()
    return ApiResponse(data=analytics, metadata=_metadata())


@router.get("/reports", response_model=ApiResponse[List[DirectiveReportItem]])
def get_reports():
    """Lists statutory executive reporting templates."""
    reports = cm_directives_service.get_reports()
    return ApiResponse(data=reports, metadata=_metadata())


# 6. Directive Register CRUD & Workflows
@router.get("", response_model=ApiResponse[CMDirectiveListResponse])
def get_directives(
    category: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    department_code: Optional[str] = Query(None),
    district_code: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    """Query searchable directives register with multi-faceted filtering and pagination."""
    res = cm_directives_service.get_directives(
        category=category,
        priority=priority,
        status=status,
        department_code=department_code,
        district_code=district_code,
        search=search,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(data=res, metadata=_metadata())


@router.post("", response_model=ApiResponse[CMDirectiveItem])
def create_directive(req: CMDirectiveCreateRequest):
    """Registers a new executive directive issued by the Chief Minister."""
    item = cm_directives_service.create_directive(req)
    return ApiResponse(data=item, metadata=_metadata())


@router.get("/{directive_id}", response_model=ApiResponse[CMDirectiveDetailItem])
def get_directive_detail(directive_id: str):
    """Retrieves full directive dossier with assignments, tasks, updates, evidence, and history."""
    item = cm_directives_service.get_directive_detail(directive_id)
    if not item:
        raise HTTPException(status_code=404, detail="Directive not found")
    return ApiResponse(data=item, metadata=_metadata())


@router.put("/{directive_id}", response_model=ApiResponse[CMDirectiveItem])
def update_directive(directive_id: str, req: CMDirectiveUpdateRequest):
    """Updates directive parameters, deadline, or designated nodal officer."""
    item = cm_directives_service.update_directive(directive_id, req)
    if not item:
        raise HTTPException(status_code=404, detail="Directive not found")
    return ApiResponse(data=item, metadata=_metadata())


@router.post("/{directive_id}/transition", response_model=ApiResponse[CMDirectiveItem])
def transition_directive_status(directive_id: str, req: DirectiveTransitionRequest):
    """Executes a valid state-machine transition in the directive lifecycle."""
    item = cm_directives_service.transition_status(directive_id, req)
    if not item:
        raise HTTPException(status_code=404, detail="Directive not found")
    return ApiResponse(data=item, metadata=_metadata())


@router.get("/{directive_id}/history", response_model=ApiResponse[List[DirectiveStatusHistoryItem]])
def get_directive_history(directive_id: str):
    """Retrieves chronological audit history of status transitions."""
    history = cm_directives_service.get_directive_history(directive_id)
    return ApiResponse(data=history, metadata=_metadata())


# 7. Assignments & Tasks
@router.get("/{directive_id}/assignments", response_model=ApiResponse[List[DirectiveAssignmentItem]])
def get_directive_assignments(directive_id: str):
    """Lists primary and supporting departments assigned to this directive."""
    items = cm_directives_service.get_assignments(directive_id)
    return ApiResponse(data=items, metadata=_metadata())


@router.post("/{directive_id}/assignments", response_model=ApiResponse[DirectiveAssignmentItem])
def create_directive_assignment(directive_id: str, req: DirectiveAssignmentCreateRequest):
    """Assigns an additional department or officer to a directive."""
    try:
        item = cm_directives_service.create_assignment(directive_id, req)
        return ApiResponse(data=item, metadata=_metadata())
    except KeyError:
        raise HTTPException(status_code=404, detail="Directive not found")


@router.get("/{directive_id}/tasks", response_model=ApiResponse[List[DirectiveTaskItem]])
def get_directive_tasks(directive_id: str):
    """Lists task breakdown and sub-activities for a directive."""
    items = cm_directives_service.get_tasks(directive_id)
    return ApiResponse(data=items, metadata=_metadata())


@router.post("/{directive_id}/tasks", response_model=ApiResponse[DirectiveTaskItem])
def create_directive_task(directive_id: str, req: DirectiveTaskCreateRequest):
    """Adds an actionable task with deadline and responsible officer."""
    try:
        item = cm_directives_service.create_task(directive_id, req)
        return ApiResponse(data=item, metadata=_metadata())
    except KeyError:
        raise HTTPException(status_code=404, detail="Directive not found")


@router.put("/tasks/{task_id}", response_model=ApiResponse[DirectiveTaskItem])
def update_directive_task(task_id: str, req: DirectiveTaskUpdateRequest):
    """Updates task execution status, progress percentage, or assigned user."""
    item = cm_directives_service.update_task(task_id, req)
    if not item:
        raise HTTPException(status_code=404, detail="Task not found")
    return ApiResponse(data=item, metadata=_metadata())


# 8. Progress & Evidence
@router.post("/{directive_id}/progress", response_model=ApiResponse[DirectiveProgressUpdateItem])
def add_progress_update(directive_id: str, req: DirectiveProgressUpdateRequest):
    """Submits ground progress update, work completed/pending, and identified bottlenecks."""
    try:
        item = cm_directives_service.add_progress_update(directive_id, req)
        return ApiResponse(data=item, metadata=_metadata())
    except KeyError:
        raise HTTPException(status_code=404, detail="Directive not found")


@router.post("/{directive_id}/evidence", response_model=ApiResponse[DirectiveEvidenceItem])
def submit_directive_evidence(directive_id: str, req: DirectiveEvidenceCreateRequest):
    """Submits completion report, geo-tagged photograph, or sanction order evidence."""
    try:
        item = cm_directives_service.submit_evidence(directive_id, req)
        return ApiResponse(data=item, metadata=_metadata())
    except KeyError:
        raise HTTPException(status_code=404, detail="Directive not found")


@router.get("/{directive_id}/evidence", response_model=ApiResponse[List[DirectiveEvidenceItem]])
def get_directive_evidence(directive_id: str):
    """Lists all submitted evidence artifacts for a directive."""
    items = cm_directives_service.get_evidence(directive_id)
    return ApiResponse(data=items, metadata=_metadata())


@router.post("/evidence/{evidence_id}/review", response_model=ApiResponse[DirectiveEvidenceItem])
def review_directive_evidence(evidence_id: str, req: DirectiveEvidenceReviewRequest):
    """Reviews submitted evidence (Verified, Rejected, Requires Additional Evidence)."""
    item = cm_directives_service.review_evidence(evidence_id, req)
    if not item:
        raise HTTPException(status_code=404, detail="Evidence item not found")
    return ApiResponse(data=item, metadata=_metadata())


@router.post("/{directive_id}/verify", response_model=ApiResponse[DirectiveVerificationItem])
def verify_directive_completion(directive_id: str, req: DirectiveVerificationCreateRequest):
    """Executive verification authority signs off on directive compliance and closure."""
    try:
        item = cm_directives_service.verify_directive(directive_id, req)
        return ApiResponse(data=item, metadata=_metadata())
    except KeyError:
        raise HTTPException(status_code=404, detail="Directive not found")
