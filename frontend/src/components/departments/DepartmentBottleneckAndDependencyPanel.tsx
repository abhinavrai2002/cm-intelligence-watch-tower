"use client";

import React, { useState, useEffect } from "react";
import {
  GitMerge,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  Layers,
  FileCheck,
} from "lucide-react";
import {
  DepartmentDependencyItem,
  DepartmentBottleneckItem,
} from "@/types/departmentIntelligence";
import { DepartmentIntelligenceService } from "@/services/departmentIntelligenceService";

export function DepartmentBottleneckAndDependencyPanel() {
  const [tab, setTab] = useState<"dependencies" | "bottlenecks">("dependencies");
  const [dependencies, setDependencies] = useState<DepartmentDependencyItem[]>([]);
  const [bottlenecks, setBottlenecks] = useState<DepartmentBottleneckItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      DepartmentIntelligenceService.getDependencies(),
      DepartmentIntelligenceService.getBottlenecks(),
    ])
      .then(([depRes, bnkRes]) => {
        if (depRes.data) setDependencies(depRes.data);
        if (bnkRes.data) setBottlenecks(bnkRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-card border border-border/80 rounded-xl shadow-sm overflow-hidden p-5 space-y-4">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <h3 className="text-base font-bold text-foreground flex items-center gap-2">
            <GitMerge className="w-4 h-4 text-primary" />
            <span>Bottlenecks & Interdepartmental Dependencies</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Rule-based detection of cross-department clearances, land acquisitions, and operational pipeline stalls.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
          <button
            onClick={() => setTab("dependencies")}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              tab === "dependencies"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Dependencies ({dependencies.length})
          </button>
          <button
            onClick={() => setTab("bottlenecks")}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              tab === "bottlenecks"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Bottlenecks ({bottlenecks.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-48 flex items-center justify-center text-xs text-muted-foreground">
          Loading governance dependencies & bottlenecks...
        </div>
      ) : tab === "dependencies" ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dependencies.map((dep) => (
              <div
                key={dep.dependency_id}
                className="p-4 rounded-xl border border-border/70 bg-muted/10 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-bold">
                      {dep.dependency_id}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        dep.severity === "CRITICAL"
                          ? "bg-rose-500/10 text-rose-600"
                          : dep.severity === "HIGH"
                          ? "bg-amber-500/10 text-amber-600"
                          : "bg-blue-500/10 text-blue-600"
                      }`}
                    >
                      {dep.severity}
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-foreground mt-2">
                    {dep.title}
                  </h4>

                  {/* Interdepartmental Flow */}
                  <div className="flex items-center gap-2 my-2 text-xs font-semibold">
                    <span className="bg-primary/10 text-primary px-2 py-0.5 rounded">
                      {dep.primary_department_code}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="bg-muted text-foreground px-2 py-0.5 rounded">
                      {dep.supporting_department_code}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-normal ml-auto">
                      Type: {dep.dependency_type.replace(/_/g, " ")}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {dep.description}
                  </p>
                </div>

                <div className="text-[11px] text-muted-foreground border-t border-border/40 pt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-500" />
                    <span>Resolution: {dep.expected_resolution_date || "Under review"}</span>
                  </div>
                  <span className="font-semibold text-foreground">
                    Status: {dep.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-3">
            {bottlenecks.map((bnk) => (
              <div
                key={bnk.bottleneck_id}
                className="p-4 rounded-xl border border-border/80 bg-muted/10 space-y-2.5"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-bold">
                      {bnk.bottleneck_id}
                    </span>
                    <span className="font-semibold text-xs text-primary bg-primary/10 px-2 py-0.5 rounded">
                      {bnk.department_code}
                    </span>
                    <span className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                      Rule: {bnk.triggering_rule}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600">
                    {bnk.severity} SEVERITY
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
                  <div className="p-2.5 rounded-lg border border-border/40 bg-card">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Observed Issue
                    </span>
                    <p className="text-foreground mt-1 text-xs">
                      {bnk.observed_issue}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg border border-border/40 bg-card">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                      Inferred Bottleneck
                    </span>
                    <p className="text-foreground mt-1 text-xs">
                      {bnk.inferred_bottleneck}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg border border-primary/30 bg-primary/5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                      Proposed Governance Action
                    </span>
                    <p className="text-foreground font-medium mt-1 text-xs">
                      {bnk.proposed_action}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
