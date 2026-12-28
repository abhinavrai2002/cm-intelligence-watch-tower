"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  Users,
  KeyRound,
  Layers,
  Clock,
  FileText,
  Radio,
  ShieldAlert,
  Lock,
  Settings,
  Plus,
  RefreshCw,
  CheckCircle,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  SecurityOverviewKpis,
  UserItem,
  RoleItem,
  PermissionMatrixResponse,
  AccessRequestItem,
  AuditLogItem,
  UserSessionItem,
  SecurityAlertItem,
  DataClassificationItem,
  SystemSettingItem,
} from "@/types/securityAdmin";
import { securityAdminService } from "@/services/securityAdminService";
import { SecurityDashboardKpis } from "@/components/security/SecurityDashboardKpis";
import { UserManagementTable } from "@/components/security/UserManagementTable";
import { UserCreateEditModal } from "@/components/security/UserCreateEditModal";
import { RoleManagementPanel } from "@/components/security/RoleManagementPanel";
import { PermissionMatrixTable } from "@/components/security/PermissionMatrixTable";
import { AccessRequestsPanel } from "@/components/security/AccessRequestsPanel";
import { AuditLogsTable } from "@/components/security/AuditLogsTable";
import { SessionManagementPanel } from "@/components/security/SessionManagementPanel";
import { SecurityMonitoringAlertsPanel } from "@/components/security/SecurityMonitoringAlertsPanel";
import { DataClassificationPanel } from "@/components/security/DataClassificationPanel";
import { SystemSettingsPanel } from "@/components/security/SystemSettingsPanel";

export default function SecurityAdminPage() {
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "users"
    | "roles"
    | "permissions"
    | "access_requests"
    | "audit_logs"
    | "sessions"
    | "alerts"
    | "data_classification"
    | "settings"
  >("overview");

  const [isLoading, setIsLoading] = useState(true);
  const [kpis, setKpis] = useState<SecurityOverviewKpis>({
    total_users: 48,
    active_users: 42,
    inactive_users: 4,
    locked_accounts: 2,
    active_roles: 12,
    total_permissions: 144,
    active_sessions: 18,
    failed_logins_24h: 7,
    open_security_alerts: 3,
    pending_access_requests: 4,
    system_security_score: 98.4,
    compliance_posture: "COMPLIANT_SECURE",
    last_audit_entry: "2026-12-11T08:55:00Z",
    is_demo_data: true,
  });

  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissionMatrix, setPermissionMatrix] = useState<PermissionMatrixResponse>({
    roles: [],
    modules: [],
    actions: [],
    matrix: {},
  });
  const [accessRequests, setAccessRequests] = useState<AccessRequestItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [sessions, setSessions] = useState<UserSessionItem[]>([]);
  const [alerts, setAlerts] = useState<SecurityAlertItem[]>([]);
  const [classifications, setClassifications] = useState<DataClassificationItem[]>([]);
  const [settings, setSettings] = useState<SystemSettingItem[]>([]);

  // Modals state
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState<UserItem | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        dash,
        userRes,
        rolesRes,
        matrixRes,
        reqsRes,
        logsRes,
        sessRes,
        altsRes,
        clsRes,
        settRes,
      ] = await Promise.all([
        securityAdminService.getDashboard(),
        securityAdminService.getUsers(),
        securityAdminService.getRoles(),
        securityAdminService.getPermissionMatrix(),
        securityAdminService.getAccessRequests(),
        securityAdminService.getAuditLogs(),
        securityAdminService.getSessions(),
        securityAdminService.getAlerts(),
        securityAdminService.getDataClassifications(),
        securityAdminService.getSettings(),
      ]);

      if (dash?.kpis) setKpis(dash.kpis);
      if (userRes?.items) setUsers(userRes.items);
      if (rolesRes?.items) setRoles(rolesRes.items);
      if (matrixRes) setPermissionMatrix(matrixRes);
      if (reqsRes?.items) setAccessRequests(reqsRes.items);
      if (logsRes?.items) setAuditLogs(logsRes.items);
      if (sessRes?.items) setSessions(sessRes.items);
      if (altsRes?.items) setAlerts(altsRes.items);
      if (clsRes) setClassifications(clsRes);
      if (settRes) setSettings(settRes);
    } catch {
      // Fallback handled in service
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // User Actions
  const handleSaveUser = async (payload: any, isEdit: boolean) => {
    if (isEdit && selectedUserForEdit) {
      await securityAdminService.updateUser(selectedUserForEdit.user_id, payload);
      showToast(`User ${selectedUserForEdit.username} updated.`);
    } else {
      await securityAdminService.createUser(payload);
      showToast(`User ${payload.username} onboarded successfully.`);
    }
    await loadData();
  };

  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "LOCKED" ? "ACTIVE" : "LOCKED";
    await securityAdminService.updateUserStatus(userId, { account_status: nextStatus });
    showToast(`User status updated to ${nextStatus}.`);
    await loadData();
  };

  const handleResetPassword = async (user: UserItem) => {
    await securityAdminService.resetUserPassword(user.user_id, {
      require_change_on_login: true,
      notify_user: true,
    });
    showToast(`Password reset link generated for ${user.username}.`);
    await loadData();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 p-3.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-2xl flex items-center gap-2.5 animate-in slide-in-from-bottom-3 border border-slate-700">
          <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <PageHeader
        title="Security & Platform Administration"
        description="User directory, territorial scope controls, role-based authorization matrix, access request workflows, and CERT-In compliant audit telemetry."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "System Administration" },
          { label: "Security & Administration" },
        ]}
        statusLabel="Phase 16 Active"
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              className="text-xs h-9 px-2.5"
              title="Refresh security telemetry"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setSelectedUserForEdit(null);
                setIsUserModalOpen(true);
              }}
              className="text-xs h-9 px-3 gap-1.5 shadow-2xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" />
              Onboard User
            </Button>
          </div>
        }
      />

      {/* Security Health & Overview KPIs */}
      <SecurityDashboardKpis kpis={kpis} isLoading={isLoading} />

      {/* Tab Navigation */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 rounded-xl shadow-2xs text-xs font-semibold overflow-x-auto">
        {[
          { id: "overview", label: "Overview & Incidents", icon: ShieldCheck },
          { id: "users", label: `Users (${users.length})`, icon: Users },
          { id: "roles", label: `Roles (${roles.length})`, icon: KeyRound },
          { id: "permissions", label: "Permission Matrix", icon: Layers },
          { id: "access_requests", label: `Access Requests (${accessRequests.filter((r) => r.status === "PENDING").length})`, icon: Clock },
          { id: "audit_logs", label: "Audit Trail", icon: FileText },
          { id: "sessions", label: `Active Sessions (${sessions.length})`, icon: Radio },
          { id: "alerts", label: `Alerts (${alerts.filter((a) => a.alert_status === "OPEN").length})`, icon: ShieldAlert },
          { id: "data_classification", label: "Data Privacy & PII", icon: Lock },
          { id: "settings", label: "System Settings", icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 py-2 px-3 rounded-lg transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-primary text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT PANELS */}
      <div>
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6 animate-in fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SecurityMonitoringAlertsPanel
                alerts={alerts}
                isLoading={isLoading}
                onReviewAlert={async (id, payload) => {
                  await securityAdminService.reviewAlert(id, payload);
                  showToast("Incident investigation updated.");
                  await loadData();
                }}
                onRefresh={loadData}
              />

              <SessionManagementPanel
                sessions={sessions}
                isLoading={isLoading}
                onRevokeSession={async (sid) => {
                  await securityAdminService.revokeSession(sid);
                  showToast("User session token revoked.");
                  await loadData();
                }}
                onRefresh={loadData}
              />
            </div>

            <UserManagementTable
              users={users}
              isLoading={isLoading}
              onViewUser={(uid) => {
                const u = users.find((item) => item.user_id === uid);
                if (u) {
                  setSelectedUserForEdit(u);
                  setIsUserModalOpen(true);
                }
              }}
              onEditUser={(u) => {
                setSelectedUserForEdit(u);
                setIsUserModalOpen(true);
              }}
              onToggleStatus={handleToggleStatus}
              onResetPassword={handleResetPassword}
              onOpenCreateModal={() => {
                setSelectedUserForEdit(null);
                setIsUserModalOpen(true);
              }}
              onRefresh={loadData}
            />
          </div>
        )}

        {/* TAB 2: USERS */}
        {activeTab === "users" && (
          <UserManagementTable
            users={users}
            isLoading={isLoading}
            onViewUser={(uid) => {
              const u = users.find((item) => item.user_id === uid);
              if (u) {
                setSelectedUserForEdit(u);
                setIsUserModalOpen(true);
              }
            }}
            onEditUser={(u) => {
              setSelectedUserForEdit(u);
              setIsUserModalOpen(true);
            }}
            onToggleStatus={handleToggleStatus}
            onResetPassword={handleResetPassword}
            onOpenCreateModal={() => {
              setSelectedUserForEdit(null);
              setIsUserModalOpen(true);
            }}
            onRefresh={loadData}
          />
        )}

        {/* TAB 3: ROLES */}
        {activeTab === "roles" && (
          <RoleManagementPanel
            roles={roles}
            isLoading={isLoading}
            onSelectRole={(rid) => {
              setActiveTab("permissions");
            }}
            onCreateRole={async (payload) => {
              await securityAdminService.createRole(payload);
              showToast(`Role ${payload.role_name} defined.`);
              await loadData();
            }}
            onDeleteRole={async (rid) => {
              await securityAdminService.deleteRole(rid);
              showToast("Custom role deleted.");
              await loadData();
            }}
            onRefresh={loadData}
          />
        )}

        {/* TAB 4: PERMISSIONS */}
        {activeTab === "permissions" && (
          <PermissionMatrixTable
            matrixData={permissionMatrix}
            isLoading={isLoading}
            onUpdateMatrix={async (payload) => {
              await securityAdminService.updateRolePermissions(payload);
              showToast("Permission matrix updated.");
              await loadData();
            }}
            onRefresh={loadData}
          />
        )}

        {/* TAB 5: ACCESS REQUESTS */}
        {activeTab === "access_requests" && (
          <AccessRequestsPanel
            requests={accessRequests}
            isLoading={isLoading}
            onSubmitRequest={async (payload) => {
              await securityAdminService.createAccessRequest(payload);
              showToast("Elevation request submitted.");
              await loadData();
            }}
            onReviewRequest={async (id, payload) => {
              await securityAdminService.reviewAccessRequest(id, payload);
              showToast(`Access request ${payload.decision}.`);
              await loadData();
            }}
            onRefresh={loadData}
          />
        )}

        {/* TAB 6: AUDIT TRAIL */}
        {activeTab === "audit_logs" && (
          <AuditLogsTable
            logs={auditLogs}
            isLoading={isLoading}
            onExportCsv={async () => {
              await securityAdminService.downloadAuditLogsCsv();
              showToast("Audit trail CSV export generated.");
            }}
            onRefresh={loadData}
          />
        )}

        {/* TAB 7: SESSIONS */}
        {activeTab === "sessions" && (
          <SessionManagementPanel
            sessions={sessions}
            isLoading={isLoading}
            onRevokeSession={async (sid) => {
              await securityAdminService.revokeSession(sid);
              showToast("Session token revoked.");
              await loadData();
            }}
            onRefresh={loadData}
          />
        )}

        {/* TAB 8: ALERTS */}
        {activeTab === "alerts" && (
          <SecurityMonitoringAlertsPanel
            alerts={alerts}
            isLoading={isLoading}
            onReviewAlert={async (id, payload) => {
              await securityAdminService.reviewAlert(id, payload);
              showToast("Security incident resolved.");
              await loadData();
            }}
            onRefresh={loadData}
          />
        )}

        {/* TAB 9: DATA CLASSIFICATION */}
        {activeTab === "data_classification" && (
          <DataClassificationPanel
            classifications={classifications}
            isLoading={isLoading}
            onUpdateClassification={async (id, payload) => {
              await securityAdminService.updateDataClassification(id, payload);
              showToast("Data classification policy updated.");
              await loadData();
            }}
            onRefresh={loadData}
          />
        )}

        {/* TAB 10: SETTINGS */}
        {activeTab === "settings" && (
          <SystemSettingsPanel
            settings={settings}
            isLoading={isLoading}
            onSaveBatch={async (payload) => {
              await securityAdminService.updateSettingsBatch(payload);
              showToast("System configurations saved.");
              await loadData();
            }}
            onRefresh={loadData}
          />
        )}
      </div>

      {/* MODALS */}
      <UserCreateEditModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        user={selectedUserForEdit}
        roles={roles}
        onSave={handleSaveUser}
      />
    </div>
  );
}
