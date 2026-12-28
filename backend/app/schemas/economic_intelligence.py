"""Pydantic schemas for Economic & Investment Intelligence Module (Phase 7).
Validates requests and responses for executive economic overview, investment pipeline,
projects, milestones, infrastructure, bottlenecks, employment, and opportunities.
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class EconomicOverviewKpis(BaseModel):
    """Executive KPI summary across state industrial and economic investments."""
    total_investment_proposals: int = Field(..., description="Total investment proposals logged")
    total_proposed_investment_cr: float = Field(..., description="Total proposed investment in Crores")
    approved_investment_cr: float = Field(..., description="SIPB approved investment in Crores")
    under_implementation_cr: float = Field(..., description="Investment actively under physical implementation in Crores")
    realized_investment_cr: float = Field(..., description="Actual capital invested on the ground in Crores")
    realization_rate_pct: float = Field(..., description="Percentage of approved investment realized")
    projects_under_implementation: int = Field(..., description="Count of active industrial construction projects")
    completed_investment_projects: int = Field(..., description="Count of operationalized industrial units")
    delayed_projects: int = Field(..., description="Projects experiencing timeline or approval delay")
    estimated_employment: int = Field(..., description="Total projected direct and indirect jobs")
    actual_employment_generated: int = Field(..., description="Verified employment generated to date")
    employment_realization_rate_pct: float = Field(..., description="Percentage of job commitment realized")
    districts_receiving_investments: int = Field(..., description="Districts with at least 1 active investment project")
    sectors_receiving_investments: int = Field(..., description="Industry sectors with logged proposals")
    last_synced: str = Field(..., description="ISO timestamp of latest telemetry synchronization")
    is_demo_data: bool = Field(True, description="Flag indicating simulated demonstration data")


class InvestmentProposalItem(BaseModel):
    """Structured investment proposal / project representation."""
    id: int
    investment_id: str
    project_name: str
    investor_name: str
    investor_category: str
    sector: str
    subsector: Optional[str] = None
    district_code: str
    district_name: str
    division: str
    project_location: str
    investment_proposed_cr: float
    investment_approved_cr: float
    investment_realized_cr: float
    expected_employment: int
    actual_employment: int
    proposal_date: str
    approval_date: Optional[str] = None
    expected_completion_date: Optional[str] = None
    actual_completion_date: Optional[str] = None
    pipeline_stage: str
    project_status: str
    progress_pct: float
    responsible_department_code: str = "DEPT-IND"
    responsible_officer: Optional[str] = None
    sipb_clearance_number: Optional[str] = None
    data_source: str = "SIPB Single Window Portal Bihar"
    verification_status: str = "VERIFIED"
    notes: Optional[str] = None
    is_demo: bool = True


class InvestmentProposalCreateRequest(BaseModel):
    """Payload to create a new investment proposal."""
    project_name: str
    investor_name: str
    investor_category: str = "DOMESTIC_LARGE"
    sector: str
    subsector: Optional[str] = None
    district_code: str
    district_name: str
    division: str
    project_location: str
    investment_proposed_cr: float
    investment_approved_cr: Optional[float] = None
    expected_employment: int = 0
    pipeline_stage: str = "PROPOSAL_RECEIVED"
    responsible_department_code: str = "DEPT-IND"
    responsible_officer: Optional[str] = None
    notes: Optional[str] = None


class InvestmentProposalUpdateRequest(BaseModel):
    """Payload to update an investment proposal's execution progress."""
    pipeline_stage: Optional[str] = None
    project_status: Optional[str] = None
    progress_pct: Optional[float] = None
    investment_realized_cr: Optional[float] = None
    actual_employment: Optional[int] = None
    actual_completion_date: Optional[str] = None
    notes: Optional[str] = None


class InvestmentMilestoneItem(BaseModel):
    """Execution milestone for an industrial investment."""
    id: int
    milestone_id: str
    investment_id: str
    milestone_name: str
    description: Optional[str] = None
    planned_completion_date: str
    actual_completion_date: Optional[str] = None
    progress_pct: float = 0.0
    status: str = "PENDING"
    responsible_agency: Optional[str] = None
    evidence_doc_name: Optional[str] = None
    remarks: Optional[str] = None


class InvestmentMilestoneCreateRequest(BaseModel):
    """Payload to add a milestone to an investment project."""
    milestone_name: str
    description: Optional[str] = None
    planned_completion_date: str
    progress_pct: float = 0.0
    status: str = "PENDING"
    responsible_agency: Optional[str] = None
    remarks: Optional[str] = None


class IndustrialInfrastructureItem(BaseModel):
    """Industrial zone, estate, or park."""
    id: int
    infra_id: str
    name: str
    infra_type: str
    district_code: str
    district_name: str
    location: str
    managing_authority: str = "BIADA"
    total_land_acres: float
    allotted_land_acres: float
    vacant_land_acres: float
    power_capacity_mva: float
    water_supply_mld: float
    status: str = "OPERATIONAL"
    occupancy_rate_pct: float
    active_units_count: int
    data_source: str = "BIADA GIS Portal"
    verification_status: str = "VERIFIED"
    is_demo: bool = True


class InvestmentBottleneckItem(BaseModel):
    """Regulatory or physical bottleneck affecting investment projects."""
    id: int
    bottleneck_id: str
    investment_id: str
    project_name: str
    district_code: str
    department_code: str
    category: str
    description: str
    severity: str = "HIGH"
    identified_date: str
    expected_resolution_date: Optional[str] = None
    resolved_date: Optional[str] = None
    status: str = "OPEN"
    resolution_notes: Optional[str] = None
    triggering_rule: str
    is_demo: bool = True


class InvestmentBottleneckCreateRequest(BaseModel):
    """Payload to log a new investment bottleneck."""
    investment_id: str
    project_name: str
    district_code: str
    department_code: str
    category: str
    description: str
    severity: str = "HIGH"
    expected_resolution_date: Optional[str] = None
    triggering_rule: str


class InvestmentBottleneckUpdateRequest(BaseModel):
    """Payload to resolve or update a bottleneck."""
    status: Optional[str] = None
    resolved_date: Optional[str] = None
    resolution_notes: Optional[str] = None


class InvestmentOpportunityItem(BaseModel):
    """Rule-based industrial growth opportunity."""
    id: int
    opportunity_id: str
    title: str
    category: str
    district_code: Optional[str] = None
    sector: str
    description: str
    supporting_indicators: str
    data_source: str = "State Economic Survey & Industrial Analytics"
    date_identified: str
    review_status: str = "IDENTIFIED"
    is_demo: bool = True


class InvestmentDetailResponse(BaseModel):
    """Complete deep-dive profile of an industrial investment."""
    investment: InvestmentProposalItem
    milestones: List[InvestmentMilestoneItem]
    bottlenecks: List[InvestmentBottleneckItem]
    timeline: List[Dict[str, Any]]
    alerts: List[Dict[str, Any]]
    is_demo_data: bool = True


class InvestmentListResponse(BaseModel):
    """Paginated list of investment proposals."""
    total: int
    filtered: int
    page: int
    page_size: int
    total_pages: int
    investments: List[InvestmentProposalItem]


class SectorSummaryItem(BaseModel):
    """Sector-level investment metrics."""
    sector_name: str
    proposal_count: int
    proposed_cr: float
    approved_cr: float
    realized_cr: float
    active_projects: int
    completed_projects: int
    delayed_projects: int
    employment_potential: int
    employment_realized: int
    top_districts: List[str]


class DistrictInvestmentItem(BaseModel):
    """District-level investment aggregation across 38 districts."""
    district_code: str
    district_name: str
    division: str
    total_proposals: int
    proposed_cr: float
    approved_cr: float
    realized_cr: float
    active_projects: int
    delayed_projects: int
    employment_potential: int
    employment_realized: int
    primary_sector: str


class EmploymentIntelligenceResponse(BaseModel):
    """Employment generation telemetry."""
    total_committed_employment: int
    total_realized_employment: int
    realization_gap: int
    realization_rate_pct: float
    sector_employment: List[Dict[str, Any]]
    district_employment: List[Dict[str, Any]]
    is_demo_data: bool = True
