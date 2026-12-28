from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query, Response
from fastapi.responses import PlainTextResponse

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.financial_intelligence import (
    FinancialOverviewKpis,
    FinancialRecordItem,
    FinancialRecordCreateRequest,
    FinancialRecordUpdateRequest,
    FinancialRecordListResponse,
    BudgetAllocationItem,
    FundReleaseItem,
    FundReleaseCreateRequest,
    SchemeFinancialItem,
    PhysicalVsFinancialItem,
    FinancialRiskItem,
    FinancialRiskUpdateRequest,
    FinancialAlertItem,
    FinancialDataSourceItem,
    DistrictFinancialItem,
    DepartmentFinancialSummaryItem,
    FinancialAnalyticsResponse,
    FinancialReportItem,
)
from app.services.financial_intelligence_service import financial_intelligence_service

router = APIRouter(prefix="/financial-intelligence", tags=["Financial Intelligence"])


def _metadata(processing_time_ms: float = 2.0) -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(),
        processing_time_ms=processing_time_ms,
        data_source="Comprehensive Financial Management System (CFMS) & Directorate of Treasuries, Bihar",
        is_demo_data=True,
    )


# 1. Dashboard & Overview KPIs
@router.get("/dashboard", response_model=ApiResponse[FinancialOverviewKpis])
@router.get("/overview", response_model=ApiResponse[FinancialOverviewKpis])
def get_dashboard_kpis():
    """Retrieve executive KPIs including total budget, released funds, expenditure, and utilization."""
    kpis = financial_intelligence_service.get_overview_kpis()
    return ApiResponse(success=True, data=kpis, metadata=_metadata())


@router.get("/analytics", response_model=ApiResponse[FinancialAnalyticsResponse])
def get_analytics():
    """Retrieve multi-year trends, monthly burn rates, and department spending visualizers."""
    analytics = financial_intelligence_service.get_analytics()
    return ApiResponse(success=True, data=analytics, metadata=_metadata(3.0))


# 2. Financial Records Ledger
@router.get("/records", response_model=ApiResponse[FinancialRecordListResponse])
def get_records(
    financial_year: Optional[str] = Query(None, description="Filter by FY e.g. 2025-26"),
    department: Optional[str] = Query(None, description="Filter by department code or name"),
    scheme: Optional[str] = Query(None, description="Filter by scheme name"),
    district: Optional[str] = Query(None, description="Filter by district name or code"),
    verification_status: Optional[str] = Query(None, description="Verified, Provisional, Under Audit"),
    reporting_period: Optional[str] = Query(None, description="Q1, Q2, Q3, etc."),
    search: Optional[str] = Query(None, description="Full-text query"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    """Search and filter government financial allocation and expenditure records."""
    records = financial_intelligence_service.get_records(
        financial_year=financial_year,
        department=department,
        scheme=scheme,
        district=district,
        verification_status=verification_status,
        reporting_period=reporting_period,
        search=search,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(success=True, data=records, metadata=_metadata())


@router.post("/records", response_model=ApiResponse[FinancialRecordItem])
def create_record(payload: FinancialRecordCreateRequest):
    """Register a new financial record in the state ledger."""
    created = financial_intelligence_service.create_record(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata(4.0))


@router.get("/records/export/csv")
def export_records_csv():
    """Export financial records as downloadable CSV."""
    csv_data = financial_intelligence_service.export_records_csv()
    filename = f"bihar_financial_records_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@router.get("/records/{record_id}", response_model=ApiResponse[FinancialRecordItem])
def get_record_detail(record_id: str):
    """Inspect individual financial record attributes and balance calculation."""
    record = financial_intelligence_service.get_record(record_id)
    if not record:
        raise HTTPException(status_code=404, detail=f"Financial record {record_id} not found")
    return ApiResponse(success=True, data=record, metadata=_metadata())


@router.patch("/records/{record_id}", response_model=ApiResponse[FinancialRecordItem])
@router.put("/records/{record_id}", response_model=ApiResponse[FinancialRecordItem])
def update_record(record_id: str, payload: FinancialRecordUpdateRequest):
    """Update financial figures or verification status of an existing record."""
    updated = financial_intelligence_service.update_record(record_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Financial record {record_id} not found")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


# 3. Budget Allocations
@router.get("/budget", response_model=ApiResponse[List[BudgetAllocationItem]])
def get_budget_allocations(
    financial_year: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
):
    """Retrieve annual budget allocations, supplementary grants, and growth trends."""
    allocs = financial_intelligence_service.get_budget_allocations(fy=financial_year, department=department)
    return ApiResponse(success=True, data=allocs, metadata=_metadata())


# 4. Expenditure & Trends
@router.get("/expenditure", response_model=ApiResponse[Dict[str, Any]])
def get_expenditure_intelligence():
    """Retrieve monthly burn rate, quarterly absorption, and department expenditure comparisons."""
    analytics = financial_intelligence_service.get_analytics()
    return ApiResponse(
        success=True,
        data={
            "monthly_trend": analytics.monthly_trend,
            "quarterly_trend": analytics.quarterly_trend,
            "department_spending": analytics.department_spending,
            "utilization_distribution": analytics.utilization_distribution,
        },
        metadata=_metadata(),
    )


# 5. Fund Releases
@router.get("/fund-releases", response_model=ApiResponse[List[FundReleaseItem]])
def get_fund_releases(
    financial_year: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
):
    """Retrieve tranche release orders, pending releases, and delayed sanction alerts."""
    releases = financial_intelligence_service.get_fund_releases(
        financial_year=financial_year,
        department=department,
        status=status,
    )
    return ApiResponse(success=True, data=releases, metadata=_metadata())


@router.post("/fund-releases", response_model=ApiResponse[FundReleaseItem])
def create_fund_release(payload: FundReleaseCreateRequest):
    """Issue or register a new tranche fund release order."""
    created = financial_intelligence_service.create_fund_release(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


# 6. Scheme Financials & Physical vs Financial Comparison
@router.get("/schemes", response_model=ApiResponse[List[SchemeFinancialItem]])
def get_schemes(
    department: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    risk_status: Optional[str] = Query(None),
):
    """Retrieve scheme-level financial profiles, allocation, release, and physical progress."""
    schemes = financial_intelligence_service.get_scheme_financials(
        department=department,
        category=category,
        risk_status=risk_status,
    )
    return ApiResponse(success=True, data=schemes, metadata=_metadata())


@router.get("/schemes/{scheme_id}", response_model=ApiResponse[SchemeFinancialItem])
def get_scheme_detail(scheme_id: str):
    """Inspect detailed financial profile and progress of a single scheme."""
    scheme = financial_intelligence_service.get_scheme_detail(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail=f"Scheme {scheme_id} not found")
    return ApiResponse(success=True, data=scheme, metadata=_metadata())


@router.get("/physical-vs-financial", response_model=ApiResponse[List[PhysicalVsFinancialItem]])
def get_physical_vs_financial(
    department: Optional[str] = Query(None),
    mismatch_signal: Optional[str] = Query(None),
):
    """Compare financial expenditure percentage against reported physical execution progress."""
    results = financial_intelligence_service.get_physical_vs_financial_comparison(
        department=department,
        mismatch_signal=mismatch_signal,
    )
    return ApiResponse(success=True, data=results, metadata=_metadata())


# 7. District & Department Roll-ups
@router.get("/districts", response_model=ApiResponse[List[DistrictFinancialItem]])
def get_district_financials(division: Optional[str] = Query(None)):
    """Retrieve financial utilization, releases, and expenditure across all 38 Bihar districts."""
    districts = financial_intelligence_service.get_district_financials(division=division)
    return ApiResponse(success=True, data=districts, metadata=_metadata())


@router.get("/departments", response_model=ApiResponse[List[DepartmentFinancialSummaryItem]])
def get_department_financials():
    """Retrieve financial summary profiles for all government departments."""
    departments = financial_intelligence_service.get_department_financials()
    return ApiResponse(success=True, data=departments, metadata=_metadata())


# 8. Financial Risks & Alerts
@router.get("/risks", response_model=ApiResponse[List[FinancialRiskItem]])
def get_financial_risks(
    status: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
):
    """Retrieve rule-based automated risk signals (low utilization, delayed releases, reporting gaps)."""
    risks = financial_intelligence_service.get_financial_risks(
        status=status,
        severity=severity,
        department=department,
    )
    return ApiResponse(success=True, data=risks, metadata=_metadata())


@router.patch("/risks/{risk_id}", response_model=ApiResponse[FinancialRiskItem])
def update_financial_risk(risk_id: str, payload: FinancialRiskUpdateRequest):
    """Update risk status (Acknowledged, Resolved, Dismissed) and document review notes."""
    updated = financial_intelligence_service.update_financial_risk(risk_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Financial risk {risk_id} not found")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


@router.get("/alerts", response_model=ApiResponse[List[FinancialAlertItem]])
def get_financial_alerts(
    status: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
):
    """Retrieve broadcast early warning financial alerts for executive review."""
    alerts = financial_intelligence_service.get_financial_alerts(status=status, severity=severity)
    return ApiResponse(success=True, data=alerts, metadata=_metadata())


@router.post("/alerts/{alert_id}/status", response_model=ApiResponse[FinancialAlertItem])
def update_alert_status(alert_id: str, status: str = Query(...), action: Optional[str] = Query(None)):
    """Acknowledge, resolve, or dismiss a broadcast financial alert."""
    updated = financial_intelligence_service.update_alert_status(alert_id, status, action)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Financial alert {alert_id} not found")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


# 9. Reports & Data Sources
@router.get("/reports", response_model=ApiResponse[List[FinancialReportItem]])
def get_financial_reports(
    template_type: Optional[str] = Query(None),
    financial_year: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
):
    """Retrieve pre-compiled and custom financial report templates."""
    reports = financial_intelligence_service.get_reports(
        template_type=template_type,
        financial_year=financial_year,
        department=department,
        district=district,
    )
    return ApiResponse(success=True, data=reports, metadata=_metadata())


@router.get("/data-sources", response_model=ApiResponse[List[FinancialDataSourceItem]])
def get_data_sources():
    """Retrieve the financial data source verification registry."""
    sources = financial_intelligence_service.get_data_sources()
    return ApiResponse(success=True, data=sources, metadata=_metadata())
