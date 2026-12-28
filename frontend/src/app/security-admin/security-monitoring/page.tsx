"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SecurityMonitoringAlertsPanel } from "@/components/security/SecurityMonitoringAlertsPanel";
import { securityAdminService } from "@/services/securityAdminService";
import { SecurityAlertItem } from "@/types/securityAdmin";

export default function SecurityMonitoringAdminPage() {
  const [alerts, setAlerts] = useState<SecurityAlertItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await securityAdminService.getAlerts();
      if (res?.items) setAlerts(res.items);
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
        title="Security Monitoring & Intrusion Detection"
        description="Automated alerts for multiple failed logins, unauthorized territorial queries, and privilege escalation."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Security & Admin", href: "/security-admin" },
          { label: "Security Monitoring" },
        ]}
        statusLabel="Phase 16 Active"
      />

      <SecurityMonitoringAlertsPanel
        alerts={alerts}
        isLoading={isLoading}
        onReviewAlert={async (id, payload) => {
          await securityAdminService.reviewAlert(id, payload);
          await loadData();
        }}
        onRefresh={loadData}
      />
    </div>
  );
}
