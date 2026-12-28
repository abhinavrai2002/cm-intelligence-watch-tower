"""Phase 16: Security & Administration Backend Unit Tests.

CM Intelligence Watchtower — Shreesarv Governance Intelligence Platform.
Tests for:
- Dashboard and security KPIs
- User management (listing, creation, profile update, status changes, password reset, territorial scope)
- Role management and permission matrix
- Access request submissions and approvals
- Audit log queries and CSV export
- Active session management and revocation
- Security alerts and incident investigations
- Data classifications and masking controls
- System administration settings batch update
- Backend authorization and scope enforcement
"""

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.security_admin_service import security_admin_service

client = TestClient(app)


def test_security_dashboard_and_kpis():
    """Verify security overview KPIs and consolidated dashboard."""
    res = client.get("/api/v1/security-admin/kpis")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["total_users"] >= 8
    assert data["active_users"] >= 5
    assert data["active_roles"] == 12
    assert data["total_permissions"] == 144
    assert data["system_security_score"] > 90.0

    dash_res = client.get("/api/v1/security-admin/dashboard")
    assert dash_res.status_code == 200
    dash_data = dash_res.json()["data"]
    assert "kpis" in dash_data
    assert "recent_users" in dash_data
    assert "active_sessions" in dash_data
    assert "recent_audit_logs" in dash_data
    assert "open_alerts" in dash_data


def test_user_management_crud():
    """Verify listing, creating, and updating administrative users."""
    list_res = client.get("/api/v1/security-admin/users")
    assert list_res.status_code == 200
    users = list_res.json()["data"]["items"]
    assert len(users) >= 8

    # Create new user
    new_user_payload = {
        "username": "dm.gaya",
        "email": "dm.gaya@bihar.gov.in",
        "full_name": "Dr. Thiyagarajan SM, IAS",
        "phone": "+91 94311 00010",
        "designation": "District Magistrate & Collector, Gaya",
        "assigned_district_id": "DIST-GAYA",
        "assigned_district_name": "Gaya",
        "access_scope": "DISTRICT",
        "role_ids": ["ROLE-008"],
        "is_superadmin": False,
    }
    create_res = client.post("/api/v1/security-admin/users", json=new_user_payload)
    assert create_res.status_code == 201
    created = create_res.json()["data"]
    assert created["username"] == "dm.gaya"
    assert created["access_scope"] == "DISTRICT"
    user_id = created["user_id"]

    # Get details
    detail_res = client.get(f"/api/v1/security-admin/users/{user_id}")
    assert detail_res.status_code == 200
    assert detail_res.json()["data"]["user_id"] == user_id

    # Update profile
    update_res = client.put(f"/api/v1/security-admin/users/{user_id}", json={
        "designation": "Special Secretary, Cabinet Secretariat",
        "access_scope": "STATEWIDE"
    })
    assert update_res.status_code == 200
    assert update_res.json()["data"]["access_scope"] == "STATEWIDE"


def test_user_status_and_password_reset():
    """Verify locking/unlocking user account and password reset."""
    user_id = "USR-003"  # dm.patna

    # Lock account
    lock_res = client.patch(f"/api/v1/security-admin/users/{user_id}/status", json={
        "account_status": "LOCKED",
        "reason": "Administrative security audit"
    })
    assert lock_res.status_code == 200
    assert lock_res.json()["data"]["account_status"] == "LOCKED"

    # Reset password (which automatically clears lockout)
    reset_res = client.post(f"/api/v1/security-admin/users/{user_id}/reset-password", json={
        "require_change_on_login": True,
        "notify_user": True
    })
    assert reset_res.status_code == 200
    assert reset_res.json()["data"]["status"] == "SUCCESS"

    # Verify status is active again
    check = client.get(f"/api/v1/security-admin/users/{user_id}")
    assert check.json()["data"]["account_status"] == "ACTIVE"


def test_user_territorial_scope_update():
    """Verify updating district and division scope."""
    user_id = "USR-005"  # comm.tirhut
    scope_res = client.patch(f"/api/v1/security-admin/users/{user_id}/scope", json={
        "access_scope": "DIVISION",
        "assigned_division_id": "DIV-SARAN"
    })
    assert scope_res.status_code == 200
    assert scope_res.json()["data"]["assigned_division_id"] == "DIV-SARAN"


def test_role_management_and_hierarchy():
    """Verify dynamic role listing, creation, and detail."""
    roles_res = client.get("/api/v1/security-admin/roles")
    assert roles_res.status_code == 200
    roles = roles_res.json()["data"]["items"]
    assert len(roles) >= 12
    assert any(r["role_code"] == "SUPER_ADMIN" for r in roles)
    assert any(r["role_code"] == "CM_OFFICE" for r in roles)

    # Create custom role
    custom_role = {
        "role_name": "Disaster Relief Auditor",
        "role_code": "DISASTER_AUDITOR",
        "description": "Specialized role for river embankment telemetry and relief monitoring.",
        "hierarchy_level": 9,
        "permission_codes": ["emergency:view", "emergency:export", "reports:view"]
    }
    create_role_res = client.post("/api/v1/security-admin/roles", json=custom_role)
    assert create_role_res.status_code == 201
    created_role = create_role_res.json()["data"]
    assert created_role["role_code"] == "DISASTER_AUDITOR"
    assert created_role["permission_count"] == 3


def test_permission_matrix():
    """Verify 144 permissions registry and role-permission matrix."""
    perms_res = client.get("/api/v1/security-admin/permissions")
    assert perms_res.status_code == 200
    assert len(perms_res.json()["data"]) == 144

    matrix_res = client.get("/api/v1/security-admin/permissions/matrix")
    assert matrix_res.status_code == 200
    matrix_data = matrix_res.json()["data"]
    assert "matrix" in matrix_data
    assert "SUPER_ADMIN" in matrix_data["matrix"]
    assert "CM_OFFICE" in matrix_data["matrix"]

    # Update role permissions
    update_matrix_res = client.post("/api/v1/security-admin/permissions/matrix/update", json={
        "role_id": "ROLE-010",  # ANALYST
        "granted_permissions": ["dashboard:view", "reports:view", "reports:export", "economic:view", "economic:export"]
    })
    assert update_matrix_res.status_code == 200
    assert update_matrix_res.json()["data"]["permission_count"] == 5


def test_access_request_workflow():
    """Verify access request submission and approval lifecycle."""
    # Submit request
    submit_res = client.post("/api/v1/security-admin/access-requests", json={
        "request_type": "TEMPORARY_PERMISSION",
        "requested_role_id": "ROLE-010",
        "reason": "Special monsoon flood audit across Kosi basin districts.",
        "duration_days": 15
    })
    assert submit_res.status_code == 201
    req = submit_res.json()["data"]
    req_id = req["request_id"]
    assert req["status"] == "PENDING"

    # Review & Approve
    review_res = client.post(f"/api/v1/security-admin/access-requests/{req_id}/review", json={
        "decision": "APPROVED",
        "review_notes": "Approved for Kosi flood audit mission.",
        "reviewer_name": "Dr. S. Siddhartha, IAS"
    })
    assert review_res.status_code == 200
    assert review_res.json()["data"]["status"] == "APPROVED"


def test_audit_logs_and_csv_export():
    """Verify centralized immutable audit logging and CSV export."""
    logs_res = client.get("/api/v1/security-admin/audit-logs")
    assert logs_res.status_code == 200
    data = logs_res.json()["data"]
    assert data["total"] >= 5
    assert len(data["items"]) >= 5

    # Filter by module
    filtered_res = client.get("/api/v1/security-admin/audit-logs?module=SECURITY_ADMIN")
    assert filtered_res.status_code == 200

    # CSV Export
    csv_res = client.get("/api/v1/security-admin/audit-logs/export")
    assert csv_res.status_code == 200
    assert "LOG_ID" in csv_res.text
    assert "TIMESTAMP" in csv_res.text


def test_session_management_and_revocation():
    """Verify active session tracking and revocation."""
    sess_res = client.get("/api/v1/security-admin/sessions")
    assert sess_res.status_code == 200
    sessions = sess_res.json()["data"]["items"]
    assert len(sessions) >= 4

    # Revoke a session
    target_sess = sessions[0]["session_id"]
    revoke_res = client.post(f"/api/v1/security-admin/sessions/{target_sess}/revoke")
    assert revoke_res.status_code == 200
    assert "successfully revoked" in revoke_res.json()["message"]


def test_security_alerts_review():
    """Verify automated security incident alerts and investigation review."""
    alerts_res = client.get("/api/v1/security-admin/alerts")
    assert alerts_res.status_code == 200
    alerts = alerts_res.json()["data"]["items"]
    assert len(alerts) >= 3

    # Review alert
    alert_id = alerts[0]["alert_id"]
    review_res = client.post(f"/api/v1/security-admin/alerts/{alert_id}/review", json={
        "new_status": "RESOLVED",
        "investigation_notes": "Identity re-verified via physical biometric token. Alert closed.",
        "resolved_by": "S.K. Verma, ITS"
    })
    assert review_res.status_code == 200
    assert review_res.json()["data"]["alert_status"] == "RESOLVED"


def test_data_classification_and_masking():
    """Verify data classification rules and field masking updates."""
    cls_res = client.get("/api/v1/security-admin/data-classification")
    assert cls_res.status_code == 200
    items = cls_res.json()["data"]
    assert len(items) >= 4

    cls_id = items[0]["classification_id"]
    update_res = client.put(f"/api/v1/security-admin/data-classification/{cls_id}", json={
        "classification_level": "RESTRICTED",
        "export_restricted": True
    })
    assert update_res.status_code == 200
    assert update_res.json()["data"]["classification_level"] == "RESTRICTED"


def test_system_settings_batch_update():
    """Verify administrative settings query and batch updates."""
    settings_res = client.get("/api/v1/security-admin/settings")
    assert settings_res.status_code == 200
    assert len(settings_res.json()["data"]) >= 6

    # Update settings
    batch_res = client.post("/api/v1/security-admin/settings/batch", json={
        "settings": {
            "security.session_timeout_minutes": 25,
            "security.max_failed_logins": 4
        },
        "category": "SECURITY",
        "updated_by": "Chief Security Officer"
    })
    assert batch_res.status_code == 200
    updated = batch_res.json()["data"]
    assert len(updated) == 2


def test_scope_and_permission_enforcement_helpers():
    """Verify backend scope and permission checking utilities."""
    # USR-001 (CM_OFFICE) should have cm_directives:approve
    assert security_admin_service.check_user_permission("USR-001", "cm_directives:approve") is True

    # USR-008 (DEPT_OFFICER, finance) should NOT have cm_directives:approve
    assert security_admin_service.check_user_permission("USR-008", "cm_directives:approve") is False

    # USR-003 has DISTRICT scope for DIST-PATNA
    assert security_admin_service.check_territorial_scope("USR-003", target_district_id="DIST-PATNA") is True
    assert security_admin_service.check_territorial_scope("USR-003", target_district_id="DIST-GAYA") is False

    # USR-001 has STATEWIDE scope -> can access any district
    assert security_admin_service.check_territorial_scope("USR-001", target_district_id="DIST-GAYA") is True
