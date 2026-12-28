/**
 * Phase 14: CM Directives & Workflow Management TypeScript Types
 * Matches backend schemas in backend/app/schemas/cm_directives.py
 */

export interface DirectiveOverviewKpis {
  total_directives: number;
  active_directives: number;
  completed_directives: number;
  overdue_directives: number;
  due_soon_directives: number;
  pending_verification: number;
  escalated_directives: number;
  on_hold_directives: number;
  compliance_rate_pct: number;
  last_synced: string;
  is_demo_data?: boolean;
}

export type ResponsibilityType = "PRIMARY" | "SUPPORTING" | "REVIEW" | "VERIFICATION";

export interface DirectiveAssignmentItem {
  assignment_id: string;
  directive_id: string;
  department_code: string;
  department_name: string;
  responsibility_type: ResponsibilityType;
  officer_name?: string | null;
  officer_designation?: string | null;
  assignment_date: string;
  acknowledged: boolean;
  acknowledged_at?: string | null;
  department_progress_pct: number;
  department_status: string;
  department_notes?: string | null;
  created_at: string;
}

export interface DirectiveAssignmentCreateRequest {
  department_code: string;
  department_name: string;
  responsibility_type?: ResponsibilityType;
  officer_name?: string | null;
  officer_designation?: string | null;
}

export interface DirectiveTaskDependencyItem {
  dependency_id: string;
  task_id: string;
  prerequisite_task_id: string;
  dependency_type: string;
  notes?: string | null;
}

export type DirectiveTaskStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "VERIFIED"
  | "COMPLETED"
  | "DELAYED"
  | "ON_HOLD";

export interface DirectiveTaskItem {
  task_id: string;
  directive_id: string;
  task_title: string;
  task_description: string;
  department_code: string;
  department_name: string;
  assigned_user?: string | null;
  assigned_designation?: string | null;
  district_code?: string | null;
  district_name?: string | null;
  start_date: string;
  deadline: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: DirectiveTaskStatus;
  progress_pct: number;
  dependencies: string[];
  evidence_notes?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DirectiveTaskCreateRequest {
  task_title: string;
  task_description: string;
  department_code: string;
  department_name: string;
  assigned_user?: string | null;
  assigned_designation?: string | null;
  district_code?: string | null;
  district_name?: string | null;
  start_date: string;
  deadline: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  dependencies?: string[];
}

export interface DirectiveTaskUpdateRequest {
  status?: string;
  progress_pct?: number;
  assigned_user?: string | null;
  notes?: string | null;
}

export interface DirectiveProgressUpdateItem {
  update_id: string;
  directive_id: string;
  task_id?: string | null;
  reporting_date: string;
  progress_pct: number;
  status_at_update: string;
  work_completed: string;
  work_pending: string;
  bottlenecks?: string | null;
  support_required?: string | null;
  next_steps?: string | null;
  estimated_completion_date?: string | null;
  author_name: string;
  author_designation?: string | null;
  created_at: string;
}

export interface DirectiveProgressUpdateRequest {
  task_id?: string | null;
  reporting_date: string;
  progress_pct: number;
  status_at_update?: string;
  work_completed: string;
  work_pending: string;
  bottlenecks?: string | null;
  support_required?: string | null;
  next_steps?: string | null;
  estimated_completion_date?: string | null;
  author_name?: string;
  author_designation?: string | null;
}

export type DirectiveEvidenceType =
  | "GEO_TAGGED_PHOTO"
  | "INSPECTION_NOTE"
  | "EXECUTIVE_ORDER"
  | "MEASUREMENT_BOOK"
  | "FINANCIAL_VOUCHER"
  | "COMPLETION_REPORT"
  | "THIRD_PARTY_AUDIT"
  | "PUBLIC_NOTIFICATION";

export interface DirectiveEvidenceItem {
  evidence_id: string;
  directive_id: string;
  task_id?: string | null;
  evidence_type: DirectiveEvidenceType;
  title: string;
  file_url?: string | null;
  description: string;
  submitted_by: string;
  submission_date: string;
  verification_status: "SUBMITTED" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED" | "REQUIRES_ADDITIONAL_EVIDENCE";
  reviewer_name?: string | null;
  verification_notes?: string | null;
  verified_at?: string | null;
  created_at: string;
}

export interface DirectiveEvidenceCreateRequest {
  task_id?: string | null;
  evidence_type?: DirectiveEvidenceType;
  title: string;
  file_url?: string | null;
  description: string;
  submitted_by: string;
}

export interface DirectiveEvidenceReviewRequest {
  verification_status: "VERIFIED" | "REJECTED" | "REQUIRES_ADDITIONAL_EVIDENCE";
  reviewer_name?: string;
  verification_notes: string;
}

export interface DirectiveVerificationItem {
  verification_id: string;
  directive_id: string;
  reviewer_name: string;
  reviewer_designation: string;
  verification_decision:
    | "VERIFIED_COMPLETE"
    | "REJECTED_FOR_REWORK"
    | "PARTIALLY_VERIFIED"
    | "REQUIRES_FIELD_INSPECTION";
  evidence_reviewed: string[];
  compliance_score: number;
  verification_notes: string;
  verification_timestamp: string;
}

export interface DirectiveVerificationCreateRequest {
  reviewer_name?: string;
  reviewer_designation?: string;
  verification_decision:
    | "VERIFIED_COMPLETE"
    | "REJECTED_FOR_REWORK"
    | "PARTIALLY_VERIFIED"
    | "REQUIRES_FIELD_INSPECTION";
  evidence_reviewed?: string[];
  compliance_score?: number;
  verification_notes: string;
}

export interface DirectiveStatusHistoryItem {
  directive_id: string;
  previous_status: string;
  new_status: string;
  actor_name: string;
  actor_role?: string | null;
  transition_notes?: string | null;
  changed_at: string;
}

export interface DirectiveTransitionRequest {
  new_status: string;
  actor_name?: string;
  actor_role?: string | null;
  transition_notes?: string | null;
}

export interface DirectiveEscalationItem {
  escalation_id: string;
  directive_id: string;
  task_id?: string | null;
  escalation_trigger: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  escalation_level: number;
  assigned_review_authority: string;
  trigger_date: string;
  escalation_status: "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED";
  resolution_notes?: string | null;
  resolved_at?: string | null;
  created_at: string;
}

export interface DirectiveEscalationResolveRequest {
  resolution_notes: string;
  escalation_status?: "RESOLVED";
}

export interface DirectiveMeetingActionItem {
  action_id: string;
  meeting_id: string;
  directive_id?: string | null;
  decision: string;
  action_item: string;
  responsible_department_code: string;
  responsible_department_name: string;
  responsible_user?: string | null;
  deadline: string;
  follow_up_status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  created_at: string;
}

export interface DirectiveReviewMeetingItem {
  meeting_id: string;
  meeting_title: string;
  meeting_date: string;
  meeting_type: string;
  chaired_by: string;
  selected_directive_ids: string[];
  departments_involved: string[];
  districts_involved: string[];
  meeting_agenda: string;
  review_summary?: string | null;
  status: "SCHEDULED" | "IN_PROGRESS" | "COMPLETED";
  actions: DirectiveMeetingActionItem[];
  created_at: string;
}

export interface DirectiveReviewMeetingCreateRequest {
  meeting_title: string;
  meeting_date: string;
  meeting_type?: string;
  chaired_by?: string;
  selected_directive_ids?: string[];
  departments_involved?: string[];
  districts_involved?: string[];
  meeting_agenda: string;
  review_summary?: string | null;
}

export type DirectiveCategory =
  | "INFRASTRUCTURE"
  | "HEALTHCARE"
  | "EDUCATION"
  | "AGRICULTURE"
  | "WATER_RESOURCES"
  | "REVENUE_ADMINISTRATION"
  | "URBAN_DEVELOPMENT"
  | "ENERGY_POWER"
  | "RURAL_WORKS"
  | "LAW_ORDER"
  | "SOCIAL_WELFARE"
  | "DISASTER_MANAGEMENT";

export type DirectiveStatus =
  | "DRAFT"
  | "REGISTERED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "SUBMITTED_FOR_REVIEW"
  | "VERIFIED"
  | "COMPLETED"
  | "ON_HOLD"
  | "REJECTED_FOR_REWORK"
  | "ESCALATED"
  | "CANCELLED";

export type DirectivePriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface CMDirectiveItem {
  directive_id: string;
  title: string;
  description: string;
  directive_category: DirectiveCategory | string;
  issuing_authority: string;
  issue_date: string;
  source_type: string;
  source_reference?: string | null;
  priority: DirectivePriority;
  status: DirectiveStatus;
  progress_pct: number;
  verification_status: string;
  primary_department_code: string;
  primary_department_name: string;
  primary_officer_name?: string | null;
  primary_officer_designation?: string | null;
  district_code?: string | null;
  district_name?: string | null;
  deadline: string;
  completion_date?: string | null;
  is_overdue: boolean;
  is_escalated: boolean;
  escalation_level: number;
  risk_level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  related_project_id?: string | null;
  related_scheme_id?: string | null;
  related_announcement_id?: string | null;
  related_meeting_id?: string | null;
  related_grievance_id?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CMDirectiveDetailItem extends CMDirectiveItem {
  assignments: DirectiveAssignmentItem[];
  tasks: DirectiveTaskItem[];
  progress_updates: DirectiveProgressUpdateItem[];
  evidence_items: DirectiveEvidenceItem[];
  verifications: DirectiveVerificationItem[];
  status_history: DirectiveStatusHistoryItem[];
  escalations: DirectiveEscalationItem[];
}

export interface CMDirectiveCreateRequest {
  title: string;
  description: string;
  directive_category?: string;
  issuing_authority?: string;
  issue_date: string;
  source_type?: string;
  source_reference?: string | null;
  priority?: DirectivePriority;
  primary_department_code: string;
  primary_department_name: string;
  primary_officer_name?: string | null;
  primary_officer_designation?: string | null;
  district_code?: string | null;
  district_name?: string | null;
  deadline: string;
  related_project_id?: string | null;
  related_scheme_id?: string | null;
  related_announcement_id?: string | null;
}

export interface CMDirectiveUpdateRequest {
  title?: string;
  description?: string;
  priority?: DirectivePriority;
  deadline?: string;
  risk_level?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  primary_officer_name?: string | null;
  primary_officer_designation?: string | null;
}

export interface CMDirectiveListResponse {
  items: CMDirectiveItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface DirectiveAnalyticsResponse {
  completion_trends: Array<{
    month: string;
    completed: number;
    target: number;
    escalated: number;
  }>;
  department_performance: Array<{
    department: string;
    total: number;
    completed: number;
    overdue: number;
    compliance_rate: number;
  }>;
  overdue_trend: Array<{
    week: string;
    overdue_count: number;
    resolved_count: number;
  }>;
  priority_distribution: Array<{
    priority: string;
    count: number;
    color: string;
  }>;
  task_progress: Array<{
    stage: string;
    count: number;
  }>;
  escalation_trend: Array<{
    category: string;
    level_1: number;
    level_2: number;
    level_3: number;
  }>;
}

export interface DirectiveReportItem {
  report_id: string;
  template_type: string;
  title: string;
  generated_at: string;
  directives_count: number;
  departments_count: number;
  generated_by: string;
}
