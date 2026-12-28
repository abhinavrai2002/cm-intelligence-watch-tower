"use client";

import React from "react";
import {
  FileText,
  Printer,
  Download,
  Calendar,
  Building2,
  MapPin,
  Flame,
  AlertOctagon,
  CheckCircle2,
} from "lucide-react";
import { MediaOverviewKpis } from "@/types/mediaIntelligence";

interface MediaReportingPanelProps {
  reportData?: any;
  kpis: MediaOverviewKpis;
  onExportCsv: () => void;
}

export const MediaReportingPanel: React.FC<MediaReportingPanelProps> = ({
  reportData,
  kpis,
  onExportCsv,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const emerging = reportData?.top_emerging_issues || [];
  const critical = reportData?.critical_issues || [];
  const topDistricts = reportData?.top_districts_by_workload || [];
  const topDepts = reportData?.top_departments_by_workload || [];

  return (
    <div className="space-y-4">
      {/* 1. Header Toolbar */}
      <div className="rounded-xl border border-border bg-card p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              Executive Media Intelligence Briefing
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Standardized governance intelligence brief formatted for Hon&apos;ble Chief Minister and Chief Secretary review
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 text-xs font-semibold transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Brief
          </button>
          <button
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download Data (CSV)
          </button>
        </div>
      </div>

      {/* 2. Formatted Printable Document Container */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
        {/* Document Header */}
        <div className="border-b border-border/80 pb-4 text-center">
          <div className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">
            Government of Bihar • Information & Public Relations Department
          </div>
          <h2 className="text-lg font-bold text-foreground">
            CM INTELLIGENCE WATCHTOWER — EXECUTIVE MEDIA BRIEF
          </h2>
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground mt-2">
            <span>Period: <strong>Last 30 Days (Rolling Intake)</strong></span>
            <span>•</span>
            <span>Classification: <strong className="text-amber-600">PROVISIONAL / DEMO DATA</strong></span>
            <span>•</span>
            <span>Generated: {new Date().toLocaleDateString("en-IN")}</span>
          </div>
        </div>

        {/* Executive KPI Summary Grid */}
        <div>
          <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2.5">
            Key Telemetry Roll-Up
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-border bg-muted/20">
              <span className="text-muted-foreground block text-[11px]">Total Monitored Articles</span>
              <span className="text-lg font-bold text-foreground">{kpis.total_monitored_articles.toLocaleString()}</span>
            </div>
            <div className="p-3 rounded-lg border border-border bg-muted/20">
              <span className="text-muted-foreground block text-[11px]">Active Public Issues</span>
              <span className="text-lg font-bold text-foreground">{kpis.active_public_issues}</span>
            </div>
            <div className="p-3 rounded-lg border border-border bg-muted/20">
              <span className="text-muted-foreground block text-[11px]">Critical Escalations</span>
              <span className="text-lg font-bold text-red-600">{kpis.critical_issues}</span>
            </div>
            <div className="p-3 rounded-lg border border-border bg-muted/20">
              <span className="text-muted-foreground block text-[11px]">Response Documentation Rate</span>
              <span className="text-lg font-bold text-emerald-600">
                {kpis.active_public_issues > 0
                  ? ((kpis.issues_with_documented_response / kpis.active_public_issues) * 100).toFixed(1)
                  : "0"}%
              </span>
            </div>
          </div>
        </div>

        {/* Emerging Issues Section */}
        <div>
          <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-500" />
            Top Emerging Public Concerns Requiring Anticipatory Action
          </h4>
          <div className="overflow-x-auto rounded-lg border border-border/80">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                <tr>
                  <th className="p-2.5">Issue ID & Title</th>
                  <th className="p-2.5">Location & Dept</th>
                  <th className="p-2.5">Priority</th>
                  <th className="p-2.5">Surge Signal Rationale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {emerging.map((iss: any) => (
                  <tr key={iss.issue_id}>
                    <td className="p-2.5 font-semibold text-foreground">
                      <span className="font-mono text-primary mr-1">[{iss.issue_id}]</span>
                      {iss.issue_title}
                    </td>
                    <td className="p-2.5 text-muted-foreground whitespace-nowrap">
                      {iss.district_name} • {iss.department_name}
                    </td>
                    <td className="p-2.5 font-bold text-orange-600">
                      {iss.severity} ({iss.priority_score})
                    </td>
                    <td className="p-2.5 text-muted-foreground text-[11px]">
                      {iss.emerging_reason || "Multi-outlet volume spike"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Workload Matrix: Top Districts & Departments */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-primary" />
              Districts with Highest Public Concern Caseload
            </h4>
            <div className="rounded-lg border border-border/80 overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-2">District</th>
                    <th className="p-2">Active Issues</th>
                    <th className="p-2">Critical</th>
                    <th className="p-2">Response Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {topDistricts.map((d: any) => (
                    <tr key={d.district_code}>
                      <td className="p-2 font-semibold text-foreground">{d.district_name}</td>
                      <td className="p-2 font-bold">{d.active_issues}</td>
                      <td className="p-2 text-red-600 font-semibold">{d.critical_issues || 0}</td>
                      <td className="p-2 text-emerald-600 font-semibold">{d.response_rate_pct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-primary" />
              Departments with Highest Public Media Inquiries
            </h4>
            <div className="rounded-lg border border-border/80 overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-2">Department</th>
                    <th className="p-2">Active Issues</th>
                    <th className="p-2">Documented Responses</th>
                    <th className="p-2">Turnaround %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {topDepts.map((dept: any) => (
                    <tr key={dept.department_code}>
                      <td className="p-2 font-semibold text-foreground">{dept.department_name}</td>
                      <td className="p-2 font-bold">{dept.active_issues}</td>
                      <td className="p-2 font-semibold">{dept.responses_documented}</td>
                      <td className="p-2 text-emerald-600 font-semibold">{dept.response_rate_pct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Verification Summary */}
        <div className="p-3.5 rounded-xl border border-emerald-300 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/20 text-xs space-y-1">
          <div className="font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Fact-Check & Rebuttal Turnaround Performance:
          </div>
          <p className="text-muted-foreground leading-relaxed">
            State Cyber Unit & DPRO Fact-Check Desks achieved average rumor debunk turnaround of 45 minutes across viral claims. Official rebuttals distributed to 40+ media handles, preventing misinformation escalation.
          </p>
        </div>
      </div>
    </div>
  );
};
