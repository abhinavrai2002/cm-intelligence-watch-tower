"use client";

import React, { useState } from "react";
import {
  FileText,
  Download,
  Calendar,
  Layers,
  CheckCircle2,
  Filter,
  IndianRupee,
  FileSpreadsheet,
  Eye,
  Printer,
} from "lucide-react";
import { FinancialReportItem } from "@/types/financialIntelligence";
import { financialIntelligenceService } from "@/services/financialIntelligenceService";

interface FinancialReportsPanelProps {
  reports: FinancialReportItem[];
}

export const FinancialReportsPanel: React.FC<FinancialReportsPanelProps> = ({
  reports,
}) => {
  const [selectedReport, setSelectedReport] = useState<FinancialReportItem | null>(null);

  const handleDownloadCsv = () => {
    window.open(financialIntelligenceService.getExportCsvUrl(), "_blank");
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Executive Financial Audits & Standard Governance Reports
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Pre-compiled statutory dossiers, departmental absorption scorecards, and CAG/Treasury reconciliation briefs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-secondary/40 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Full CSV Ledger</span>
          </button>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {reports.map((rep) => (
          <div
            key={rep.report_id}
            className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3 flex flex-col justify-between hover:border-border hover:bg-secondary/30 transition-all group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-primary px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20">
                  {rep.report_id}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground">
                  {rep.financial_year}
                </span>
              </div>

              <h4 className="font-semibold text-foreground text-xs line-clamp-2 group-hover:text-primary transition-colors">
                {rep.title}
              </h4>

              <div className="space-y-1 text-xs pt-1 border-t border-border/40">
                <div className="flex justify-between text-muted-foreground">
                  <span>Outlay Analyzed:</span>
                  <span className="font-mono font-medium text-foreground">
                    ₹{rep.total_budget_cr.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Expenditure:</span>
                  <span className="font-mono font-medium text-emerald-400">
                    ₹{rep.total_expenditure_cr.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Mean Absorption:</span>
                  <span className="font-mono font-bold text-foreground">
                    {rep.avg_utilization_pct.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-border/40 flex items-center justify-between text-xs">
              <span className="text-[10px] text-muted-foreground truncate max-w-[110px]">
                {rep.generated_by}
              </span>
              <button
                onClick={() => setSelectedReport(rep)}
                className="inline-flex items-center gap-1 rounded bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-secondary/80 transition-colors"
              >
                <Eye className="h-3 w-3" />
                <span>View Brief</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Report Preview Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-border/80 bg-card p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-border/60 pb-4">
              <div>
                <span className="font-mono text-xs text-primary">{selectedReport.report_id}</span>
                <h3 className="text-base font-bold text-foreground mt-0.5">{selectedReport.title}</h3>
                <p className="text-xs text-muted-foreground">
                  Fiscal Year {selectedReport.financial_year} • Generated by {selectedReport.generated_by}
                </p>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-border/60 bg-secondary/30 p-3">
                  <span className="text-muted-foreground block text-[11px]">Total Allocation</span>
                  <span className="font-mono text-base font-bold text-foreground">
                    ₹{selectedReport.total_budget_cr.toLocaleString("en-IN")} Cr
                  </span>
                </div>
                <div className="rounded-lg border border-border/60 bg-secondary/30 p-3">
                  <span className="text-muted-foreground block text-[11px]">Total Expenditure</span>
                  <span className="font-mono text-base font-bold text-emerald-400">
                    ₹{selectedReport.total_expenditure_cr.toLocaleString("en-IN")} Cr
                  </span>
                </div>
                <div className="rounded-lg border border-border/60 bg-secondary/30 p-3">
                  <span className="text-muted-foreground block text-[11px]">Mean Utilization</span>
                  <span className="font-mono text-base font-bold text-primary">
                    {selectedReport.avg_utilization_pct.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-border/60 bg-secondary/20 p-4 space-y-2">
                <p className="font-semibold text-foreground">Executive Governance Abstract</p>
                <p className="text-muted-foreground leading-relaxed">
                  This statutory report compiles reconciled transactions across {selectedReport.records_count} budget heads and scheme accounts. Data has been corroborated against Bihar CFMS Treasury ledgers and RBI e-Kuber settlement records. The report is designated for executive review by the Chief Minister and Finance Department Leadership.
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Certified timestamp: {new Date(selectedReport.generated_at).toLocaleString()}</span>
                <span>Verification State: Reconciled & Audited</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-border/60">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 px-3 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Dossier</span>
              </button>
              <button
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Data CSV</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
