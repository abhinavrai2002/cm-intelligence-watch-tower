export interface InnovationOverviewKpis {
  innovations_tracked_count: number;
  states_covered_count: number;
  under_evaluation_count: number;
  adaptable_count: number;
  in_pilot_count: number;
  implemented_count: number;
  recently_added_count: number;
  high_bihar_relevance_count: number;
  last_synced: string;
  is_demo_data: boolean;
}

export interface IndianStateItem {
  id: number;
  state_code: string;
  state_name: string;
  state_type: "STATE" | "UNION_TERRITORY" | string;
  region: "WEST" | "SOUTH" | "NORTH" | "EAST" | "CENTRAL" | "NORTH_EAST" | string;
  capital: string;
  population_cr: number;
  governance_index_score: number;
  innovations_count: number;
  active_pilots_count: number;
  lead_sectors: string;
  portal_url?: string | null;
  is_demo: boolean;
}

export interface IndianStateDetailItem extends IndianStateItem {
  top_innovations: Array<{
    innovation_id: string;
    title: string;
    sector_name: string;
    bihar_relevance_score: number;
    evaluation_status: string;
  }>;
  sector_distribution: Array<{
    sector_name: string;
    count: number;
  }>;
}

export interface InnovationSectorItem {
  id: number;
  sector_code: string;
  sector_name: string;
  description: string;
  bihar_priority_level: "CRITICAL" | "HIGH" | "MEDIUM" | string;
  innovations_count: number;
  icon_name: string;
}

export interface InnovationItem {
  id: number;
  innovation_id: string;
  title: string;
  origin_state_code: string;
  origin_state_name: string;
  origin_department: string;
  sector_code: string;
  sector_name: string;
  subsector?: string | null;
  description: string;
  problem_addressed: string;
  implementation_model: string;
  target_beneficiaries: string;
  key_outcomes: string;
  evidence_of_results: string;
  cost_information?: string | null;
  implementation_period: string;
  source_references: string;
  source_date: string;
  verification_status: "Unverified" | "Source Verified" | "Evidence Reviewed" | "Independently Evaluated" | string;
  bihar_relevance_score: number;
  bihar_relevance_level: "CRITICAL" | "HIGH" | "MODERATE" | "LOW" | string;
  adaptability_status: "ADAPTABLE" | "REQUIRES_CUSTOMIZATION" | "HIGH_COST_BARRIER" | "UNDER_ASSESSMENT" | string;
  evaluation_status:
    | "Discovered"
    | "Source Verified"
    | "Under Evaluation"
    | "Adaptation Recommended"
    | "Pilot Approved"
    | "Pilot in Progress"
    | "Evaluated"
    | "Approved for Scale"
    | "Implemented"
    | "Monitoring"
    | "Rejected"
    | "On Hold"
    | "Needs More Evidence"
    | string;
  assigned_department_code?: string | null;
  assigned_department_name?: string | null;
  tags?: string | null;
  lessons_learned?: string | null;
  scalability_assessment?: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface InnovationCreateRequest {
  title: string;
  origin_state_code: string;
  origin_state_name: string;
  origin_department: string;
  sector_code: string;
  sector_name: string;
  subsector?: string;
  description: string;
  problem_addressed: string;
  implementation_model: string;
  target_beneficiaries: string;
  key_outcomes: string;
  evidence_of_results: string;
  cost_information?: string;
  implementation_period?: string;
  source_references: string;
  source_date?: string;
  verification_status?: string;
  bihar_relevance_score?: number;
  bihar_relevance_level?: string;
  adaptability_status?: string;
  evaluation_status?: string;
  assigned_department_code?: string;
  assigned_department_name?: string;
  tags?: string;
}

export interface InnovationUpdateRequest {
  title?: string;
  evaluation_status?: string;
  adaptability_status?: string;
  assigned_department_code?: string;
  assigned_department_name?: string;
  bihar_relevance_score?: number;
  bihar_relevance_level?: string;
  verification_status?: string;
  lessons_learned?: string;
  scalability_assessment?: string;
  tags?: string;
}

export interface InnovationListResponse {
  items: InnovationItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface InnovationAssessmentItem {
  id: number;
  assessment_id: string;
  innovation_id: string;
  evaluator_name: string;
  evaluator_role: string;
  relevance_to_priorities: number;
  problem_similarity: number;
  demographic_fit: number;
  administrative_feasibility: number;
  financial_feasibility: number;
  tech_readiness: number;
  legal_feasibility: number;
  composite_relevance_score: number;
  supporting_rationale: string;
  local_adaptation_requirements: string;
  implementation_risks: string;
  recommendation: "PILOT_RECOMMENDED" | "POLICY_STUDY" | "REJECTED" | "AWAIT_MORE_DATA" | string;
  assessment_date: string;
  is_demo: boolean;
  created_at: string;
}

export interface InnovationAssessmentCreateRequest {
  innovation_id: string;
  evaluator_name: string;
  evaluator_role?: string;
  relevance_to_priorities: number;
  problem_similarity: number;
  demographic_fit: number;
  administrative_feasibility: number;
  financial_feasibility: number;
  tech_readiness: number;
  legal_feasibility: number;
  supporting_rationale: string;
  local_adaptation_requirements: string;
  implementation_risks: string;
  recommendation?: string;
}

export interface InnovationAdaptationPlanItem {
  id: number;
  plan_id: string;
  innovation_id: string;
  title: string;
  bihar_department_code: string;
  bihar_department_name: string;
  pilot_district_code: string;
  pilot_district_name: string;
  implementing_agency: string;
  adaptation_objectives: string;
  required_policy_changes: string;
  resource_requirements: string;
  estimated_budget_cr: number;
  timeline_months: number;
  target_beneficiaries_count: number;
  success_indicators: string;
  status: "DRAFTING" | "SUBMITTED_FOR_APPROVAL" | "APPROVED" | "PILOT_SCHEDULED" | "SUPERSEDED" | string;
  assigned_officer: string;
  created_at: string;
}

export interface InnovationAdaptationPlanCreateRequest {
  innovation_id: string;
  title: string;
  bihar_department_code: string;
  bihar_department_name: string;
  pilot_district_code: string;
  pilot_district_name: string;
  implementing_agency: string;
  adaptation_objectives: string;
  required_policy_changes: string;
  resource_requirements: string;
  estimated_budget_cr: number;
  timeline_months?: number;
  target_beneficiaries_count?: number;
  success_indicators: string;
  status?: string;
  assigned_officer: string;
}

export interface InnovationPilotItem {
  id: number;
  pilot_id: string;
  innovation_id: string;
  plan_id?: string | null;
  pilot_title: string;
  district_code: string;
  district_name: string;
  department_code: string;
  department_name: string;
  start_date: string;
  end_date: string;
  milestones_total: number;
  milestones_completed: number;
  progress_pct: number;
  allocated_budget_cr: number;
  expenditure_cr: number;
  beneficiaries_reached: number;
  pilot_status: "ACTIVE" | "MILESTONE_DELAYED" | "SUCCESS_EVALUATED" | "SCALING_RECOMMENDED" | "TERMINATED" | string;
  key_findings: string;
  is_demo: boolean;
}

export interface InnovationPilotCreateRequest {
  innovation_id: string;
  plan_id?: string;
  pilot_title: string;
  district_code: string;
  district_name: string;
  department_code: string;
  department_name: string;
  start_date: string;
  end_date: string;
  milestones_total?: number;
  milestones_completed?: number;
  allocated_budget_cr: number;
  expenditure_cr?: number;
  beneficiaries_reached?: number;
  pilot_status?: string;
  key_findings?: string;
}

export interface InnovationPilotUpdateRequest {
  milestones_completed?: number;
  progress_pct?: number;
  expenditure_cr?: number;
  beneficiaries_reached?: number;
  pilot_status?: string;
  key_findings?: string;
}

export interface InnovationSourceItem {
  id: number;
  source_id: string;
  source_title: string;
  publisher: string;
  state_code: string;
  source_type: string;
  source_url: string;
  publication_date: string;
  retrieval_date: string;
  verification_status: string;
  related_innovation_id?: string | null;
  source_notes?: string | null;
  is_demo: boolean;
}

export interface InnovationSourceCreateRequest {
  source_title: string;
  publisher: string;
  state_code: string;
  source_type: string;
  source_url: string;
  publication_date: string;
  verification_status?: string;
  related_innovation_id?: string;
  source_notes?: string;
}

export interface InnovationEvidenceItem {
  id: number;
  evidence_id: string;
  innovation_id: string;
  evidence_type: string;
  source_reference: string;
  outcome_evidence: string;
  evaluation_methodology: string;
  verification_status: string;
  reviewer_name: string;
  review_notes?: string | null;
  verification_date: string;
}

export interface InnovationEvidenceCreateRequest {
  innovation_id: string;
  evidence_type: string;
  source_reference: string;
  outcome_evidence: string;
  evaluation_methodology: string;
  verification_status?: string;
  reviewer_name: string;
  review_notes?: string;
}

export interface InnovationStatusHistoryItem {
  id: number;
  innovation_id: string;
  previous_status: string;
  new_status: string;
  changed_by: string;
  notes?: string | null;
  changed_at: string;
}

export interface StateComparisonResponse {
  states: string[];
  metrics: Array<{
    state_code: string;
    state_name: string;
    governance_score: number;
    innovations_count: number;
    active_pilots: number;
    population_cr: number;
    region: string;
    lead_sectors: string;
  }>;
  sector_breakdown: Array<Record<string, any>>;
  key_initiatives: Array<{
    state_code: string;
    state_name: string;
    title: string;
    sector: string;
    relevance_to_bihar: number;
    status: string;
  }>;
  notes: string;
}

export interface AiInnovationAnalysisResponse {
  innovation_id: string;
  title: string;
  origin_state: string;
  summary: string;
  problem_solution_fit: string;
  bihar_relevance_analysis: string;
  adaptation_feasibility_score: number;
  implementation_risks: string[];
  potential_roadmap: string[];
  recommended_pilot_district: string;
  estimated_budget_cr: number;
  disclaimer: string;
  generated_at: string;
}

export interface InnovationReportItem {
  report_id: string;
  template_type: string;
  title: string;
  generated_at: string;
  innovations_count: number;
  states_count: number;
  pilots_count: number;
  generated_by: string;
}

export interface InnovationDashboardResponse {
  kpis: InnovationOverviewKpis;
  recently_discovered: InnovationItem[];
  top_under_evaluation: InnovationItem[];
  state_activity: Array<{
    state_code: string;
    state_name: string;
    innovations_count: number;
    active_pilots: number;
    governance_score: number;
  }>;
  sector_distribution: Array<{
    sector_code: string;
    sector_name: string;
    count: number;
    priority: string;
  }>;
  bihar_relevant_innovations: InnovationItem[];
  active_pilots: InnovationPilotItem[];
  executive_recommendations: Array<{
    recommendation_id: string;
    title: string;
    origin_model: string;
    priority: string;
    lead_department: string;
    action: string;
  }>;
}
