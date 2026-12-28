"use client";

import React, { useState } from "react";
import {
  Building2,
  Search,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { DepartmentGrievanceItem } from "@/types/grievanceIntelligence";

interface DepartmentGrievancePanelProps {
  departments: DepartmentGrievanceItem[];
  onSelectDepartment?: (deptCode: string) => void;
  loading?: boolean;
}

export function DepartmentGrievancePanel({
  departments,
  onSelectDepartment,
  loading = false,
}: DepartmentGrievancePanelProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = departments.filter((d) => {
    return (
      d.department_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.department_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.top_category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />
            Departmental Grievance Performance & Backlog Analysis
          </h3>
          <p className="text-xs text-muted-foreground">
            Accountability tracking across secretariat departments, backlog concentrations, and statutory SLA compliance
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search department, category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Grid of Department Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 bg-card border border-border/60 rounded-lg animate-pulse" />
          ))
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-8 text-center text-xs text-muted-foreground">
            No departments found matching search query.
          </div>
        ) : (
          filtered.map((d) => (
            <div
              key={d.department_code}
              onClick={() => onSelectDepartment && onSelectDepartment(d.department_code)}
              className="p-4 rounded-lg border border-border/70 bg-card hover:border-primary/50 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                    {d.department_code}
                  </span>
                  {d.critical_backlog && (
                    <span className="text-[9px] px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 font-bold border border-rose-500/30">
                      HIGH BACKLOG
                    </span>
                  )}
                </div>

                <h4 className="text-xs font-bold text-foreground line-clamp-1">{d.department_name}</h4>
                <div className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                  Primary Area: {d.top_category}
                </div>
              </div>

              {/* Caseload stats */}
              <div className="grid grid-cols-3 gap-1 p-2 rounded bg-muted/40 border border-border/40 text-center text-xs">
                <div>
                  <div className="text-[10px] text-muted-foreground">Total</div>
                  <div className="font-semibold text-foreground">{d.total_grievances.toLocaleString("en-IN")}</div>
                </div>
                <div>
                  <div className="text-[10px] text-amber-600">Pending</div>
                  <div className="font-bold text-amber-600">{d.pending_grievances.toLocaleString("en-IN")}</div>
                </div>
                <div>
                  <div className="text-[10px] text-rose-600">Overdue</div>
                  <div className="font-bold text-rose-600">{d.overdue_grievances}</div>
                </div>
              </div>

              {/* Progress and SLAs */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Disposal Rate</span>
                  <span className="font-bold text-foreground">{d.resolution_rate_pct}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, d.resolution_rate_pct)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                  <span>SLA Compliance: <strong className="text-teal-600">{d.sla_compliance_rate_pct}%</strong></span>
                  <span>Avg: <strong className="text-foreground">{d.avg_resolution_days} d</strong></span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
