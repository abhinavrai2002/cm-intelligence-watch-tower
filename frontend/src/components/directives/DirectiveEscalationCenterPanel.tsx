"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  Filter,
} from "lucide-react";
import { DirectiveEscalationItem, DirectiveEscalationResolveRequest } from "@/types/cmDirectives";
import { TableWrapper, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from "@/components/shared/TableWrapper";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface DirectiveEscalationCenterPanelProps {
  escalations: DirectiveEscalationItem[];
  onSelectDirective: (directiveId: string) => void;
  onResolveEscalation: (escalationId: string, payload: DirectiveEscalationResolveRequest) => Promise<void>;
}

export const DirectiveEscalationCenterPanel: React.FC<DirectiveEscalationCenterPanelProps> = ({
  escalations,
  onSelectDirective,
  onResolveEscalation,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [resolvingEscId, setResolvingEscId] = useState<string | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filtered = escalations.filter((e) => {
    if (filterStatus === "ALL") return true;
    return e.escalation_status === filterStatus;
  });

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingEscId || !resolutionNotes) return;
    setIsSubmitting(true);
    try {
      await onResolveEscalation(resolvingEscId, {
        resolution_notes: resolutionNotes,
        escalation_status: "RESOLVED",
      });
      setResolvingEscId(null);
      setResolutionNotes("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getSeverityBadgeVariant = (severity: string): "danger" | "default" | "secondary" | "outline" => {
    switch (severity) {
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

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              High-Level Administrative Escalation Center
            </h4>
            <p className="text-xs text-muted-foreground">
              Automated escalation hierarchy activates when milestones stall or deadlines pass SLA limits without verified closure.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 font-medium"
          >
            <option value="ALL">All Escalations</option>
            <option value="ACTIVE">Active Only</option>
            <option value="RESOLVED">Resolved</option>
          </select>
          <div className="font-mono text-xs font-bold text-rose-700 dark:text-rose-300 px-3 py-1 bg-white dark:bg-rose-900/50 rounded-lg border border-rose-300 dark:border-rose-800">
            {filtered.filter((e) => e.escalation_status === "ACTIVE").length} Active Alerts
          </div>
        </div>
      </div>

      {/* Escalation Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
        <TableWrapper>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Escalation ID & Directive</TableHeaderCell>
              <TableHeaderCell>Trigger Cause</TableHeaderCell>
              <TableHeaderCell>Severity</TableHeaderCell>
              <TableHeaderCell>Escalation Level</TableHeaderCell>
              <TableHeaderCell>Review Authority</TableHeaderCell>
              <TableHeaderCell>Trigger Date</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell className="text-right">Action</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground text-xs">
                  <CheckCircle2 className="h-6 w-6 text-emerald-500 mx-auto mb-2" />
                  No administrative escalations in this category.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((esc) => (
                <TableRow key={esc.escalation_id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <TableCell>
                    <div className="space-y-0.5">
                      <span className="font-mono text-[10px] text-muted-foreground block">{esc.escalation_id}</span>
                      <button
                        onClick={() => onSelectDirective(esc.directive_id)}
                        className="font-mono text-xs font-bold text-primary hover:underline text-left block"
                      >
                        {esc.directive_id}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {esc.escalation_trigger.replace(/_/g, " ")}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getSeverityBadgeVariant(esc.severity)} className="text-[10px]">
                      {esc.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] font-mono border-rose-300 text-rose-600">
                      Level {esc.escalation_level}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {esc.assigned_review_authority}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-mono text-muted-foreground">{esc.trigger_date}</span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={esc.escalation_status === "ACTIVE" ? "danger" : "outline"}
                      className="text-[10px]"
                    >
                      {esc.escalation_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {esc.escalation_status === "ACTIVE" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setResolvingEscId(esc.escalation_id)}
                        className="text-xs h-7 border-emerald-500 text-emerald-600 hover:bg-emerald-50"
                      >
                        Resolve
                      </Button>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">Resolved</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </TableWrapper>
      </div>

      {/* Resolution Modal */}
      {resolvingEscId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Resolve Administrative Escalation
            </h3>
            <p className="text-xs text-muted-foreground">
              Provide formal decision notes, ministerial review instructions, or resolution details:
            </p>
            <form onSubmit={handleResolve} className="space-y-3">
              <textarea
                required
                rows={3}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="e.g. Reviewed in Chief Secretary Fortnightly Session. Additional budget sanctioned..."
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-primary/20"
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setResolvingEscId(null)}
                  className="text-xs h-8"
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSubmitting} className="text-xs h-8">
                  {isSubmitting ? "Resolving..." : "Confirm Resolution"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
