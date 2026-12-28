/**
 * Phase 16: Security & Administration TypeScript Types
 * Mirrors backend schemas in backend/app/schemas/security_admin.py
 */

export interface SecurityOverviewKpis {
  total_users: number;
  active_users: number;
  inactive_users: number;
  locked_accounts: number;
  active_roles: number;
  total_permissions: number;
  active_sessions: number;
  failed_logins_24h: number;
  open_security_alerts: number;
  pending_access_requests: number;
  system_security_score: number;
  compliance_posture: string;
  last_audit_entry?: string | null;
  is_demo_data?: boolean;
}

export interface UserRoleInfo {
  role_id: string;
  role_name: string;
  role_code: string;
  hierarchy_level: number;
}

export type AccountStatus = "ACTIVE" | "INACTIVE" | "LOCKED" | "SUSPENDED";
export type AccessScopeType = "STATEWIDE" | "DIVISION" | "DISTRICT" | "DEPARTMENT" | "RESTRICTED";

export interface UserItem {
  user_id: string;
  username: string;
  email: string;
  full_name: string;
  phone?: string | null;
  designation: string;
  department_id?: string | null;
  department_name?: string | null;
  assigned_division_id?: string | null;
  assigned_district_id?: string | null;
  assigned_district_name?: string | null;
  access_scope: AccessScopeType | string;
  account_status: AccountStatus | string;
  failed_login_attempts: number;
  is_superadmin: boolean;
  roles: UserRoleInfo[];
  last_login_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserDetailItem extends UserItem {
  permitted_modules: string[];
  active_session_count: number;
  recent_activity_count: number;
}

export interface UserCreateRequest {
  username: string;
  email: string;
  full_name: string;
  phone?: string;
  designation?: string;
  department_id?: string;
  department_name?: string;
  assigned_division_id?: string;
  assigned_district_id?: string;
  assigned_district_name?: string;
  access_scope?: string;
  role_ids?: string[];
  is_superadmin?: boolean;
  temp_password?: string;
}

export interface UserUpdateRequest {
  full_name?: string;
  phone?: string;
  designation?: string;
  department_id?: string;
  department_name?: string;
  assigned_division_id?: string;
  assigned_district_id?: string;
  assigned_district_name?: string;
  access_scope?: string;
  role_ids?: string[];
}

export interface UserStatusUpdateRequest {
  account_status: AccountStatus | string;
  reason?: string;
}

export interface UserPasswordResetRequest {
  new_password?: string;
  require_change_on_login?: boolean;
  notify_user?: boolean;
}

export interface UserScopeUpdateRequest {
  access_scope: string;
  assigned_division_id?: string;
  assigned_district_id?: string;
  department_id?: string;
  permitted_modules?: string[];
}

export interface UserListResponse {
  items: UserItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface PermissionItem {
  permission_id: string;
  module: string;
  action: string;
  permission_code: string;
  description?: string | null;
}

export interface RoleItem {
  role_id: string;
  role_name: string;
  role_code: string;
  description?: string | null;
  hierarchy_level: number;
  is_system_role: boolean;
  is_active: boolean;
  user_count: number;
  permission_count: number;
  created_at: string;
  updated_at: string;
}

export interface RoleDetailItem extends RoleItem {
  permissions: PermissionItem[];
}

export interface RoleCreateRequest {
  role_name: string;
  role_code: string;
  description?: string;
  hierarchy_level?: number;
  permission_codes?: string[];
}

export interface RoleUpdateRequest {
  role_name?: string;
  description?: string;
  hierarchy_level?: number;
  is_active?: boolean;
  permission_codes?: string[];
}

export interface RoleListResponse {
  items: RoleItem[];
  total: number;
}

export interface PermissionMatrixResponse {
  roles: RoleItem[];
  modules: string[];
  actions: string[];
  matrix: Record<string, Record<string, string[]>>; // role_code -> module -> actions list
}

export interface RolePermissionUpdateRequest {
  role_id: string;
  granted_permissions: string[];
}

export interface AccessRequestItem {
  request_id: string;
  user_id: string;
  username: string;
  full_name: string;
  request_type: string;
  requested_role_id?: string | null;
  requested_role_name?: string | null;
  requested_scope?: Record<string, any> | null;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED" | string;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  review_notes?: string | null;
  expires_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AccessRequestCreateRequest {
  request_type: string;
  requested_role_id?: string;
  requested_scope?: Record<string, any>;
  reason: string;
  duration_days?: number;
}

export interface AccessRequestReviewRequest {
  decision: "APPROVED" | "REJECTED";
  review_notes?: string;
  reviewer_name?: string;
}

export interface AccessRequestListResponse {
  items: AccessRequestItem[];
  total: number;
}

export interface AuditLogItem {
  log_id: string;
  actor_id: string;
  actor_name: string;
  actor_role: string;
  action: string;
  module: string;
  target_id?: string | null;
  target_type?: string | null;
  ip_address?: string | null;
  severity: "INFO" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | string;
  action_result: "SUCCESS" | "FAILURE" | "DENIED" | string;
  metadata_payload?: Record<string, any> | null;
  timestamp: string;
}

export interface AuditLogListResponse {
  items: AuditLogItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface UserSessionItem {
  session_id: string;
  user_id: string;
  username: string;
  full_name: string;
  ip_address?: string | null;
  device_info?: string | null;
  session_status: "ACTIVE" | "REVOKED" | "EXPIRED" | string;
  login_at: string;
  last_active_at: string;
  expires_at: string;
  is_current?: boolean;
}

export interface SessionListResponse {
  items: UserSessionItem[];
  total: number;
}

export interface SecurityAlertItem {
  alert_id: string;
  alert_type: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | string;
  alert_status: "OPEN" | "INVESTIGATING" | "RESOLVED" | "DISMISSED" | string;
  user_id?: string | null;
  username?: string | null;
  module?: string | null;
  description: string;
  incident_data?: Record<string, any> | null;
  investigation_notes?: string | null;
  resolved_by?: string | null;
  resolved_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SecurityAlertReviewRequest {
  new_status: "INVESTIGATING" | "RESOLVED" | "DISMISSED";
  investigation_notes: string;
  resolved_by?: string;
}

export interface SecurityAlertListResponse {
  items: SecurityAlertItem[];
  total: number;
}

export interface DataClassificationItem {
  classification_id: string;
  module: string;
  entity_type: string;
  field_or_record_identifier: string;
  classification_level: "PUBLIC" | "INTERNAL" | "CONFIDENTIAL" | "RESTRICTED" | string;
  masking_rule: "NONE" | "MASK_PARTIAL" | "MASK_FULL" | "HASH" | string;
  export_restricted: boolean;
  description?: string | null;
  updated_by?: string | null;
  updated_at: string;
}

export interface DataClassificationUpdateRequest {
  classification_level?: string;
  masking_rule?: string;
  export_restricted?: boolean;
  description?: string;
}

export interface SystemSettingItem {
  setting_id: string;
  category: string;
  setting_key: string;
  setting_value: any;
  description?: string | null;
  is_sensitive: boolean;
  updated_by?: string | null;
  updated_at: string;
}

export interface SystemSettingsBatchUpdateRequest {
  settings: Record<string, any>;
  category?: string;
  updated_by?: string;
}

export interface SecurityDashboardResponse {
  kpis: SecurityOverviewKpis;
  recent_users: UserItem[];
  active_sessions: UserSessionItem[];
  recent_audit_logs: AuditLogItem[];
  open_alerts: SecurityAlertItem[];
  pending_requests: AccessRequestItem[];
  roles_overview: RoleItem[];
}
