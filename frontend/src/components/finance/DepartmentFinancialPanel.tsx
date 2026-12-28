"use client";

import React, { useState } from "react";
import {
  Building2,
  TrendingUp,
  Percent,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Award,
} from "lucide-react";
import { DepartmentFinancialSummaryItem } from "@/types/financialIntelligence";

interface DepartmentFinancialPanelProps {
  departments: DepartmentFinancialSummaryItem[];
}

export const DepartmentFinancialPanel: React.FC<DepartmentFinancialPanelProps> = ({
  departments,
}) => {
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState<string>("all");

  const filtered = departments.filter((d) => {
    if (gradeFilter !== "all" && d.performance_grade !== gradeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!d.department_name.toLowerCase().includes(q) && !d.department_code.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  const getGradeBadge = (grade: string) => {
    switch (grade.toUpperCase()) {
      case "A":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "B":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      case "C":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      default:
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Departmental Absorption Scorecard & Performance Grades
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Comparative performance grading of state departments based on expenditure velocity and fiscal discipline
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search Department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-border/70 bg-secondary/30 pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary w-40 sm:w-48"
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Grades</option>
            <option value="A">Grade A (High Absorption)</option>
            <option value="B">Grade B (On Track)</option>
            <option value="C">Grade C (Moderate)</option>
            <option value="D">Grade D (Lagging)</option>
          </select>
        </div>
      </div>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((dept) => (
          <div
            key={dept.department_code}
            className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3 hover:border-border hover:bg-secondary/30 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-secondary">
                  {dept.department_code}
                </span>
                <h4 className="font-semibold text-foreground text-sm mt-1 line-clamp-1">
                  {dept.department_name}
                </h4>
              </div>
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold border ${getGradeBadge(dept.performance_grade)}`}>
                <Award className="h-3.5 w-3.5" />
                Grade {dept.performance_grade}
              </span>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-border/40">
              <div>
                <span className="text-[10px] text-muted-foreground block">Sanctioned</span>
                <span className="font-mono font-medium text-foreground">
                  ₹{dept.total_budget_cr.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr
                </span>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground block">Released</span>
                <span className="font-mono font-medium text-blue-400">
                  ₹{dept.funds_released_cr.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr
                </span>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground block">Expenditure</span>
                <span className="font-mono font-bold text-emerald-400">
                  ₹{dept.expenditure_cr.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="space-y-1.5 pt-1 border-t border-border/40 text-xs">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Budget Absorption</span>
                <span className="font-mono font-bold text-foreground">
                  {dept.utilization_pct.toFixed(1)}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    dept.utilization_pct >= 70
                      ? "bg-emerald-500"
                      : dept.utilization_pct >= 55
                      ? "bg-blue-500"
                      : "bg-amber-500"
                  }`}
                  style={{ width: `${Math.min(100, dept.utilization_pct)}%` }}
                />
              </div>
            </div>

            {/* Footer indicators */}
            <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/40">
              <span>{dept.active_schemes_count} Active Schemes</span>
              {dept.active_risks_count > 0 ? (
                <span className="text-rose-400 font-medium">
                  {dept.active_risks_count} Risk Identified
                </span>
              ) : (
                <span className="text-emerald-400">No Active Risks</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
