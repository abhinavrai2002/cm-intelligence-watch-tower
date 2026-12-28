"use client";

import React from "react";
import {
  FileText,
  Download,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Building,
  TrendingUp,
  Users,
  ShieldCheck,
} from "lucide-react";
import { EconomicOverviewKpis } from "@/types/economicIntelligence";

interface InvestmentReportingPanelProps {
  kpis: EconomicOverviewKpis | null;
  onExportCsv?: () => void;
  loading?: boolean;
}

export function InvestmentReportingPanel({
  kpis,
  onExportCsv,
  loading = false,
}: InvestmentReportingPanelProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Header and Print/Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Executive Investment Briefing & Cabinet Reporting
          </h3>
          <p className="text-xs text-muted-foreground">
            Synthesized industrial intelligence report for the Hon'ble Chief Minister & Chief Secretary review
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

      {/* Printable Executive Briefing Document Card */}
      <div className="p-6 rounded-xl border border-border bg-card space-y-6 shadow-sm print:border-none print:shadow-none">
        {/* Document Header */}
        <div className="border-b border-border pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <div className="text-[11px] font-bold text-primary uppercase tracking-widest">
              GOVERNMENT OF BIHAR • CHIEF MINISTER'S OFFICE
            </div>
            <h2 className="text-lg font-bold text-foreground">
              Industrial Investment & Economic Realization Report
            </h2>
            <div className="text-xs text-muted-foreground">
              Bihar Single Window Clearance (SIPB) & BIADA Land Telemetry
            </div>
          </div>

          <div className="text-right text-xs text-muted-foreground">
            <div>Generated: {new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}</div>
            <div className="font-semibold text-emerald-600">CONFIDENTIAL / EXECUTIVE ACCESS</div>
          </div>
        </div>

        {/* Executive Highlights Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 bg-muted/30 rounded-lg border border-border/60">
            <div className="text-[10px] text-muted-foreground uppercase font-semibold">Total Pipeline Capex</div>
            <div className="text-base font-bold text-foreground mt-0.5">
              ₹{kpis?.total_proposed_investment_cr.toLocaleString("en-IN")} Cr
            </div>
            <div className="text-[10px] text-muted-foreground">{kpis?.total_investment_proposals} Proposals</div>
          </div>

          <div className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/20">
            <div className="text-[10px] text-emerald-600 uppercase font-semibold">Capex on Ground</div>
            <div className="text-base font-bold text-emerald-600 mt-0.5">
              ₹{kpis?.realized_investment_cr.toLocaleString("en-IN")} Cr
            </div>
            <div className="text-[10px] text-emerald-600/80">{kpis?.realization_rate_pct.toFixed(1)}% Realized</div>
          </div>

          <div className="p-3 bg-purple-500/5 rounded-lg border border-purple-500/20">
            <div className="text-[10px] text-purple-600 uppercase font-semibold">Employment Realized</div>
            <div className="text-base font-bold text-purple-600 mt-0.5">
              {kpis?.actual_employment_generated.toLocaleString("en-IN")} Jobs
            </div>
            <div className="text-[10px] text-purple-600/80">Of {kpis?.estimated_employment.toLocaleString("en-IN")} committed</div>
          </div>

          <div className="p-3 bg-rose-500/5 rounded-lg border border-rose-500/20">
            <div className="text-[10px] text-rose-600 uppercase font-semibold">Delayed Units</div>
            <div className="text-base font-bold text-rose-600 mt-0.5">
              {kpis?.delayed_projects} Projects
            </div>
            <div className="text-[10px] text-rose-600/80">Requiring Inter-Dept Action</div>
          </div>
        </div>

        {/* Key Findings Prose */}
        <div className="space-y-3 text-xs leading-relaxed text-foreground/90">
          <h4 className="font-bold text-sm text-foreground">
            Executive Summary & Policy Interventions
          </h4>
          <p>
            1. <strong>Agro-Processing & Ethanol Momentum:</strong> The state continues to achieve high capex conversion in the biofuel and food processing sectors, with projects in Purnia (100 KLPD) and Begusarai operating at full capacity. The realization rate in Agro-Processing exceeds 71%, directly absorbing regional maize surplus.
          </p>
          <p>
            2. <strong>Textile & Leather Cluster Acceleration:</strong> Bela Industrial Area (Muzaffarpur) has emerged as an apparel hub. The second phase of plug-and-play shed construction is 90% occupied, providing immediate employment for returning skilled women workforce.
          </p>
          <p>
            3. <strong>Immediate Interventions Required:</strong> Two critical bottleneck escalations require Chief Secretary coordination:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
            <li>
              <strong className="text-foreground">Buxar Edible Oil Refinery (Adani Wilmar):</strong> Railway siding approval pending with East Central Railway HQ for &gt;90 days.
            </li>
            <li>
              <strong className="text-foreground">Kumhrar API Formulation Unit:</strong> Zero Liquid Discharge (ZLD) effluent consent pending with Bihar State Pollution Control Board.
            </li>
          </ul>
        </div>

        {/* Verification & Audit Note */}
        <div className="pt-4 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Cross-verified with Bihar SIPB Single Window Database & BIADA GIS Land MIS</span>
          </div>
          <span className="font-mono">DEMO DATA / PROVISIONAL</span>
        </div>
      </div>
    </div>
  );
}
