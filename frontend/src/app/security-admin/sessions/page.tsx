"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SessionManagementPanel } from "@/components/security/SessionManagementPanel";
import { securityAdminService } from "@/services/securityAdminService";
import { UserSessionItem } from "@/types/securityAdmin";

export default function SessionsAdminPage() {
  const [sessions, setSessions] = useState<UserSessionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await securityAdminService.getSessions();
      if (res?.items) setSessions(res.items);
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
        title="Active Sessions & Terminal Security"
        description="Real-time telemetry of active authentication sessions, device signatures, and instant token revocation."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Security & Admin", href: "/security-admin" },
          { label: "Sessions" },
        ]}
        statusLabel="Phase 16 Active"
      />

      <SessionManagementPanel
        sessions={sessions}
        isLoading={isLoading}
        onRevokeSession={async (sid) => {
          await securityAdminService.revokeSession(sid);
          await loadData();
        }}
        onRefresh={loadData}
      />
    </div>
  );
}
