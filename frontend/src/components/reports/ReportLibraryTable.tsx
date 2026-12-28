"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  FileText,
  Download,
  Eye,
  CheckCircle,
  Clock,
  AlertTriangle,
  Archive,
  RefreshCw,
  Printer,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Shield,
  Layers,
} from "lucide-react";
import { ReportItem, ReportStatus, ReportApprovalStatus } from "@/types/reports";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface ReportLibraryTableProps {
  reports: ReportItem[];
  isLoading?: boolean;
  onViewReport: (reportId: string) => void;
  onExportReport: (reportId: string, format: string) => void;
  onArchiveReport?: (reportId: string) => void;
  onRefresh?: () => void;
  onOpenWizard?: () => void;
}

export const ReportLibraryTable: React.FC<ReportLibraryTableProps> = ({
  reports,
  isLoading = false,
  onViewReport,
  onExportReport,
  onArchiveReport,
  onRefresh,
  onOpenWizard,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedApproval, setSelectedApproval] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter categories
  const categories = [
    "ALL",
    "Executive",
    "Directives",
    "Financial",
    "Emergency",
    "Grievance",
    "Department",
    "District",
    "Innovation",
    "General",
  ];

  // Filtering
  const filteredReports = reports.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.report_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.tags && item.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())));

    const matchesCategory =
      selectedCategory === "ALL" ||
      item.category.toLowerCase().includes(selectedCategory.toLowerCase());

    const matchesStatus =
      selectedStatus === "ALL" || item.status === selectedStatus;

    const matchesApproval =
      selectedApproval === "ALL" || item.approval_status === selectedApproval;

    return matchesSearch && matchesCategory && matchesStatus && matchesApproval;
  });

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage) || 1;
  const paginatedReports = filteredReports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadge = (status: ReportStatus) => {
    switch (status) {
      case "APPROVED":
        return <Badge variant="success">Approved</Badge>;
      case "UNDER_REVIEW":
        return <Badge variant="warning">Under Review</Badge>;
      case "GENERATED":
        return <Badge variant="default">Generated</Badge>;
      case "GENERATING":
        return <Badge variant="saffron">Generating...</Badge>;
      case "DRAFT":
        return <Badge variant="secondary">Draft</Badge>;
      case "REJECTED":
        return <Badge variant="danger">Rejected</Badge>;
      case "ARCHIVED":
        return <Badge variant="outline">Archived</Badge>;
      case "FAILED":
        return <Badge variant="danger">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getApprovalBadge = (approval: ReportApprovalStatus) => {
    switch (approval) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle className="h-3 w-3" />
            Signed Off
          </span>
        );
      case "PENDING_REVIEW":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
            <Clock className="h-3 w-3" />
            Sign-Off Pending
          </span>
        );
      case "REVISION_REQUESTED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-3 w-3" />
            Revision Needed
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 dark:text-red-400">
            Rejected
          </span>
        );
      default:
        return <span className="text-[11px] text-slate-400">Unsubmitted</span>;
    }
  };

  const getClassificationBadge = (classification: string) => {
    if (classification === "SECRET" || classification === "CONFIDENTIAL") {
      return (
        <Badge variant="navy" className="text-[10px] tracking-wider uppercase">
          <Shield className="h-2.5 w-2.5 mr-1" />
          {classification}
        </Badge>
      );
    }
    if (classification === "RESTRICTED") {
      return (
        <Badge variant="warning" className="text-[10px] tracking-wider uppercase">
          {classification}
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-[10px] tracking-wider uppercase">
        {classification || "OFFICIAL"}
      </Badge>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden space-y-4 p-4">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search report title, ID, category, or tags..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-primary/40 focus:border-transparent"
          />
        </div>

        {/* Filter dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-hidden"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "ALL" ? "All Categories" : cat}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-hidden"
          >
            <option value="ALL">All Statuses</option>
            <option value="GENERATED">Generated</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          {/* Refresh */}
          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              className="text-xs h-9 px-2.5"
              title="Refresh ledger"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          )}

          {/* New Report Wizard Trigger */}
          {onOpenWizard && (
            <Button
              variant="primary"
              size="sm"
              onClick={onOpenWizard}
              className="text-xs h-9 px-3 gap-1.5 shadow-2xs font-semibold"
            >
              <FileText className="h-3.5 w-3.5" />
              Generate Report
            </Button>
          )}
        </div>
      </div>

      {/* Ledger Table */}
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
              <th className="py-2.5 px-3">Report ID & Code</th>
              <th className="py-2.5 px-3">Title & Summary</th>
              <th className="py-2.5 px-3">Category & Scope</th>
              <th className="py-2.5 px-3">Reporting Period</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Sign-Off</th>
              <th className="py-2.5 px-3">Coverage</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  <div className="flex items-center justify-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                    <span>Loading report library...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedReports.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500">
                  No governance reports match the selected filters.
                </td>
              </tr>
            ) : (
              paginatedReports.map((report) => (
                <tr
                  key={report.report_id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                >
                  {/* ID & Classification */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <div className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      {report.report_id}
                    </div>
                    <div className="mt-1">
                      {getClassificationBadge(report.classification)}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      v{report.version}.0
                    </div>
                  </td>

                  {/* Title & Summary */}
                  <td className="py-3 px-3 align-top max-w-xs">
                    <div
                      className="font-semibold text-slate-900 dark:text-slate-100 hover:text-primary cursor-pointer line-clamp-1"
                      onClick={() => onViewReport(report.report_id)}
                    >
                      {report.title}
                    </div>
                    {report.description && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                        {report.description}
                      </p>
                    )}
                    {report.tags && report.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {report.tags.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="bg-slate-100 dark:bg-slate-800 text-[9px] text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>

                  {/* Category & Modules */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <Badge variant="navy" className="text-[10px]">
                      {report.category}
                    </Badge>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                      <Layers className="h-3 w-3 text-slate-400" />
                      <span>{report.data_source_modules?.length ?? 1} modules</span>
                    </div>
                  </td>

                  {/* Period */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <div className="font-medium text-slate-700 dark:text-slate-300">
                      {report.reporting_period}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {report.start_date} to {report.end_date}
                    </div>
                    {report.financial_year && (
                      <div className="text-[9px] text-slate-400">
                        FY {report.financial_year}
                      </div>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    {getStatusBadge(report.status)}
                    <div className="text-[10px] text-slate-400 mt-1">
                      {new Date(report.created_at).toLocaleDateString()}
                    </div>
                  </td>

                  {/* Approval */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    {getApprovalBadge(report.approval_status)}
                    {report.generated_by_role && (
                      <div className="text-[10px] text-slate-400 truncate max-w-[110px] mt-0.5">
                        {report.generated_by_role}
                      </div>
                    )}
                  </td>

                  {/* Coverage */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <div className="w-12 bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                        <div
                          className="bg-emerald-500 h-1.5 rounded-full"
                          style={{ width: `${Math.min(report.data_coverage_pct || 95, 100)}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] font-bold text-slate-700 dark:text-slate-300">
                        {report.data_coverage_pct}%
                      </span>
                    </div>
                    {report.is_demo_data && (
                      <span className="block text-[9px] text-amber-500 mt-0.5">
                        Provisional
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-3 align-top text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onViewReport(report.report_id)}
                        className="h-7 px-2 text-[11px] gap-1"
                        title="View Full Executive Dossier"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </Button>

                      {/* Export CSV */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onExportReport(report.report_id, "CSV")}
                        className="h-7 px-2 text-[11px] text-slate-600 hover:text-slate-900"
                        title="Download Data CSV"
                      >
                        CSV
                      </Button>

                      {/* Export HTML / Print */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onExportReport(report.report_id, "HTML")}
                        className="h-7 px-2 text-[11px] text-slate-600 hover:text-slate-900"
                        title="Open Printable HTML Dossier"
                      >
                        <Printer className="h-3 w-3" />
                      </Button>

                      {/* Archive */}
                      {onArchiveReport && report.status !== "ARCHIVED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onArchiveReport(report.report_id)}
                          className="h-7 px-1.5 text-slate-400 hover:text-rose-600"
                          title="Archive Report"
                        >
                          <Archive className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div>
          Showing{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {filteredReports.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
          </span>{" "}
          to{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {Math.min(currentPage * itemsPerPage, filteredReports.length)}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {filteredReports.length}
          </span>{" "}
          reports
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="h-7 px-2"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <span className="px-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            className="h-7 px-2"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
