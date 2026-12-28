"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  AlertOctagon,
  Flame,
  CheckCircle2,
  Clock,
  Filter,
  Check,
} from "lucide-react";
import { MediaAlertItem } from "@/types/mediaIntelligence";

interface MediaAlertsPanelProps {
  alerts: MediaAlertItem[];
  onUpdateAlertStatus: (alertId: string, status: string, notes?: string) => Promise<void>;
  onSelectIssue?: (issueId: string) => void;
}

export const MediaAlertsPanel: React.FC<MediaAlertsPanelProps> = ({
  alerts,
  onUpdateAlertStatus,
  onSelectIssue,
}) => {
  const [filterStatus, setFilterStatus] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = filterStatus
    ? alerts.filter((a) => a.status.toLowerCase() === filterStatus.toLowerCase())
    : alerts;

  const handleAction = async (alertId: string, status: string) => {
    setUpdatingId(alertId);
    try {
      await onUpdateAlertStatus(alertId, status, "Updated by executive media monitor.");
    } finally {
      setUpdatingId(null);
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev.toUpperCase()) {
      case "CRITICAL":
        return "bg-red-500 text-white";
      case "HIGH":
        return "bg-orange-500 text-white";
      case "MEDIUM":
      case "MODERATE":
        return "bg-amber-500 text-white";
      default:
        return "bg-emerald-500 text-white";
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Header Toolbar */}
      <div className="rounded-xl border border-border bg-card p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              Media & Public Issue Early-Warning Alerts
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Automatic triggers for article volume surges, critical healthcare bottlenecks, viral rumor debunks, and multi-district spread.
          </p>
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-lg border border-border bg-background text-foreground"
        >
          <option value="">All Statuses ({alerts.length})</option>
          <option value="ACTIVE">Active Alerts</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="ACKNOWLEDGED">Acknowledged</option>
        </select>
      </div>

      {/* 2. Alert Cards */}
      <div className="space-y-3">
        {filtered.map((al) => (
          <div
            key={al.alert_id}
            className={`rounded-xl border p-4 bg-card transition-all space-y-2.5 ${
              al.severity === "CRITICAL"
                ? "border-red-300 dark:border-red-900/60 bg-red-50/10"
                : "border-border hover:border-border/80"
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                  {al.alert_id}
                </span>
                <span
                  className={`text-[9px] font-bold px-2 py-0.5 rounded ${getSeverityBadge(
                    al.severity
                  )}`}
                >
                  {al.severity}
                </span>
                <span className="text-xs font-semibold text-foreground">
                  {al.title}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-muted text-foreground">
                  {al.status}
                </span>
                <span className="text-muted-foreground flex items-center gap-1 text-[11px]">
                  <Clock className="w-3 h-3" />
                  {al.alert_timestamp.replace("T", " ").substring(0, 16)}
                </span>
              </div>
            </div>

            <p className="text-xs text-foreground/90 leading-relaxed bg-muted/20 p-2.5 rounded-lg border border-border/50">
              {al.description}
            </p>

            <div className="p-2 rounded bg-background border border-border/60 text-xs text-muted-foreground">
              <strong>Trigger Rationale:</strong> {al.reason}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-2">
                {al.district_name && (
                  <span>District: <strong>{al.district_name}</strong></span>
                )}
                {al.department_name && (
                  <>
                    <span>•</span>
                    <span>Dept: <strong>{al.department_name}</strong></span>
                  </>
                )}
                {al.related_issue_id && onSelectIssue && (
                  <>
                    <span>•</span>
                    <button
                      onClick={() => onSelectIssue(al.related_issue_id!)}
                      className="text-primary font-semibold hover:underline"
                    >
                      Inspect Linked {al.related_issue_id} →
                    </button>
                  </>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {al.status !== "RESOLVED" && (
                  <>
                    <button
                      onClick={() => handleAction(al.alert_id, "IN_PROGRESS")}
                      disabled={updatingId === al.alert_id}
                      className="px-2.5 py-1 rounded bg-secondary text-secondary-foreground text-[10px] font-semibold hover:bg-secondary/80 disabled:opacity-50"
                    >
                      Mark In Progress
                    </button>
                    <button
                      onClick={() => handleAction(al.alert_id, "RESOLVED")}
                      disabled={updatingId === al.alert_id}
                      className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[10px] font-semibold hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" />
                      Resolve Alert
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
