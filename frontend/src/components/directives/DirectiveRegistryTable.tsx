"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import { CMDirectiveItem } from "@/types/cmDirectives";
import { TableWrapper, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from "@/components/shared/TableWrapper";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface DirectiveRegistryTableProps {
  directives: CMDirectiveItem[];
  onSelectDirective: (directiveId: string) => void;
  onCreateDirective: () => void;
  onExportCsv: () => void;
}

export const DirectiveRegistryTable: React.FC<DirectiveRegistryTableProps> = ({
  directives,
  onSelectDirective,
  onCreateDirective,
  onExportCsv,
}) => {
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [onlyEscalated, setOnlyEscalated] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Filter directives
  const filtered = directives.filter((d) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      d.title.toLowerCase().includes(q) ||
      d.directive_id.toLowerCase().includes(q) ||
      d.primary_department_name.toLowerCase().includes(q) ||
      (d.district_name && d.district_name.toLowerCase().includes(q));

    const matchesStatus = selectedStatus === "ALL" || d.status === selectedStatus;
    const matchesPriority = selectedPriority === "ALL" || d.priority === selectedPriority;
    const matchesCategory = selectedCategory === "ALL" || d.directive_category === selectedCategory;
    const matchesOverdue = !onlyOverdue || d.is_overdue;
    const matchesEscalated = !onlyEscalated || d.is_escalated;

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesOverdue && matchesEscalated;
  });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getPriorityBadgeVariant = (priority: string): "danger" | "default" | "secondary" | "outline" => {
    switch (priority) {
      case "CRITICAL":
        return "danger";
      case "HIGH":
        return "default";
      case "MEDIUM":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-emerald-500/10 text-emerald-600 border-emerald-300 dark:border-emerald-800";
      case "IN_PROGRESS":
        return "bg-blue-500/10 text-blue-600 border-blue-300 dark:border-blue-800";
      case "SUBMITTED_FOR_REVIEW":
        return "bg-purple-500/10 text-purple-600 border-purple-300 dark:border-purple-800";
      case "ESCALATED":
        return "bg-rose-500/10 text-rose-600 border-rose-300 dark:border-rose-800";
      case "ON_HOLD":
        return "bg-amber-500/10 text-amber-600 border-amber-300 dark:border-amber-800";
      case "REJECTED_FOR_REWORK":
        return "bg-orange-500/10 text-orange-600 border-orange-300 dark:border-orange-800";
      default:
        return "bg-slate-500/10 text-slate-600 border-slate-300 dark:border-slate-800";
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by Directive ID, title, department, district..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status filter */}
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 font-medium"
          >
            <option value="ALL">All Statuses</option>
            <option value="REGISTERED">Registered</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="SUBMITTED_FOR_REVIEW">Submitted For Review</option>
            <option value="VERIFIED">Verified</option>
            <option value="COMPLETED">Completed</option>
            <option value="ESCALATED">Escalated</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="REJECTED_FOR_REWORK">Rejected for Rework</option>
          </select>

          {/* Priority filter */}
          <select
            value={selectedPriority}
            onChange={(e) => {
              setSelectedPriority(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 font-medium"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          {/* Overdue filter pill */}
          <button
            onClick={() => {
              setOnlyOverdue(!onlyOverdue);
              setCurrentPage(1);
            }}
            className={`text-xs px-2.5 py-2 rounded-lg border font-medium flex items-center gap-1 transition-colors ${
              onlyOverdue
                ? "bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950/40 dark:border-rose-800"
                : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:border-slate-700"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Overdue
          </button>

          {/* Escalated filter pill */}
          <button
            onClick={() => {
              setOnlyEscalated(!onlyEscalated);
              setCurrentPage(1);
            }}
            className={`text-xs px-2.5 py-2 rounded-lg border font-medium flex items-center gap-1 transition-colors ${
              onlyEscalated
                ? "bg-red-50 text-red-700 border-red-300 dark:bg-red-950/40 dark:border-red-800"
                : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:border-slate-700"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5 text-red-600" />
            Escalated
          </button>

          {/* Export CSV */}
          <Button variant="outline" size="sm" onClick={onExportCsv} className="text-xs flex items-center gap-1 h-8">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>

          {/* New Directive */}
          <Button size="sm" onClick={onCreateDirective} className="text-xs flex items-center gap-1 h-8">
            <Plus className="h-3.5 w-3.5" />
            Register Directive
          </Button>
        </div>
      </div>

      {/* Directives Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
        <TableWrapper>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Directive ID & Mandate</TableHeaderCell>
              <TableHeaderCell>Category & Source</TableHeaderCell>
              <TableHeaderCell>Primary Responsible Dept</TableHeaderCell>
              <TableHeaderCell>Priority & Risk</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Execution Progress</TableHeaderCell>
              <TableHeaderCell>Deadline</TableHeaderCell>
              <TableHeaderCell className="text-right">Action</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground text-xs">
                  No CM directives found matching current search and filter criteria.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((d) => (
                <TableRow
                  key={d.directive_id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  onClick={() => onSelectDirective(d.directive_id)}
                >
                  <TableCell>
                    <div className="space-y-0.5 max-w-[280px]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold text-primary">{d.directive_id}</span>
                        {d.is_escalated && (
                          <Badge variant="danger" className="text-[9px] py-0 px-1 font-semibold">
                            ESC L{d.escalation_level}
                          </Badge>
                        )}
                        {d.is_overdue && (
                          <Badge variant="outline" className="text-[9px] py-0 px-1 border-rose-500 text-rose-600 font-semibold">
                            OVERDUE
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                        {d.title}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5 text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{d.directive_category}</span>
                      <div className="text-[10px] text-muted-foreground truncate max-w-[140px]">
                        {d.source_reference || d.source_type}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5 text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {d.primary_department_name}
                      </span>
                      {d.primary_officer_name && (
                        <div className="text-[10px] text-muted-foreground">
                          {d.primary_officer_name} ({d.district_name || "Statewide"})
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge variant={getPriorityBadgeVariant(d.priority)} className="text-[10px] w-fit font-bold">
                        {d.priority}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        Risk: {d.risk_level}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getStatusColor(d.status)}`}>
                      {d.status.replace(/_/g, " ")}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="w-28 space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-bold text-slate-900 dark:text-slate-100">{d.progress_pct.toFixed(0)}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            d.progress_pct === 100
                              ? "bg-emerald-500"
                              : d.is_overdue
                              ? "bg-rose-500"
                              : "bg-primary"
                          }`}
                          style={{ width: `${d.progress_pct}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5 text-xs font-mono">
                      <span className={d.is_overdue ? "text-rose-600 font-bold" : "text-slate-700 dark:text-slate-300"}>
                        {d.deadline}
                      </span>
                      {d.completion_date && (
                        <div className="text-[10px] text-emerald-600 font-sans">Done: {d.completion_date}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDirective(d.directive_id);
                      }}
                      className="text-xs h-7 text-primary hover:text-primary/80 flex items-center gap-0.5"
                    >
                      Dossier
                      <ChevronRight className="h-3 w-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </TableWrapper>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between p-3 border-t border-slate-200 dark:border-slate-800 text-xs text-muted-foreground bg-slate-50/50 dark:bg-slate-900/50">
          <div>
            Showing {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{" "}
            {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} directives
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="text-xs h-7 px-2"
            >
              Previous
            </Button>
            <span className="px-2 font-medium">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="text-xs h-7 px-2"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
