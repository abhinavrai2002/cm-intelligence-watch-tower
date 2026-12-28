"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { UserManagementTable } from "@/components/security/UserManagementTable";
import { UserCreateEditModal } from "@/components/security/UserCreateEditModal";
import { securityAdminService } from "@/services/securityAdminService";
import { UserItem, RoleItem } from "@/types/securityAdmin";

export default function UsersAdminPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [uRes, rRes] = await Promise.all([
        securityAdminService.getUsers(),
        securityAdminService.getRoles(),
      ]);
      if (uRes?.items) setUsers(uRes.items);
      if (rRes?.items) setRoles(rRes.items);
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (payload: any, isEdit: boolean) => {
    if (isEdit && selectedUser) {
      await securityAdminService.updateUser(selectedUser.user_id, payload);
    } else {
      await securityAdminService.createUser(payload);
    }
    await loadData();
  };

  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "LOCKED" ? "ACTIVE" : "LOCKED";
    await securityAdminService.updateUserStatus(userId, { account_status: nextStatus });
    await loadData();
  };

  const handleResetPassword = async (user: UserItem) => {
    await securityAdminService.resetUserPassword(user.user_id, {
      require_change_on_login: true,
      notify_user: true,
    });
    await loadData();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Directory & Identity Management"
        description="Comprehensive administrative user lifecycle, territorial jurisdiction assignment, and credential governance."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Security & Admin", href: "/security-admin" },
          { label: "User Directory" },
        ]}
        statusLabel="Phase 16 Active"
      />

      <UserManagementTable
        users={users}
        isLoading={isLoading}
        onViewUser={(uid) => {
          const u = users.find((item) => item.user_id === uid);
          if (u) {
            setSelectedUser(u);
            setIsModalOpen(true);
          }
        }}
        onEditUser={(u) => {
          setSelectedUser(u);
          setIsModalOpen(true);
        }}
        onToggleStatus={handleToggleStatus}
        onResetPassword={handleResetPassword}
        onOpenCreateModal={() => {
          setSelectedUser(null);
          setIsModalOpen(true);
        }}
        onRefresh={loadData}
      />

      <UserCreateEditModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={selectedUser}
        roles={roles}
        onSave={handleSave}
      />
    </div>
  );
}
