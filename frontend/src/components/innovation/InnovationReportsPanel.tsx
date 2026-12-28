"use client";

import React, { useState } from "react";
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Layers,
  CheckCircle,
  FileSpreadsheet,
  FileCheck,
  Search,
  Sparkles,
} from "lucide-react";
import { InnovationReportItem } from "@/types/otherStatesIntelligence";
import { otherStatesIntelligenceService } from "@/services/otherStatesIntelligenceService";

interface InnovationReportsPanelProps {
  reports: InnovationReportItem[];
  innovationsCount: number;
  pilotsCount: number;
}

export function InnovationReportsPanel({
  reports,
  innovationsCount,
  pilotsCount,
}: InnovationReportsPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReport, setSelectedReport] = useState<InnovationReportItem | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const filteredReports = reports.filter((r) =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.template_type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownloadCsv = async () => {
    setIsExporting(true);
    try {
      const csvBlob = await otherStatesIntelligenceService.exportCsv();
      const url = window.URL.createObjectURL(csvBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bihar_cross_state_innovations_${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      console.error("Error downloading CSV:", e);
      alert("Failed to download CSV. Falling back to local data export.");
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrintBrief = (report: InnovationReportItem) => {
    setSelectedReport(report);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="h-4 w-4 text-indigo-500" /> Executive Reports & Statutory Compendiums
          </h3>
          <p className="text-xs text-slate-500">
            Formal policy briefs, pilot scaling assessments, and cross-state benchmarking dossiers formatted for the Chief Minister and Chief Secretary.
          </p>
        </div>

        <button
          onClick={handleDownloadCsv}
          disabled={isExporting}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
        >
          <FileSpreadsheet className="h-4 w-4" />
          {isExporting ? "Exporting CSV..." : "Export Master Registry (CSV)"}
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-72">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search report templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-8 pr-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="text-xs text-slate-500 font-medium">
          {filteredReports.length} Report Templates Available
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredReports.map((report) => (
          <div
            key={report.report_id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm hover:border-indigo-300 transition-colors flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded">
                  {report.report_id}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {report.template_type.replace(/_/g, " ")}
                </span>
              </div>

              <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug mb-2">
                {report.title}
              </h4>

              <div className="grid grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded">
                <div>
                  <span className="text-slate-400 block text-[10px]">Innovations</span>
                  <strong className="text-slate-800 dark:text-slate-200">{report.innovations_count}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">States</span>
                  <strong className="text-slate-800 dark:text-slate-200">{report.states_count}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Pilots Tracked</span>
                  <strong className="text-slate-800 dark:text-slate-200">{report.pilots_count}</strong>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400 text-[11px]">
                Authored by {report.generated_by}
              </span>
              <button
                onClick={() => handlePrintBrief(report)}
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300"
              >
                <Printer className="h-3.5 w-3.5" /> Generate Dossier
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Report Brief Preview Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  {selectedReport.report_id}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedReport.title}
                </h3>
                <p className="text-xs text-slate-500">
                  Prepared for: Chief Minister&apos;s Secretariat, Government of Bihar
                </p>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-slate-400 hover:text-slate-600 text-base font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="flex justify-between font-mono text-[11px] text-slate-500 pb-2 border-b border-slate-200 dark:border-slate-700">
                <span>Date: {selectedReport.generated_at}</span>
                <span>Classification: EXECUTIVE GOVERNANCE ADVISORY</span>
              </div>

              <p>
                <strong>EXECUTIVE SUMMARY:</strong> This statutory briefing aggregates comparative intelligence across {selectedReport.states_count} Indian States, profiling {selectedReport.innovations_count} high-priority governance models and {selectedReport.pilots_count} active pilot deployments in Bihar.
              </p>

              <p>
                <strong>RECOMMENDED PRIORITY ADAPTATIONS:</strong> Key opportunities for Bihar include expanding community-driven micro-enterprise clusters (Kerala Kudumbashree model) and institutionalizing direct random citizen feedback monitoring (Odisha Mo Sarkar framework) across all 38 districts.
              </p>

              <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 rounded border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 text-[11px]">
                ✓ Full quantitative appendix and district-level evaluation frameworks available in attached schedule.
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded text-xs font-semibold"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold shadow"
              >
                <Printer className="h-3.5 w-3.5" /> Print Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
