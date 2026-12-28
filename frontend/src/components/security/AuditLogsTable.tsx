"use client";

import React, { useState } from "react";
import {
  FileText,
  Search,
  Filter,
  Download,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Clock,
} from "lucide-react";
import { AuditLogItem } from "@/types/securityAdmin";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface AuditLogsTableProps {
  logs: AuditLogItem[];
  isLoading?: boolean;
  onExportCsv: () => void;
  onRefresh?: () => void;
}

export const AuditLogsTable: React.FC<AuditLogsTableProps> = ({
  logs,
  isLoading = false,
  onExportCsv,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.actor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.target_id && log.target_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (log.ip_address && log.ip_address.includes(searchTerm));

    const matchesSeverity =
      severityFilter === "ALL" || log.severity === severityFilter;

    const matchesModule =
      moduleFilter === "ALL" || log.module === moduleFilter;

    return matchesSearch && matchesSeverity && matchesModule;
  });

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage) || 1;
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
        return <Badge variant="danger">CRITICAL</Badge>;
      case "HIGH":
        return <Badge variant="warning">HIGH</Badge>;
      case "MEDIUM":
        return <Badge variant="saffron">MEDIUM</Badge>;
      case "LOW":
        return <Badge variant="navy">LOW</Badge>;
      default:
        return <Badge variant="outline">INFO</Badge>;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search audit trail by actor, action, module, target ID, IP address..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => {
              setSeverityFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-hidden"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
            <option value="INFO">Info</option>
          </select>

          {/* Module Filter */}
          <select
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-hidden"
          >
            <option value="ALL">All Modules</option>
            <option value="SECURITY_ADMIN">Security & Administration</option>
            <option value="CM_DIRECTIVES">CM Directives</option>
            <option value="REPORTS">Reporting Engine</option>
            <option value="FINANCIAL">Financial Intelligence</option>
            <option value="GRIEVANCES">Public Grievances</option>
            <option value="EMERGENCY">Emergency & Disaster</option>
          </select>

          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh} className="h-9 px-2">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={onExportCsv}
            className="text-xs h-9 px-3 gap-1.5 font-bold"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
              <th className="py-2.5 px-3">Log ID & Timestamp</th>
              <th className="py-2.5 px-3">Actor & Role</th>
              <th className="py-2.5 px-3">Action & Module</th>
              <th className="py-2.5 px-3">Target Reference</th>
              <th className="py-2.5 px-3">IP Address</th>
              <th className="py-2.5 px-3 text-right">Severity & Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  Loading immutable audit entries...
                </td>
              </tr>
            ) : paginatedLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500">
                  No audit log entries match the search filter.
                </td>
              </tr>
            ) : (
              paginatedLogs.map((log) => (
                <tr key={log.log_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-mono">
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      {log.log_id}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {new Date(log.timestamp).toLocaleString()}
                    </div>
                  </td>

                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {log.actor_name}
                    </div>
                    <Badge variant="navy" className="text-[9px]">
                      {log.actor_role}
                    </Badge>
                  </td>

                  <td className="py-2.5 px-3">
                    <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {log.action}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {log.module}
                    </div>
                  </td>

                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                    {log.target_id || "N/A"}
                  </td>

                  <td className="py-2.5 px-3 font-mono text-slate-500">
                    {log.ip_address || "Internal"}
                  </td>

                  <td className="py-2.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {getSeverityBadge(log.severity)}
                      <span
                        className={`text-[10px] font-bold ${
                          log.action_result === "SUCCESS"
                            ? "text-emerald-600"
                            : "text-rose-600"
                        }`}
                      >
                        {log.action_result}
                      </span>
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
          Showing {filteredLogs.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to{" "}
          {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of {filteredLogs.length} audit entries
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
          <span className="px-2 font-medium">Page {currentPage} of {totalPages}</span>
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
