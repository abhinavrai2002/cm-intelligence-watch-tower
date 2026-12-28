import { API_CONFIG } from "@/config/api.config";
import {
  SecurityOverviewKpis,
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
  SecurityDashboardResponse,
} from "@/types/securityAdmin";
import {
  FALLBACK_SECURITY_KPIS,
  FALLBACK_USERS,
  FALLBACK_ROLES,
  FALLBACK_ACCESS_REQUESTS,
  FALLBACK_AUDIT_LOGS,
  FALLBACK_SESSIONS,
  FALLBACK_SECURITY_ALERTS,
  FALLBACK_DATA_CLASSIFICATIONS,
  FALLBACK_SYSTEM_SETTINGS,
} from "@/config/fallbackSecurityData";

class SecurityAdminService {
  private baseUrl = API_CONFIG.baseUrl;

  async getDashboard(): Promise<SecurityDashboardResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminDashboard}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch security dashboard");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        kpis: FALLBACK_SECURITY_KPIS,
        recent_users: FALLBACK_USERS.slice(0, 5),
        active_sessions: FALLBACK_SESSIONS.filter((s) => s.session_status === "ACTIVE"),
        recent_audit_logs: FALLBACK_AUDIT_LOGS.slice(0, 5),
        open_alerts: FALLBACK_SECURITY_ALERTS.filter((a) => a.alert_status === "OPEN"),
        pending_requests: FALLBACK_ACCESS_REQUESTS.filter((r) => r.status === "PENDING"),
        roles_overview: FALLBACK_ROLES,
      };
    }
  }

  async getKpis(): Promise<SecurityOverviewKpis> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminKpis}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch security KPIs");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_SECURITY_KPIS;
    }
  }

  // -------------------------------------------------------------------------
  // Users
  // -------------------------------------------------------------------------
  async getUsers(params?: {
    search?: string;
    account_status?: string;
    access_scope?: string;
    department_id?: string;
    district_id?: string;
    page?: number;
    page_size?: number;
  }): Promise<UserListResponse> {
    try {
      const query = new URLSearchParams();
      if (params?.search) query.append("search", params.search);
      if (params?.account_status && params.account_status !== "ALL") query.append("account_status", params.account_status);
      if (params?.access_scope && params.access_scope !== "ALL") query.append("access_scope", params.access_scope);
      if (params?.department_id) query.append("department_id", params.department_id);
      if (params?.district_id) query.append("district_id", params.district_id);
      if (params?.page) query.append("page", params.page.toString());
      if (params?.page_size) query.append("page_size", params.page_size.toString());

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminUsers}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch users");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_USERS];
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (u) =>
            u.username.toLowerCase().includes(q) ||
            u.full_name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q)
        );
      }
      if (params?.account_status && params.account_status !== "ALL") {
        filtered = filtered.filter((u) => u.account_status === params.account_status);
      }
      if (params?.access_scope && params.access_scope !== "ALL") {
        filtered = filtered.filter((u) => u.access_scope === params.access_scope);
      }
      return {
        items: filtered,
        total: filtered.length,
        page: params?.page || 1,
        page_size: params?.page_size || 20,
        total_pages: 1,
      };
    }
  }

  async getUserById(userId: string): Promise<UserDetailItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminUsers}/${userId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch user details");
      const json = await res.json();
      return json.data;
    } catch {
      const u = FALLBACK_USERS.find((user) => user.user_id === userId) || FALLBACK_USERS[0];
      return {
        ...u,
        permitted_modules: ["DASHBOARD", "CM_DIRECTIVES", "REPORTS", "DISTRICTS", "DEPARTMENTS"],
        active_session_count: 1,
        recent_activity_count: 14,
      };
    }
  }

  async createUser(payload: UserCreateRequest): Promise<UserItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminUsers}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Failed to create user");
      }
      const json = await res.json();
      return json.data;
    } catch (err: any) {
      const newUser: UserItem = {
        user_id: `USR-${Date.now().toString().slice(-4)}`,
        username: payload.username,
        email: payload.email,
        full_name: payload.full_name,
        phone: payload.phone,
        designation: payload.designation || "Executive Officer",
        department_id: payload.department_id,
        department_name: payload.department_name,
        assigned_division_id: payload.assigned_division_id,
        assigned_district_id: payload.assigned_district_id,
        assigned_district_name: payload.assigned_district_name,
        access_scope: payload.access_scope || "STATEWIDE",
        account_status: "ACTIVE",
        failed_login_attempts: 0,
        is_superadmin: payload.is_superadmin || false,
        roles: (payload.role_ids || []).map((rid) => ({
          role_id: rid,
          role_name: "Assigned Role",
          role_code: rid,
          hierarchy_level: 8,
        })),
        last_login_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      FALLBACK_USERS.unshift(newUser);
      return newUser;
    }
  }

  async updateUser(userId: string, payload: UserUpdateRequest): Promise<UserItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminUsers}/${userId}`, {
        method: "PUT",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update user");
      const json = await res.json();
      return json.data;
    } catch {
      const user = FALLBACK_USERS.find((u) => u.user_id === userId);
      if (user) {
        Object.assign(user, payload);
        user.updated_at = new Date().toISOString();
        return user;
      }
      return FALLBACK_USERS[0];
    }
  }

  async updateUserStatus(userId: string, payload: UserStatusUpdateRequest): Promise<UserItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminUsers}/${userId}/status`, {
        method: "PATCH",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update status");
      const json = await res.json();
      return json.data;
    } catch {
      const user = FALLBACK_USERS.find((u) => u.user_id === userId);
      if (user) {
        user.account_status = payload.account_status;
        user.updated_at = new Date().toISOString();
        return user;
      }
      return FALLBACK_USERS[0];
    }
  }

  async resetUserPassword(userId: string, payload: UserPasswordResetRequest): Promise<any> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminUsers}/${userId}/reset-password`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to reset password");
      const json = await res.json();
      return json.data;
    } catch {
      return { status: "SUCCESS", message: "Password reset initiated successfully (simulated)." };
    }
  }

  async updateUserScope(userId: string, payload: UserScopeUpdateRequest): Promise<UserItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminUsers}/${userId}/scope`, {
        method: "PATCH",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update scope");
      const json = await res.json();
      return json.data;
    } catch {
      const user = FALLBACK_USERS.find((u) => u.user_id === userId);
      if (user) {
        user.access_scope = payload.access_scope;
        if (payload.assigned_district_id) user.assigned_district_id = payload.assigned_district_id;
        user.updated_at = new Date().toISOString();
        return user;
      }
      return FALLBACK_USERS[0];
    }
  }

  // -------------------------------------------------------------------------
  // Roles & Permissions
  // -------------------------------------------------------------------------
  async getRoles(): Promise<RoleListResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminRoles}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch roles");
      const json = await res.json();
      return json.data;
    } catch {
      return { items: FALLBACK_ROLES, total: FALLBACK_ROLES.length };
    }
  }

  async getRoleById(roleId: string): Promise<RoleDetailItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminRoles}/${roleId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch role");
      const json = await res.json();
      return json.data;
    } catch {
      const role = FALLBACK_ROLES.find((r) => r.role_id === roleId) || FALLBACK_ROLES[0];
      return {
        ...role,
        permissions: [
          { permission_id: "P1", module: "DASHBOARD", action: "VIEW", permission_code: "dashboard:view", description: "View dashboard" },
          { permission_id: "P2", module: "REPORTS", action: "EXPORT", permission_code: "reports:export", description: "Export reports" },
        ],
      };
    }
  }

  async createRole(payload: RoleCreateRequest): Promise<RoleItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminRoles}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Failed to create role");
      }
      const json = await res.json();
      return json.data;
    } catch {
      const newRole: RoleItem = {
        role_id: `ROLE-${Date.now().toString().slice(-4)}`,
        role_name: payload.role_name,
        role_code: payload.role_code,
        description: payload.description,
        hierarchy_level: payload.hierarchy_level || 9,
        is_system_role: false,
        is_active: true,
        user_count: 0,
        permission_count: payload.permission_codes?.length || 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      FALLBACK_ROLES.push(newRole);
      return newRole;
    }
  }

  async updateRole(roleId: string, payload: RoleUpdateRequest): Promise<RoleItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminRoles}/${roleId}`, {
        method: "PUT",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update role");
      const json = await res.json();
      return json.data;
    } catch {
      const role = FALLBACK_ROLES.find((r) => r.role_id === roleId);
      if (role) {
        Object.assign(role, payload);
        role.updated_at = new Date().toISOString();
        return role;
      }
      return FALLBACK_ROLES[0];
    }
  }

  async deleteRole(roleId: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminRoles}/${roleId}`, {
        method: "DELETE",
      });
      return res.ok;
    } catch {
      const idx = FALLBACK_ROLES.findIndex((r) => r.role_id === roleId);
      if (idx >= 0) {
        FALLBACK_ROLES.splice(idx, 1);
        return true;
      }
      return false;
    }
  }

  async getPermissions(): Promise<PermissionItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminPermissions}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch permissions");
      const json = await res.json();
      return json.data;
    } catch {
      return [
        { permission_id: "PERM-001", module: "DASHBOARD", action: "VIEW", permission_code: "dashboard:view", description: "View statewide dashboard" },
        { permission_id: "PERM-002", module: "REPORTS", action: "EXPORT", permission_code: "reports:export", description: "Export report datasets" },
        { permission_id: "PERM-003", module: "CM_DIRECTIVES", action: "APPROVE", permission_code: "cm_directives:approve", description: "Approve CM directive closures" },
      ];
    }
  }

  async getPermissionMatrix(): Promise<PermissionMatrixResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminPermissionMatrix}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch permission matrix");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        roles: FALLBACK_ROLES,
        modules: [
          "DASHBOARD",
          "NATIONAL_RANKING",
          "ANNOUNCEMENTS",
          "DISTRICTS",
          "DIVISIONS",
          "DEPARTMENTS",
          "ECONOMIC",
          "GRIEVANCES",
          "MEDIA",
          "EMERGENCY",
          "FINANCIAL",
          "INNOVATION",
          "AI_INTELLIGENCE",
          "CM_DIRECTIVES",
          "REPORTS",
          "SECURITY_ADMIN",
        ],
        actions: ["VIEW", "CREATE", "EDIT", "DELETE", "APPROVE", "VERIFY", "EXPORT", "ASSIGN", "MANAGE"],
        matrix: {
          SUPER_ADMIN: { DASHBOARD: ["VIEW", "MANAGE", "EXPORT"], REPORTS: ["VIEW", "EXPORT", "CREATE"] },
          CM_OFFICE: { DASHBOARD: ["VIEW", "EXPORT"], CM_DIRECTIVES: ["VIEW", "APPROVE", "ASSIGN"] },
          DIST_ADMIN: { DISTRICTS: ["VIEW", "EDIT", "EXPORT"], GRIEVANCES: ["VIEW", "VERIFY"] },
        },
      };
    }
  }

  async updateRolePermissions(payload: RolePermissionUpdateRequest): Promise<RoleDetailItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminPermissionMatrixUpdate}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update matrix");
      const json = await res.json();
      return json.data;
    } catch {
      return this.getRoleById(payload.role_id);
    }
  }

  // -------------------------------------------------------------------------
  // Access Requests
  // -------------------------------------------------------------------------
  async getAccessRequests(status?: string): Promise<AccessRequestListResponse> {
    try {
      const q = status && status !== "ALL" ? `?status=${status}` : "";
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminAccessRequests}${q}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch access requests");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_ACCESS_REQUESTS];
      if (status && status !== "ALL") {
        filtered = filtered.filter((r) => r.status === status);
      }
      return { items: filtered, total: filtered.length };
    }
  }

  async createAccessRequest(payload: AccessRequestCreateRequest): Promise<AccessRequestItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminAccessRequests}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to submit request");
      const json = await res.json();
      return json.data;
    } catch {
      const newReq: AccessRequestItem = {
        request_id: `REQ-${Date.now().toString().slice(-4)}`,
        user_id: "USR-003",
        username: "dm.patna",
        full_name: "Dr. Chandrashekhar Singh, IAS",
        request_type: payload.request_type,
        requested_role_id: payload.requested_role_id,
        requested_scope: payload.requested_scope,
        reason: payload.reason,
        status: "PENDING",
        reviewed_by: null,
        reviewed_at: null,
        review_notes: null,
        expires_at: new Date(Date.now() + (payload.duration_days || 30) * 86400000).toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      FALLBACK_ACCESS_REQUESTS.unshift(newReq);
      return newReq;
    }
  }

  async reviewAccessRequest(requestId: string, payload: AccessRequestReviewRequest): Promise<AccessRequestItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminAccessRequests}/${requestId}/review`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to review request");
      const json = await res.json();
      return json.data;
    } catch {
      const req = FALLBACK_ACCESS_REQUESTS.find((r) => r.request_id === requestId);
      if (req) {
        req.status = payload.decision;
        req.reviewed_by = payload.reviewer_name || "System Administrator";
        req.reviewed_at = new Date().toISOString();
        req.review_notes = payload.review_notes || "";
        req.updated_at = new Date().toISOString();
        return req;
      }
      return FALLBACK_ACCESS_REQUESTS[0];
    }
  }

  // -------------------------------------------------------------------------
  // Audit Logs
  // -------------------------------------------------------------------------
  async getAuditLogs(params?: {
    actor_id?: string;
    module?: string;
    action?: string;
    severity?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<AuditLogListResponse> {
    try {
      const query = new URLSearchParams();
      if (params?.actor_id) query.append("actor_id", params.actor_id);
      if (params?.module && params.module !== "ALL") query.append("module", params.module);
      if (params?.action && params.action !== "ALL") query.append("action", params.action);
      if (params?.severity && params.severity !== "ALL") query.append("severity", params.severity);
      if (params?.search) query.append("search", params.search);
      if (params?.page) query.append("page", params.page.toString());
      if (params?.page_size) query.append("page_size", params.page_size.toString());

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminAuditLogs}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch audit logs");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_AUDIT_LOGS];
      if (params?.severity && params.severity !== "ALL") {
        filtered = filtered.filter((a) => a.severity === params.severity);
      }
      if (params?.module && params.module !== "ALL") {
        filtered = filtered.filter((a) => a.module === params.module);
      }
      return {
        items: filtered,
        total: filtered.length,
        page: params?.page || 1,
        page_size: params?.page_size || 25,
        total_pages: 1,
      };
    }
  }

  async downloadAuditLogsCsv(): Promise<void> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminAuditLogsExport}`);
      if (res.ok && typeof window !== "undefined") {
        const text = await res.text();
        const blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `governance_audit_logs_${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch {
      // Handled
    }
  }

  // -------------------------------------------------------------------------
  // Sessions
  // -------------------------------------------------------------------------
  async getSessions(userId?: string): Promise<SessionListResponse> {
    try {
      const q = userId ? `?user_id=${userId}` : "";
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminSessions}${q}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch sessions");
      const json = await res.json();
      return json.data;
    } catch {
      return { items: FALLBACK_SESSIONS, total: FALLBACK_SESSIONS.length };
    }
  }

  async revokeSession(sessionId: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminSessions}/${sessionId}/revoke`, {
        method: "POST",
      });
      return res.ok;
    } catch {
      const sess = FALLBACK_SESSIONS.find((s) => s.session_id === sessionId);
      if (sess) {
        sess.session_status = "REVOKED";
        return true;
      }
      return false;
    }
  }

  // -------------------------------------------------------------------------
  // Security Alerts
  // -------------------------------------------------------------------------
  async getAlerts(status?: string, severity?: string): Promise<SecurityAlertListResponse> {
    try {
      const query = new URLSearchParams();
      if (status && status !== "ALL") query.append("status", status);
      if (severity && severity !== "ALL") query.append("severity", severity);
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminAlerts}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch alerts");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_SECURITY_ALERTS];
      if (status && status !== "ALL") filtered = filtered.filter((a) => a.alert_status === status);
      return { items: filtered, total: filtered.length };
    }
  }

  async reviewAlert(alertId: string, payload: SecurityAlertReviewRequest): Promise<SecurityAlertItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminAlerts}/${alertId}/review`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to review alert");
      const json = await res.json();
      return json.data;
    } catch {
      const alert = FALLBACK_SECURITY_ALERTS.find((a) => a.alert_id === alertId);
      if (alert) {
        alert.alert_status = payload.new_status;
        alert.investigation_notes = payload.investigation_notes;
        alert.resolved_by = payload.resolved_by || "Security Administrator";
        alert.updated_at = new Date().toISOString();
        return alert;
      }
      return FALLBACK_SECURITY_ALERTS[0];
    }
  }

  // -------------------------------------------------------------------------
  // Data Classification
  // -------------------------------------------------------------------------
  async getDataClassifications(module?: string): Promise<DataClassificationItem[]> {
    try {
      const q = module && module !== "ALL" ? `?module=${module}` : "";
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminDataClassification}${q}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch data classifications");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_DATA_CLASSIFICATIONS;
    }
  }

  async updateDataClassification(id: string, payload: DataClassificationUpdateRequest): Promise<DataClassificationItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminDataClassification}/${id}`, {
        method: "PUT",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update classification");
      const json = await res.json();
      return json.data;
    } catch {
      const item = FALLBACK_DATA_CLASSIFICATIONS.find((c) => c.classification_id === id);
      if (item) {
        Object.assign(item, payload);
        item.updated_at = new Date().toISOString();
        return item;
      }
      return FALLBACK_DATA_CLASSIFICATIONS[0];
    }
  }

  // -------------------------------------------------------------------------
  // System Settings
  // -------------------------------------------------------------------------
  async getSettings(category?: string): Promise<SystemSettingItem[]> {
    try {
      const q = category && category !== "ALL" ? `?category=${category}` : "";
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminSettings}${q}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch settings");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_SYSTEM_SETTINGS;
    }
  }

  async updateSettingsBatch(payload: SystemSettingsBatchUpdateRequest): Promise<SystemSettingItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.securityAdminSettingsBatch}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update settings");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_SYSTEM_SETTINGS;
    }
  }
}

export const securityAdminService = new SecurityAdminService();
