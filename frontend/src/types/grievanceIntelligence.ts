/**
 * Public Grievance Intelligence Types (Phase 8).
 * Models citizen grievance lifecycle, categorization, SLA compliance,
 * escalations, verification, recurring issue clusters, and privacy masking.
 */

export interface GrievanceOverviewKpis {
  total_grievances_received: number;
  grievances_this_month: number;
  grievances_pending: number;
  grievances_resolved: number;
  grievances_overdue: number;
  grievances_escalated: number;
  grievances_reopened: number;
  resolution_rate_pct: number;
  sla_compliance_rate_pct: number;
  avg_resolution_days: number;
  awaiting_verification_count: number;
  high_priority_count: number;
  last_synced: string;
  is_demo_data: boolean;
}

export type GrievancePriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type GrievanceStatus =
  | "RECEIVED"
  | "REGISTERED"
  | "UNDER_REVIEW"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "AWAITING_ACTION"
  | "RESOLVED"
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "CLOSED"
  | "REOPENED"
  | "REJECTED"
  | "ESCALATED";

export type VerificationStatus =
  | "NOT_APPLICABLE"
  | "PENDING_VERIFICATION"
  | "VERIFIED_SATISFACTORY"
  | "VERIFIED_UNSATISFACTORY"
  | "NEEDS_REOPENING";

export interface GrievanceRecordItem {
  id: number;
  grievance_id: string;
  citizen_name_masked: string;
  citizen_mobile_masked: string;
  citizen_gender: string;
  subject: string;
  description: string;
  category_code: string;
  category_name: string;
  subcategory?: string | null;
  district_code: string;
  district_name: string;
  division: string;
  block_name?: string | null;
  panchayat_name?: string | null;
  location_address: string;
  department_code: string;
  department_name: string;
  responsible_office: string;
  assigned_officer?: string | null;
  priority: GrievancePriority;
  source_channel: string;
  registration_date: string;
  sla_deadline_days: number;
  sla_deadline_date: string;
  resolution_date?: string | null;
  status: GrievanceStatus;
  escalation_level: number;
  is_overdue: boolean;
  is_escalated: boolean;
  is_recurring: boolean;
  recurring_cluster_id?: string | null;
  related_announcement_id?: string | null;
  related_project_id?: string | null;
  resolution_summary?: string | null;
  action_taken?: string | null;
  verification_status: VerificationStatus;
  verified_by?: string | null;
  verification_date?: string | null;
  verification_remarks?: string | null;
  citizen_satisfaction_rating?: number | null;
  citizen_feedback_comment?: string | null;
  is_demo: boolean;
}

export interface GrievanceCreateRequest {
  subject: string;
  description: string;
  category_code: string;
  category_name: string;
  subcategory?: string;
  district_code: string;
  district_name: string;
  division?: string;
  block_name?: string;
  panchayat_name?: string;
  location_address: string;
  department_code: string;
  department_name: string;
  responsible_office: string;
  assigned_officer?: string;
  priority?: string;
  source_channel?: string;
  citizen_name?: string;
  citizen_mobile?: string;
  citizen_gender?: string;
  sla_deadline_days?: number;
  related_announcement_id?: string;
  related_project_id?: string;
}

export interface GrievanceUpdateRequest {
  priority?: string;
  assigned_officer?: string;
  responsible_office?: string;
  block_name?: string;
  panchayat_name?: string;
  location_address?: string;
  remarks?: string;
}

export interface GrievanceAssignRequest {
  assigned_officer: string;
  responsible_office: string;
  remarks?: string;
  action_by?: string;
}

export interface GrievanceStatusRequest {
  status: string;
  remarks: string;
  action_by?: string;
  evidence_url?: string;
}

export interface GrievanceResolveRequest {
  resolution_summary: string;
  action_taken: string;
  evidence_url?: string;
  resolved_by?: string;
}

export interface GrievanceVerifyRequest {
  verification_status: string;
  verification_remarks: string;
  verified_by?: string;
}

export interface GrievanceReopenRequest {
  reason: string;
  citizen_remarks?: string;
  reopened_by?: string;
}

export interface GrievanceEscalateRequest {
  escalation_level: number;
  trigger_reason: string;
  escalated_to_role: string;
  remarks?: string;
}

export interface GrievanceFeedbackRequest {
  rating: number;
  comment?: string;
}

export interface GrievanceTimelineItem {
  id: number;
  grievance_id: string;
  event_type: string;
  from_status?: string | null;
  to_status?: string | null;
  action_by: string;
  remarks: string;
  evidence_url?: string | null;
  event_date: string;
}

export interface GrievanceEscalationItem {
  id: number;
  escalation_id: string;
  grievance_id: string;
  escalation_level: number;
  trigger_reason: string;
  escalated_from_role: string;
  escalated_to_role: string;
  escalation_date: string;
  status: string;
  action_taken?: string | null;
}

export interface GrievanceRecurringClusterItem {
  id: number;
  cluster_id: string;
  title: string;
  category_code: string;
  district_code: string;
  department_code: string;
  location_focus: string;
  complaint_count: number;
  pending_count: number;
  resolved_count: number;
  pattern_description: string;
  first_reported_date: string;
  latest_reported_date: string;
  status: string;
  suggested_administrative_action: string;
}

export interface GrievanceAlertItem {
  id: number;
  alert_id: string;
  alert_type: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  district_code?: string | null;
  department_code?: string | null;
  title: string;
  description: string;
  grievance_count: number;
  date_raised: string;
  status: string;
  recommended_action: string;
}

export interface GrievanceCategoryItem {
  id: number;
  category_code: string;
  category_name: string;
  department_code: string;
  default_sla_days: number;
  description: string;
  subcategories: string[];
  is_active: boolean;
}

export interface GrievanceDetailResponse {
  grievance: GrievanceRecordItem;
  timeline: GrievanceTimelineItem[];
  escalations: GrievanceEscalationItem[];
  alerts: GrievanceAlertItem[];
  recurring_cluster?: GrievanceRecurringClusterItem | null;
  is_demo_data: boolean;
}

export interface GrievanceListResponse {
  total: number;
  filtered: number;
  page: number;
  page_size: number;
  total_pages: number;
  grievances: GrievanceRecordItem[];
}

export interface DistrictGrievanceItem {
  district_code: string;
  district_name: string;
  division: string;
  total_grievances: number;
  pending_grievances: number;
  resolved_grievances: number;
  overdue_grievances: number;
  escalated_grievances: number;
  resolution_rate_pct: number;
  sla_compliance_rate_pct: number;
  avg_resolution_days: number;
  top_category: string;
  is_hotspot: boolean;
}

export interface DepartmentGrievanceItem {
  department_code: string;
  department_name: string;
  total_grievances: number;
  pending_grievances: number;
  resolved_grievances: number;
  overdue_grievances: number;
  escalated_grievances: number;
  resolution_rate_pct: number;
  sla_compliance_rate_pct: number;
  avg_resolution_days: number;
  top_category: string;
  critical_backlog: boolean;
}

export interface SlaMonitoringResponse {
  overall_compliance_pct: number;
  within_sla_count: number;
  nearing_deadline_count: number;
  breached_sla_count: number;
  resolved_within_sla_count: number;
  resolved_after_sla_count: number;
  by_priority: {
    priority: string;
    total: number;
    within_sla: number;
    breached: number;
    compliance_pct: number;
  }[];
  by_category: {
    category: string;
    total: number;
    sla_compliance_pct: number;
    target_days: number;
  }[];
  by_department: {
    department: string;
    total: number;
    sla_compliance_pct: number;
    overdue_count: number;
  }[];
  is_demo_data: boolean;
}

export interface GrievanceHotspotsResponse {
  surging_districts: {
    district_code: string;
    district_name: string;
    pending: number;
    overdue: number;
    hotspot_reason: string;
  }[];
  backlog_departments: {
    department_code: string;
    department_name: string;
    pending: number;
    overdue: number;
    resolution_rate: number;
  }[];
  sla_breach_hotspots: {
    district: string;
    category: string;
    breach_count: number;
    lead_time_days: number;
  }[];
  recurring_clusters: GrievanceRecurringClusterItem[];
  alerts: GrievanceAlertItem[];
  is_demo_data: boolean;
}
