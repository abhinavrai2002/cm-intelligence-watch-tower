"use client";

import React from "react";
import {
  ShieldCheck,
  AlertTriangle,
  Flame,
  Clock,
  CheckCircle2,
  Users,
  Building,
  ArrowUpRight,
} from "lucide-react";
import {
  SlaMonitoringResponse,
  GrievanceEscalationItem,
} from "@/types/grievanceIntelligence";

interface SlaEscalationMonitoringPanelProps {
  slaData: SlaMonitoringResponse | null;
  escalations: GrievanceEscalationItem[];
  onSelectGrievance?: (grievanceId: string) => void;
  loading?: boolean;
}

export function SlaEscalationMonitoringPanel({
  slaData,
  escalations,
  onSelectGrievance,
  loading = false,
}: SlaEscalationMonitoringPanelProps) {
  if (loading || !slaData) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-card border border-border/60 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-500" />
          SLA Compliance & 4-Tier Administrative Escalation Radar
        </h3>
        <p className="text-xs text-muted-foreground">
          Real-time compliance tracking against statutory timeframes under Bihar Right to Public Grievance Redressal Act
        </p>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg border border-teal-500/30 bg-teal-500/5">
          <div className="text-[10px] uppercase font-semibold text-teal-600">Overall SLA Compliance</div>
          <div className="text-xl font-bold text-teal-600 mt-0.5">{slaData.overall_compliance_pct}%</div>
          <div className="text-[11px] text-teal-600/80">Statutory threshold achieved</div>
        </div>

        <div className="p-3.5 rounded-lg border border-border bg-card">
          <div className="text-[10px] uppercase font-semibold text-muted-foreground">Within SLA Limit</div>
          <div className="text-xl font-bold text-foreground mt-0.5">
            {slaData.within_sla_count.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-muted-foreground">On-track active & disposed</div>
        </div>

        <div className="p-3.5 rounded-lg border border-amber-500/30 bg-amber-500/5">
          <div className="text-[10px] uppercase font-semibold text-amber-600">Nearing Deadline (≤3 Days)</div>
          <div className="text-xl font-bold text-amber-600 mt-0.5">
            {slaData.nearing_deadline_count.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-amber-600/80">Early warning threshold</div>
        </div>

        <div className="p-3.5 rounded-lg border border-rose-500/30 bg-rose-500/5">
          <div className="text-[10px] uppercase font-semibold text-rose-600">Breached SLA Overdue</div>
          <div className="text-xl font-bold text-rose-600 mt-0.5">
            {slaData.breached_sla_count.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-rose-600/80">Subject to statutory penalty</div>
        </div>
      </div>

      {/* Compliance by Priority & Category */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Priority SLA */}
        <div className="p-4 rounded-lg border border-border bg-card space-y-3">
          <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
            SLA Compliance by Priority Tier
          </h4>
          <div className="space-y-2 text-xs">
            {slaData.by_priority.map((p) => (
              <div key={p.priority} className="p-2.5 rounded bg-muted/30 border border-border/40 space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold text-foreground">{p.priority}</span>
                  <span className="font-bold text-teal-600">{p.compliance_pct}% Compliance</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                  <div className="bg-teal-500 h-full rounded-full" style={{ width: `${p.compliance_pct}%` }} />
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground pt-0.5">
                  <span>Total Cases: {p.total.toLocaleString()}</span>
                  <span className="text-rose-500 font-medium">Breached: {p.breached}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category SLA */}
        <div className="p-4 rounded-lg border border-border bg-card space-y-3">
          <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
            Category SLA Performance & Statutory Limits
          </h4>
          <div className="space-y-2 text-xs">
            {slaData.by_category.map((c) => (
              <div key={c.category} className="p-2 rounded bg-muted/30 border border-border/40 flex items-center justify-between">
                <div>
                  <div className="font-medium text-foreground">{c.category}</div>
                  <div className="text-[10px] text-muted-foreground">Statutory SLA: {c.target_days} Days</div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-teal-600">{c.sla_compliance_pct}%</span>
                  <div className="text-[10px] text-muted-foreground">{c.total.toLocaleString()} Cases</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Escalation Radar */}
      <div className="bg-card border border-border/70 rounded-lg p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-purple-600" />
              Active Administrative Escalations ({escalations.length})
            </h4>
            <p className="text-xs text-muted-foreground">
              Grievances escalated to Level 2 (Supervisors), Level 3 (District Magistrates), or Level 4 (Chief Secretary)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto border border-border/60 rounded-md">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] border-b border-border">
              <tr>
                <th className="py-2.5 px-3">Escalation ID</th>
                <th className="py-2.5 px-3">Grievance Ref</th>
                <th className="py-2.5 px-3">Level</th>
                <th className="py-2.5 px-3">Trigger Reason</th>
                <th className="py-2.5 px-3">Target Authority</th>
                <th className="py-2.5 px-3">Escalation Date</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Action Ordered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {escalations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-muted-foreground">
                    No active escalations currently open.
                  </td>
                </tr>
              ) : (
                escalations.map((esc) => (
                  <tr
                    key={esc.escalation_id}
                    onClick={() => onSelectGrievance && onSelectGrievance(esc.grievance_id)}
                    className="hover:bg-muted/30 cursor-pointer"
                  >
                    <td className="py-2.5 px-3 font-mono font-semibold text-foreground">
                      {esc.escalation_id}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-primary font-medium">
                      {esc.grievance_id}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 border border-purple-500/20">
                        Level {esc.escalation_level}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-muted-foreground">
                      {esc.trigger_reason.replace(/_/g, " ")}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-foreground">
                      {esc.escalated_to_role}
                    </td>
                    <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                      {esc.escalation_date}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 font-semibold">
                        {esc.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-foreground/90 max-w-[200px] truncate">
                      {esc.action_taken || "Pending review"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
