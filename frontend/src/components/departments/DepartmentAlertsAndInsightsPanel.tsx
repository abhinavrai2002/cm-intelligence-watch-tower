"use client";

import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  Lightbulb,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Filter,
} from "lucide-react";
import {
  DepartmentAlertItem,
  DepartmentInsightItem,
} from "@/types/departmentIntelligence";
import { DepartmentIntelligenceService } from "@/services/departmentIntelligenceService";

export function DepartmentAlertsAndInsightsPanel() {
  const [alerts, setAlerts] = useState<DepartmentAlertItem[]>([]);
  const [insights, setInsights] = useState<DepartmentInsightItem[]>([]);
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      DepartmentIntelligenceService.getAlerts({
        severity: severityFilter !== "ALL" ? severityFilter : undefined,
      }),
      DepartmentIntelligenceService.getInsights({
        severity: severityFilter !== "ALL" ? severityFilter : undefined,
      }),
    ])
      .then(([altRes, insRes]) => {
        if (altRes.data) setAlerts(altRes.data);
        if (insRes.data) setInsights(insRes.data);
      })
      .finally(() => setLoading(false));
  }, [severityFilter]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Operational Alerts */}
      <div className="bg-card border border-border/80 rounded-xl shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-foreground">
                Departmental Operational Alerts ({alerts.length})
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Delays, target gaps, and compliance flags requiring review
              </p>
            </div>
          </div>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-2 py-1 text-xs rounded border border-border bg-background text-foreground"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical Only</option>
            <option value="WARNING">Warning</option>
          </select>
        </div>

        {loading ? (
          <div className="h-40 flex items-center justify-center text-xs text-muted-foreground">
            Loading alerts...
          </div>
        ) : alerts.length === 0 ? (
          <div className="h-40 flex items-center justify-center text-xs text-muted-foreground">
            No active alerts matching severity filter.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {alerts.map((alert) => (
              <div
                key={alert.alert_id}
                className="p-3.5 rounded-xl border border-border/70 bg-muted/10 space-y-2 hover:border-border transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-xs text-foreground font-mono bg-muted px-1.5 py-0.5 rounded">
                      {alert.department_code}
                    </span>
                    <span className="font-semibold text-xs text-foreground">
                      {alert.title}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      alert.severity === "CRITICAL"
                        ? "bg-rose-500/10 text-rose-600"
                        : "bg-amber-500/10 text-amber-600"
                    }`}
                  >
                    {alert.severity}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">{alert.description}</p>

                <div className="p-2 rounded bg-background border border-border/40 text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                  <strong>Recommended Action:</strong> {alert.recommended_action}
                </div>

                <div className="text-[10px] text-muted-foreground flex items-center justify-between pt-1 border-t border-border/20">
                  <span>Source: {alert.source}</span>
                  <span>Detected: {alert.detection_date}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rules-Based Intelligence Insights */}
      <div className="bg-card border border-border/80 rounded-xl shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
              <Lightbulb className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-foreground">
                Rules-Based Governance Insights ({insights.length})
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Empirical policy pattern detection and cross-departmental correlation
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="h-40 flex items-center justify-center text-xs text-muted-foreground">
            Loading governance insights...
          </div>
        ) : insights.length === 0 ? (
          <div className="h-40 flex items-center justify-center text-xs text-muted-foreground">
            No insights available.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {insights.map((ins) => (
              <div
                key={ins.insight_id}
                className="p-3.5 rounded-xl border border-border/70 bg-muted/10 space-y-2 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-xs text-primary font-mono bg-primary/10 px-1.5 py-0.5 rounded">
                        {ins.department_code}
                      </span>
                      <span className="font-bold text-xs text-foreground">
                        {ins.title}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground font-semibold shrink-0">
                    {ins.classification}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">{ins.description}</p>

                <div className="p-2 rounded bg-primary/5 border border-primary/20 text-[11px] text-primary font-medium">
                  <strong>Suggested Policy Action:</strong> {ins.suggested_action}
                </div>

                <div className="text-[10px] text-muted-foreground flex items-center justify-between pt-1 border-t border-border/20">
                  <span>Type: {ins.insight_type.replace(/_/g, " ")}</span>
                  <span>Detected: {ins.detection_date}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
