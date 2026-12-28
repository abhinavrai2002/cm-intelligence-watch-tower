"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { CMDirectiveItem } from "@/types/cmDirectives";
import { TableWrapper, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from "@/components/shared/TableWrapper";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface DirectiveVerificationQueuePanelProps {
  queue: CMDirectiveItem[];
  onSelectDirective: (directiveId: string) => void;
}

export const DirectiveVerificationQueuePanel: React.FC<DirectiveVerificationQueuePanelProps> = ({
  queue,
  onSelectDirective,
}) => {
  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="p-4 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-purple-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Executive Sign-Off & Closure Verification Queue
            </h4>
            <p className="text-xs text-muted-foreground">
              Directives submitted for formal verification require review of ground evidence, GIS coordinates, and departmental compliance dossiers.
            </p>
          </div>
        </div>
        <div className="font-mono text-xs font-bold text-purple-700 dark:text-purple-300 px-3 py-1 bg-white dark:bg-purple-900/50 rounded-lg border border-purple-300 dark:border-purple-700">
          {queue.length} Pending Closure Sign-Offs
        </div>
      </div>

      {/* Queue Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
        <TableWrapper>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Directive ID & Mandate</TableHeaderCell>
              <TableHeaderCell>Department</TableHeaderCell>
              <TableHeaderCell>Reported Progress</TableHeaderCell>
              <TableHeaderCell>Current Status</TableHeaderCell>
              <TableHeaderCell>Verification Stage</TableHeaderCell>
              <TableHeaderCell>Target Deadline</TableHeaderCell>
              <TableHeaderCell className="text-right">Action</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {queue.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground text-xs">
                  <CheckCircle2 className="h-6 w-6 text-emerald-500 mx-auto mb-2" />
                  All submitted directives have been verified. Verification queue is clear.
                </TableCell>
              </TableRow>
            ) : (
              queue.map((d) => (
                <TableRow
                  key={d.directive_id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer"
                  onClick={() => onSelectDirective(d.directive_id)}
                >
                  <TableCell>
                    <div className="space-y-0.5 max-w-[300px]">
                      <span className="font-mono text-[10px] font-bold text-primary block">{d.directive_id}</span>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-2">
                        {d.title}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-xs space-y-0.5">
                      <span className="font-semibold block">{d.primary_department_name}</span>
                      <span className="text-[10px] text-muted-foreground">{d.primary_officer_name || "Lead Nodal"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="w-24 space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="font-bold">{d.progress_pct}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${d.progress_pct >= 90 ? "bg-emerald-500" : "bg-primary"}`}
                          style={{ width: `${d.progress_pct}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">
                      {d.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[10px] bg-purple-500/10 text-purple-600 border-purple-300">
                      {d.verification_status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-mono text-slate-700 dark:text-slate-300">{d.deadline}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDirective(d.directive_id);
                      }}
                      className="text-xs h-7 flex items-center gap-1"
                    >
                      Audit & Verify
                      <ChevronRight className="h-3 w-3" />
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
