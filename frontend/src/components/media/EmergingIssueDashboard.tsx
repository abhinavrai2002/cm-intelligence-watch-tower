"use client";

import React from "react";
import {
  Flame,
  TrendingUp,
  MapPin,
  Building2,
  Calendar,
  AlertTriangle,
  FileCheck,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { PublicIssueItem } from "@/types/mediaIntelligence";

interface EmergingIssueDashboardProps {
  emergingIssues: PublicIssueItem[];
  rules: any[];
  onSelectIssue?: (issueId: string) => void;
}

export const EmergingIssueDashboard: React.FC<EmergingIssueDashboardProps> = ({
  emergingIssues,
  rules,
  onSelectIssue,
}) => {
  return (
    <div className="space-y-4">
      {/* 1. Header Banner with Transparent Methodological Guardrails */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-1">
          <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400">
            <Flame className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">
            Emerging Public Issue Intelligence Engine
          </h3>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Detects early-stage public concerns before they escalate into systemic crises. Issues are flagged strictly through transparent mathematical rules combining rolling volume surges, multi-source verification, geographic contagion, and citizen grievance correlation.
        </p>
      </div>

      {/* 2. Detected Emerging Issues Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {emergingIssues.map((iss) => (
          <div
            key={iss.issue_id}
            onClick={() => onSelectIssue && onSelectIssue(iss.issue_id)}
            className="rounded-xl border border-amber-300 dark:border-amber-900/60 bg-amber-50/20 dark:bg-amber-950/10 p-4 cursor-pointer hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60">
                  {iss.issue_id}
                </span>
                <span className="text-xs font-bold text-orange-600 dark:text-orange-400 flex items-center gap-1 bg-orange-100 dark:bg-orange-950/50 px-2 py-0.5 rounded-full">
                  <Flame className="w-3.5 h-3.5" />
                  Velocity Spike
                </span>
              </div>

              <h4 className="text-sm font-bold text-foreground mb-1">
                {iss.issue_title}
              </h4>
              <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                {iss.issue_description}
              </p>

              {/* Surge explanation */}
              <div className="p-2.5 rounded-lg bg-background border border-border/80 text-xs text-foreground/90 mb-3 space-y-1">
                <div className="font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Detection Trigger Rationale:
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {iss.emerging_reason || "Multi-outlet volume spike confirmed against 14-day rolling window."}
                </p>
              </div>

              {/* Signals breakdown */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs p-2 rounded-lg bg-muted/40">
                <div>
                  <span className="text-[10px] text-muted-foreground block">Articles</span>
                  <span className="font-bold text-foreground">{iss.articles_count}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Outlets</span>
                  <span className="font-bold text-foreground">{iss.unique_sources_count}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Districts</span>
                  <span className="font-bold text-foreground">{iss.districts_affected_count}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border/50 text-[11px] text-muted-foreground mt-3">
              <span className="flex items-center gap-1 font-medium text-foreground">
                <MapPin className="w-3 h-3 text-muted-foreground" />
                {iss.district_name} ({iss.department_name})
              </span>
              <span className="text-primary font-semibold hover:underline">
                Inspect Command View →
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Transparent Algorithmic Rules Section */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <FileCheck className="w-4 h-4 text-primary" />
          Configured Emerging Issue Trigger Rules
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {rules.map((r) => (
            <div
              key={r.rule_id}
              className="p-3 rounded-lg border border-border/80 bg-muted/20 text-xs"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[10px] font-bold text-primary">
                  {r.rule_id}
                </span>
                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                  {r.status}
                </span>
              </div>
              <h5 className="font-bold text-foreground mb-1">{r.name}</h5>
              <p className="text-[11px] text-muted-foreground leading-snug">
                {r.condition}
              </p>
              <div className="mt-2 text-[10px] text-muted-foreground font-semibold">
                Weight: {r.weight}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
