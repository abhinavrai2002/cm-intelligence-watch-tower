"use client";

import React from "react";
import {
  Archive,
  Download,
  Eye,
  RefreshCw,
  Clock,
  Shield,
  RotateCcw,
} from "lucide-react";
import { ReportItem } from "@/types/reports";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface ReportArchivePanelProps {
  archivedReports: ReportItem[];
  isLoading?: boolean;
  onViewReport: (reportId: string) => void;
  onExportReport: (reportId: string, format: string) => void;
  onRefresh?: () => void;
}

export const ReportArchivePanel: React.FC<ReportArchivePanelProps> = ({
  archivedReports,
  isLoading = false,
  onViewReport,
  onExportReport,
  onRefresh,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Archive className="h-4 w-4 text-slate-500" />
            Historical Governance Report Archive
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Immutable archival ledger for historical Cabinet dossiers, audits, and past fiscal year compendiums.
          </p>
        </div>

        <Badge variant="outline" className="text-xs font-bold px-2 py-0.5">
          {archivedReports.length} Archived Dossiers
        </Badge>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-400">
          Loading archive...
        </div>
      ) : archivedReports.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400 space-y-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          <Archive className="h-6 w-6 mx-auto text-slate-300" />
          <p>No reports currently archived. Active reports remain in the primary ledger.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {archivedReports.map((item) => (
            <div
              key={item.report_id}
              className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-200">
                    {item.report_id}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    ARCHIVED
                  </Badge>
                  <span className="text-[10px] text-slate-400">
                    {item.reporting_period} • FY {item.financial_year || "2026-27"}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </div>
                <div className="text-[10px] text-slate-400">
                  Archived on {item.archived_at ? new Date(item.archived_at).toLocaleDateString() : "Historical record"}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewReport(item.report_id)}
                  className="h-7 text-[11px] gap-1"
                >
                  <Eye className="h-3 w-3" />
                  View
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onExportReport(item.report_id, "CSV")}
                  className="h-7 text-[11px] gap-1"
                >
                  <Download className="h-3 w-3" />
                  CSV
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
