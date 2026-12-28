"use client";

import React, { useState } from "react";
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Building2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { DepartmentOverviewItem } from "@/types/departmentIntelligence";
import { DepartmentIntelligenceService } from "@/services/departmentIntelligenceService";

interface DepartmentReportingPanelProps {
  departments: DepartmentOverviewItem[];
}

export function DepartmentReportingPanel({
  departments,
}: DepartmentReportingPanelProps) {
  const [reportType, setReportType] = useState<string>("PERFORMANCE");
  const [selectedDept, setSelectedDept] = useState<string>("ALL");

  const reportTypes = [
    {
      id: "PERFORMANCE",
      title: "Departmental Performance & KPI Scorecard",
      desc: "Comprehensive evaluation of composite scores, performance grades, and status across all departments.",
    },
    {
      id: "PROJECTS",
      title: "Capital Works & Project Implementation Report",
      desc: "Analysis of active, completed, and delayed infrastructure works with expenditure analysis.",
    },
    {
      id: "SCHEMES",
      title: "Flagship Schemes Saturation & Financial Utilization",
      desc: "Beneficiary reach, target saturation %, and unspent balances under major state missions.",
    },
    {
      id: "BOTTLENECKS",
      title: "Interdepartmental Clearances & Bottleneck Audit",
      desc: "Right of Way delays, land acquisitions, and statutory approvals pending between departments.",
    },
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    window.open(DepartmentIntelligenceService.getCsvExportUrl(), "_blank");
  };

  return (
    <div className="bg-card border border-border/80 rounded-xl shadow-sm overflow-hidden p-5 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <h3 className="text-base font-bold text-foreground flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <span>Departmental Intelligence Reporting Center</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Generate and export official governance reports, KPI scorecards, and cross-department audit dossiers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-border hover:bg-muted text-foreground transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Full CSV</span>
          </button>
        </div>
      </div>

      {/* Report Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {reportTypes.map((rt) => (
          <div
            key={rt.id}
            onClick={() => setReportType(rt.id)}
            className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
              reportType === rt.id
                ? "bg-accent/40 border-primary ring-1 ring-primary/40 shadow-sm"
                : "bg-muted/10 border-border/70 hover:bg-muted/30"
            }`}
          >
            <h4 className="font-bold text-xs text-foreground">{rt.title}</h4>
            <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
              {rt.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Report Preview Container */}
      <div className="p-4 rounded-xl border border-border/70 bg-muted/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/40 pb-3 text-xs">
          <div>
            <span className="font-bold text-foreground text-sm">
              {reportTypes.find((r) => r.id === reportType)?.title}
            </span>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Reporting Scope: All 14 Administrative Departments • Reporting Period: FY 2025-26 (Up to 2026-Q1)
            </div>
          </div>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground font-semibold">
            STATUS: DEMO DATA / PROVISIONAL
          </span>
        </div>

        {/* Report Summary Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/60 text-[10px] uppercase font-bold text-muted-foreground bg-muted/40">
                <th className="py-2 px-3">Department</th>
                <th className="py-2 px-3 text-center">Score</th>
                <th className="py-2 px-3 text-center">Grade</th>
                <th className="py-2 px-3 text-right">Allocated (Cr)</th>
                <th className="py-2 px-3 text-right">Utilized (Cr)</th>
                <th className="py-2 px-3 text-center">Utilization %</th>
                <th className="py-2 px-3 text-center">Active Works</th>
                <th className="py-2 px-3 text-center">CM Commitments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {departments.map((dept) => (
                <tr key={dept.code} className="hover:bg-muted/20">
                  <td className="py-2 px-3 font-semibold text-foreground">
                    {dept.name}
                  </td>
                  <td className="py-2 px-3 text-center font-bold text-foreground">
                    {dept.performance_score.toFixed(1)}
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className="font-bold text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                      {dept.performance_grade}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right text-muted-foreground">
                    ₹{dept.budget_allocated_cr.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right font-medium text-emerald-600">
                    ₹{dept.budget_utilized_cr.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-center font-semibold text-foreground">
                    {dept.utilization_percentage.toFixed(1)}%
                  </td>
                  <td className="py-2 px-3 text-center text-muted-foreground">
                    {dept.active_projects_count}
                  </td>
                  <td className="py-2 px-3 text-center font-bold text-cyan-600">
                    {dept.active_cm_commitments_count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
