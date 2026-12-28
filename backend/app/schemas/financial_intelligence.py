from datetime import date, datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class FinancialOverviewKpis(BaseModel):
    """Executive KPI summary for Financial Intelligence."""
    total_budget_allocation_cr: float
    total_funds_released_cr: float
    total_expenditure_cr: float
    budget_utilization_pct: float
    release_ratio_pct: float
    expenditure_vs_release_pct: float
    remaining_budget_cr: float
    unreleased_funds_cr: float
    schemes_monitored_count: int
    departments_monitored_count: int
    critical_risks_count: int
    active_alerts_count: int
    last_synced: str
    is_demo_data: bool = True


class FinancialRecordItem(BaseModel):
    """Single financial ledger transaction or allocation record."""
    id: int
    record_id: str
    financial_year: str
    department_code: str
    department_name: str
    scheme_id: Optional[str] = None
    scheme_name: Optional[str] = None
    budget_head: str
    budget_allocation_cr: float
    funds_released_cr: float
    expenditure_cr: float
    remaining_balance_cr: float
    release_date: Optional[str] = None
    reporting_period: str
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    source_of_data: str
    verification_status: str
    remarks: Optional[str] = None
    is_demo: bool = True
    created_at: str
    updated_at: str


class FinancialRecordCreateRequest(BaseModel):
    """Payload to add a new financial allocation or ledger record."""
    financial_year: str = Field(..., json_schema_extra={"example": "2025-26"})
    department_code: str
    department_name: str
    scheme_id: Optional[str] = None
    scheme_name: Optional[str] = None
    budget_head: str
    budget_allocation_cr: float = Field(..., ge=0.0)
    funds_released_cr: float = Field(..., ge=0.0)
    expenditure_cr: float = Field(..., ge=0.0)
    release_date: Optional[str] = None
    reporting_period: str = "Q3 (Oct-Dec)"
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    source_of_data: Optional[str] = "Comprehensive Financial Management System (CFMS)"
    verification_status: Optional[str] = "Verified"
    remarks: Optional[str] = None


class FinancialRecordUpdateRequest(BaseModel):
    """Payload to edit an existing financial record."""
    budget_allocation_cr: Optional[float] = Field(None, ge=0.0)
    funds_released_cr: Optional[float] = Field(None, ge=0.0)
    expenditure_cr: Optional[float] = Field(None, ge=0.0)
    reporting_period: Optional[str] = None
    verification_status: Optional[str] = None
    remarks: Optional[str] = None


class FinancialRecordListResponse(BaseModel):
    """Paginated response for financial records."""
    items: List[FinancialRecordItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class BudgetAllocationItem(BaseModel):
    """Budget allocation item for department or budget head."""
    id: int
    allocation_id: str
    financial_year: str
    department_code: str
    department_name: str
    scheme_id: Optional[str] = None
    scheme_name: Optional[str] = None
    budget_head: str
    original_allocation_cr: float
    revised_allocation_cr: float
    supplementary_cr: float
    growth_rate_pct: float
    is_demo: bool = True


class FundReleaseItem(BaseModel):
    """Tranche release item."""
    id: int
    release_id: str
    financial_year: str
    department_code: str
    department_name: str
    scheme_id: Optional[str] = None
    scheme_name: Optional[str] = None
    sanction_order_number: str
    allocated_amount_cr: float
    released_amount_cr: float
    pending_release_cr: float
    release_date: str
    release_stage: str
    status: str
    days_delayed: int
    delay_reason: Optional[str] = None
    is_demo: bool = True


class FundReleaseCreateRequest(BaseModel):
    """Create a fund release entry."""
    financial_year: str
    department_code: str
    department_name: str
    scheme_id: Optional[str] = None
    scheme_name: Optional[str] = None
    sanction_order_number: str
    allocated_amount_cr: float
    released_amount_cr: float
    release_date: str
    release_stage: str = "Tranche 1"
    status: str = "Released"
    days_delayed: int = 0
    delay_reason: Optional[str] = None


class SchemeFinancialItem(BaseModel):
    """Scheme-wise financial monitoring item."""
    id: int
    scheme_id: str
    scheme_name: str
    department_code: str
    department_name: str
    scheme_category: str
    budget_allocation_cr: float
    funds_released_cr: float
    expenditure_cr: float
    remaining_balance_cr: float
    financial_progress_pct: float
    physical_progress_pct: Optional[float] = None
    reporting_period: str
    financial_risk_status: str
    mismatch_signal: Optional[str] = None
    verification_status: str
    source: str
    is_demo: bool = True


class PhysicalVsFinancialItem(BaseModel):
    """Comparison item between financial spending and physical project/scheme progress."""
    scheme_id: str
    scheme_name: str
    department_name: str
    financial_expenditure_pct: float
    physical_progress_pct: float
    variance_pct: float
    mismatch_signal: str  # ALIGNED, SPENDING_AHEAD, PHYSICAL_AHEAD, SIGNIFICANT_LAG
    completion_status: str
    reporting_period: str
    district_name: Optional[str] = None


class FinancialRiskItem(BaseModel):
    """Rule-based risk record."""
    id: int
    risk_id: str
    risk_type: str
    risk_severity: str
    department_code: str
    department_name: str
    scheme_id: Optional[str] = None
    scheme_name: Optional[str] = None
    district_code: Optional[str] = None
    financial_year: str
    reporting_period: str
    triggering_rule: str
    supporting_values: str
    source: str
    status: str
    review_notes: Optional[str] = None
    assigned_reviewer: Optional[str] = None
    detected_at: str


class FinancialRiskUpdateRequest(BaseModel):
    """Update risk status and reviewer remarks."""
    status: str
    review_notes: str
    assigned_reviewer: Optional[str] = None


class FinancialAlertItem(BaseModel):
    """Early warning broadcast alert."""
    id: int
    alert_id: str
    alert_category: str
    severity: str
    title: str
    description: str
    department_code: Optional[str] = None
    scheme_id: Optional[str] = None
    district_code: Optional[str] = None
    financial_year: str
    status: str
    action_required: str
    created_at: str


class FinancialDataSourceItem(BaseModel):
    """Data source registry profile."""
    id: int
    source_id: str
    source_name: str
    source_type: str
    source_reference: str
    source_date: str
    last_imported_date: str
    verification_status: str
    data_quality_status: str
    record_count: int
    reviewer_name: Optional[str] = None
    is_demo: bool = True


class DistrictFinancialItem(BaseModel):
    """District financial profile item."""
    district_code: str
    district_name: str
    division: str
    total_allocation_cr: float
    funds_released_cr: float
    expenditure_cr: float
    remaining_balance_cr: float
    utilization_pct: float
    active_schemes_count: int
    financial_risk_count: int
    top_spending_department: str


class DepartmentFinancialSummaryItem(BaseModel):
    """Department financial profile roll-up."""
    department_code: str
    department_name: str
    total_budget_cr: float
    funds_released_cr: float
    expenditure_cr: float
    utilization_pct: float
    remaining_balance_cr: float
    active_schemes_count: int
    active_risks_count: int
    performance_grade: str


class FinancialAnalyticsResponse(BaseModel):
    """Consolidated financial visualizations and distributions."""
    kpis: FinancialOverviewKpis
    monthly_trend: List[Dict[str, Any]]
    quarterly_trend: List[Dict[str, Any]]
    department_spending: List[Dict[str, Any]]
    utilization_distribution: List[Dict[str, Any]]
    growth_trends: List[Dict[str, Any]]


class FinancialReportItem(BaseModel):
    """Generated financial report metadata."""
    report_id: str
    template_type: str
    title: str
    financial_year: str
    generated_at: str
    records_count: int
    total_budget_cr: float
    total_expenditure_cr: float
    avg_utilization_pct: float
    generated_by: str
