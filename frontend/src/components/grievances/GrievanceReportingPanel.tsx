"use client";

import React from "react";
import {
  FileText,
  Download,
  Printer,
  ShieldCheck,
  AlertTriangle,
  Building,
  CheckCircle2,
  Users,
} from "lucide-react";
import { GrievanceOverviewKpis } from "@/types/grievanceIntelligence";

interface GrievanceReportingPanelProps {
  kpis: GrievanceOverviewKpis | null;
  onExportCsv?: () => void;
  loading?: boolean;
}

export function GrievanceReportingPanel({
  kpis,
  onExportCsv,
  loading = false,
}: GrievanceReportingPanelProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Executive Grievance Briefing & Cabinet Redressal Review
          </h3>
          <p className="text-xs text-muted-foreground">
            Synthesized public grievance performance brief for the Hon'ble Chief Minister & Chief Secretary
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onExportCsv && (
            <button
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-border bg-card hover:bg-muted text-foreground transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download Dataset (.csv)
            </button>
          )}

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Executive Brief
          </button>
        </div>
      </div>

      {/* Printable Briefing Card */}
      <div className="p-6 rounded-xl border border-border bg-card space-y-6 shadow-sm print:border-none print:shadow-none">
        {/* Document Header */}
        <div className="border-b border-border pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <div className="text-[11px] font-bold text-primary uppercase tracking-widest">
              GOVERNMENT OF BIHAR • CHIEF MINISTER'S OFFICE
            </div>
            <h2 className="text-lg font-bold text-foreground">
              Public Grievance Redressal & Citizen Services Intelligence Report
            </h2>
            <div className="text-xs text-muted-foreground">
              Bihar Right to Public Grievance Redressal Act (BPGRA) & CM Janta Darbar Telemetry
            </div>
          </div>

          <div className="text-right text-xs text-muted-foreground">
            <div>Generated: {new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}</div>
            <div className="font-semibold text-emerald-600">CONFIDENTIAL / EXECUTIVE REVIEW</div>
          </div>
        </div>

        {/* Highlights Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 bg-muted/30 rounded-lg border border-border/60">
            <div className="text-[10px] text-muted-foreground uppercase font-semibold">Total Logged</div>
            <div className="text-base font-bold text-foreground mt-0.5">
              {kpis?.total_grievances_received.toLocaleString("en-IN")} Cases
            </div>
            <div className="text-[10px] text-muted-foreground">Across all 38 districts</div>
          </div>

          <div className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/20">
            <div className="text-[10px] text-emerald-600 uppercase font-semibold">Resolved / Disposed</div>
            <div className="text-base font-bold text-emerald-600 mt-0.5">
              {kpis?.grievances_resolved.toLocaleString("en-IN")}
            </div>
            <div className="text-[10px] text-emerald-600/80">{kpis?.resolution_rate_pct.toFixed(1)}% Resolution Rate</div>
          </div>

          <div className="p-3 bg-teal-500/5 rounded-lg border border-teal-500/20">
            <div className="text-[10px] text-teal-600 uppercase font-semibold">SLA Compliance</div>
            <div className="text-base font-bold text-teal-600 mt-0.5">
              {kpis?.sla_compliance_rate_pct.toFixed(1)}%
            </div>
            <div className="text-[10px] text-teal-600/80">Avg {kpis?.avg_resolution_days.toFixed(1)} days turnaround</div>
          </div>

          <div className="p-3 bg-rose-500/5 rounded-lg border border-rose-500/20">
            <div className="text-[10px] text-rose-600 uppercase font-semibold">Overdue Breaches</div>
            <div className="text-base font-bold text-rose-600 mt-0.5">
              {kpis?.grievances_overdue.toLocaleString("en-IN")} Cases
            </div>
            <div className="text-[10px] text-rose-600/80">Exceeding statutory timeframe</div>
          </div>
        </div>

        {/* Executive Findings */}
        <div className="space-y-3 text-xs leading-relaxed text-foreground/90">
          <h4 className="font-bold text-sm text-foreground">
            Executive Summary & Redressal Hotspots
          </h4>
          <p>
            1. <strong>Statutory Redressal Velocity:</strong> Bihar's Right to Public Grievance Redressal Act (BPGRA) platforms maintain an overall 86.6% disposal rate, with 89.4% of cases closed within designated statutory timelines. Average lead time across all categories stands at 16.8 days.
          </p>
          <p>
            2. <strong>Critical Departmental Backlogs:</strong> Revenue & Land Reforms (mutation delays) and Rural Works (culvert/road damages) account for 43.7% of all overdue breaches statewide. Circle Officers in Bhagalpur (Kahalgaon) and Barh (Patna) have been flagged for unexplained delays exceeding 90 days.
          </p>
          <p>
            3. <strong>Immediate Executive Interventions Required:</strong>
          </p>
          <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
            <li>
              <strong className="text-foreground">Danapur Distribution Transformer Burnout (Energy):</strong> Rapid commercial overload on 100kVA transformers causing repeated 1912 complaints. Policy intervention recommended to upgrade to 200kVA under RDSS.
            </li>
            <li>
              <strong className="text-foreground">Purnia Maranga Piped Water Rupture (PHED):</strong> Uncoordinated underground fiber trenching severed shallow HDPE drinking water lines; inter-departmental RoW coordination mandated.
            </li>
            <li>
              <strong className="text-foreground">Primary Health Center Night Absenteeism (Health):</strong> Show-cause issued by Civil Surgeon Samastipur; biometric geo-fencing instituted for 24x7 rosters.
            </li>
          </ul>
        </div>

        {/* Verification & Privacy Audit Note */}
        <div className="pt-4 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Audited with BPGRA Lok Shikayat Database • Citizen Privacy Fully Masked</span>
          </div>
          <span className="font-mono">DEMO DATA / PROVISIONAL</span>
        </div>
      </div>
    </div>
  );
}
