"use client";

import React, { useState } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Send,
  RefreshCw,
  Search,
} from "lucide-react";
import { SecurityAlertItem, SecurityAlertReviewRequest } from "@/types/securityAdmin";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface SecurityMonitoringAlertsPanelProps {
  alerts: SecurityAlertItem[];
  isLoading?: boolean;
  onReviewAlert: (alertId: string, payload: SecurityAlertReviewRequest) => Promise<void>;
  onRefresh?: () => void;
}

export const SecurityMonitoringAlertsPanel: React.FC<SecurityMonitoringAlertsPanelProps> = ({
  alerts,
  isLoading = false,
  onReviewAlert,
  onRefresh,
}) => {
  const [activeAlertId, setActiveAlertId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<"INVESTIGATING" | "RESOLVED" | "DISMISSED">("RESOLVED");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case "CRITICAL":
        return <Badge variant="danger">CRITICAL</Badge>;
      case "HIGH":
        return <Badge variant="warning">HIGH</Badge>;
      case "MEDIUM":
        return <Badge variant="saffron">MEDIUM</Badge>;
      default:
        return <Badge variant="navy">LOW</Badge>;
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAlertId) return;
    setIsSubmitting(true);
    try {
      await onReviewAlert(activeAlertId, {
        new_status: newStatus,
        investigation_notes: notes || "Investigation concluded.",
      });
      setActiveAlertId(null);
      setNotes("");
      if (onRefresh) onRefresh();
    } catch {
      // Handled
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-600" />
            Security Incident Monitoring & Intrusion Alerts
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Automated anomaly detection for account lockouts, unauthorized parameter queries, and privilege escalation attempts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh} className="h-8 px-2">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          )}
          <Badge variant="warning" className="text-xs font-bold px-2 py-0.5">
            {alerts.filter((a) => a.alert_status === "OPEN" || a.alert_status === "INVESTIGATING").length} Active Incidents
          </Badge>
        </div>
      </div>

      {/* Alerts list */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Loading security alerts...
          </div>
        ) : alerts.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            No security incidents reported. System perimeter nominal.
          </div>
        ) : (
          alerts.map((alt) => (
            <div
              key={alt.alert_id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                    {alt.alert_id}
                  </span>
                  {getSeverityBadge(alt.severity)}
                  <Badge
                    variant={
                      alt.alert_status === "RESOLVED"
                        ? "success"
                        : alt.alert_status === "INVESTIGATING"
                        ? "saffron"
                        : "danger"
                    }
                    className="text-[10px]"
                  >
                    {alt.alert_status}
                  </Badge>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {alt.alert_type}
                  </span>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                  {alt.description}
                </p>

                {alt.investigation_notes && (
                  <div className="text-[11px] text-slate-500 italic bg-white dark:bg-slate-800 p-2 rounded border border-slate-200 dark:border-slate-700">
                    Resolution Findings: {alt.investigation_notes}
                  </div>
                )}

                <div className="text-[10px] text-slate-400">
                  Detected on {new Date(alt.created_at).toLocaleString()}
                </div>
              </div>

              {alt.alert_status !== "RESOLVED" && alt.alert_status !== "DISMISSED" && (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveAlertId(alt.alert_id)}
                    className="h-8 text-xs font-semibold gap-1 bg-rose-600 hover:bg-rose-700 border-rose-600"
                  >
                    <Send className="h-3 w-3" />
                    Investigate
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Investigation Dialog */}
      {activeAlertId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-rose-600" />
                Security Incident Resolution: {activeAlertId}
              </h4>
              <button onClick={() => setActiveAlertId(null)} className="text-slate-400">
                ✕
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Incident Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "INVESTIGATING", label: "Investigate" },
                    { id: "RESOLVED", label: "Resolve" },
                    { id: "DISMISSED", label: "Dismiss" },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setNewStatus(s.id as any)}
                      className={`py-2 text-xs font-bold rounded-lg border ${
                        newStatus === s.id
                          ? "bg-primary text-white border-primary"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Investigation Findings & Corrective Action
                </label>
                <textarea
                  rows={3}
                  required
                  value={notes}
                  placeholder="Record source IP verification, user credential rotation, or remediation taken..."
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="sm" type="button" onClick={() => setActiveAlertId(null)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={isSubmitting} className="font-bold">
                  {isSubmitting ? "Saving..." : "Record Finding"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
