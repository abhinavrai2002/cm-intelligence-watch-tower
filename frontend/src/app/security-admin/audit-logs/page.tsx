"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { AuditLogsTable } from "@/components/security/AuditLogsTable";
import { securityAdminService } from "@/services/securityAdminService";
import { AuditLogItem } from "@/types/securityAdmin";

export default function AuditLogsAdminPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await securityAdminService.getAuditLogs();
      if (res?.items) setLogs(res.items);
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
        title="Centralized Immutable Audit Trail"
        description="Tamper-proof event logs recording user logins, role changes, directive sign-offs, and dataset exports."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Security & Admin", href: "/security-admin" },
          { label: "Audit Trail" },
        ]}
        statusLabel="Phase 16 Active"
      />

      <AuditLogsTable
        logs={logs}
        isLoading={isLoading}
        onExportCsv={async () => {
          await securityAdminService.downloadAuditLogsCsv();
        }}
        onRefresh={loadData}
      />
    </div>
  );
}
