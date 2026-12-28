"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataClassificationPanel } from "@/components/security/DataClassificationPanel";
import { securityAdminService } from "@/services/securityAdminService";
import { DataClassificationItem } from "@/types/securityAdmin";

export default function DataClassificationAdminPage() {
  const [classifications, setClassifications] = useState<DataClassificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await securityAdminService.getDataClassifications();
      if (res) setClassifications(res);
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
        title="Data Classification & Privacy Controls"
        description="Statutory DPDP compliance controls, PII masking rules (Aadhaar, phone, accounts), and export locks."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Security & Admin", href: "/security-admin" },
          { label: "Data Classification" },
        ]}
        statusLabel="Phase 16 Active"
      />

      <DataClassificationPanel
        classifications={classifications}
        isLoading={isLoading}
        onUpdateClassification={async (id, payload) => {
          await securityAdminService.updateDataClassification(id, payload);
          await loadData();
        }}
        onRefresh={loadData}
      />
    </div>
  );
}
