"use client";

import React, { useState } from "react";
import {
  Scale,
  Building2,
  TrendingUp,
  Award,
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
} from "lucide-react";
import {
  DepartmentOverviewItem,
  DepartmentComparisonResponse,
} from "@/types/departmentIntelligence";
import { DepartmentIntelligenceService } from "@/services/departmentIntelligenceService";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatCurrencyCr } from "@/lib/utils";

interface DepartmentComparisonPanelProps {
  availableDepartments: DepartmentOverviewItem[];
}

export function DepartmentComparisonPanel({
  availableDepartments,
}: DepartmentComparisonPanelProps) {
  const [selectedCodes, setSelectedCodes] = useState<string[]>([
    "DEPT-RCD",
    "DEPT-HLT",
    "DEPT-EDU",
  ]);
  const [comparison, setComparison] = useState<DepartmentComparisonResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleToggleCode = (code: string) => {
    if (selectedCodes.includes(code)) {
      if (selectedCodes.length > 2) {
        setSelectedCodes(selectedCodes.filter((c) => c !== code));
      }
    } else {
      if (selectedCodes.length < 4) {
        setSelectedCodes([...selectedCodes, code]);
      }
    }
  };

  const handleCompare = () => {
    setLoading(true);
    DepartmentIntelligenceService.compareDepartments(selectedCodes)
      .then((res) => {
        if (res.data) {
          setComparison(res.data);
        }
      })
      .finally(() => setLoading(false));
  };

  React.useEffect(() => {
    handleCompare();
  }, [selectedCodes]);

  return (
    <div className="bg-card border border-border/80 rounded-xl shadow-sm overflow-hidden p-5 space-y-5">
      {/* Header & Department Selectors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <h3 className="text-base font-bold text-foreground flex items-center gap-2">
            <Scale className="w-4 h-4 text-primary" />
            <span>Multi-Department Comparative Benchmarking</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Select 2 to 4 government departments for side-by-side policy and execution analysis.
          </p>
        </div>

        {/* Selected Department Badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          {availableDepartments.map((dept) => {
            const isSelected = selectedCodes.includes(dept.code);
            return (
              <button
                key={dept.code}
                onClick={() => handleToggleCode(dept.code)}
                className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary font-bold shadow-sm"
                    : "bg-muted/40 border-border/60 text-muted-foreground hover:bg-muted"
                }`}
              >
                {dept.short_name}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="h-48 flex items-center justify-center text-xs text-muted-foreground">
          Calculating comparative matrix...
        </div>
      ) : !comparison || comparison.departments.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-xs text-muted-foreground">
          Select departments above to render comparative breakdown.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Side-by-Side Comparison Cards */}
          <div className={`grid grid-cols-1 md:grid-cols-${comparison.departments.length} gap-4`}>
            {comparison.departments.map((dept) => (
              <div
                key={dept.code}
                className="p-4 rounded-xl border border-border/80 bg-muted/10 space-y-3"
              >
                {/* Department Header */}
                <div className="flex items-start justify-between border-b border-border/40 pb-2">
                  <div>
                    <h4 className="font-bold text-sm text-foreground">{dept.short_name}</h4>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {dept.code}
                    </span>
                  </div>
                  <StatusBadge status={dept.performance_status} />
                </div>

                {/* Score & Grade */}
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Performance Score:</span>
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-base text-foreground">
                      {dept.performance_score.toFixed(1)}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                      {dept.performance_grade}
                    </span>
                  </div>
                </div>

                {/* Financial Utilization */}
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Budget Allocated:</span>
                    <span className="font-semibold text-foreground">
                      ₹{dept.budget_allocated_cr.toLocaleString()} Cr
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Budget Utilized:</span>
                    <span className="font-semibold text-emerald-600">
                      ₹{dept.budget_utilized_cr.toLocaleString()} Cr ({dept.utilization_percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden mt-1">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${Math.min(100, dept.utilization_percentage)}%` }}
                    />
                  </div>
                </div>

                {/* Projects Portfolio */}
                <div className="space-y-1 text-xs border-t border-border/40 pt-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Active Projects:</span>
                    <span className="font-bold text-foreground">
                      {dept.active_projects_count}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delayed Projects:</span>
                    <span className={`font-semibold ${dept.delayed_projects_count > 0 ? "text-red-500" : "text-muted-foreground"}`}>
                      {dept.delayed_projects_count}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Completed:</span>
                    <span className="text-muted-foreground">
                      {dept.completed_projects_count}
                    </span>
                  </div>
                </div>

                {/* CM Commitments */}
                <div className="space-y-1 text-xs border-t border-border/40 pt-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">CM Directives:</span>
                    <span className="font-bold text-cyan-600">
                      {dept.active_cm_commitments_count}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Overdue Directives:</span>
                    <span className={`font-semibold ${dept.overdue_cm_commitments_count > 0 ? "text-rose-500" : "text-muted-foreground"}`}>
                      {dept.overdue_cm_commitments_count}
                    </span>
                  </div>
                </div>

                {/* Leadership */}
                <div className="text-[11px] text-muted-foreground border-t border-border/40 pt-2">
                  <div>Minister: <strong className="text-foreground">{dept.minister_in_charge || "N/A"}</strong></div>
                  <div className="truncate">ACS: <strong className="text-foreground">{dept.additional_chief_secretary || "N/A"}</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
