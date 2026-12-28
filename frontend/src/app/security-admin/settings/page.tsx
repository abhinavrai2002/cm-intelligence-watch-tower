"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SystemSettingsPanel } from "@/components/security/SystemSettingsPanel";
import { securityAdminService } from "@/services/securityAdminService";
import { SystemSettingItem } from "@/types/securityAdmin";

export default function SettingsAdminPage() {
  const [settings, setSettings] = useState<SystemSettingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await securityAdminService.getSettings();
      if (res) setSettings(res);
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
        title="System Administration & Security Policies"
        description="Configurable CERT-In compliance policies, authentication parameters, session expiration, and audit retention."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Security & Admin", href: "/security-admin" },
          { label: "Settings" },
        ]}
        statusLabel="Phase 16 Active"
      />

      <SystemSettingsPanel
        settings={settings}
        isLoading={isLoading}
        onSaveBatch={async (payload) => {
          await securityAdminService.updateSettingsBatch(payload);
          await loadData();
        }}
        onRefresh={loadData}
      />
    </div>
  );
}
