"use client";

import React, { useState } from "react";
import {
  FileText,
  Download,
  CheckCircle2,
  Calendar,
  Building2,
  Printer,
  Sparkles,
} from "lucide-react";
import { DirectiveReportItem } from "@/types/cmDirectives";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface DirectiveReportsPanelProps {
  reports: DirectiveReportItem[];
  onDownloadReport: (templateType: string) => void;
}

const EXTENDED_TEMPLATES = [
  {
    report_id: "REP-DIR-01",
    template_type: "EXECUTIVE_DIRECTIVE_STATUS",
    title: "CM Executive Directive Status Dossier (Comprehensive Statewide Review)",
    description: "Full administrative ledger of all directives, including compliance velocity, lead departments, and completion status.",
    directives_count: 48,
    departments_count: 18,
    frequency: "Daily / Realtime",
  },
  {
    report_id: "REP-DIR-02",
    template_type: "OVERDUE_DIRECTIVES_AUDIT",
    title: "Overdue & High-Risk Directives Escalation Register",
    description: "Detailed failure analysis of directives exceeding SLA windows, stalled milestones, and escalated interventions.",
    directives_count: 6,
    departments_count: 4,
    frequency: "Weekly",
  },
  {
    report_id: "REP-DIR-03",
    template_type: "DEPARTMENTAL_COMPLIANCE_SCORECARD",
    title: "Departmental Directive Compliance & Execution Scorecard",
    description: "Comparative departmental performance ranking based on compliance velocity, response rate, and verified closures.",
    directives_count: 48,
    departments_count: 44,
    frequency: "Fortnightly",
  },
  {
    report_id: "REP-DIR-04",
    template_type: "DISTRICT_DIRECTIVES_IMPLEMENTATION",
    title: "District Collectors Conference: Directive Implementation Matrix",
    description: "District magistrate accountability matrix mapping field execution, land acquisition, and local hurdle clearances.",
    directives_count: 32,
    departments_count: 12,
    frequency: "Monthly",
  },
  {
    report_id: "REP-DIR-05",
    template_type: "EVIDENCE_VERIFICATION_AUDIT",
    title: "Directive Evidence Verification & Closure Audit Dossier",
    description: "Statutory proof of completion: geo-tagged imagery, third-party audit reports, and executive sign-off records.",
    directives_count: 16,
    departments_count: 8,
    frequency: "On-Demand",
  },
  {
    report_id: "REP-DIR-06",
    template_type: "MILESTONE_SLA_ADHERENCE",
    title: "15-Day Milestone Compliance & SLA Adherence Summary",
    description: "Granular breakdown of task-level execution velocity against baseline scheduled completion dates.",
    directives_count: 48,
    departments_count: 22,
    frequency: "Fortnightly",
  },
  {
    report_id: "REP-DIR-07",
    template_type: "DEPENDENCY_BOTTLENECK_REPORT",
    title: "Inter-Departmental Dependency & Bottlenecks Analysis",
    description: "Identifies multi-department hurdles, utility pipeline clearances, forest approvals, and land disputes.",
    directives_count: 14,
    departments_count: 9,
    frequency: "Weekly",
  },
  {
    report_id: "REP-DIR-08",
    template_type: "FLAGSHIP_INFRASTRUCTURE_AUDIT",
    title: "Infrastructure Flagship Directives Physical vs Financial Audit",
    description: "Physical progress percentage correlated with fund expenditure and measurement book sign-offs.",
    directives_count: 24,
    departments_count: 6,
    frequency: "Monthly",
  },
  {
    report_id: "REP-DIR-09",
    template_type: "GRIEVANCE_ORIGIN_DIRECTIVES",
    title: "Public Grievance Origin Directive Resolution Report",
    description: "Directives originating from Janta Darbar and Lok Shikayat Nivaran with citizen satisfaction audit.",
    directives_count: 11,
    departments_count: 7,
    frequency: "Monthly",
  },
  {
    report_id: "REP-DIR-10",
    template_type: "CABINET_DECISIONS_COMPLIANCE",
    title: "Cabinet Review Meeting Binding Decisions & Compliance Record",
    description: "Action items mandated by the Chief Minister during executive review sessions with tracking of nodal compliance.",
    directives_count: 28,
    departments_count: 16,
    frequency: "Fortnightly",
  },
];

export const DirectiveReportsPanel: React.FC<DirectiveReportsPanelProps> = ({
  onDownloadReport,
}) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownload = (templateType: string, id: string) => {
    setDownloadingId(id);
    onDownloadReport(templateType);
    setTimeout(() => {
      setDownloadingId(null);
    }, 1200);
  };

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Statutory Directive Dossiers & Briefing Book Generator
            </h4>
            <p className="text-xs text-muted-foreground">
              Official exportable dossiers formatted for Cabinet meetings, Chief Secretary reviews, and District Collector conferences.
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-xs font-mono text-emerald-700 dark:text-emerald-300 border-emerald-300">
          10 Standardized Templates Active
        </Badge>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {EXTENDED_TEMPLATES.map((tmpl) => (
          <div
            key={tmpl.report_id}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                  {tmpl.report_id}
                </span>
                <span className="text-[10px] text-muted-foreground font-mono">{tmpl.frequency}</span>
              </div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">
                {tmpl.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {tmpl.description}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="text-[11px] text-muted-foreground font-mono">
                {tmpl.directives_count} Directives | {tmpl.departments_count} Depts
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownload(tmpl.template_type, tmpl.report_id)}
                disabled={downloadingId === tmpl.report_id}
                className="text-xs h-7 flex items-center gap-1.5"
              >
                {downloadingId === tmpl.report_id ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    Download CSV
                  </>
                )}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
