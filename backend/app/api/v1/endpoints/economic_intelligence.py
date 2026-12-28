"""FastAPI router endpoints for Economic & Investment Intelligence Module (Phase 7).
Provides REST APIs for macroeconomic surveillance, investment pipeline,
projects, milestones, infrastructure, bottlenecks, and reporting.
"""

from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Query, HTTPException, Response

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.economic_intelligence import (
    EconomicOverviewKpis,
    InvestmentProposalItem,
    InvestmentProposalCreateRequest,
    InvestmentProposalUpdateRequest,
    InvestmentMilestoneItem,
    InvestmentMilestoneCreateRequest,
    IndustrialInfrastructureItem,
    InvestmentBottleneckItem,
    InvestmentBottleneckCreateRequest,
    InvestmentBottleneckUpdateRequest,
    InvestmentOpportunityItem,
    InvestmentDetailResponse,
    InvestmentListResponse,
    SectorSummaryItem,
    DistrictInvestmentItem,
    EmploymentIntelligenceResponse,
)
from app.services.economic_intelligence_service import EconomicIntelligenceService

router = APIRouter(prefix="/economic-intelligence", tags=["Economic & Investment Intelligence"])


def _metadata() -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(timezone.utc),
        version="1.0.0-phase7",
        environment="development",
        data_mode="DEMO_DATA",
    )


@router.get("/overview", response_model=ApiResponse[EconomicOverviewKpis])
async def get_economic_overview():
    """Get high-level executive KPI indicators across state economic and industrial investments."""
    kpis = EconomicIntelligenceService.get_overview_kpis()
    return ApiResponse(
        success=True,
        message="Economic overview KPIs retrieved successfully",
        data=kpis,
        metadata=_metadata(),
    )


@router.get("/investments", response_model=ApiResponse[InvestmentListResponse])
async def get_investments(
    sector: Optional[str] = Query(None, description="Filter by industry sector"),
    district_code: Optional[str] = Query(None, description="Filter by district code"),
    pipeline_stage: Optional[str] = Query(None, description="Filter by pipeline stage"),
    project_status: Optional[str] = Query(None, description="Filter by project status (ON_TRACK, DELAYED, etc.)"),
    search: Optional[str] = Query(None, description="Search keyword in project, investor, location"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=50, description="Items per page"),
):
    """Retrieve paginated and filtered list of state investment proposals."""
    result = EconomicIntelligenceService.get_investments(
        sector=sector,
        district_code=district_code,
        pipeline_stage=pipeline_stage,
        project_status=project_status,
        search=search,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(
        success=True,
        message="Investment proposals retrieved successfully",
        data=result,
        metadata=_metadata(),
    )


@router.post("/investments", response_model=ApiResponse[InvestmentProposalItem])
async def create_investment(payload: InvestmentProposalCreateRequest):
    """Register a new industrial investment proposal."""
    created = EconomicIntelligenceService.create_investment(payload)
    return ApiResponse(
        success=True,
        message="Investment proposal registered successfully",
        data=created,
        metadata=_metadata(),
    )


@router.get("/investments/{investment_id}", response_model=ApiResponse[InvestmentDetailResponse])
async def get_investment_detail(investment_id: str):
    """Get comprehensive deep-dive detail of an investment proposal."""
    detail = EconomicIntelligenceService.get_investment_detail(investment_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Investment '{investment_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Investment detail for {investment_id} retrieved successfully",
        data=detail,
        metadata=_metadata(),
    )


@router.put("/investments/{investment_id}", response_model=ApiResponse[InvestmentProposalItem])
async def update_investment(investment_id: str, payload: InvestmentProposalUpdateRequest):
    """Update progress, stage, status, or realization metrics of an investment."""
    updated = EconomicIntelligenceService.update_investment(investment_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Investment '{investment_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Investment {investment_id} updated successfully",
        data=updated,
        metadata=_metadata(),
    )


@router.get("/investments/{investment_id}/milestones", response_model=ApiResponse[List[InvestmentMilestoneItem]])
async def get_investment_milestones(investment_id: str):
    """Get execution milestones for an investment project."""
    inv = EconomicIntelligenceService.get_investment(investment_id)
    if not inv:
        raise HTTPException(status_code=404, detail=f"Investment '{investment_id}' not found")
    milestones = EconomicIntelligenceService.get_investment_milestones(investment_id)
    return ApiResponse(
        success=True,
        message=f"Milestones for investment {investment_id} retrieved successfully",
        data=milestones,
        metadata=_metadata(),
    )


@router.post("/investments/{investment_id}/milestones", response_model=ApiResponse[InvestmentMilestoneItem])
async def create_investment_milestone(investment_id: str, payload: InvestmentMilestoneCreateRequest):
    """Add a new milestone to an investment project."""
    inv = EconomicIntelligenceService.get_investment(investment_id)
    if not inv:
        raise HTTPException(status_code=404, detail=f"Investment '{investment_id}' not found")
    created = EconomicIntelligenceService.create_investment_milestone(investment_id, payload)
    return ApiResponse(
        success=True,
        message="Milestone added successfully",
        data=created,
        metadata=_metadata(),
    )


@router.get("/sectors", response_model=ApiResponse[List[SectorSummaryItem]])
async def get_sectors():
    """Aggregate investment metrics by industry sector."""
    sectors = EconomicIntelligenceService.get_sectors()
    return ApiResponse(
        success=True,
        message="Sector summaries retrieved successfully",
        data=sectors,
        metadata=_metadata(),
    )


@router.get("/districts", response_model=ApiResponse[List[DistrictInvestmentItem]])
async def get_districts_investment():
    """Aggregate investment telemetry across all 38 districts of Bihar (Phase 5 link)."""
    districts = EconomicIntelligenceService.get_districts()
    return ApiResponse(
        success=True,
        message="District investment telemetry retrieved successfully",
        data=districts,
        metadata=_metadata(),
    )


@router.get("/infrastructure", response_model=ApiResponse[List[IndustrialInfrastructureItem]])
async def get_infrastructure(
    infra_type: Optional[str] = Query(None, description="Filter by infrastructure type"),
    district_code: Optional[str] = Query(None, description="Filter by district code"),
):
    """Get industrial parks, estates, and BIADA zones."""
    infrastructure = EconomicIntelligenceService.get_infrastructure(
        infra_type=infra_type,
        district_code=district_code,
    )
    return ApiResponse(
        success=True,
        message="Industrial infrastructure retrieved successfully",
        data=infrastructure,
        metadata=_metadata(),
    )


@router.get("/employment", response_model=ApiResponse[EmploymentIntelligenceResponse])
async def get_employment_intelligence():
    """Get committed vs realized industrial employment telemetry."""
    employment = EconomicIntelligenceService.get_employment()
    return ApiResponse(
        success=True,
        message="Employment intelligence retrieved successfully",
        data=employment,
        metadata=_metadata(),
    )


@router.get("/bottlenecks", response_model=ApiResponse[List[InvestmentBottleneckItem]])
async def get_bottlenecks(
    status: Optional[str] = Query(None, description="Filter by status (OPEN, IN_PROGRESS, RESOLVED)"),
    severity: Optional[str] = Query(None, description="Filter by severity (CRITICAL, HIGH, MEDIUM)"),
    district_code: Optional[str] = Query(None, description="Filter by district code"),
):
    """Get regulatory, land, and environmental bottlenecks."""
    bottlenecks = EconomicIntelligenceService.get_bottlenecks(
        status=status,
        severity=severity,
        district_code=district_code,
    )
    return ApiResponse(
        success=True,
        message="Investment bottlenecks retrieved successfully",
        data=bottlenecks,
        metadata=_metadata(),
    )


@router.post("/bottlenecks", response_model=ApiResponse[InvestmentBottleneckItem])
async def create_bottleneck(payload: InvestmentBottleneckCreateRequest):
    """Log a new investment bottleneck."""
    created = EconomicIntelligenceService.create_bottleneck(payload)
    return ApiResponse(
        success=True,
        message="Bottleneck logged successfully",
        data=created,
        metadata=_metadata(),
    )


@router.put("/bottlenecks/{bottleneck_id}", response_model=ApiResponse[InvestmentBottleneckItem])
async def update_bottleneck(bottleneck_id: str, payload: InvestmentBottleneckUpdateRequest):
    """Update or resolve an investment bottleneck."""
    updated = EconomicIntelligenceService.update_bottleneck(bottleneck_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Bottleneck '{bottleneck_id}' not found")
    return ApiResponse(
        success=True,
        message=f"Bottleneck {bottleneck_id} updated successfully",
        data=updated,
        metadata=_metadata(),
    )


@router.get("/opportunities", response_model=ApiResponse[List[InvestmentOpportunityItem]])
async def get_opportunities(
    sector: Optional[str] = Query(None, description="Filter by sector"),
    district_code: Optional[str] = Query(None, description="Filter by district code"),
):
    """Get rule-based industrial expansion and investment opportunities."""
    opportunities = EconomicIntelligenceService.get_opportunities(
        sector=sector,
        district_code=district_code,
    )
    return ApiResponse(
        success=True,
        message="Investment opportunities retrieved successfully",
        data=opportunities,
        metadata=_metadata(),
    )


@router.get("/reports", response_model=ApiResponse[Dict[str, Any]])
async def get_reports_summary(
    report_type: Optional[str] = Query("OVERVIEW", description="Report type (OVERVIEW, SECTORS, DISTRICTS, EMPLOYMENT)"),
    sector: Optional[str] = Query(None, description="Optional sector filter"),
    district_code: Optional[str] = Query(None, description="Optional district filter"),
):
    """Generate structured investment report summary."""
    report = EconomicIntelligenceService.get_reports(
        report_type=report_type,
        sector=sector,
        district_code=district_code,
    )
    return ApiResponse(
        success=True,
        message="Report summary generated successfully",
        data=report,
        metadata=_metadata(),
    )


@router.get("/export/csv")
async def export_investments_csv():
    """Stream CSV export of all investment proposals and projects."""
    csv_content = EconomicIntelligenceService.export_csv()
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=bihar_economic_investments.csv"
        },
    )
