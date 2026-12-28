from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query, Response
from fastapi.responses import PlainTextResponse

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.other_states_intelligence import (
    InnovationOverviewKpis,
    IndianStateItem,
    IndianStateDetailItem,
    InnovationSectorItem,
    InnovationItem,
    InnovationCreateRequest,
    InnovationUpdateRequest,
    InnovationListResponse,
    InnovationAssessmentItem,
    InnovationAssessmentCreateRequest,
    InnovationAdaptationPlanItem,
    InnovationAdaptationPlanCreateRequest,
    InnovationPilotItem,
    InnovationPilotCreateRequest,
    InnovationPilotUpdateRequest,
    InnovationSourceItem,
    InnovationSourceCreateRequest,
    InnovationEvidenceItem,
    InnovationEvidenceCreateRequest,
    StateComparisonResponse,
    AiInnovationAnalysisResponse,
    InnovationReportItem,
    InnovationDashboardResponse,
)
from app.services.other_states_intelligence_service import other_states_intelligence_service

router = APIRouter(prefix="/other-states-intelligence", tags=["Other States Innovation Intelligence"])


def _metadata(processing_time_ms: float = 2.0) -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(),
        processing_time_ms=processing_time_ms,
        data_source="Inter-State Innovation Registry, NITI Aayog Best Practices Portal, and State Gazette Compendiums",
        is_demo_data=True,
    )


# 1. Executive Dashboard & Overview
@router.get("/dashboard", response_model=ApiResponse[InnovationDashboardResponse])
def get_innovation_dashboard():
    """Retrieve comprehensive executive dashboard with KPIs, state activity, sector distribution, and pilots."""
    dashboard = other_states_intelligence_service.get_dashboard_summary()
    return ApiResponse(success=True, data=dashboard, metadata=_metadata())


@router.get("/overview", response_model=ApiResponse[InnovationOverviewKpis])
def get_overview_kpis():
    """Retrieve high-level innovation tracking KPIs."""
    dashboard = other_states_intelligence_service.get_dashboard_summary()
    return ApiResponse(success=True, data=dashboard.kpis, metadata=_metadata())


# 2. Indian State Directory
@router.get("/states", response_model=ApiResponse[List[IndianStateItem]])
def list_indian_states(
    region: Optional[str] = Query(None, description="Filter by region (WEST, SOUTH, NORTH, EAST, CENTRAL, NORTH_EAST)"),
    search: Optional[str] = Query(None, description="Search state name or code"),
):
    """List Indian states and UTs with innovation metadata."""
    states = other_states_intelligence_service.get_states(region=region, search=search)
    return ApiResponse(success=True, data=states, metadata=_metadata())


@router.get("/states/{state_code}", response_model=ApiResponse[IndianStateDetailItem])
def get_state_detail(state_code: str):
    """Retrieve detailed state profile with top innovations and sector distribution."""
    detail = other_states_intelligence_service.get_state_detail(state_code=state_code)
    if not detail:
        raise HTTPException(status_code=404, detail=f"State with code '{state_code}' not found.")
    return ApiResponse(success=True, data=detail, metadata=_metadata())


# 3. Innovation Sectors
@router.get("/sectors", response_model=ApiResponse[List[InnovationSectorItem]])
def list_innovation_sectors(
    priority: Optional[str] = Query(None, description="Filter by Bihar priority (CRITICAL, HIGH, MEDIUM)"),
):
    """List innovation sectors and categories with Bihar priority weights."""
    sectors = other_states_intelligence_service.get_sectors(priority=priority)
    return ApiResponse(success=True, data=sectors, metadata=_metadata())


# 4. Innovation Register & CRUD
@router.get("/innovations/export/csv")
def export_innovations_csv():
    """Export all registered innovations as CSV."""
    csv_data = other_states_intelligence_service.export_innovations_csv()
    filename = f"bihar_other_states_innovations_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@router.get("/innovations", response_model=ApiResponse[InnovationListResponse])
def list_innovations(
    state_code: Optional[str] = Query(None, description="Filter by origin state code"),
    sector_code: Optional[str] = Query(None, description="Filter by sector code"),
    evaluation_status: Optional[str] = Query(None, description="Filter by evaluation status"),
    bihar_relevance_level: Optional[str] = Query(None, description="Filter by relevance level"),
    search: Optional[str] = Query(None, description="Search keyword in title or description"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    """List innovations with filters, search, and pagination."""
    res = other_states_intelligence_service.get_innovations(
        state_code=state_code,
        sector_code=sector_code,
        evaluation_status=evaluation_status,
        bihar_relevance_level=bihar_relevance_level,
        search=search,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.get("/innovations/{innovation_id}", response_model=ApiResponse[Dict[str, Any]])
def get_innovation_detail(innovation_id: str):
    """Retrieve comprehensive detail profile of an innovation including assessments and pilots."""
    detail = other_states_intelligence_service.get_innovation_detail(innovation_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Innovation '{innovation_id}' not found.")
    return ApiResponse(success=True, data=detail, metadata=_metadata())


@router.post("/innovations", response_model=ApiResponse[InnovationItem], status_code=201)
def create_innovation(payload: InnovationCreateRequest):
    """Register a new innovation from another Indian state."""
    item = other_states_intelligence_service.create_innovation(payload)
    return ApiResponse(success=True, data=item, metadata=_metadata())


@router.patch("/innovations/{innovation_id}", response_model=ApiResponse[InnovationItem])
@router.put("/innovations/{innovation_id}", response_model=ApiResponse[InnovationItem])
def update_innovation(innovation_id: str, payload: InnovationUpdateRequest):
    """Update an innovation's status, adaptability assessment, or assigned department."""
    updated = other_states_intelligence_service.update_innovation(innovation_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Innovation '{innovation_id}' not found.")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


# 5. Bihar Relevance Assessments
@router.get("/assessments", response_model=ApiResponse[List[InnovationAssessmentItem]])
def list_assessments(
    innovation_id: Optional[str] = Query(None, description="Filter assessments by innovation ID"),
):
    """List multi-criteria Bihar relevance and feasibility assessments."""
    items = other_states_intelligence_service.get_assessments(innovation_id=innovation_id)
    return ApiResponse(success=True, data=items, metadata=_metadata())


@router.post("/assessments", response_model=ApiResponse[InnovationAssessmentItem], status_code=201)
def create_assessment(payload: InnovationAssessmentCreateRequest):
    """Submit a structured Bihar relevance assessment with criteria scoring."""
    created = other_states_intelligence_service.create_assessment(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


# 6. Bihar Adaptation Plans
@router.get("/adaptation-plans", response_model=ApiResponse[List[InnovationAdaptationPlanItem]])
def list_adaptation_plans(
    dept_code: Optional[str] = Query(None, description="Filter by Bihar department code"),
    district_code: Optional[str] = Query(None, description="Filter by pilot district code"),
):
    """List Bihar adaptation plans and operational roadmaps."""
    items = other_states_intelligence_service.get_adaptation_plans(dept_code=dept_code, district_code=district_code)
    return ApiResponse(success=True, data=items, metadata=_metadata())


@router.post("/adaptation-plans", response_model=ApiResponse[InnovationAdaptationPlanItem], status_code=201)
def create_adaptation_plan(payload: InnovationAdaptationPlanCreateRequest):
    """Create a new adaptation plan for transferring an innovation to Bihar."""
    created = other_states_intelligence_service.create_adaptation_plan(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


# 7. Pilot Monitoring
@router.get("/pilots", response_model=ApiResponse[List[InnovationPilotItem]])
def list_pilots(
    district_code: Optional[str] = Query(None, description="Filter by Bihar district code"),
    department_code: Optional[str] = Query(None, description="Filter by Bihar department code"),
    status: Optional[str] = Query(None, description="Filter by pilot status"),
):
    """List active and evaluated pilot projects executing in Bihar districts."""
    items = other_states_intelligence_service.get_pilots(
        district_code=district_code,
        department_code=department_code,
        status=status,
    )
    return ApiResponse(success=True, data=items, metadata=_metadata())


@router.post("/pilots", response_model=ApiResponse[InnovationPilotItem], status_code=201)
def create_pilot(payload: InnovationPilotCreateRequest):
    """Initiate a new district pilot project in Bihar."""
    created = other_states_intelligence_service.create_pilot(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


@router.patch("/pilots/{pilot_id}", response_model=ApiResponse[InnovationPilotItem])
def update_pilot(pilot_id: str, payload: InnovationPilotUpdateRequest):
    """Update milestone completion, expenditure, or status for a pilot."""
    updated = other_states_intelligence_service.update_pilot(pilot_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Pilot '{pilot_id}' not found.")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


# 8. Innovation Discovery Sources & Evidence
@router.get("/sources", response_model=ApiResponse[List[InnovationSourceItem]])
def list_sources(
    state_code: Optional[str] = Query(None, description="Filter by state code"),
):
    """List official government publications and discovery portals."""
    items = other_states_intelligence_service.get_sources(state_code=state_code)
    return ApiResponse(success=True, data=items, metadata=_metadata())


@router.post("/sources", response_model=ApiResponse[InnovationSourceItem], status_code=201)
def create_source(payload: InnovationSourceCreateRequest):
    """Register an official source or case study."""
    created = other_states_intelligence_service.create_source(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


@router.get("/evidence", response_model=ApiResponse[List[InnovationEvidenceItem]])
def list_evidence(
    innovation_id: Optional[str] = Query(None, description="Filter by innovation ID"),
):
    """List independent evaluations and outcome audits."""
    items = other_states_intelligence_service.get_evidence(innovation_id=innovation_id)
    return ApiResponse(success=True, data=items, metadata=_metadata())


@router.post("/evidence", response_model=ApiResponse[InnovationEvidenceItem], status_code=201)
def create_evidence(payload: InnovationEvidenceCreateRequest):
    """Register an independent evaluation or outcome evidence record."""
    created = other_states_intelligence_service.create_evidence(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


# 9. State Comparison Intelligence
@router.get("/comparisons", response_model=ApiResponse[StateComparisonResponse])
def compare_states(
    states: Optional[List[str]] = Query(None, description="State codes to compare e.g. KL, MH, AP"),
):
    """Compare governance innovations and sectoral leadership across selected Indian states."""
    comp = other_states_intelligence_service.get_comparisons(state_codes=states or [])
    return ApiResponse(success=True, data=comp, metadata=_metadata())


# 10. AI-Assisted Innovation Analysis
@router.get("/ai-analysis/{innovation_id}", response_model=ApiResponse[AiInnovationAnalysisResponse])
def get_ai_analysis(innovation_id: str):
    """Synthesize AI-assisted Bihar relevance analysis, implementation roadmap, and risk profile."""
    analysis = other_states_intelligence_service.get_ai_analysis(innovation_id)
    if not analysis:
        raise HTTPException(status_code=404, detail=f"Innovation '{innovation_id}' not found.")
    return ApiResponse(success=True, data=analysis, metadata=_metadata())


# 11. Statutory Reports
@router.get("/reports", response_model=ApiResponse[List[InnovationReportItem]])
def list_reports():
    """List statutory innovation intelligence dossiers and evaluation reports."""
    items = other_states_intelligence_service.get_reports()
    return ApiResponse(success=True, data=items, metadata=_metadata())
