"use client";

import React from "react";
import { Building2, CheckCircle2, AlertOctagon, TrendingUp } from "lucide-react";
import { DepartmentMediaItem } from "@/types/mediaIntelligence";

interface DepartmentMediaPanelProps {
  departments: DepartmentMediaItem[];
  onSelectDepartment?: (deptCode: string) => void;
}

export const DepartmentMediaPanel: React.FC<DepartmentMediaPanelProps> = ({
  departments,
  onSelectDepartment,
}) => {
  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-4">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            Departmental Media & Public Issue Intelligence
          </h3>
          <p className="text-xs text-muted-foreground">
            Caseload surveillance across government departments and remedial action turnaround
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border/80">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/50 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
            <tr>
              <th className="p-3">Department</th>
              <th className="p-3">Monitored Coverage</th>
              <th className="p-3">Active Issues</th>
              <th className="p-3">Critical Issues</th>
              <th className="p-3">Responses Logged</th>
              <th className="p-3">Response Rate</th>
              <th className="p-3">Top Recurring Concern</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {departments.map((dept) => (
              <tr
                key={dept.department_code}
                onClick={() => onSelectDepartment && onSelectDepartment(dept.department_code)}
                className="hover:bg-muted/40 cursor-pointer transition-colors"
              >
                <td className="p-3 font-semibold text-foreground flex items-center gap-1.5 whitespace-nowrap">
                  <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                  {dept.department_name}
                </td>

                <td className="p-3 font-bold text-foreground whitespace-nowrap">
                  {dept.total_articles.toLocaleString()}
                </td>

                <td className="p-3 whitespace-nowrap">
                  <span className="font-semibold text-foreground">
                    {dept.active_issues}
                  </span>
                </td>

                <td className="p-3 whitespace-nowrap">
                  {dept.critical_issues > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-100 dark:bg-red-950/60 px-1.5 py-0.2 rounded">
                      <AlertOctagon className="w-3 h-3 text-red-500" />
                      {dept.critical_issues}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>

                <td className="p-3 whitespace-nowrap font-medium text-foreground">
                  {dept.responses_documented} ({dept.verified_resolutions} verified)
                </td>

                <td className="p-3 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">
                      {dept.response_rate_pct}%
                    </span>
                    <div className="w-16 bg-muted rounded-full h-1.5">
                      <div
                        className="bg-primary h-1.5 rounded-full"
                        style={{ width: `${Math.min(100, dept.response_rate_pct)}%` }}
                      />
                    </div>
                  </div>
                </td>

                <td className="p-3 text-muted-foreground text-[11px] max-w-xs truncate">
                  {dept.top_recurring_issue}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
