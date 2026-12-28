"use client";

import React from "react";
import {
  RotateCcw,
  AlertTriangle,
  Building,
  MapPin,
  CheckCircle2,
  TrendingUp,
  Lightbulb,
} from "lucide-react";
import { GrievanceRecurringClusterItem } from "@/types/grievanceIntelligence";

interface RecurringIssuesPanelProps {
  clusters: GrievanceRecurringClusterItem[];
  loading?: boolean;
}

export function RecurringIssuesPanel({
  clusters,
  loading = false,
}: RecurringIssuesPanelProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-44 bg-card border border-border/60 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-amber-500" />
            Recurring Public Issue Clusters & Systemic Bottlenecks
          </h3>
          <p className="text-xs text-muted-foreground">
            Rule-based algorithmic grouping of persistent citizen complaints in identical geographic or departmental pockets
          </p>
        </div>

        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/10 text-amber-600 border border-amber-500/20">
          {clusters.length} Active Systemic Clusters
        </span>
      </div>

      {/* Grid of Clusters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {clusters.map((c) => (
          <div
            key={c.cluster_id}
            className="p-4 rounded-lg border border-border/70 bg-card space-y-3 shadow-xs hover:border-amber-500/40 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                    {c.cluster_id}
                  </span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-amber-500/10 text-amber-600">
                    {c.category_code}
                  </span>
                </div>

                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-blue-500/10 text-blue-600 border-blue-500/20">
                  {c.status.replace(/_/g, " ")}
                </span>
              </div>

              <h4 className="text-sm font-bold text-foreground mb-1">{c.title}</h4>
              <div className="text-[11px] text-muted-foreground flex items-center gap-1 mb-2">
                <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span>{c.location_focus} ({c.district_code})</span>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                {c.pattern_description}
              </p>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-2 p-2 rounded bg-muted/40 border border-border/40 text-center text-xs">
              <div>
                <div className="text-[10px] text-muted-foreground">Total Repeat</div>
                <div className="font-bold text-foreground">{c.complaint_count}</div>
              </div>
              <div>
                <div className="text-[10px] text-amber-600">Unresolved</div>
                <div className="font-bold text-amber-600">{c.pending_count}</div>
              </div>
              <div>
                <div className="text-[10px] text-emerald-600">Disposed</div>
                <div className="font-bold text-emerald-600">{c.resolved_count}</div>
              </div>
            </div>

            {/* Recommended Policy / Admin Action */}
            <div className="p-2.5 rounded bg-amber-500/5 border border-amber-500/20 text-xs space-y-1">
              <div className="text-[10px] font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1">
                <Lightbulb className="w-3 h-3" /> Recommended Systemic Intervention
              </div>
              <p className="text-foreground/90 font-medium">
                {c.suggested_administrative_action}
              </p>
            </div>

            <div className="text-[10px] text-muted-foreground flex justify-between pt-1 border-t border-border/40">
              <span>First Reported: {c.first_reported_date}</span>
              <span>Latest: {c.latest_reported_date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
