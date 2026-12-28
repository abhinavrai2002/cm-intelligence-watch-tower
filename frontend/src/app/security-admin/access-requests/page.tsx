"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { AccessRequestsPanel } from "@/components/security/AccessRequestsPanel";
import { securityAdminService } from "@/services/securityAdminService";
import { AccessRequestItem } from "@/types/securityAdmin";

export default function AccessRequestsAdminPage() {
  const [requests, setRequests] = useState<AccessRequestItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await securityAdminService.getAccessRequests();
      if (res?.items) setRequests(res.items);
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
        title="Access Request & Elevation Approval Workflow"
        description="Formal sign-off queue for temporary role elevations, cross-district audits, and departmental clearances."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Security & Admin", href: "/security-admin" },
          { label: "Access Requests" },
        ]}
        statusLabel="Phase 16 Active"
      />

      <AccessRequestsPanel
        requests={requests}
        isLoading={isLoading}
        onSubmitRequest={async (payload) => {
          await securityAdminService.createAccessRequest(payload);
          await loadData();
        }}
        onReviewRequest={async (id, payload) => {
          await securityAdminService.reviewAccessRequest(id, payload);
          await loadData();
        }}
        onRefresh={loadData}
      />
    </div>
  );
}
