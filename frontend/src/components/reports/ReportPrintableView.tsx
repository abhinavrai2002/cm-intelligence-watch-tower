"use client";

import React from "react";
import {
  Printer,
  X,
  FileText,
  Shield,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
} from "lucide-react";
import { ReportDetailItem } from "@/types/reports";
import { Button } from "@/components/ui/Button";

interface ReportPrintableViewProps {
  isOpen: boolean;
  onClose: () => void;
  report: ReportDetailItem | null;
}

export const ReportPrintableView: React.FC<ReportPrintableViewProps> = ({
  isOpen,
  onClose,
  report,
}) => {
  if (!isOpen || !report) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm p-4 sm:p-6 flex justify-center animate-in fade-in">
      <div className="relative w-full max-w-4xl bg-white text-slate-900 rounded-xl shadow-2xl overflow-hidden flex flex-col my-auto border border-slate-300 print:border-none print:shadow-none print:m-0 print:w-full print:max-w-none">
        {/* Floating action bar (Hidden on print) */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-3 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="h-4 w-4 text-saffron-400" />
            <span className="text-xs font-bold tracking-wide">
              Official Executive Print Preview • {report.report_id}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              size="sm"
              onClick={handlePrint}
              className="text-xs bg-saffron-500 hover:bg-saffron-600 text-slate-950 font-bold border-none gap-1.5"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save as PDF
            </Button>
            <button
              onClick={onClose}
              className="p-1 rounded-md text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE DOSSIER SHEET (Styled for A4 / Letter) */}
        <div className="p-8 sm:p-12 space-y-8 bg-white print:p-0">
          {/* Official Emblem & Header */}
          <div className="border-b-2 border-slate-900 pb-6 text-center space-y-2">
            <div className="inline-block p-2 rounded-full border border-slate-800 text-slate-900 mb-1">
              <span className="text-xs font-serif font-black tracking-widest uppercase">
                GOVERNMENT OF BIHAR
              </span>
            </div>
            <h1 className="text-2xl font-serif font-black tracking-tight text-slate-950 uppercase">
              Chief Minister&apos;s Secretariat
            </h1>
            <h2 className="text-sm font-semibold tracking-widest text-slate-700 uppercase">
              CM Intelligence Watchtower • Executive Governance Dossier
            </h2>
            <div className="text-[11px] font-mono text-slate-500 pt-1">
              Report Ref: <span className="font-bold text-slate-900">{report.report_id}</span> | Version: v{report.version}.0 | Security: <span className="font-bold text-slate-900 uppercase">[{report.classification}]</span>
            </div>
          </div>

          {/* Report Title & Metadata Table */}
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest">
                  {report.category} Intelligence Brief
                </span>
                <h3 className="text-xl font-bold text-slate-950 leading-tight">
                  {report.title}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <span className="inline-block px-2.5 py-1 text-[11px] font-bold rounded border border-slate-300 bg-slate-50 text-slate-900 uppercase">
                  Status: {report.status}
                </span>
              </div>
            </div>

            {/* Official Metadata Grid */}
            <div className="grid grid-cols-4 border border-slate-300 rounded text-xs divide-x divide-slate-300 bg-slate-50/70">
              <div className="p-2.5">
                <span className="text-[10px] text-slate-500 block uppercase font-medium">
                  Reporting Period
                </span>
                <span className="font-bold text-slate-900">{report.reporting_period}</span>
              </div>
              <div className="p-2.5">
                <span className="text-[10px] text-slate-500 block uppercase font-medium">
                  Span of Assessment
                </span>
                <span className="font-bold text-slate-900">{report.start_date} to {report.end_date}</span>
              </div>
              <div className="p-2.5">
                <span className="text-[10px] text-slate-500 block uppercase font-medium">
                  Financial Year
                </span>
                <span className="font-bold text-slate-900">{report.financial_year || "2026-27"}</span>
              </div>
              <div className="p-2.5">
                <span className="text-[10px] text-slate-500 block uppercase font-medium">
                  Audit Coverage
                </span>
                <span className="font-bold text-emerald-700">{report.data_coverage_pct}% Verified</span>
              </div>
            </div>
          </div>

          {/* Section 1: Executive Summary */}
          <div className="space-y-2 border-t border-slate-200 pt-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              1. Executive Summary & Administrative Context
            </h4>
            <p className="text-xs text-slate-700 leading-relaxed text-justify whitespace-pre-line">
              {report.summary_content || report.description || "Consolidated intelligence synthesized across state operational databases."}
            </p>
          </div>

          {/* Section 2: AI Analytical Synthesis */}
          {report.ai_summary_content && (
            <div className="space-y-2 border-t border-slate-200 pt-4 bg-slate-50/70 p-4 rounded border border-slate-200">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-saffron-600" />
                2. AI Analytical Synthesis & Executive Anomaly Alert
              </h4>
              <p className="text-xs text-slate-800 leading-relaxed text-justify whitespace-pre-line font-serif">
                {report.ai_summary_content}
              </p>
            </div>
          )}

          {/* Section 3: Sub-Sections & Structured Data */}
          {report.sections && report.sections.length > 0 && (
            <div className="space-y-4 border-t border-slate-200 pt-4">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                3. Sub-Divisional & Module Analytical Breakdowns
              </h4>
              <div className="space-y-3">
                {report.sections.map((sec, idx) => (
                  <div
                    key={sec.section_id || idx}
                    className="p-3.5 rounded border border-slate-200 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>3.{idx + 1} {sec.section_title}</span>
                      <span className="text-[10px] font-mono text-slate-500 uppercase">
                        [{sec.section_type}]
                      </span>
                    </div>
                    {typeof sec.content === "string" ? (
                      <p className="text-slate-700 leading-relaxed">{sec.content}</p>
                    ) : (
                      <pre className="p-2 rounded bg-slate-50 font-mono text-[10px] overflow-x-auto text-slate-800">
                        {JSON.stringify(sec.content, null, 2)}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 4: Traceability & Sign-Off Block */}
          <div className="border-t-2 border-slate-900 pt-8 mt-12 space-y-8">
            <div className="text-[11px] text-slate-500 italic text-justify leading-snug">
              Governance Traceability Declaration: This dossier was generated electronically by the CM Intelligence Watchtower Centralized Reporting Engine on behalf of the {report.generated_by}. Data points are sourced from state departments, CFMS Treasury reconciliation, BPGRA redressal, and SDRF field telemetry. Immutable cryptographic hash registered.
            </div>

            {/* Signature Lines */}
            <div className="grid grid-cols-3 gap-6 pt-6 text-center text-xs">
              <div className="space-y-8">
                <div className="border-b border-slate-400 pb-1 font-bold text-slate-900">
                  {report.generated_by_role || "Executive Analyst"}
                </div>
                <div className="text-[10px] text-slate-500">
                  Prepared & Synthesized By
                </div>
              </div>

              <div className="space-y-8">
                <div className="border-b border-slate-400 pb-1 font-bold text-slate-900">
                  Principal Secretary / Reviewing Officer
                </div>
                <div className="text-[10px] text-slate-500">
                  Administrative Review & Verification
                </div>
              </div>

              <div className="space-y-8">
                <div className="border-b border-slate-400 pb-1 font-bold text-slate-900">
                  Chief Minister&apos;s Secretariat
                </div>
                <div className="text-[10px] text-slate-500">
                  Executive Endorsement & Ratification
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
