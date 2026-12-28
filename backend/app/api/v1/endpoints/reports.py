"""
Phase 15: Centralized Reporting Engine FastAPI Endpoints
Exposes REST APIs for governance reports, templates, report builder previews,
automated schedules, reviews and approvals, exports (CSV, HTML, JSON), and archives.
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query, Response
from fastapi.responses import PlainTextResponse, HTMLResponse

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.reporting import (
    ReportOverviewKpis,
    ReportItem,
    ReportDetailItem,
    ReportGenerateRequest,
    ReportUpdateRequest,
    ReportListResponse,
    ReportTemplateItem,
    ReportTemplateCreateRequest,
    ReportTemplateUpdateRequest,
    ReportConfigurationItem,
    ReportConfigurationCreateRequest,
    ReportScheduleItem,
    ReportScheduleCreateRequest,
    ReportScheduleUpdateRequest,
    ReportReviewItem,
    ReportReviewCreateRequest,
    ReportExportLogItem,
    ReportExportRequest,
    ReportBuilderPreviewRequest,
    ReportBuilderPreviewResponse,
    ReportDashboardResponse,
    ReportAnalyticsResponse,
)
from app.services.reporting_service import reporting_service

router = APIRouter(prefix="/reports", tags=["Centralized Reporting Engine"])


def _metadata(processing_time_ms: float = 2.0) -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(),
        processing_time_ms=processing_time_ms,
        data_source="Centralized Governance Reporting Engine (Phase 15)",
        version="v1.0",
    )


# 1. Dashboard, KPIs & Analytics
@router.get("/dashboard", response_model=ApiResponse[ReportDashboardResponse])
def get_reporting_dashboard():
    dashboard = reporting_service.get_dashboard()
    return ApiResponse(data=dashboard, metadata=_metadata(3.2))


@router.get("/kpis", response_model=ApiResponse[ReportOverviewKpis])
def get_reporting_kpis():
    kpis = reporting_service.get_kpis()
    return ApiResponse(data=kpis, metadata=_metadata(1.5))


@router.get("/analytics", response_model=ApiResponse[ReportAnalyticsResponse])
def get_reporting_analytics():
    analytics = reporting_service.get_analytics()
    return ApiResponse(data=analytics, metadata=_metadata(2.4))


# 2. Review Queue, Templates & Schedules (Ordered before parameterized /{report_id})
@router.get("/review-queue", response_model=ApiResponse[List[ReportItem]])
def get_report_review_queue():
    queue = reporting_service.get_review_queue()
    return ApiResponse(data=queue, metadata=_metadata(2.0))


@router.get("/templates", response_model=ApiResponse[List[ReportTemplateItem]])
def list_report_templates(
    category: Optional[str] = Query(None, description="Filter templates by category"),
    frequency: Optional[str] = Query(None, description="Filter templates by frequency"),
):
    templates = reporting_service.get_templates(category=category, frequency=frequency)
    return ApiResponse(data=templates, metadata=_metadata(1.8))


@router.post("/templates", response_model=ApiResponse[ReportTemplateItem], status_code=201)
def create_report_template(payload: ReportTemplateCreateRequest):
    created = reporting_service.create_template(payload)
    return ApiResponse(data=created, metadata=_metadata(3.0))


@router.get("/templates/{template_id}", response_model=ApiResponse[ReportTemplateItem])
def get_report_template(template_id: str):
    found = reporting_service.get_template_detail(template_id)
    if not found:
        raise HTTPException(status_code=404, detail=f"Template with id '{template_id}' not found.")
    return ApiResponse(data=found, metadata=_metadata(1.5))


@router.put("/templates/{template_id}", response_model=ApiResponse[ReportTemplateItem])
def update_report_template(template_id: str, payload: ReportTemplateUpdateRequest):
    updated = reporting_service.update_template(template_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Template with id '{template_id}' not found.")
    return ApiResponse(data=updated, metadata=_metadata(2.5))


# 3. Report Builder
@router.post("/builder/preview", response_model=ApiResponse[ReportBuilderPreviewResponse])
def preview_report_builder(payload: ReportBuilderPreviewRequest):
    preview = reporting_service.preview_custom_builder(payload)
    return ApiResponse(data=preview, metadata=_metadata(4.0))


@router.post("/builder/save", response_model=ApiResponse[ReportConfigurationItem], status_code=201)
def save_report_builder_configuration(payload: ReportConfigurationCreateRequest):
    saved = reporting_service.save_custom_configuration(payload)
    return ApiResponse(data=saved, metadata=_metadata(2.2))


@router.get("/builder/configs", response_model=ApiResponse[List[ReportConfigurationItem]])
def get_report_builder_configurations():
    configs = reporting_service.get_custom_configurations()
    return ApiResponse(data=configs, metadata=_metadata(1.5))


# 4. Scheduling
@router.get("/schedules", response_model=ApiResponse[List[ReportScheduleItem]])
def list_report_schedules():
    schedules = reporting_service.get_schedules()
    return ApiResponse(data=schedules, metadata=_metadata(1.6))


@router.post("/schedules", response_model=ApiResponse[ReportScheduleItem], status_code=201)
def create_report_schedule(payload: ReportScheduleCreateRequest):
    created = reporting_service.create_schedule(payload)
    return ApiResponse(data=created, metadata=_metadata(2.8))


@router.put("/schedules/{schedule_id}", response_model=ApiResponse[ReportScheduleItem])
def update_report_schedule(schedule_id: str, payload: ReportScheduleUpdateRequest):
    updated = reporting_service.update_schedule(schedule_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Schedule '{schedule_id}' not found.")
    return ApiResponse(data=updated, metadata=_metadata(2.0))


@router.post("/schedules/{schedule_id}/pause", response_model=ApiResponse[ReportScheduleItem])
def pause_report_schedule(schedule_id: str):
    updated = reporting_service.pause_schedule(schedule_id)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Schedule '{schedule_id}' not found.")
    return ApiResponse(data=updated, metadata=_metadata(1.8))


@router.post("/schedules/{schedule_id}/resume", response_model=ApiResponse[ReportScheduleItem])
def resume_report_schedule(schedule_id: str):
    updated = reporting_service.resume_schedule(schedule_id)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Schedule '{schedule_id}' not found.")
    return ApiResponse(data=updated, metadata=_metadata(1.8))


@router.post("/schedules/{schedule_id}/run-now", response_model=ApiResponse[ReportItem])
def run_report_schedule_now(schedule_id: str):
    report = reporting_service.run_schedule_now(schedule_id)
    if not report:
        raise HTTPException(status_code=404, detail=f"Schedule '{schedule_id}' not found.")
    return ApiResponse(data=report, metadata=_metadata(5.0))


# 5. Archive
@router.get("/archive", response_model=ApiResponse[ReportListResponse])
def list_archived_reports(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    archive = reporting_service.get_archive(page=page, page_size=page_size)
    return ApiResponse(data=archive, metadata=_metadata(2.0))


# 6. Main Reports Registry & Generation
@router.get("", response_model=ApiResponse[ReportListResponse])
def list_reports(
    search: Optional[str] = Query(None, description="Search by title, ID or description"),
    category: Optional[str] = Query(None, description="Filter by category"),
    report_type: Optional[str] = Query(None, description="Filter by report type"),
    status: Optional[str] = Query(None, description="Filter by generation status"),
    approval_status: Optional[str] = Query(None, description="Filter by approval status"),
    period: Optional[str] = Query(None, description="Filter by reporting period"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    reports = reporting_service.get_reports(
        search=search,
        category=category,
        report_type=report_type,
        status=status,
        approval_status=approval_status,
        period=period,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(data=reports, metadata=_metadata(2.5))


@router.post("/generate", response_model=ApiResponse[ReportItem], status_code=201)
def generate_report(payload: ReportGenerateRequest):
    generated = reporting_service.generate_report(payload)
    return ApiResponse(data=generated, metadata=_metadata(6.5))


@router.get("/{report_id}", response_model=ApiResponse[ReportDetailItem])
def get_report_detail(report_id: str):
    found = reporting_service.get_report_detail(report_id)
    if not found:
        raise HTTPException(status_code=404, detail=f"Report with id '{report_id}' not found.")
    return ApiResponse(data=found, metadata=_metadata(2.2))


@router.put("/{report_id}", response_model=ApiResponse[ReportItem])
def update_report(report_id: str, payload: ReportUpdateRequest):
    updated = reporting_service.update_report(report_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Report with id '{report_id}' not found.")
    return ApiResponse(data=updated, metadata=_metadata(2.0))


@router.delete("/{report_id}", response_model=ApiResponse[Dict[str, bool]])
def delete_report(report_id: str):
    success = reporting_service.delete_report(report_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Report '{report_id}' not found or cannot be deleted.")
    return ApiResponse(data={"success": True}, metadata=_metadata(1.8))


# 7. Export & Download
@router.post("/{report_id}/export", response_model=ApiResponse[Dict[str, Any]])
def export_report(report_id: str, payload: ReportExportRequest):
    try:
        result = reporting_service.export_report(report_id, payload)
        return ApiResponse(data=result, metadata=_metadata(4.0))
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{report_id}/download")
def download_report(
    report_id: str,
    format: str = Query("CSV", description="Format to download: CSV, HTML, JSON"),
):
    try:
        result = reporting_service.export_report(report_id, ReportExportRequest(export_format=format))
        if format.upper() == "CSV":
            return PlainTextResponse(
                content=result["content"],
                media_type="text/csv",
                headers={"Content-Disposition": f"attachment; filename={result['file_name']}"},
            )
        elif format.upper() == "HTML":
            return HTMLResponse(
                content=result["content"],
                headers={"Content-Disposition": f"attachment; filename={result['file_name']}"},
            )
        else:
            return Response(
                content=str(result["content"]),
                media_type="application/json",
                headers={"Content-Disposition": f"attachment; filename={result['file_name']}"},
            )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


# 8. Review, Approval & Archive
@router.post("/{report_id}/submit-review", response_model=ApiResponse[ReportItem])
def submit_report_for_review(report_id: str):
    submitted = reporting_service.submit_for_review(report_id)
    if not submitted:
        raise HTTPException(status_code=404, detail=f"Report '{report_id}' not found.")
    return ApiResponse(data=submitted, metadata=_metadata(2.0))


@router.post("/{report_id}/review", response_model=ApiResponse[ReportReviewItem])
def review_report(report_id: str, payload: ReportReviewCreateRequest):
    try:
        reviewed = reporting_service.review_report(report_id, payload)
        return ApiResponse(data=reviewed, metadata=_metadata(3.0))
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{report_id}/archive", response_model=ApiResponse[ReportItem])
def archive_report(report_id: str):
    archived = reporting_service.archive_report(report_id)
    if not archived:
        raise HTTPException(status_code=404, detail=f"Report '{report_id}' not found.")
    return ApiResponse(data=archived, metadata=_metadata(2.0))
