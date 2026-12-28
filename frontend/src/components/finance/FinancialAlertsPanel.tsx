"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Filter,
  ShieldAlert,
  ArrowRight,
  Check,
} from "lucide-react";
import { FinancialAlertItem } from "@/types/financialIntelligence";
import { financialIntelligenceService } from "@/services/financialIntelligenceService";

interface FinancialAlertsPanelProps {
  alerts: FinancialAlertItem[];
  onAlertUpdated?: (alert: FinancialAlertItem) => void;
}

export const FinancialAlertsPanel: React.FC<FinancialAlertsPanelProps> = ({
  alerts,
  onAlertUpdated,
}) => {
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = alerts.filter((a) => {
    if (severityFilter !== "all" && a.severity !== severityFilter) return false;
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    return true;
  });

  const handleUpdateStatus = async (alertId: string, nextStatus: string) => {
    setUpdatingId(alertId);
    try {
      const updated = await financialIntelligenceService.updateAlertStatus(alertId, nextStatus);
      if (updated && onAlertUpdated) {
        onAlertUpdated(updated);
      }
    } catch {
      // handled
    } finally {
      setUpdatingId(null);
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity.toUpperCase()) {
      case "CRITICAL":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      case "HIGH":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "MODERATE":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Executive Financial Broadcast & Escalation Alert Center
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            High-priority fiscal triggers requiring urgent treasury intervention, bill clearance, or UC submission
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Severities</option>
            <option value="CRITICAL">Critical Alert</option>
            <option value="HIGH">High Alert</option>
            <option value="MODERATE">Moderate Alert</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All States</option>
            <option value="ACTIVE">Active Alerts</option>
            <option value="ACKNOWLEDGED">Acknowledged</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Alert Feed */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No active financial alerts matching the specified criteria.
          </div>
        ) : (
          filtered.map((alert) => (
            <div
              key={alert.alert_id}
              className={`rounded-xl border p-4 space-y-3 transition-all ${
                alert.status === "RESOLVED"
                  ? "border-border/40 bg-secondary/10 opacity-70"
                  : "border-border/70 bg-secondary/20 shadow-sm"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-secondary text-foreground">
                    {alert.alert_id}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getSeverityBadge(alert.severity)}`}>
                    {alert.severity}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground px-2 py-0.5 rounded bg-secondary">
                    {alert.alert_category}
                  </span>
                </div>

                <div className="text-[11px] text-muted-foreground">
                  Logged: <span className="font-mono">{new Date(alert.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground">{alert.title}</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {alert.description}
                </p>
              </div>

              {/* Action Required Box */}
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs flex items-start gap-2.5">
                <ArrowRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-foreground block">Executive Directive Required:</span>
                  <span className="text-muted-foreground">{alert.action_required}</span>
                </div>
              </div>

              {/* Footer with Actions */}
              <div className="flex items-center justify-between pt-1 text-xs">
                <div className="text-muted-foreground text-[11px]">
                  Status: <strong className="text-foreground">{alert.status}</strong>
                </div>

                <div className="flex items-center gap-2">
                  {alert.status === "ACTIVE" && (
                    <button
                      onClick={() => handleUpdateStatus(alert.alert_id, "ACKNOWLEDGED")}
                      disabled={updatingId === alert.alert_id}
                      className="inline-flex items-center gap-1 rounded border border-border/80 bg-secondary px-2.5 py-1 text-xs font-medium text-foreground hover:bg-secondary/80 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5 text-blue-400" />
                      <span>Acknowledge</span>
                    </button>
                  )}

                  {alert.status !== "RESOLVED" && (
                    <button
                      onClick={() => handleUpdateStatus(alert.alert_id, "RESOLVED")}
                      disabled={updatingId === alert.alert_id}
                      className="inline-flex items-center gap-1 rounded bg-emerald-600/80 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-600 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Mark Resolved</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
