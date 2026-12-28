"""Phase 16: Security & Administration Service Layer.

CM Intelligence Watchtower — Shreesarv Governance Intelligence Platform.
Implements:
- SecurityAdminService with user lifecycle, role management, permission matrix
- Scope enforcement (Statewide, Division, District, Department)
- Access request workflows, session revocation, audit logging, and security alerting
"""

from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any, Optional
import copy
import uuid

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
from app.repositories.security_admin_data import (
    DEFAULT_ROLES,
    PERMISSIONS_REGISTRY,
    ROLE_PERMISSIONS_MAP,
    INITIAL_USERS,
    INITIAL_SESSIONS,
    INITIAL_ACCESS_REQUESTS,
    INITIAL_AUDIT_LOGS,
    INITIAL_SECURITY_ALERTS,
    INITIAL_DATA_CLASSIFICATIONS,
    INITIAL_SYSTEM_SETTINGS,
    MODULES_LIST,
    ACTIONS_LIST,
)


class SecurityAdminService:
    """Core Security and Administration business logic service."""

    def __init__(self):
        # In-memory working copies
        self.roles = copy.deepcopy(DEFAULT_ROLES)
        self.permissions = copy.deepcopy(PERMISSIONS_REGISTRY)
        self.role_permissions = copy.deepcopy(ROLE_PERMISSIONS_MAP)
        self.users = copy.deepcopy(INITIAL_USERS)
        self.sessions = copy.deepcopy(INITIAL_SESSIONS)
        self.access_requests = copy.deepcopy(INITIAL_ACCESS_REQUESTS)
        self.audit_logs = copy.deepcopy(INITIAL_AUDIT_LOGS)
        self.security_alerts = copy.deepcopy(INITIAL_SECURITY_ALERTS)
        self.data_classifications = copy.deepcopy(INITIAL_DATA_CLASSIFICATIONS)
        self.system_settings = copy.deepcopy(INITIAL_SYSTEM_SETTINGS)

    # -----------------------------------------------------------------------
    # Dashboard & KPIs
    # -----------------------------------------------------------------------
    def get_kpis(self) -> SecurityOverviewKpis:
        total_u = len(self.users)
        active_u = len([u for u in self.users if u.get("account_status") == "ACTIVE"])
        inactive_u = len([u for u in self.users if u.get("account_status") == "INACTIVE"])
        locked_u = len([u for u in self.users if u.get("account_status") == "LOCKED"])
        active_r = len([r for r in self.roles if r.get("is_active", True)])
        active_sess = len([s for s in self.sessions if s.get("session_status") == "ACTIVE"])
        open_alts = len([a for a in self.security_alerts if a.get("alert_status") in ["OPEN", "INVESTIGATING"]])
        pending_reqs = len([r for r in self.access_requests if r.get("status") == "PENDING"])

        last_entry = self.audit_logs[0]["timestamp"] if self.audit_logs else None

        return SecurityOverviewKpis(
            total_users=total_u,
            active_users=active_u,
            inactive_users=inactive_u,
            locked_accounts=locked_u,
            active_roles=active_r,
            total_permissions=len(self.permissions),
            active_sessions=active_sess,
            failed_logins_24h=7,
            open_security_alerts=open_alts,
            pending_access_requests=pending_reqs,
            system_security_score=98.4,
            compliance_posture="COMPLIANT_SECURE",
            last_audit_entry=last_entry,
            is_demo_data=True,
        )

    def get_dashboard(self) -> SecurityDashboardResponse:
        kpis = self.get_kpis()
        recent_u = [UserItem(**u) for u in self.users[:5]]
        active_sess = [UserSessionItem(**s) for s in self.sessions if s.get("session_status") == "ACTIVE"]
        recent_audits = [AuditLogItem(**a) for a in self.audit_logs[:5]]
        open_alts = [SecurityAlertItem(**a) for a in self.security_alerts if a.get("alert_status") in ["OPEN", "INVESTIGATING"]]
        pending_reqs = [AccessRequestItem(**r) for r in self.access_requests if r.get("status") == "PENDING"]
        roles_ov = [RoleItem(**r) for r in self.roles]

        return SecurityDashboardResponse(
            kpis=kpis,
            recent_users=recent_u,
            active_sessions=active_sess,
            recent_audit_logs=recent_audits,
            open_alerts=open_alts,
            pending_requests=pending_reqs,
            roles_overview=roles_ov,
        )

    # -----------------------------------------------------------------------
    # User Management
    # -----------------------------------------------------------------------
    def get_users(
        self,
        search: Optional[str] = None,
        account_status: Optional[str] = None,
        access_scope: Optional[str] = None,
        department_id: Optional[str] = None,
        district_id: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> UserListResponse:
        filtered = self.users.copy()

        if search:
            q = search.lower()
            filtered = [
                u for u in filtered
                if q in u.get("username", "").lower()
                or q in u.get("full_name", "").lower()
                or q in u.get("email", "").lower()
                or q in u.get("designation", "").lower()
            ]

        if account_status and account_status != "ALL":
            filtered = [u for u in filtered if u.get("account_status") == account_status]

        if access_scope and access_scope != "ALL":
            filtered = [u for u in filtered if u.get("access_scope") == access_scope]

        if department_id:
            filtered = [u for u in filtered if u.get("department_id") == department_id]

        if district_id:
            filtered = [u for u in filtered if u.get("assigned_district_id") == district_id]

        total = len(filtered)
        start = (page - 1) * page_size
        end = start + page_size
        paged = filtered[start:end]
        total_pages = max(1, (total + page_size - 1) // page_size)

        return UserListResponse(
            items=[UserItem(**u) for u in paged],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_user_by_id(self, user_id: str) -> Optional[UserDetailItem]:
        user = next((u for u in self.users if u.get("user_id") == user_id), None)
        if not user:
            return None

        # calculate permitted modules based on roles
        permitted_mods = set()
        for r in user.get("roles", []):
            rcode = r.get("role_code")
            p_codes = self.role_permissions.get(rcode, [])
            for code in p_codes:
                mod = code.split(":")[0].upper()
                permitted_mods.add(mod)

        active_sess = len([s for s in self.sessions if s.get("user_id") == user_id and s.get("session_status") == "ACTIVE"])
        recent_acts = len([a for a in self.audit_logs if a.get("actor_id") == user_id])

        return UserDetailItem(
            **user,
            permitted_modules=sorted(list(permitted_mods)),
            active_session_count=active_sess,
            recent_activity_count=recent_acts,
        )

    def create_user(self, payload: UserCreateRequest, creator: str = "System Administrator") -> UserItem:
        # Check uniqueness
        if any(u["username"] == payload.username for u in self.users):
            raise ValueError(f"Username '{payload.username}' is already registered.")
        if any(u["email"] == payload.email for u in self.users):
            raise ValueError(f"Email '{payload.email}' is already registered.")

        new_id = f"USR-{len(self.users) + 1:03d}"
        now = datetime.now(timezone.utc).isoformat() + "Z"

        # Resolve roles
        matched_roles = []
        for rid in payload.role_ids:
            r = next((role for role in self.roles if role["role_id"] == rid or role["role_code"] == rid), None)
            if r:
                matched_roles.append({
                    "role_id": r["role_id"],
                    "role_name": r["role_name"],
                    "role_code": r["role_code"],
                    "hierarchy_level": r["hierarchy_level"],
                })

        new_user = {
            "user_id": new_id,
            "username": payload.username,
            "email": payload.email,
            "full_name": payload.full_name,
            "phone": payload.phone,
            "designation": payload.designation,
            "department_id": payload.department_id,
            "department_name": payload.department_name,
            "assigned_division_id": payload.assigned_division_id,
            "assigned_district_id": payload.assigned_district_id,
            "assigned_district_name": payload.assigned_district_name,
            "access_scope": payload.access_scope,
            "account_status": "ACTIVE",
            "failed_login_attempts": 0,
            "is_superadmin": payload.is_superadmin,
            "roles": matched_roles,
            "last_login_at": None,
            "created_at": now,
            "updated_at": now,
        }

        self.users.insert(0, new_user)

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=creator,
            actor_role="SUPER_ADMIN",
            action="USER_CREATE",
            module="SECURITY_ADMIN",
            target_id=new_id,
            target_type="UserAccount",
            severity="MEDIUM",
            action_result="SUCCESS",
            metadata={"username": payload.username, "roles": [r["role_code"] for r in matched_roles]},
        )

        return UserItem(**new_user)

    def update_user(self, user_id: str, payload: UserUpdateRequest, updater: str = "System Administrator") -> Optional[UserItem]:
        user = next((u for u in self.users if u.get("user_id") == user_id), None)
        if not user:
            return None

        now = datetime.now(timezone.utc).isoformat() + "Z"

        if payload.full_name is not None:
            user["full_name"] = payload.full_name
        if payload.phone is not None:
            user["phone"] = payload.phone
        if payload.designation is not None:
            user["designation"] = payload.designation
        if payload.department_id is not None:
            user["department_id"] = payload.department_id
        if payload.department_name is not None:
            user["department_name"] = payload.department_name
        if payload.assigned_division_id is not None:
            user["assigned_division_id"] = payload.assigned_division_id
        if payload.assigned_district_id is not None:
            user["assigned_district_id"] = payload.assigned_district_id
        if payload.assigned_district_name is not None:
            user["assigned_district_name"] = payload.assigned_district_name
        if payload.access_scope is not None:
            user["access_scope"] = payload.access_scope

        if payload.role_ids is not None:
            matched_roles = []
            for rid in payload.role_ids:
                r = next((role for role in self.roles if role["role_id"] == rid or role["role_code"] == rid), None)
                if r:
                    matched_roles.append({
                        "role_id": r["role_id"],
                        "role_name": r["role_name"],
                        "role_code": r["role_code"],
                        "hierarchy_level": r["hierarchy_level"],
                    })
            user["roles"] = matched_roles

        user["updated_at"] = now

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=updater,
            actor_role="SUPER_ADMIN",
            action="USER_UPDATE",
            module="SECURITY_ADMIN",
            target_id=user_id,
            target_type="UserAccount",
            severity="LOW",
            action_result="SUCCESS",
            metadata={"updated_fields": list(payload.model_dump(exclude_unset=True).keys())},
        )

        return UserItem(**user)

    def update_user_status(self, user_id: str, payload: UserStatusUpdateRequest, updater: str = "System Administrator") -> Optional[UserItem]:
        user = next((u for u in self.users if u.get("user_id") == user_id), None)
        if not user:
            return None

        old_status = user["account_status"]
        user["account_status"] = payload.account_status
        user["updated_at"] = datetime.now(timezone.utc).isoformat() + "Z"

        if payload.account_status == "ACTIVE":
            user["failed_login_attempts"] = 0

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=updater,
            actor_role="SUPER_ADMIN",
            action="USER_STATUS_CHANGE",
            module="SECURITY_ADMIN",
            target_id=user_id,
            target_type="UserAccount",
            severity="MEDIUM" if payload.account_status in ["LOCKED", "SUSPENDED"] else "LOW",
            action_result="SUCCESS",
            metadata={"old_status": old_status, "new_status": payload.account_status, "reason": payload.reason},
        )

        return UserItem(**user)

    def reset_user_password(self, user_id: str, payload: UserPasswordResetRequest, updater: str = "System Administrator") -> Dict[str, Any]:
        user = next((u for u in self.users if u.get("user_id") == user_id), None)
        if not user:
            raise ValueError(f"User with ID '{user_id}' not found.")

        user["failed_login_attempts"] = 0
        if user["account_status"] == "LOCKED":
            user["account_status"] = "ACTIVE"
        user["updated_at"] = datetime.now(timezone.utc).isoformat() + "Z"

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=updater,
            actor_role="SUPER_ADMIN",
            action="PASSWORD_RESET",
            module="SECURITY_ADMIN",
            target_id=user_id,
            target_type="UserAccount",
            severity="HIGH",
            action_result="SUCCESS",
            metadata={"user": user["username"], "require_change": payload.require_change_on_login},
        )

        return {
            "status": "SUCCESS",
            "message": f"Password reset instructions and temporary credential generated for {user['username']}.",
            "user_id": user_id,
            "temporary_password_sent": payload.notify_user,
        }

    def update_user_scope(self, user_id: str, payload: UserScopeUpdateRequest, updater: str = "System Administrator") -> Optional[UserItem]:
        user = next((u for u in self.users if u.get("user_id") == user_id), None)
        if not user:
            return None

        user["access_scope"] = payload.access_scope
        if payload.assigned_division_id is not None:
            user["assigned_division_id"] = payload.assigned_division_id
        if payload.assigned_district_id is not None:
            user["assigned_district_id"] = payload.assigned_district_id
        if payload.department_id is not None:
            user["department_id"] = payload.department_id
        user["updated_at"] = datetime.now(timezone.utc).isoformat() + "Z"

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=updater,
            actor_role="SUPER_ADMIN",
            action="SCOPE_UPDATE",
            module="SECURITY_ADMIN",
            target_id=user_id,
            target_type="UserAccount",
            severity="MEDIUM",
            action_result="SUCCESS",
            metadata={"scope": payload.access_scope, "district": payload.assigned_district_id, "department": payload.department_id},
        )

        return UserItem(**user)

    # -----------------------------------------------------------------------
    # Role & Permission Management
    # -----------------------------------------------------------------------
    def get_roles(self) -> RoleListResponse:
        items = []
        for r in self.roles:
            rcode = r["role_code"]
            u_count = len([u for u in self.users if any(ur["role_code"] == rcode for ur in u.get("roles", []))])
            p_count = len(self.role_permissions.get(rcode, []))
            items.append(RoleItem(**r, user_count=u_count, permission_count=p_count))
        return RoleListResponse(items=items, total=len(items))

    def get_role_by_id(self, role_id: str) -> Optional[RoleDetailItem]:
        role = next((r for r in self.roles if r["role_id"] == role_id or r["role_code"] == role_id), None)
        if not role:
            return None

        rcode = role["role_code"]
        u_count = len([u for u in self.users if any(ur["role_code"] == rcode for ur in u.get("roles", []))])
        p_codes = self.role_permissions.get(rcode, [])
        role_perms = [PermissionItem(**p) for p in self.permissions if p["permission_code"] in p_codes]

        return RoleDetailItem(
            **role,
            user_count=u_count,
            permission_count=len(role_perms),
            permissions=role_perms,
        )

    def create_role(self, payload: RoleCreateRequest, creator: str = "System Administrator") -> RoleItem:
        if any(r["role_code"] == payload.role_code for r in self.roles):
            raise ValueError(f"Role code '{payload.role_code}' already exists.")

        new_id = f"ROLE-{len(self.roles) + 1:03d}"
        now = datetime.now(timezone.utc).isoformat() + "Z"

        new_role = {
            "role_id": new_id,
            "role_name": payload.role_name,
            "role_code": payload.role_code,
            "description": payload.description,
            "hierarchy_level": payload.hierarchy_level,
            "is_system_role": False,
            "is_active": True,
            "created_at": now,
            "updated_at": now,
        }

        self.roles.append(new_role)
        self.role_permissions[payload.role_code] = payload.permission_codes

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=creator,
            actor_role="SUPER_ADMIN",
            action="ROLE_CREATE",
            module="SECURITY_ADMIN",
            target_id=new_id,
            target_type="Role",
            severity="MEDIUM",
            action_result="SUCCESS",
            metadata={"role_code": payload.role_code, "permission_count": len(payload.permission_codes)},
        )

        return RoleItem(**new_role, user_count=0, permission_count=len(payload.permission_codes))

    def update_role(self, role_id: str, payload: RoleUpdateRequest, updater: str = "System Administrator") -> Optional[RoleItem]:
        role = next((r for r in self.roles if r["role_id"] == role_id or r["role_code"] == role_id), None)
        if not role:
            return None

        now = datetime.now(timezone.utc).isoformat() + "Z"
        if payload.role_name is not None:
            role["role_name"] = payload.role_name
        if payload.description is not None:
            role["description"] = payload.description
        if payload.hierarchy_level is not None:
            role["hierarchy_level"] = payload.hierarchy_level
        if payload.is_active is not None:
            role["is_active"] = payload.is_active
        role["updated_at"] = now

        if payload.permission_codes is not None:
            self.role_permissions[role["role_code"]] = payload.permission_codes

        u_count = len([u for u in self.users if any(ur["role_code"] == role["role_code"] for ur in u.get("roles", []))])
        p_count = len(self.role_permissions.get(role["role_code"], []))

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=updater,
            actor_role="SUPER_ADMIN",
            action="ROLE_UPDATE",
            module="SECURITY_ADMIN",
            target_id=role_id,
            target_type="Role",
            severity="MEDIUM",
            action_result="SUCCESS",
            metadata={"role_code": role["role_code"]},
        )

        return RoleItem(**role, user_count=u_count, permission_count=p_count)

    def delete_role(self, role_id: str, actor: str = "System Administrator") -> bool:
        role = next((r for r in self.roles if r["role_id"] == role_id or r["role_code"] == role_id), None)
        if not role:
            return False
        if role.get("is_system_role", False):
            raise ValueError(f"System role '{role['role_name']}' is immutable and cannot be deleted.")

        self.roles = [r for r in self.roles if r["role_id"] != role_id and r["role_code"] != role_id]
        self.role_permissions.pop(role["role_code"], None)

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=actor,
            actor_role="SUPER_ADMIN",
            action="ROLE_DELETE",
            module="SECURITY_ADMIN",
            target_id=role_id,
            target_type="Role",
            severity="HIGH",
            action_result="SUCCESS",
            metadata={"role_name": role["role_name"]},
        )

        return True

    def get_permissions(self) -> List[PermissionItem]:
        return [PermissionItem(**p) for p in self.permissions]

    def get_permission_matrix(self) -> PermissionMatrixResponse:
        roles_list = [RoleItem(**r, user_count=0, permission_count=len(self.role_permissions.get(r["role_code"], []))) for r in self.roles]

        # matrix: role_code -> module -> actions
        matrix: Dict[str, Dict[str, List[str]]] = {}
        for r in self.roles:
            rcode = r["role_code"]
            p_codes = self.role_permissions.get(rcode, [])
            mod_map: Dict[str, List[str]] = {}
            for code in p_codes:
                parts = code.split(":")
                if len(parts) == 2:
                    m, a = parts[0].upper(), parts[1].upper()
                    if m not in mod_map:
                        mod_map[m] = []
                    mod_map[m].append(a)
            matrix[rcode] = mod_map

        return PermissionMatrixResponse(
            roles=roles_list,
            modules=MODULES_LIST,
            actions=ACTIONS_LIST,
            matrix=matrix,
        )

    def update_role_permissions(self, payload: RolePermissionUpdateRequest, updater: str = "System Administrator") -> RoleDetailItem:
        role = next((r for r in self.roles if r["role_id"] == payload.role_id or r["role_code"] == payload.role_id), None)
        if not role:
            raise ValueError(f"Role '{payload.role_id}' not found.")

        self.role_permissions[role["role_code"]] = payload.granted_permissions
        role["updated_at"] = datetime.now(timezone.utc).isoformat() + "Z"

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=updater,
            actor_role="SUPER_ADMIN",
            action="PERMISSION_MATRIX_UPDATE",
            module="SECURITY_ADMIN",
            target_id=role["role_id"],
            target_type="RolePermissions",
            severity="HIGH",
            action_result="SUCCESS",
            metadata={"role_code": role["role_code"], "new_permission_count": len(payload.granted_permissions)},
        )

        return self.get_role_by_id(role["role_id"])

    # -----------------------------------------------------------------------
    # Access Requests & Approval Workflow
    # -----------------------------------------------------------------------
    def get_access_requests(self, status: Optional[str] = None) -> AccessRequestListResponse:
        filtered = self.access_requests.copy()
        if status and status != "ALL":
            filtered = [r for r in filtered if r.get("status") == status]
        return AccessRequestListResponse(
            items=[AccessRequestItem(**r) for r in filtered],
            total=len(filtered),
        )

    def create_access_request(self, payload: AccessRequestCreateRequest, user_id: str = "USR-003") -> AccessRequestItem:
        user = next((u for u in self.users if u["user_id"] == user_id), self.users[0])
        new_id = f"REQ-2026-{len(self.access_requests) + 1:03d}"
        now = datetime.now(timezone.utc)
        exp = now + timedelta(days=payload.duration_days or 30)

        # resolve role name if applicable
        r_name = None
        if payload.requested_role_id:
            r = next((role for role in self.roles if role["role_id"] == payload.requested_role_id or role["role_code"] == payload.requested_role_id), None)
            if r:
                r_name = r["role_name"]

        req = {
            "request_id": new_id,
            "user_id": user["user_id"],
            "username": user["username"],
            "full_name": user["full_name"],
            "request_type": payload.request_type,
            "requested_role_id": payload.requested_role_id,
            "requested_role_name": r_name,
            "requested_scope": payload.requested_scope,
            "reason": payload.reason,
            "status": "PENDING",
            "reviewed_by": None,
            "reviewed_at": None,
            "review_notes": None,
            "expires_at": exp.isoformat() + "Z",
            "created_at": now.isoformat() + "Z",
            "updated_at": now.isoformat() + "Z",
        }

        self.access_requests.insert(0, req)

        self.record_audit_log(
            actor_id=user["user_id"],
            actor_name=user["full_name"],
            actor_role="OFFICER",
            action="ACCESS_REQUEST_SUBMIT",
            module="SECURITY_ADMIN",
            target_id=new_id,
            target_type="AccessRequest",
            severity="LOW",
            action_result="SUCCESS",
            metadata={"request_type": payload.request_type, "reason": payload.reason},
        )

        return AccessRequestItem(**req)

    def review_access_request(self, request_id: str, payload: AccessRequestReviewRequest) -> Optional[AccessRequestItem]:
        req = next((r for r in self.access_requests if r["request_id"] == request_id), None)
        if not req:
            return None

        now = datetime.now(timezone.utc).isoformat() + "Z"
        req["status"] = payload.decision
        req["reviewed_by"] = payload.reviewer_name or "System Administrator"
        req["reviewed_at"] = now
        req["review_notes"] = payload.review_notes
        req["updated_at"] = now

        # If approved, apply the scope/role dynamically to the user!
        if payload.decision == "APPROVED":
            user = next((u for u in self.users if u["user_id"] == req["user_id"]), None)
            if user:
                if req.get("requested_role_id"):
                    r = next((role for role in self.roles if role["role_id"] == req["requested_role_id"] or role["role_code"] == req["requested_role_id"]), None)
                    if r and not any(ur["role_code"] == r["role_code"] for ur in user.get("roles", [])):
                        user["roles"].append({
                            "role_id": r["role_id"],
                            "role_name": r["role_name"],
                            "role_code": r["role_code"],
                            "hierarchy_level": r["hierarchy_level"],
                        })
                if req.get("requested_scope"):
                    # extend user scope
                    scope = req["requested_scope"]
                    if "division_id" in scope:
                        user["assigned_division_id"] = scope["division_id"]
                    if "district_id" in scope:
                        user["assigned_district_id"] = scope["district_id"]

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=payload.reviewer_name or "System Administrator",
            actor_role="SUPER_ADMIN",
            action=f"ACCESS_REQUEST_{payload.decision}",
            module="SECURITY_ADMIN",
            target_id=request_id,
            target_type="AccessRequest",
            severity="MEDIUM",
            action_result="SUCCESS",
            metadata={"decision": payload.decision, "applicant": req["username"]},
        )

        return AccessRequestItem(**req)

    # -----------------------------------------------------------------------
    # Audit Logs
    # -----------------------------------------------------------------------
    def get_audit_logs(
        self,
        actor_id: Optional[str] = None,
        module: Optional[str] = None,
        action: Optional[str] = None,
        severity: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 25,
    ) -> AuditLogListResponse:
        filtered = self.audit_logs.copy()

        if actor_id:
            filtered = [a for a in filtered if a.get("actor_id") == actor_id]
        if module and module != "ALL":
            filtered = [a for a in filtered if a.get("module") == module]
        if action and action != "ALL":
            filtered = [a for a in filtered if a.get("action") == action]
        if severity and severity != "ALL":
            filtered = [a for a in filtered if a.get("severity") == severity]
        if search:
            q = search.lower()
            filtered = [
                a for a in filtered
                if q in a.get("actor_name", "").lower()
                or q in a.get("action", "").lower()
                or q in a.get("module", "").lower()
                or q in str(a.get("metadata_payload", "")).lower()
            ]

        total = len(filtered)
        start = (page - 1) * page_size
        end = start + page_size
        paged = filtered[start:end]
        total_pages = max(1, (total + page_size - 1) // page_size)

        return AuditLogListResponse(
            items=[AuditLogItem(**a) for a in paged],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def record_audit_log(
        self,
        actor_id: str,
        actor_name: str,
        actor_role: str,
        action: str,
        module: str,
        target_id: Optional[str] = None,
        target_type: Optional[str] = None,
        ip_address: Optional[str] = "10.15.1.10",
        severity: str = "INFO",
        action_result: str = "SUCCESS",
        metadata: Optional[Dict[str, Any]] = None,
    ) -> AuditLogItem:
        log_id = f"AUD-2026-{len(self.audit_logs) + 1001}"
        entry = {
            "log_id": log_id,
            "actor_id": actor_id,
            "actor_name": actor_name,
            "actor_role": actor_role,
            "action": action,
            "module": module,
            "target_id": target_id,
            "target_type": target_type,
            "ip_address": ip_address,
            "severity": severity,
            "action_result": action_result,
            "metadata_payload": metadata,
            "timestamp": datetime.now(timezone.utc).isoformat() + "Z",
        }
        self.audit_logs.insert(0, entry)
        return AuditLogItem(**entry)

    def export_audit_logs_csv(self) -> str:
        headers = ["LOG_ID", "TIMESTAMP", "ACTOR", "ROLE", "ACTION", "MODULE", "TARGET_ID", "SEVERITY", "RESULT"]
        rows = [
            [
                a["log_id"],
                a["timestamp"],
                f'"{a["actor_name"]}"',
                a["actor_role"],
                a["action"],
                a["module"],
                a.get("target_id") or "N/A",
                a["severity"],
                a["action_result"],
            ]
            for a in self.audit_logs
        ]
        return "\n".join([",".join(headers)] + [",".join(r) for r in rows])

    # -----------------------------------------------------------------------
    # Sessions & Revocation
    # -----------------------------------------------------------------------
    def get_active_sessions(self, user_id: Optional[str] = None) -> SessionListResponse:
        filtered = self.sessions.copy()
        if user_id:
            filtered = [s for s in filtered if s.get("user_id") == user_id]
        return SessionListResponse(
            items=[UserSessionItem(**s) for s in filtered],
            total=len(filtered),
        )

    def revoke_session(self, session_id: str, actor: str = "System Administrator") -> bool:
        sess = next((s for s in self.sessions if s["session_id"] == session_id), None)
        if not sess:
            return False

        sess["session_status"] = "REVOKED"

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=actor,
            actor_role="SUPER_ADMIN",
            action="SESSION_REVOCATION",
            module="SECURITY_ADMIN",
            target_id=session_id,
            target_type="UserSession",
            severity="MEDIUM",
            action_result="SUCCESS",
            metadata={"revoked_user": sess["username"], "ip": sess["ip_address"]},
        )

        return True

    def revoke_all_user_sessions(self, user_id: str, actor: str = "System Administrator") -> int:
        revoked_count = 0
        for s in self.sessions:
            if s.get("user_id") == user_id and s.get("session_status") == "ACTIVE":
                s["session_status"] = "REVOKED"
                revoked_count += 1

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=actor,
            actor_role="SUPER_ADMIN",
            action="ALL_SESSIONS_REVOKED",
            module="SECURITY_ADMIN",
            target_id=user_id,
            target_type="UserAccount",
            severity="HIGH",
            action_result="SUCCESS",
            metadata={"user_id": user_id, "revoked_count": revoked_count},
        )

        return revoked_count

    # -----------------------------------------------------------------------
    # Security Alerts
    # -----------------------------------------------------------------------
    def get_security_alerts(self, status: Optional[str] = None, severity: Optional[str] = None) -> SecurityAlertListResponse:
        filtered = self.security_alerts.copy()
        if status and status != "ALL":
            filtered = [a for a in filtered if a.get("alert_status") == status]
        if severity and severity != "ALL":
            filtered = [a for a in filtered if a.get("severity") == severity]
        return SecurityAlertListResponse(
            items=[SecurityAlertItem(**a) for a in filtered],
            total=len(filtered),
        )

    def review_security_alert(self, alert_id: str, payload: SecurityAlertReviewRequest) -> Optional[SecurityAlertItem]:
        alt = next((a for a in self.security_alerts if a["alert_id"] == alert_id), None)
        if not alt:
            return None

        now = datetime.now(timezone.utc).isoformat() + "Z"
        alt["alert_status"] = payload.new_status
        alt["investigation_notes"] = payload.investigation_notes
        alt["resolved_by"] = payload.resolved_by or "Security Administrator"
        if payload.new_status in ["RESOLVED", "DISMISSED"]:
            alt["resolved_at"] = now
        alt["updated_at"] = now

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=payload.resolved_by or "Security Administrator",
            actor_role="SUPER_ADMIN",
            action=f"SECURITY_ALERT_{payload.new_status}",
            module="SECURITY_ADMIN",
            target_id=alert_id,
            target_type="SecurityAlert",
            severity="MEDIUM",
            action_result="SUCCESS",
            metadata={"status": payload.new_status, "notes": payload.investigation_notes},
        )

        return SecurityAlertItem(**alt)

    # -----------------------------------------------------------------------
    # Data Classifications
    # -----------------------------------------------------------------------
    def get_data_classifications(self, module: Optional[str] = None) -> List[DataClassificationItem]:
        filtered = self.data_classifications.copy()
        if module and module != "ALL":
            filtered = [c for c in filtered if c.get("module") == module]
        return [DataClassificationItem(**c) for c in filtered]

    def update_data_classification(self, classification_id: str, payload: DataClassificationUpdateRequest, updater: str = "System Administrator") -> Optional[DataClassificationItem]:
        cls_item = next((c for c in self.data_classifications if c["classification_id"] == classification_id), None)
        if not cls_item:
            return None

        now = datetime.now(timezone.utc).isoformat() + "Z"
        if payload.classification_level is not None:
            cls_item["classification_level"] = payload.classification_level
        if payload.masking_rule is not None:
            cls_item["masking_rule"] = payload.masking_rule
        if payload.export_restricted is not None:
            cls_item["export_restricted"] = payload.export_restricted
        if payload.description is not None:
            cls_item["description"] = payload.description
        cls_item["updated_by"] = updater
        cls_item["updated_at"] = now

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=updater,
            actor_role="SUPER_ADMIN",
            action="DATA_CLASSIFICATION_UPDATE",
            module="SECURITY_ADMIN",
            target_id=classification_id,
            target_type="DataClassification",
            severity="MEDIUM",
            action_result="SUCCESS",
            metadata={"target": cls_item["field_or_record_identifier"], "level": cls_item["classification_level"]},
        )

        return DataClassificationItem(**cls_item)

    # -----------------------------------------------------------------------
    # System Settings
    # -----------------------------------------------------------------------
    def get_system_settings(self, category: Optional[str] = None) -> List[SystemSettingItem]:
        filtered = self.system_settings.copy()
        if category and category != "ALL":
            filtered = [s for s in filtered if s.get("category") == category]
        return [SystemSettingItem(**s) for s in filtered]

    def update_system_settings_batch(self, payload: SystemSettingsBatchUpdateRequest) -> List[SystemSettingItem]:
        now = datetime.now(timezone.utc).isoformat() + "Z"
        updated = []

        for key, val in payload.settings.items():
            s = next((item for item in self.system_settings if item["setting_key"] == key), None)
            if s:
                s["setting_value"] = val
                s["updated_by"] = payload.updated_by or "Super Administrator"
                s["updated_at"] = now
                updated.append(SystemSettingItem(**s))
            else:
                new_setting = {
                    "setting_id": f"SET-{len(self.system_settings) + 1:03d}",
                    "category": payload.category or "GENERAL",
                    "setting_key": key,
                    "setting_value": val,
                    "description": "Custom administrative parameter",
                    "is_sensitive": False,
                    "updated_by": payload.updated_by or "Super Administrator",
                    "updated_at": now,
                }
                self.system_settings.append(new_setting)
                updated.append(SystemSettingItem(**new_setting))

        self.record_audit_log(
            actor_id="USR-002",
            actor_name=payload.updated_by or "Super Administrator",
            actor_role="SUPER_ADMIN",
            action="SETTINGS_BATCH_UPDATE",
            module="SECURITY_ADMIN",
            target_id="SYSTEM_CONFIG",
            target_type="SystemSettings",
            severity="MEDIUM",
            action_result="SUCCESS",
            metadata={"keys_updated": list(payload.settings.keys())},
        )

        return updated

    # -----------------------------------------------------------------------
    # Scope Enforcement & Authorization Helpers
    # -----------------------------------------------------------------------
    def check_user_permission(self, user_id: str, permission_code: str) -> bool:
        user = next((u for u in self.users if u["user_id"] == user_id), None)
        if not user or user.get("account_status") != "ACTIVE":
            return False
        if user.get("is_superadmin", False):
            return True

        for r in user.get("roles", []):
            rcode = r.get("role_code")
            perms = self.role_permissions.get(rcode, [])
            if permission_code in perms:
                return True
        return False

    def check_territorial_scope(
        self,
        user_id: str,
        target_district_id: Optional[str] = None,
        target_division_id: Optional[str] = None,
        target_department_id: Optional[str] = None,
    ) -> bool:
        user = next((u for u in self.users if u["user_id"] == user_id), None)
        if not user or user.get("account_status") != "ACTIVE":
            return False
        if user.get("is_superadmin", False) or user.get("access_scope") == "STATEWIDE":
            return True

        scope = user.get("access_scope")
        if scope == "DISTRICT":
            return user.get("assigned_district_id") == target_district_id
        elif scope == "DIVISION":
            return user.get("assigned_division_id") == target_division_id
        elif scope == "DEPARTMENT":
            return user.get("department_id") == target_department_id
        return True


# Singleton instance
security_admin_service = SecurityAdminService()
