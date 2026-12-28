/**
 * Economic & Investment Intelligence Types (Phase 7).
 * Models Bihar industrial investment proposals, pipeline stages, projects,
 * milestones, industrial infrastructure (BIADA), bottlenecks, employment, and opportunities.
 */

export interface EconomicOverviewKpis {
  total_investment_proposals: number;
  total_proposed_investment_cr: number;
  approved_investment_cr: number;
  under_implementation_cr: number;
  realized_investment_cr: number;
  realization_rate_pct: number;
  projects_under_implementation: number;
  completed_investment_projects: number;
  delayed_projects: number;
  estimated_employment: number;
  actual_employment_generated: number;
  employment_realization_rate_pct: number;
  districts_receiving_investments: number;
  sectors_receiving_investments: number;
  last_synced: string;
  is_demo_data: boolean;
}

export type PipelineStage =
  | "INQUIRY"
  | "PROPOSAL_RECEIVED"
  | "UNDER_EVALUATION"
  | "APPROVED"
  | "SITE_IDENTIFIED"
  | "INFRASTRUCTURE_READY"
  | "IMPLEMENTATION"
  | "OPERATIONAL"
  | "COMPLETED"
  | "ON_HOLD"
  | "CANCELLED";

export type ProjectStatus =
  | "ON_TRACK"
  | "DELAYED"
  | "FAST_TRACKED"
  | "AT_RISK"
  | "COMPLETED";

export interface InvestmentProposalItem {
  id: number;
  investment_id: string;
  project_name: string;
  investor_name: string;
  investor_category: string;
  sector: string;
  subsector?: string | null;
  district_code: string;
  district_name: string;
  division: string;
  project_location: string;
  investment_proposed_cr: number;
  investment_approved_cr: number;
  investment_realized_cr: number;
  expected_employment: number;
  actual_employment: number;
  proposal_date: string;
  approval_date?: string | null;
  expected_completion_date?: string | null;
  actual_completion_date?: string | null;
  pipeline_stage: PipelineStage;
  project_status: ProjectStatus;
  progress_pct: number;
  responsible_department_code: string;
  responsible_officer?: string | null;
  sipb_clearance_number?: string | null;
  data_source: string;
  verification_status: string;
  notes?: string | null;
  is_demo: boolean;
}

export interface InvestmentMilestoneItem {
  id: number;
  milestone_id: string;
  investment_id: string;
  milestone_name: string;
  description?: string | null;
  planned_completion_date: string;
  actual_completion_date?: string | null;
  progress_pct: number;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "DELAYED";
  responsible_agency?: string | null;
  evidence_doc_name?: string | null;
  remarks?: string | null;
}

export interface IndustrialInfrastructureItem {
  id: number;
  infra_id: string;
  name: string;
  infra_type: string;
  district_code: string;
  district_name: string;
  location: string;
  managing_authority: string;
  total_land_acres: number;
  allotted_land_acres: number;
  vacant_land_acres: number;
  power_capacity_mva: number;
  water_supply_mld: number;
  status: "OPERATIONAL" | "EXPANDING" | "UNDER_DEVELOPMENT" | "PLANNED";
  occupancy_rate_pct: number;
  active_units_count: number;
  data_source: string;
  verification_status: string;
  is_demo: boolean;
}

export interface InvestmentBottleneckItem {
  id: number;
  bottleneck_id: string;
  investment_id: string;
  project_name: string;
  district_code: string;
  department_code: string;
  category: string;
  description: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  identified_date: string;
  expected_resolution_date?: string | null;
  resolved_date?: string | null;
  status: "OPEN" | "IN_PROGRESS" | "ESCALATED" | "RESOLVED";
  resolution_notes?: string | null;
  triggering_rule: string;
  is_demo: boolean;
}

export interface InvestmentOpportunityItem {
  id: number;
  opportunity_id: string;
  title: string;
  category: string;
  district_code?: string | null;
  sector: string;
  description: string;
  supporting_indicators: string;
  data_source: string;
  date_identified: string;
  review_status: "IDENTIFIED" | "UNDER_POLICY_STUDY" | "APPROVED_FOR_PROMOTION";
  is_demo: boolean;
}

export interface InvestmentDetailResponse {
  investment: InvestmentProposalItem;
  milestones: InvestmentMilestoneItem[];
  bottlenecks: InvestmentBottleneckItem[];
  timeline: Record<string, any>[];
  alerts: Record<string, any>[];
  is_demo_data: boolean;
}

export interface InvestmentListResponse {
  total: number;
  filtered: number;
  page: number;
  page_size: number;
  total_pages: number;
  investments: InvestmentProposalItem[];
}

export interface SectorSummaryItem {
  sector_name: string;
  proposal_count: number;
  proposed_cr: number;
  approved_cr: number;
  realized_cr: number;
  active_projects: number;
  completed_projects: number;
  delayed_projects: number;
  employment_potential: number;
  employment_realized: number;
  top_districts: string[];
}

export interface DistrictInvestmentItem {
  district_code: string;
  district_name: string;
  division: string;
  total_proposals: number;
  proposed_cr: number;
  approved_cr: number;
  realized_cr: number;
  active_projects: number;
  delayed_projects: number;
  employment_potential: number;
  employment_realized: number;
  primary_sector: string;
}

export interface EmploymentIntelligenceResponse {
  total_committed_employment: number;
  total_realized_employment: number;
  realization_gap: number;
  realization_rate_pct: number;
  sector_employment: {
    sector: string;
    committed: number;
    realized: number;
    realization_rate_pct: number;
  }[];
  district_employment: {
    district: string;
    committed: number;
    realized: number;
    realization_rate_pct: number;
  }[];
  is_demo_data: boolean;
}

export interface InvestmentProposalCreateRequest {
  project_name: string;
  investor_name: string;
  investor_category?: string;
  sector: string;
  subsector?: string;
  district_code: string;
  district_name: string;
  division?: string;
  project_location: string;
  investment_proposed_cr: number;
  investment_approved_cr?: number;
  investment_realized_cr?: number;
  expected_employment: number;
  actual_employment?: number;
  pipeline_stage?: PipelineStage;
  project_status?: ProjectStatus;
  progress_pct?: number;
  responsible_department_code?: string;
  responsible_officer?: string;
  sipb_clearance_number?: string;
  notes?: string;
}

export interface InvestmentProposalUpdateRequest {
  project_name?: string;
  investor_name?: string;
  investor_category?: string;
  sector?: string;
  subsector?: string;
  district_code?: string;
  district_name?: string;
  division?: string;
  project_location?: string;
  investment_proposed_cr?: number;
  investment_approved_cr?: number;
  investment_realized_cr?: number;
  expected_employment?: number;
  actual_employment?: number;
  pipeline_stage?: PipelineStage;
  project_status?: ProjectStatus;
  progress_pct?: number;
  approval_date?: string;
  expected_completion_date?: string;
  actual_completion_date?: string;
  responsible_department_code?: string;
  responsible_officer?: string;
  sipb_clearance_number?: string;
  notes?: string;
}

export interface InvestmentMilestoneCreateRequest {
  milestone_name: string;
  description?: string;
  planned_completion_date: string;
  actual_completion_date?: string;
  progress_pct?: number;
  status?: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "DELAYED";
  responsible_agency?: string;
  evidence_doc_name?: string;
  remarks?: string;
}

export interface InvestmentBottleneckCreateRequest {
  investment_id: string;
  project_name: string;
  district_code: string;
  department_code?: string;
  category: string;
  description: string;
  severity?: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  expected_resolution_date?: string;
  triggering_rule?: string;
  resolution_notes?: string;
}

export interface InvestmentBottleneckUpdateRequest {
  status?: "OPEN" | "IN_PROGRESS" | "ESCALATED" | "RESOLVED";
  severity?: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  expected_resolution_date?: string;
  resolved_date?: string;
  resolution_notes?: string;
}

