"use client";

import React, { useState } from "react";
import {
  CheckSquare,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Calendar,
  Layers,
} from "lucide-react";
import { CMDirectiveDetailItem, DirectiveTaskItem } from "@/types/cmDirectives";
import { TableWrapper, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from "@/components/shared/TableWrapper";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface DirectiveTaskManagementPanelProps {
  directives: CMDirectiveDetailItem[];
  onSelectDirective: (directiveId: string) => void;
}

export const DirectiveTaskManagementPanel: React.FC<DirectiveTaskManagementPanelProps> = ({
  directives,
  onSelectDirective,
}) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Flatten tasks from directives
  const allTasks: Array<DirectiveTaskItem & { directiveTitle: string; directiveUid: string }> = [];
  directives.forEach((d) => {
    d.tasks?.forEach((t) => {
      allTasks.push({
        ...t,
        directiveTitle: d.title,
        directiveUid: d.directive_id,
      });
    });
  });

  const filtered = allTasks.filter((t) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      t.task_title.toLowerCase().includes(q) ||
      t.directiveUid.toLowerCase().includes(q) ||
      t.department_name.toLowerCase().includes(q) ||
      (t.assigned_user && t.assigned_user.toLowerCase().includes(q));

    const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Search & Filter Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search tasks, directives, officers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 font-medium"
          >
            <option value="ALL">All Task Statuses</option>
            <option value="NOT_STARTED">Not Started</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="VERIFIED">Verified</option>
            <option value="DELAYED">Delayed</option>
            <option value="ON_HOLD">On Hold</option>
          </select>
          <div className="text-xs text-muted-foreground font-mono">
            {filtered.length} Tasks
          </div>
        </div>
      </div>

      {/* Tasks Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
        <TableWrapper>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Task ID & Title</TableHeaderCell>
              <TableHeaderCell>Parent CM Directive</TableHeaderCell>
              <TableHeaderCell>Department & Officer</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Progress</TableHeaderCell>
              <TableHeaderCell>Timeline</TableHeaderCell>
              <TableHeaderCell className="text-right">Action</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground text-xs">
                  No action plan tasks found matching criteria.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((t) => (
                <TableRow key={t.task_id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <TableCell>
                    <div className="space-y-0.5 max-w-[240px]">
                      <span className="font-mono text-[10px] text-muted-foreground block">{t.task_id}</span>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-2">
                        {t.task_title}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5 max-w-[220px]">
                      <span className="font-mono text-[10px] font-bold text-primary block">{t.directiveUid}</span>
                      <span className="text-xs text-slate-700 dark:text-slate-300 line-clamp-1">{t.directiveTitle}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-xs space-y-0.5">
                      <span className="font-semibold block">{t.department_name}</span>
                      <span className="text-[10px] text-muted-foreground">{t.assigned_user || "Field Staff"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        t.status === "COMPLETED" || t.status === "VERIFIED"
                          ? "outline"
                          : t.status === "DELAYED"
                          ? "danger"
                          : "default"
                      }
                      className="text-[10px]"
                    >
                      {t.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="w-24 space-y-1">
                      <div className="flex justify-between text-[10px] font-mono">
                        <span>{t.progress_pct}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${t.progress_pct === 100 ? "bg-emerald-500" : "bg-primary"}`}
                          style={{ width: `${t.progress_pct}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-xs font-mono space-y-0.5">
                      <span className="block text-slate-700 dark:text-slate-300">{t.deadline}</span>
                      <span className="text-[10px] text-muted-foreground">Start: {t.start_date}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSelectDirective(t.directiveUid)}
                      className="text-xs h-7 text-primary"
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </TableWrapper>
      </div>
    </div>
  );
};
