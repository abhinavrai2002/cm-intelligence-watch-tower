"""Phase 16: Security & Administration REST API Endpoints.

CM Intelligence Watchtower — Shreesarv Governance Intelligence Platform.
Endpoints for:
- Security dashboard & overview KPIs
- User directory, CRUD, lockout, scope, and password reset
- Dynamic roles, hierarchy, and permission matrix
- Access request submissions and approvals
- Immutable audit log search and CSV export
- Session telemetry and revocation
- Security alerts and intrusion investigations
- Data classification and privacy controls
- System administration settings
"""

from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query, status, Response
from fastapi.responses import PlainTextResponse

from app.schemas.security_admin import (
    SecurityOverviewKpis,
    SecurityDashboardResponse,
    UserItem,
    UserDetailItem,
    UserCreateRequest,
    UserUpdateRequest,
    UserStatusUpdateRequest,
    UserPasswordResetRequest,
    UserScopeUpdateRequest,
    UserListResponse,
    RoleItem,
    RoleDetailItem,
    RoleCreateRequest,
    RoleUpdateRequest,
    RoleListResponse,
    PermissionItem,
    PermissionMatrixResponse,
    RolePermissionUpdateRequest,
    AccessRequestItem,
    AccessRequestCreateRequest,
    AccessRequestReviewRequest,
    AccessRequestListResponse,
    AuditLogItem,
    AuditLogListResponse,
    UserSessionItem,
    SessionListResponse,
    SecurityAlertItem,
    SecurityAlertReviewRequest,
    SecurityAlertListResponse,
    DataClassificationItem,
    DataClassificationUpdateRequest,
    SystemSettingItem,
    SystemSettingsBatchUpdateRequest,
)
from app.services.security_admin_service import security_admin_service

router = APIRouter(prefix="/security-admin", tags=["Security & Administration"])


# ---------------------------------------------------------------------------
# 1. Dashboard & KPIs
# ---------------------------------------------------------------------------
@router.get("/dashboard", response_model=Dict[str, Any])
def get_security_dashboard():
    """Retrieve complete consolidated security and administration overview."""
    data = security_admin_service.get_dashboard()
    return {"status": "success", "data": data.model_dump()}


@router.get("/kpis", response_model=Dict[str, Any])
def get_security_kpis():
    """Retrieve security health metrics and compliance indicators."""
    kpis = security_admin_service.get_kpis()
    return {"status": "success", "data": kpis.model_dump()}


# ---------------------------------------------------------------------------
# 2. User Directory & Management
# ---------------------------------------------------------------------------
@router.get("/users", response_model=Dict[str, Any])
def get_users_list(
    search: Optional[str] = Query(None, description="Search username, full name, or email"),
    account_status: Optional[str] = Query(None, description="ACTIVE, INACTIVE, LOCKED, SUSPENDED"),
    access_scope: Optional[str] = Query(None, description="STATEWIDE, DIVISION, DISTRICT, DEPARTMENT"),
    department_id: Optional[str] = Query(None, description="Department filter"),
    district_id: Optional[str] = Query(None, description="District filter"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    """List administrative users with filtering and pagination."""
    res = security_admin_service.get_users(
        search=search,
        account_status=account_status,
        access_scope=access_scope,
        department_id=department_id,
        district_id=district_id,
        page=page,
        page_size=page_size,
    )
    return {"status": "success", "data": res.model_dump()}


@router.post("/users", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
def create_new_user(payload: UserCreateRequest):
    """Create a new administrative user with assigned roles and scope."""
    try:
        user = security_admin_service.create_user(payload)
        return {"status": "success", "data": user.model_dump()}
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/users/{user_id}", response_model=Dict[str, Any])
def get_user_detail(user_id: str):
    """Retrieve full details of an administrative user."""
    user = security_admin_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"User '{user_id}' not found")
    return {"status": "success", "data": user.model_dump()}


@router.put("/users/{user_id}", response_model=Dict[str, Any])
def update_user_profile(user_id: str, payload: UserUpdateRequest):
    """Update profile, department, or roles of an existing user."""
    updated = security_admin_service.update_user(user_id, payload)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"User '{user_id}' not found")
    return {"status": "success", "data": updated.model_dump()}


@router.patch("/users/{user_id}/status", response_model=Dict[str, Any])
def update_user_status(user_id: str, payload: UserStatusUpdateRequest):
    """Activate, deactivate, lock, or suspend an administrative user."""
    updated = security_admin_service.update_user_status(user_id, payload)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"User '{user_id}' not found")
    return {"status": "success", "data": updated.model_dump()}


@router.post("/users/{user_id}/reset-password", response_model=Dict[str, Any])
def reset_user_password(user_id: str, payload: UserPasswordResetRequest):
    """Trigger secure password reset workflow for user."""
    try:
        res = security_admin_service.reset_user_password(user_id, payload)
        return {"status": "success", "data": res}
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.patch("/users/{user_id}/scope", response_model=Dict[str, Any])
def update_user_territorial_scope(user_id: str, payload: UserScopeUpdateRequest):
    """Update territorial, departmental, or divisional access scope constraints."""
    updated = security_admin_service.update_user_scope(user_id, payload)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"User '{user_id}' not found")
    return {"status": "success", "data": updated.model_dump()}


# ---------------------------------------------------------------------------
# 3. Roles & Permissions Management
# ---------------------------------------------------------------------------
@router.get("/roles", response_model=Dict[str, Any])
def get_roles_list():
    """List all system and custom governance roles."""
    roles = security_admin_service.get_roles()
    return {"status": "success", "data": roles.model_dump()}


@router.post("/roles", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
def create_new_role(payload: RoleCreateRequest):
    """Create a new custom governance role with mapped permissions."""
    try:
        new_role = security_admin_service.create_role(payload)
        return {"status": "success", "data": new_role.model_dump()}
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/roles/{role_id}", response_model=Dict[str, Any])
def get_role_detail(role_id: str):
    """Retrieve detailed role profile and granted permissions."""
    role = security_admin_service.get_role_by_id(role_id)
    if not role:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Role '{role_id}' not found")
    return {"status": "success", "data": role.model_dump()}


@router.put("/roles/{role_id}", response_model=Dict[str, Any])
def update_role(role_id: str, payload: RoleUpdateRequest):
    """Update custom role description, hierarchy, or permissions."""
    updated = security_admin_service.update_role(role_id, payload)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Role '{role_id}' not found")
    return {"status": "success", "data": updated.model_dump()}


@router.delete("/roles/{role_id}", response_model=Dict[str, Any])
def delete_role(role_id: str):
    """Delete a custom role if permitted."""
    try:
        success = security_admin_service.delete_role(role_id)
        if not success:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Role '{role_id}' not found")
        return {"status": "success", "message": f"Role '{role_id}' deleted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/permissions", response_model=Dict[str, Any])
def get_permissions_registry():
    """Retrieve all 144 registered platform permissions."""
    perms = security_admin_service.get_permissions()
    return {"status": "success", "data": [p.model_dump() for p in perms]}


@router.get("/permissions/matrix", response_model=Dict[str, Any])
def get_permission_matrix():
    """Retrieve the visual Role x Module permission matrix."""
    matrix = security_admin_service.get_permission_matrix()
    return {"status": "success", "data": matrix.model_dump()}


@router.post("/permissions/matrix/update", response_model=Dict[str, Any])
def update_permission_matrix(payload: RolePermissionUpdateRequest):
    """Update granted permissions for a role in the permission matrix."""
    try:
        role = security_admin_service.update_role_permissions(payload)
        return {"status": "success", "data": role.model_dump()}
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


# ---------------------------------------------------------------------------
# 4. Access Requests & Approvals
# ---------------------------------------------------------------------------
@router.get("/access-requests", response_model=Dict[str, Any])
def get_access_requests(status_filter: Optional[str] = Query(None, alias="status")):
    """List pending or reviewed access elevation requests."""
    res = security_admin_service.get_access_requests(status=status_filter)
    return {"status": "success", "data": res.model_dump()}


@router.post("/access-requests", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
def submit_access_request(payload: AccessRequestCreateRequest, user_id: str = "USR-003"):
    """Submit a request for temporary elevated access or new role."""
    req = security_admin_service.create_access_request(payload, user_id=user_id)
    return {"status": "success", "data": req.model_dump()}


@router.post("/access-requests/{request_id}/review", response_model=Dict[str, Any])
def review_access_request(request_id: str, payload: AccessRequestReviewRequest):
    """Approve or reject an access request."""
    reviewed = security_admin_service.review_access_request(request_id, payload)
    if not reviewed:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Request '{request_id}' not found")
    return {"status": "success", "data": reviewed.model_dump()}


# ---------------------------------------------------------------------------
# 5. Audit Log System
# ---------------------------------------------------------------------------
@router.get("/audit-logs", response_model=Dict[str, Any])
def get_audit_logs(
    actor_id: Optional[str] = Query(None),
    module: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
):
    """Search and filter the centralized immutable audit log."""
    res = security_admin_service.get_audit_logs(
        actor_id=actor_id,
        module=module,
        action=action,
        severity=severity,
        search=search,
        page=page,
        page_size=page_size,
    )
    return {"status": "success", "data": res.model_dump()}


@router.get("/audit-logs/export")
def export_audit_logs_csv():
    """Export audit log trail as CSV subject to permission."""
    csv_content = security_admin_service.export_audit_logs_csv()
    return PlainTextResponse(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="governance_audit_logs.csv"'},
    )


# ---------------------------------------------------------------------------
# 6. Sessions & Login Security
# ---------------------------------------------------------------------------
@router.get("/sessions", response_model=Dict[str, Any])
def get_active_sessions(user_id: Optional[str] = Query(None)):
    """List active user sessions and connected terminals."""
    res = security_admin_service.get_active_sessions(user_id=user_id)
    return {"status": "success", "data": res.model_dump()}


@router.post("/sessions/{session_id}/revoke", response_model=Dict[str, Any])
def revoke_user_session(session_id: str):
    """Terminate and invalidate an active user session token."""
    success = security_admin_service.revoke_session(session_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Session '{session_id}' not found")
    return {"status": "success", "message": f"Session '{session_id}' successfully revoked"}


@router.post("/sessions/revoke-all", response_model=Dict[str, Any])
def revoke_all_sessions_for_user(user_id: str = Query(..., description="Target user ID")):
    """Revoke all active sessions for a target user (e.g. security breach response)."""
    count = security_admin_service.revoke_all_user_sessions(user_id)
    return {"status": "success", "message": f"Revoked {count} active sessions for user {user_id}"}


# ---------------------------------------------------------------------------
# 7. Security Alerts & Monitoring
# ---------------------------------------------------------------------------
@router.get("/alerts", response_model=Dict[str, Any])
def get_security_alerts(
    status_filter: Optional[str] = Query(None, alias="status"),
    severity: Optional[str] = Query(None),
):
    """List automated security incident alerts."""
    res = security_admin_service.get_security_alerts(status=status_filter, severity=severity)
    return {"status": "success", "data": res.model_dump()}


@router.post("/alerts/{alert_id}/review", response_model=Dict[str, Any])
def review_security_alert(alert_id: str, payload: SecurityAlertReviewRequest):
    """Record investigation findings and update alert status."""
    reviewed = security_admin_service.review_security_alert(alert_id, payload)
    if not reviewed:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Alert '{alert_id}' not found")
    return {"status": "success", "data": reviewed.model_dump()}


# ---------------------------------------------------------------------------
# 8. Data Classification & Privacy Controls
# ---------------------------------------------------------------------------
@router.get("/data-classification", response_model=Dict[str, Any])
def get_data_classifications(module: Optional[str] = Query(None)):
    """Retrieve data classification registry, masking rules, and privacy policies."""
    items = security_admin_service.get_data_classifications(module=module)
    return {"status": "success", "data": [c.model_dump() for c in items]}


@router.put("/data-classification/{classification_id}", response_model=Dict[str, Any])
def update_data_classification(classification_id: str, payload: DataClassificationUpdateRequest):
    """Update field masking, classification level, or export restriction."""
    updated = security_admin_service.update_data_classification(classification_id, payload)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Classification '{classification_id}' not found")
    return {"status": "success", "data": updated.model_dump()}


# ---------------------------------------------------------------------------
# 9. System Administration Settings
# ---------------------------------------------------------------------------
@router.get("/settings", response_model=Dict[str, Any])
def get_system_settings(category: Optional[str] = Query(None)):
    """Retrieve system administration and governance policy configurations."""
    settings = security_admin_service.get_system_settings(category=category)
    return {"status": "success", "data": [s.model_dump() for s in settings]}


@router.post("/settings/batch", response_model=Dict[str, Any])
def update_system_settings_batch(payload: SystemSettingsBatchUpdateRequest):
    """Update administrative system configurations in batch."""
    updated = security_admin_service.update_system_settings_batch(payload)
    return {"status": "success", "data": [s.model_dump() for s in updated]}
