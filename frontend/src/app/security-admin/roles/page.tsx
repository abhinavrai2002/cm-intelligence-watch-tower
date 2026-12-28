"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { RoleManagementPanel } from "@/components/security/RoleManagementPanel";
import { securityAdminService } from "@/services/securityAdminService";
import { RoleItem } from "@/types/securityAdmin";
import { useRouter } from "next/navigation";

export default function RolesAdminPage() {
  const router = useRouter();
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await securityAdminService.getRoles();
      if (res?.items) setRoles(res.items);
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role Management & Governance Hierarchy"
        description="Standardized administrative role templates, hierarchical clearance tiers, and custom role definitions."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Security & Admin", href: "/security-admin" },
          { label: "Roles" },
        ]}
        statusLabel="Phase 16 Active"
      />

      <RoleManagementPanel
        roles={roles}
        isLoading={isLoading}
        onSelectRole={() => {
          router.push("/security-admin/permissions");
        }}
        onCreateRole={async (payload) => {
          await securityAdminService.createRole(payload);
          await loadData();
        }}
        onDeleteRole={async (rid) => {
          await securityAdminService.deleteRole(rid);
          await loadData();
        }}
        onRefresh={loadData}
      />
    </div>
  );
}
