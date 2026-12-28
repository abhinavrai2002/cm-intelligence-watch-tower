"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Building2,
  TrendingUp,
  Award,
  FolderKanban,
  Layers,
  IndianRupee,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Flame,
  FileText,
  Activity,
} from "lucide-react";
import {
  DepartmentOverviewItem,
  DepartmentProfileResponse,
} from "@/types/departmentIntelligence";
import { DepartmentIntelligenceService } from "@/services/departmentIntelligenceService";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatCurrencyCr } from "@/lib/utils";

interface DepartmentProfileModalProps {
  department: DepartmentOverviewItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function DepartmentProfileModal({
  department,
  isOpen,
  onClose,
}: DepartmentProfileModalProps) {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [profile, setProfile] = useState<DepartmentProfileResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (department && isOpen) {
      setLoading(true);
      DepartmentIntelligenceService.getDepartmentProfile(department.code)
        .then((res) => {
          if (res.data) {
            setProfile(res.data);
          }
        })
        .finally(() => setLoading(false));
    } else {
      setProfile(null);
      setActiveTab("overview");
    }
  }, [department, isOpen]);

  if (!isOpen || !department) return null;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "performance", label: "Performance KPIs" },
    { id: "commitments", label: `CM Commitments (${department.active_cm_commitments_count})` },
    { id: "projects", label: `Projects (${department.active_projects_count})` },
    { id: "schemes", label: `Schemes (${department.active_schemes_count})` },
    { id: "finance", label: "Financial Overview" },
    { id: "districts", label: "District Execution" },
    { id: "activity", label: "Activity Feed" },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card border border-border shadow-2xl rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-5 border-b border-border/80 flex items-start justify-between bg-muted/20">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0 mt-0.5">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-foreground tracking-tight">
                  {department.name}
                </h2>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground font-semibold">
                  {department.code}
                </span>
                <StatusBadge status={department.performance_status} />
              </div>
              <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
                {department.description || "Administrative department of Government of Bihar."}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 border-b border-border/60 flex items-center gap-1 overflow-x-auto bg-muted/10 no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2.5 px-3 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? "border-primary text-primary font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {loading && (
            <div className="h-64 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-muted-foreground">Loading departmental intelligence...</span>
              </div>
            </div>
          )}

          {!loading && activeTab === "overview" && (
            <div className="space-y-6">
              {/* Quick Stat Highlights */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl border border-border/70 bg-card">
                  <span className="text-[11px] text-muted-foreground font-medium">Performance Score</span>
                  <div className="text-2xl font-bold text-foreground mt-0.5">
                    {department.performance_score.toFixed(1)} / 100
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    Grade: <strong className="text-primary">{department.performance_grade}</strong>
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-border/70 bg-card">
                  <span className="text-[11px] text-muted-foreground font-medium">Budget Allocated</span>
                  <div className="text-2xl font-bold text-foreground mt-0.5">
                    ₹{department.budget_allocated_cr.toLocaleString()} Cr
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    Utilized: ₹{department.budget_utilized_cr.toLocaleString()} Cr ({department.utilization_percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-border/70 bg-card">
                  <span className="text-[11px] text-muted-foreground font-medium">Public Works</span>
                  <div className="text-2xl font-bold text-foreground mt-0.5">
                    {department.active_projects_count} Active
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {department.delayed_projects_count} delayed • {department.completed_projects_count} completed
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-border/70 bg-card">
                  <span className="text-[11px] text-muted-foreground font-medium">CM Commitments</span>
                  <div className="text-2xl font-bold text-foreground mt-0.5">
                    {department.active_cm_commitments_count} Total
                  </div>
                  <span className="text-[10px] text-rose-500 font-semibold">
                    {department.overdue_cm_commitments_count} overdue directives
                  </span>
                </div>
              </div>

              {/* Administrative Details */}
              <div className="p-4 rounded-xl border border-border/70 bg-muted/10 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Administrative Leadership & Metadata
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-muted-foreground">Minister-in-Charge:</span>
                    <div className="font-semibold text-foreground mt-0.5">
                      {department.minister_in_charge || "Hon'ble Minister"}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Additional Chief Secretary:</span>
                    <div className="font-semibold text-foreground mt-0.5">
                      {department.additional_chief_secretary || "ACS / Principal Secretary"}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Department Headquarters:</span>
                    <div className="font-semibold text-foreground mt-0.5">
                      {department.headquarters}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Verification Status:</span>
                    <div className="flex items-center gap-1 text-emerald-600 font-semibold mt-0.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{department.verification_status}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Primary MIS Data Source:</span>
                    <div className="font-semibold text-foreground mt-0.5">
                      {department.data_source}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Data Governance:</span>
                    <div className="font-mono text-amber-600 font-medium mt-0.5">
                      DEMO DATA / PROVISIONAL
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Alerts */}
              {profile?.alerts && profile.alerts.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    <span>Active Operational Flags ({profile.alerts.length})</span>
                  </h4>
                  <div className="space-y-2">
                    {profile.alerts.map((alert) => (
                      <div
                        key={alert.alert_id}
                        className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/5 text-xs flex items-start gap-2.5"
                      >
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-foreground">{alert.title}</div>
                          <p className="text-muted-foreground mt-0.5">{alert.description}</p>
                          <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1 font-medium">
                            Action: {alert.recommended_action}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {!loading && activeTab === "performance" && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Key Performance Indicators (Target vs Achievement)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {profile?.indicators?.map((ind) => (
                  <div
                    key={ind.indicator_id}
                    className="p-4 rounded-xl border border-border/70 bg-card space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-semibold text-xs text-foreground">
                          {ind.indicator_name}
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          Category: {ind.category.replace(/_/g, " ")} • {ind.reporting_period}
                        </span>
                      </div>
                      <StatusBadge status={ind.status} />
                    </div>

                    <div className="flex items-baseline justify-between pt-1">
                      <div>
                        <span className="text-xl font-bold text-foreground">
                          {ind.actual_value} {ind.unit}
                        </span>
                        <span className="text-xs text-muted-foreground ml-2">
                          (Target: {ind.target_value} {ind.unit})
                        </span>
                      </div>
                      <span className="text-xs font-bold text-primary">
                        {ind.achievement_pct.toFixed(1)}% Achieved
                      </span>
                    </div>

                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          ind.achievement_pct >= 95
                            ? "bg-emerald-500"
                            : ind.achievement_pct >= 80
                            ? "bg-primary"
                            : "bg-amber-500"
                        }`}
                        style={{ width: `${Math.min(100, ind.achievement_pct)}%` }}
                      />
                    </div>

                    <div className="text-[10px] text-muted-foreground flex items-center justify-between pt-1">
                      <span>Direction: {ind.directionality.replace(/_/g, " ")}</span>
                      <span>Benchmark: {ind.benchmark_value || "N/A"} {ind.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && activeTab === "commitments" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Chief Minister's Announcements & Commitments (Phase 4 Integration)
                </h4>
                <span className="text-[10px] text-cyan-600 bg-cyan-500/10 px-2 py-0.5 rounded font-medium">
                  Live Phase 4 Cross-Link
                </span>
              </div>

              {profile?.announcements && profile.announcements.length > 0 ? (
                <div className="space-y-2.5">
                  {profile.announcements.map((ann: any) => (
                    <div
                      key={ann.id || ann.announcement_id}
                      className="p-3.5 rounded-xl border border-border/70 bg-card space-y-1.5"
                    >
                      <div className="flex items-start justify-between">
                        <div className="font-semibold text-xs text-foreground">
                          {ann.title}
                        </div>
                        <StatusBadge status={ann.progress_status || "IN_PROGRESS"} />
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {ann.description || ann.commitment_statement}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                        <span>Target: {ann.target_completion_date || "2026"}</span>
                        <span>•</span>
                        <span>Progress: {ann.progress_percentage || 70}%</span>
                        <span>•</span>
                        <span>Budget: ₹{ann.budget_allocation_cr || 0} Cr</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-muted-foreground border border-dashed rounded-xl">
                  No active CM announcements logged for this department.
                </div>
              )}
            </div>
          )}

          {!loading && activeTab === "projects" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Major Capital & Development Works (Phase 5 Integration)
                </h4>
                <span className="text-[10px] text-indigo-600 bg-indigo-500/10 px-2 py-0.5 rounded font-medium">
                  Live Phase 5 Cross-Link
                </span>
              </div>

              {profile?.projects && profile.projects.length > 0 ? (
                <div className="space-y-2.5">
                  {profile.projects.map((proj: any) => (
                    <div
                      key={proj.project_id}
                      className="p-3.5 rounded-xl border border-border/70 bg-card space-y-1.5"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-semibold text-xs text-foreground">
                            {proj.title}
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            District: {proj.district_name} • Category: {proj.project_category}
                          </span>
                        </div>
                        <StatusBadge status={proj.status} />
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="text-muted-foreground">
                          Sanction: ₹{proj.sanctioned_budget_cr} Cr | Exp: ₹{proj.expenditure_cr} Cr
                        </span>
                        <span className="font-bold text-foreground">
                          {proj.progress_pct}%
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${proj.progress_pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-muted-foreground border border-dashed rounded-xl">
                  No district infrastructure projects directly registered under this department code.
                </div>
              )}
            </div>
          )}

          {!loading && activeTab === "schemes" && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Government Schemes Portfolio
              </h4>
              <div className="space-y-3">
                {profile?.schemes?.map((scheme) => (
                  <div
                    key={scheme.scheme_id}
                    className="p-4 rounded-xl border border-border/70 bg-card space-y-2.5"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-semibold text-xs text-foreground">
                          {scheme.scheme_name}
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          ID: {scheme.scheme_id} • Category: {scheme.scheme_category}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600">
                        {scheme.scheme_status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{scheme.objective}</p>
                    <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-border/40">
                      <div>
                        <span className="text-muted-foreground text-[10px]">Target Metric:</span>
                        <div className="font-semibold text-foreground">
                          {scheme.target_metric}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-[10px]">Achievement:</span>
                        <div className="font-semibold text-primary">
                          {scheme.achievement_value}% ({scheme.achievement_pct}% sat)
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-[10px]">Financials:</span>
                        <div className="font-semibold text-foreground">
                          ₹{scheme.expenditure_cr} Cr / ₹{scheme.financial_allocation_cr} Cr
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && activeTab === "finance" && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Financial Telemetry & Fund Utilization
              </h4>
              <div className="p-4 rounded-xl border border-border/70 bg-muted/10 space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-muted-foreground">Sanctioned Outlay:</span>
                    <div className="text-lg font-bold text-foreground">
                      ₹{department.budget_allocated_cr.toLocaleString()} Cr
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Total Expenditure:</span>
                    <div className="text-lg font-bold text-emerald-600">
                      ₹{department.budget_utilized_cr.toLocaleString()} Cr
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Utilization Rate:</span>
                    <div className="text-lg font-bold text-primary">
                      {department.utilization_percentage.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Unspent Balance:</span>
                    <div className="text-lg font-bold text-amber-600">
                      ₹{(department.budget_allocated_cr - department.budget_utilized_cr).toLocaleString()} Cr
                    </div>
                  </div>
                </div>

                <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${department.utilization_percentage}%` }}
                  />
                </div>

                <p className="text-[11px] text-muted-foreground italic">
                  * Note: Integrates with Phase 11 Financial Intelligence when deployed. All metrics currently verified via CFMS Bihar demo connector.
                </p>
              </div>
            </div>
          )}

          {!loading && activeTab === "districts" && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                District-Wise Execution Telemetry (38 Districts)
              </h4>
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border/60 text-[10px] uppercase font-bold text-muted-foreground bg-muted/40">
                      <th className="py-2 px-3">District</th>
                      <th className="py-2 px-3">Division</th>
                      <th className="py-2 px-3 text-center">Active Works</th>
                      <th className="py-2 px-3 text-center">Achievement %</th>
                      <th className="py-2 px-3 text-right">Spend (Cr)</th>
                      <th className="py-2 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {profile?.district_performance?.map((dp) => (
                      <tr key={dp.district_code} className="hover:bg-muted/30">
                        <td className="py-2 px-3 font-semibold text-foreground">
                          {dp.district_name}
                        </td>
                        <td className="py-2 px-3 text-muted-foreground">
                          {dp.division}
                        </td>
                        <td className="py-2 px-3 text-center">
                          {dp.active_projects_count}
                        </td>
                        <td className="py-2 px-3 text-center font-bold text-primary">
                          {dp.target_achievement_pct.toFixed(1)}%
                        </td>
                        <td className="py-2 px-3 text-right">
                          ₹{dp.budget_spend_cr} Cr
                        </td>
                        <td className="py-2 px-3 text-center">
                          <StatusBadge status={dp.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!loading && activeTab === "activity" && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Administrative Activity Feed
              </h4>
              <div className="space-y-2.5">
                {profile?.activity_feed?.map((act: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-border/60 bg-muted/10 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">{act.title}</span>
                      <span className="text-[10px] text-muted-foreground">{act.timestamp}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{act.summary}</p>
                    <div className="text-[10px] text-primary font-medium">Actor: {act.actor}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-border/60 flex items-center justify-between text-xs bg-muted/10">
          <span className="text-muted-foreground">
            Bihar Governance Intelligence Platform • Phase 6 Departmental Command
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-border hover:bg-muted font-medium transition-colors"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}
