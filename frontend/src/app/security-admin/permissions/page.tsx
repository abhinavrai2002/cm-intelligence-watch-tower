"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PermissionMatrixTable } from "@/components/security/PermissionMatrixTable";
import { securityAdminService } from "@/services/securityAdminService";
import { PermissionMatrixResponse } from "@/types/securityAdmin";

export default function PermissionsAdminPage() {
  const [matrixData, setMatrixData] = useState<PermissionMatrixResponse>({
    roles: [],
    modules: [],
    actions: [],
    matrix: {},
  });
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await securityAdminService.getPermissionMatrix();
      if (res) setMatrixData(res);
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
        title="Visual Permission Matrix"
        description="Granular matrix covering 16 governance intelligence modules across 9 operational actions."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Security & Admin", href: "/security-admin" },
          { label: "Permission Matrix" },
        ]}
        statusLabel="Phase 16 Active"
      />

      <PermissionMatrixTable
        matrixData={matrixData}
        isLoading={isLoading}
        onUpdateMatrix={async (payload) => {
          await securityAdminService.updateRolePermissions(payload);
          await loadData();
        }}
        onRefresh={loadData}
      />
    </div>
  );
}
