from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class InnovationOverviewKpis(BaseModel):
    innovations_tracked_count: int = Field(default=0)
    states_covered_count: int = Field(default=0)
    under_evaluation_count: int = Field(default=0)
    adaptable_count: int = Field(default=0)
    in_pilot_count: int = Field(default=0)
    implemented_count: int = Field(default=0)
    recently_added_count: int = Field(default=0)
    high_bihar_relevance_count: int = Field(default=0)
    last_synced: str = Field(default="2025-01-20")
    is_demo_data: bool = Field(default=True)


class IndianStateItem(BaseModel):
    id: int
    state_code: str
    state_name: str
    state_type: str
    region: str
    capital: str
    population_cr: float
    governance_index_score: float
    innovations_count: int
    active_pilots_count: int
    lead_sectors: str
    portal_url: Optional[str] = None
    is_demo: bool = True


class IndianStateDetailItem(IndianStateItem):
    top_innovations: List[Dict[str, Any]] = []
    sector_distribution: List[Dict[str, Any]] = []


class InnovationSectorItem(BaseModel):
    id: int
    sector_code: str
    sector_name: str
    description: str
    bihar_priority_level: str
    innovations_count: int
    icon_name: str


class InnovationItem(BaseModel):
    id: int
    innovation_id: str
    title: str
    origin_state_code: str
    origin_state_name: str
    origin_department: str
    sector_code: str
    sector_name: str
    subsector: Optional[str] = None
    description: str
    problem_addressed: str
    implementation_model: str
    target_beneficiaries: str
    key_outcomes: str
    evidence_of_results: str
    cost_information: Optional[str] = None
    implementation_period: str
    source_references: str
    source_date: str
    verification_status: str
    bihar_relevance_score: float
    bihar_relevance_level: str
    adaptability_status: str
    evaluation_status: str
    assigned_department_code: Optional[str] = None
    assigned_department_name: Optional[str] = None
    tags: Optional[str] = None
    lessons_learned: Optional[str] = None
    scalability_assessment: Optional[str] = None
    is_demo: bool = True
    created_at: str
    updated_at: str


class InnovationCreateRequest(BaseModel):
    title: str
    origin_state_code: str
    origin_state_name: str
    origin_department: str
    sector_code: str
    sector_name: str
    subsector: Optional[str] = None
    description: str
    problem_addressed: str
    implementation_model: str
    target_beneficiaries: str
    key_outcomes: str
    evidence_of_results: str
    cost_information: Optional[str] = None
    implementation_period: Optional[str] = "2024-Present"
    source_references: str
    source_date: Optional[str] = "2025-01-15"
    verification_status: Optional[str] = "Source Verified"
    bihar_relevance_score: Optional[float] = 75.0
    bihar_relevance_level: Optional[str] = "HIGH"
    adaptability_status: Optional[str] = "ADAPTABLE"
    evaluation_status: Optional[str] = "Discovered"
    assigned_department_code: Optional[str] = None
    assigned_department_name: Optional[str] = None
    tags: Optional[str] = None


class InnovationUpdateRequest(BaseModel):
    title: Optional[str] = None
    evaluation_status: Optional[str] = None
    adaptability_status: Optional[str] = None
    assigned_department_code: Optional[str] = None
    assigned_department_name: Optional[str] = None
    bihar_relevance_score: Optional[float] = None
    bihar_relevance_level: Optional[str] = None
    verification_status: Optional[str] = None
    lessons_learned: Optional[str] = None
    scalability_assessment: Optional[str] = None
    tags: Optional[str] = None


class InnovationListResponse(BaseModel):
    items: List[InnovationItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class InnovationAssessmentItem(BaseModel):
    id: int
    assessment_id: str
    innovation_id: str
    evaluator_name: str
    evaluator_role: str
    relevance_to_priorities: float
    problem_similarity: float
    demographic_fit: float
    administrative_feasibility: float
    financial_feasibility: float
    tech_readiness: float
    legal_feasibility: float
    composite_relevance_score: float
    supporting_rationale: str
    local_adaptation_requirements: str
    implementation_risks: str
    recommendation: str
    assessment_date: str
    is_demo: bool = True
    created_at: str


class InnovationAssessmentCreateRequest(BaseModel):
    innovation_id: str
    evaluator_name: str
    evaluator_role: Optional[str] = "Senior Policy Analyst"
    relevance_to_priorities: float = Field(ge=0.0, le=10.0)
    problem_similarity: float = Field(ge=0.0, le=10.0)
    demographic_fit: float = Field(ge=0.0, le=10.0)
    administrative_feasibility: float = Field(ge=0.0, le=10.0)
    financial_feasibility: float = Field(ge=0.0, le=10.0)
    tech_readiness: float = Field(ge=0.0, le=10.0)
    legal_feasibility: float = Field(ge=0.0, le=10.0)
    supporting_rationale: str
    local_adaptation_requirements: str
    implementation_risks: str
    recommendation: Optional[str] = "PILOT_RECOMMENDED"


class InnovationAdaptationPlanItem(BaseModel):
    id: int
    plan_id: str
    innovation_id: str
    title: str
    bihar_department_code: str
    bihar_department_name: str
    pilot_district_code: str
    pilot_district_name: str
    implementing_agency: str
    adaptation_objectives: str
    required_policy_changes: str
    resource_requirements: str
    estimated_budget_cr: float
    timeline_months: int
    target_beneficiaries_count: int
    success_indicators: str
    status: str
    assigned_officer: str
    created_at: str


class InnovationAdaptationPlanCreateRequest(BaseModel):
    innovation_id: str
    title: str
    bihar_department_code: str
    bihar_department_name: str
    pilot_district_code: str
    pilot_district_name: str
    implementing_agency: str
    adaptation_objectives: str
    required_policy_changes: str
    resource_requirements: str
    estimated_budget_cr: float = Field(ge=0.0)
    timeline_months: int = Field(default=6, ge=1)
    target_beneficiaries_count: int = Field(default=50000, ge=0)
    success_indicators: str
    status: Optional[str] = "APPROVED"
    assigned_officer: str


class InnovationPilotItem(BaseModel):
    id: int
    pilot_id: str
    innovation_id: str
    plan_id: Optional[str] = None
    pilot_title: str
    district_code: str
    district_name: str
    department_code: str
    department_name: str
    start_date: str
    end_date: str
    milestones_total: int
    milestones_completed: int
    progress_pct: float
    allocated_budget_cr: float
    expenditure_cr: float
    beneficiaries_reached: int
    pilot_status: str
    key_findings: str
    is_demo: bool = True


class InnovationPilotCreateRequest(BaseModel):
    innovation_id: str
    plan_id: Optional[str] = None
    pilot_title: str
    district_code: str
    district_name: str
    department_code: str
    department_name: str
    start_date: str
    end_date: str
    milestones_total: int = Field(default=5, ge=1)
    milestones_completed: int = Field(default=1, ge=0)
    allocated_budget_cr: float = Field(ge=0.0)
    expenditure_cr: float = Field(default=0.0, ge=0.0)
    beneficiaries_reached: int = Field(default=0, ge=0)
    pilot_status: Optional[str] = "ACTIVE"
    key_findings: Optional[str] = "Initial baseline verification underway."


class InnovationPilotUpdateRequest(BaseModel):
    milestones_completed: Optional[int] = None
    progress_pct: Optional[float] = None
    expenditure_cr: Optional[float] = None
    beneficiaries_reached: Optional[int] = None
    pilot_status: Optional[str] = None
    key_findings: Optional[str] = None


class InnovationSourceItem(BaseModel):
    id: int
    source_id: str
    source_title: str
    publisher: str
    state_code: str
    source_type: str
    source_url: str
    publication_date: str
    retrieval_date: str
    verification_status: str
    related_innovation_id: Optional[str] = None
    source_notes: Optional[str] = None
    is_demo: bool = True


class InnovationSourceCreateRequest(BaseModel):
    source_title: str
    publisher: str
    state_code: str
    source_type: str
    source_url: str
    publication_date: str
    verification_status: Optional[str] = "Verified"
    related_innovation_id: Optional[str] = None
    source_notes: Optional[str] = None


class InnovationEvidenceItem(BaseModel):
    id: int
    evidence_id: str
    innovation_id: str
    evidence_type: str
    source_reference: str
    outcome_evidence: str
    evaluation_methodology: str
    verification_status: str
    reviewer_name: str
    review_notes: Optional[str] = None
    verification_date: str


class InnovationEvidenceCreateRequest(BaseModel):
    innovation_id: str
    evidence_type: str
    source_reference: str
    outcome_evidence: str
    evaluation_methodology: str
    verification_status: Optional[str] = "Evidence Reviewed"
    reviewer_name: str
    review_notes: Optional[str] = None


class InnovationStatusHistoryItem(BaseModel):
    id: int
    innovation_id: str
    previous_status: str
    new_status: str
    changed_by: str
    notes: Optional[str] = None
    changed_at: str


class StateComparisonResponse(BaseModel):
    states: List[str]
    metrics: List[Dict[str, Any]]
    sector_breakdown: List[Dict[str, Any]]
    key_initiatives: List[Dict[str, Any]]
    notes: str


class AiInnovationAnalysisResponse(BaseModel):
    innovation_id: str
    title: str
    origin_state: str
    summary: str
    problem_solution_fit: str
    bihar_relevance_analysis: str
    adaptation_feasibility_score: float
    implementation_risks: List[str]
    potential_roadmap: List[str]
    recommended_pilot_district: str
    estimated_budget_cr: float
    disclaimer: str = "AI-GENERATED SYNTHESIS — Subject to statutory departmental review and field pilot testing"
    generated_at: str


class InnovationReportItem(BaseModel):
    report_id: str
    template_type: str
    title: str
    generated_at: str
    innovations_count: int
    states_count: int
    pilots_count: int
    generated_by: str


class InnovationDashboardResponse(BaseModel):
    kpis: InnovationOverviewKpis
    recently_discovered: List[InnovationItem]
    top_under_evaluation: List[InnovationItem]
    state_activity: List[Dict[str, Any]]
    sector_distribution: List[Dict[str, Any]]
    bihar_relevant_innovations: List[InnovationItem]
    active_pilots: List[InnovationPilotItem]
    executive_recommendations: List[Dict[str, Any]]
