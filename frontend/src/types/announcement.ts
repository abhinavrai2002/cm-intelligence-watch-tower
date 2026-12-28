/**
 * CM Announcement Intelligence Types (Phase 4)
 * Models CM announcements, promises, cabinet directives, progress milestones,
 * evidence records, accountability, and verification workflows.
 */

export type AnnouncementStatus =
  | "IDENTIFIED"
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "ASSIGNED"
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "AWAITING_REVIEW"
  | "COMPLETED"
  | "DELAYED"
  | "ON_HOLD"
  | "CANCELLED";

export type AnnouncementPriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type RiskLevel = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type SourceType =
  | "CABINET_DECISION"
  | "SPEECH"
  | "PRESS_RELEASE"
  | "PUBLIC_MEETING"
  | "OFFICIAL_ORDER"
  | "INTERVIEW"
  | "OTHER";

export type SourceVerificationStatus =
  | "VERIFIED"
  | "PENDING_VERIFICATION"
  | "UNVERIFIED"
  | "REJECTED";

export type EvidenceType =
  | "OFFICIAL_DOCUMENT"
  | "PROGRESS_REPORT"
  | "INSPECTION_REPORT"
  | "GEOTAGGED_PHOTO"
  | "PHOTOGRAPH"
  | "VIDEO_REF"
  | "OFFICIAL_URL"
  | "FINANCIAL_RECORD";

export interface AnnouncementItem {
  announcement_id: string;
  title: string;
  original_statement?: string | null;
  summary?: string | null;
  announced_date: string;
  announcement_location?: string | null;
  source_type: string;
  source_name: string;
  source_url?: string | null;
  source_document?: string | null;
  source_reference?: string | null;
  source_verification_status: SourceVerificationStatus;
  category: string;
  priority: AnnouncementPriority;
  department: string;
  department_code: string;
  supporting_departments?: string[];
  district: string;
  district_code?: string | null;
  division?: string | null;
  responsible_officer?: string | null;
  responsible_designation?: string | null;
  deadline: string;
  revised_deadline?: string | null;
  days_remaining?: number | null;
  days_overdue?: number | null;
  estimated_budget_cr?: number | null;
  actual_expenditure_cr?: number | null;
  progress_pct: number;
  status: AnnouncementStatus;
  risk_level: RiskLevel;
  is_verified_completion: boolean;
  completion_verified_date?: string | null;
  completion_verifier?: string | null;
  action_taken_summary?: string | null;
  notes?: string | null;
  is_demo: boolean;
  auto_ingested?: boolean;
  ingestion_timestamp?: string | null;
}

export interface AutoSyncResponse {
  success: boolean;
  new_announcements_count: number;
  newly_added: AnnouncementItem[];
  total_announcements: number;
  last_sync: string;
  engine_status: string;
  total_auto_ingested_session?: number;
}

export interface AutoSyncStatusResponse {
  engine_status: string;
  last_sync: string;
  total_auto_ingested: number;
  polling_frequency: string;
  monitored_sources: string[];
}

export interface AnnouncementKpiSummary {
  total_announcements: number;
  completed_count: number;
  in_progress_count: number;
  on_schedule_count?: number;
  not_started_count: number;
  overdue_count: number;
  upcoming_deadlines_count: number;
  at_risk_count: number;
  verified_completion_rate: number;
  last_synced: string;
  is_demo_data: boolean;
}

export interface ProgressUpdateItem {
  update_id: string;
  announcement_id: string;
  previous_progress_pct: number;
  new_progress_pct: number;
  update_date: string;
  updated_by: string;
  milestone_title: string;
  notes?: string | null;
  evidence_attached: boolean;
  verification_status: string;
}

export interface EvidenceItem {
  evidence_id: string;
  announcement_id: string;
  evidence_type: string;
  title: string;
  description?: string | null;
  file_url: string;
  submitted_by: string;
  submitted_date: string;
  verification_status: string;
  verification_notes?: string | null;
  verified_by?: string | null;
  verified_date?: string | null;
}

export interface TimelineEventItem {
  event_id: string;
  announcement_id: string;
  event_type: string;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
}

export interface AnnouncementRiskItem {
  risk_id: string;
  announcement_id: string;
  risk_level: RiskLevel;
  risk_reason: string;
  triggering_rule: string;
  detection_date: string;
  current_progress: number;
  recommended_action: string;
}

export interface AnnouncementAlertItem {
  alert_id: string;
  announcement_id: string;
  alert_type: string;
  title: string;
  message: string;
  severity: "CRITICAL" | "WARNING" | "INFO";
  timestamp: string;
  is_read: boolean;
}

export interface DepartmentAnnouncementSummaryItem {
  department_code: string;
  department_name: string;
  total_commitments: number;
  completed_count: number;
  in_progress_count: number;
  overdue_count: number;
  at_risk_count: number;
  avg_progress_pct: number;
  verified_completion_rate: number;
}

export interface DistrictAnnouncementSummaryItem {
  district_code: string;
  district_name: string;
  division: string;
  total_commitments: number;
  completed_count: number;
  in_progress_count: number;
  overdue_count: number;
  at_risk_count: number;
  avg_progress_pct: number;
}

export interface AnnouncementListResponse {
  total: number;
  filtered: number;
  page: number;
  page_size: number;
  total_pages: number;
  announcements: AnnouncementItem[];
}

export interface AnnouncementDetailResponse {
  announcement: AnnouncementItem;
  timeline: TimelineEventItem[];
  progress_history: ProgressUpdateItem[];
  evidence: EvidenceItem[];
  risks: AnnouncementRiskItem[];
  is_demo_data: boolean;
}

export interface AnnouncementCreateRequest {
  title: string;
  original_statement?: string;
  summary?: string;
  announced_date: string;
  announcement_location?: string;
  source_type: string;
  source_name: string;
  source_url?: string;
  category: string;
  priority: AnnouncementPriority;
  department: string;
  department_code: string;
  supporting_departments?: string[];
  district: string;
  division?: string;
  responsible_officer?: string;
  responsible_designation?: string;
  deadline: string;
  estimated_budget_cr?: number;
  initial_progress?: number;
  initial_status?: AnnouncementStatus;
  notes?: string;
}

export interface AnnouncementUpdateRequest {
  title?: string;
  summary?: string;
  category?: string;
  priority?: AnnouncementPriority;
  status?: AnnouncementStatus;
  department?: string;
  department_code?: string;
  district?: string;
  responsible_officer?: string;
  responsible_designation?: string;
  deadline?: string;
  revised_deadline?: string;
  estimated_budget_cr?: number;
  actual_expenditure_cr?: number;
  progress_pct?: number;
  risk_level?: RiskLevel;
  action_taken_summary?: string;
  notes?: string;
}

export interface ProgressUpdateCreateRequest {
  new_progress_pct: number;
  milestone_title: string;
  notes?: string;
  evidence_attached?: boolean;
  updated_by?: string;
}

export interface EvidenceCreateRequest {
  evidence_type: string;
  title: string;
  description?: string;
  file_url: string;
  submitted_by?: string;
}

export interface VerificationActionRequest {
  verification_type: "SOURCE" | "COMPLETION" | "EVIDENCE";
  target_id?: string;
  status: "VERIFIED" | "REJECTED" | "NEEDS_REVIEW";
  verification_notes: string;
  verified_by?: string;
}

export interface AssignmentUpdateRequest {
  department: string;
  department_code: string;
  supporting_departments?: string[];
  responsible_officer: string;
  responsible_designation: string;
  assignment_notes?: string;
}

export interface CategoryItem {
  code: string;
  name: string;
  description: string;
  icon: string;
}

export interface SourceSummaryItem {
  source_type: string;
  label: string;
  count: number;
}

export interface VerificationQueueData {
  source_verification_pending: AnnouncementItem[];
  completion_audit_pending: AnnouncementItem[];
  evidence_review_pending: EvidenceItem[];
  total_pending_verifications: number;
}
