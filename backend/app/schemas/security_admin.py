"""Phase 16: Security & Administration Pydantic Schemas.

CM Intelligence Watchtower — Shreesarv Governance Intelligence Platform.
"""

from datetime import datetime
from typing import Optional, List, Dict, Any, Union
from enum import Enum
from pydantic import BaseModel, Field


# Enums
class AccountStatusEnum(str, Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    LOCKED = "LOCKED"
    SUSPENDED = "SUSPENDED"


class AccessScopeEnum(str, Enum):
    STATEWIDE = "STATEWIDE"
    DIVISION = "DIVISION"
    DISTRICT = "DISTRICT"
    DEPARTMENT = "DEPARTMENT"
    RESTRICTED = "RESTRICTED"


class AuditSeverityEnum(str, Enum):
    INFO = "INFO"
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class ActionResultEnum(str, Enum):
    SUCCESS = "SUCCESS"
    FAILURE = "FAILURE"
    DENIED = "DENIED"


class AlertSeverityEnum(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class AlertStatusEnum(str, Enum):
    OPEN = "OPEN"
    INVESTIGATING = "INVESTIGATING"
    RESOLVED = "RESOLVED"
    DISMISSED = "DISMISSED"


class ClassificationLevelEnum(str, Enum):
    PUBLIC = "PUBLIC"
    INTERNAL = "INTERNAL"
    CONFIDENTIAL = "CONFIDENTIAL"
    RESTRICTED = "RESTRICTED"


# ---------------------------------------------------------------------------
# 1. KPI & Dashboard Schemas
# ---------------------------------------------------------------------------
class SecurityOverviewKpis(BaseModel):
    total_users: int = 48
    active_users: int = 42
    inactive_users: int = 4
    locked_accounts: int = 2
    active_roles: int = 12
    total_permissions: int = 144
    active_sessions: int = 18
    failed_logins_24h: int = 7
    open_security_alerts: int = 3
    pending_access_requests: int = 4
    system_security_score: float = 98.4
    compliance_posture: str = "COMPLIANT_SECURE"
    last_audit_entry: Optional[str] = None
    is_demo_data: bool = True


# ---------------------------------------------------------------------------
# 2. User Schemas
# ---------------------------------------------------------------------------
class UserRoleInfo(BaseModel):
    role_id: str
    role_name: str
    role_code: str
    hierarchy_level: int = 10


class UserItem(BaseModel):
    user_id: str
    username: str
    email: str
    full_name: str
    phone: Optional[str] = None
    designation: str
    department_id: Optional[str] = None
    department_name: Optional[str] = None
    assigned_division_id: Optional[str] = None
    assigned_district_id: Optional[str] = None
    assigned_district_name: Optional[str] = None
    access_scope: str = "STATEWIDE"
    account_status: str = "ACTIVE"
    failed_login_attempts: int = 0
    is_superadmin: bool = False
    roles: List[UserRoleInfo] = []
    last_login_at: Optional[str] = None
    created_at: str
    updated_at: str


class UserDetailItem(UserItem):
    permitted_modules: List[str] = []
    active_session_count: int = 0
    recent_activity_count: int = 0


class UserCreateRequest(BaseModel):
    username: str
    email: str
    full_name: str
    phone: Optional[str] = None
    designation: str = "Executive Officer"
    department_id: Optional[str] = None
    department_name: Optional[str] = None
    assigned_division_id: Optional[str] = None
    assigned_district_id: Optional[str] = None
    assigned_district_name: Optional[str] = None
    access_scope: str = "STATEWIDE"
    role_ids: List[str] = []
    is_superadmin: bool = False
    temp_password: Optional[str] = None


class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    designation: Optional[str] = None
    department_id: Optional[str] = None
    department_name: Optional[str] = None
    assigned_division_id: Optional[str] = None
    assigned_district_id: Optional[str] = None
    assigned_district_name: Optional[str] = None
    access_scope: Optional[str] = None
    role_ids: Optional[List[str]] = None


class UserStatusUpdateRequest(BaseModel):
    account_status: str  # ACTIVE, INACTIVE, LOCKED, SUSPENDED
    reason: Optional[str] = None


class UserPasswordResetRequest(BaseModel):
    new_password: Optional[str] = None
    require_change_on_login: bool = True
    notify_user: bool = True


class UserScopeUpdateRequest(BaseModel):
    access_scope: str
    assigned_division_id: Optional[str] = None
    assigned_district_id: Optional[str] = None
    department_id: Optional[str] = None
    permitted_modules: Optional[List[str]] = None


class UserListResponse(BaseModel):
    items: List[UserItem]
    total: int
    page: int = 1
    page_size: int = 20
    total_pages: int = 1


# ---------------------------------------------------------------------------
# 3. Role & Permission Schemas
# ---------------------------------------------------------------------------
class PermissionItem(BaseModel):
    permission_id: str
    module: str
    action: str
    permission_code: str
    description: Optional[str] = None


class RoleItem(BaseModel):
    role_id: str
    role_name: str
    role_code: str
    description: Optional[str] = None
    hierarchy_level: int = 10
    is_system_role: bool = False
    is_active: bool = True
    user_count: int = 0
    permission_count: int = 0
    created_at: str
    updated_at: str


class RoleDetailItem(RoleItem):
    permissions: List[PermissionItem] = []


class RoleCreateRequest(BaseModel):
    role_name: str
    role_code: str
    description: Optional[str] = None
    hierarchy_level: int = 10
    permission_codes: List[str] = []


class RoleUpdateRequest(BaseModel):
    role_name: Optional[str] = None
    description: Optional[str] = None
    hierarchy_level: Optional[int] = None
    is_active: Optional[bool] = None
    permission_codes: Optional[List[str]] = None


class RoleListResponse(BaseModel):
    items: List[RoleItem]
    total: int


class PermissionMatrixModuleRow(BaseModel):
    module: str
    module_name: str
    actions: Dict[str, bool]  # e.g. {"VIEW": True, "CREATE": False, ...}


class PermissionMatrixResponse(BaseModel):
    roles: List[RoleItem]
    modules: List[str]
    actions: List[str]
    matrix: Dict[str, Dict[str, List[str]]]  # role_code -> module -> list of actions granted


class RolePermissionUpdateRequest(BaseModel):
    role_id: str
    granted_permissions: List[str]  # list of permission_codes


# ---------------------------------------------------------------------------
# 4. Access Request Schemas
# ---------------------------------------------------------------------------
class AccessRequestItem(BaseModel):
    request_id: str
    user_id: str
    username: str
    full_name: str
    request_type: str
    requested_role_id: Optional[str] = None
    requested_role_name: Optional[str] = None
    requested_scope: Optional[Dict[str, Any]] = None
    reason: str
    status: str
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[str] = None
    review_notes: Optional[str] = None
    expires_at: Optional[str] = None
    created_at: str
    updated_at: str


class AccessRequestCreateRequest(BaseModel):
    request_type: str
    requested_role_id: Optional[str] = None
    requested_scope: Optional[Dict[str, Any]] = None
    reason: str
    duration_days: Optional[int] = 30


class AccessRequestReviewRequest(BaseModel):
    decision: str  # APPROVED, REJECTED
    review_notes: Optional[str] = None
    reviewer_name: Optional[str] = "System Administrator"


class AccessRequestListResponse(BaseModel):
    items: List[AccessRequestItem]
    total: int


# ---------------------------------------------------------------------------
# 5. Audit Log Schemas
# ---------------------------------------------------------------------------
class AuditLogItem(BaseModel):
    log_id: str
    actor_id: str
    actor_name: str
    actor_role: str
    action: str
    module: str
    target_id: Optional[str] = None
    target_type: Optional[str] = None
    ip_address: Optional[str] = None
    severity: str = "INFO"
    action_result: str = "SUCCESS"
    metadata_payload: Optional[Dict[str, Any]] = None
    timestamp: str


class AuditLogListResponse(BaseModel):
    items: List[AuditLogItem]
    total: int
    page: int = 1
    page_size: int = 25
    total_pages: int = 1


# ---------------------------------------------------------------------------
# 6. Session Management Schemas
# ---------------------------------------------------------------------------
class UserSessionItem(BaseModel):
    session_id: str
    user_id: str
    username: str
    full_name: str
    ip_address: Optional[str] = None
    device_info: Optional[str] = None
    session_status: str = "ACTIVE"
    login_at: str
    last_active_at: str
    expires_at: str
    is_current: bool = False


class SessionRevokeRequest(BaseModel):
    reason: Optional[str] = "Administrative revocation"


class SessionListResponse(BaseModel):
    items: List[UserSessionItem]
    total: int


# ---------------------------------------------------------------------------
# 7. Security Alert & Event Schemas
# ---------------------------------------------------------------------------
class SecurityAlertItem(BaseModel):
    alert_id: str
    alert_type: str
    severity: str
    alert_status: str
    user_id: Optional[str] = None
    username: Optional[str] = None
    module: Optional[str] = None
    description: str
    incident_data: Optional[Dict[str, Any]] = None
    investigation_notes: Optional[str] = None
    resolved_by: Optional[str] = None
    resolved_at: Optional[str] = None
    created_at: str
    updated_at: str


class SecurityAlertReviewRequest(BaseModel):
    new_status: str  # INVESTIGATING, RESOLVED, DISMISSED
    investigation_notes: str
    resolved_by: Optional[str] = "Security Administrator"


class SecurityAlertListResponse(BaseModel):
    items: List[SecurityAlertItem]
    total: int


# ---------------------------------------------------------------------------
# 8. Data Classification Schemas
# ---------------------------------------------------------------------------
class DataClassificationItem(BaseModel):
    classification_id: str
    module: str
    entity_type: str
    field_or_record_identifier: str
    classification_level: str  # PUBLIC, INTERNAL, CONFIDENTIAL, RESTRICTED
    masking_rule: str  # NONE, MASK_PARTIAL, MASK_FULL, HASH
    export_restricted: bool = False
    description: Optional[str] = None
    updated_by: Optional[str] = None
    updated_at: str


class DataClassificationUpdateRequest(BaseModel):
    classification_level: Optional[str] = None
    masking_rule: Optional[str] = None
    export_restricted: Optional[bool] = None
    description: Optional[str] = None


# ---------------------------------------------------------------------------
# 9. System Settings Schemas
# ---------------------------------------------------------------------------
class SystemSettingItem(BaseModel):
    setting_id: str
    category: str
    setting_key: str
    setting_value: Any
    description: Optional[str] = None
    is_sensitive: bool = False
    updated_by: Optional[str] = None
    updated_at: str


class SystemSettingsBatchUpdateRequest(BaseModel):
    settings: Dict[str, Any]
    category: Optional[str] = None
    updated_by: Optional[str] = "Super Administrator"


# ---------------------------------------------------------------------------
# 10. Consolidated Dashboard Response
# ---------------------------------------------------------------------------
class SecurityDashboardResponse(BaseModel):
    kpis: SecurityOverviewKpis
    recent_users: List[UserItem] = []
    active_sessions: List[UserSessionItem] = []
    recent_audit_logs: List[AuditLogItem] = []
    open_alerts: List[SecurityAlertItem] = []
    pending_requests: List[AccessRequestItem] = []
    roles_overview: List[RoleItem] = []
