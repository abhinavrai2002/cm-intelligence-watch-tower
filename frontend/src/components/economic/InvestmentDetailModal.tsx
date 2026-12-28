"use client";

import React, { useState } from "react";
import {
  X,
  Building,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  DollarSign,
  Users,
  Activity,
  Layers,
  ShieldCheck,
  Plus,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import {
  InvestmentProposalItem,
  InvestmentMilestoneItem,
  InvestmentBottleneckItem,
  InvestmentDetailResponse,
} from "@/types/economicIntelligence";

interface InvestmentDetailModalProps {
  investment: InvestmentProposalItem | null;
  detail: InvestmentDetailResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onAddMilestone?: (milestone: Partial<InvestmentMilestoneItem>) => void;
  onUpdateStatus?: (status: string, stage: string) => void;
}

export function InvestmentDetailModal({
  investment,
  detail,
  isOpen,
  onClose,
  onAddMilestone,
  onUpdateStatus,
}: InvestmentDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "milestones" | "bottlenecks" | "timeline">("overview");
  const [newMilestoneName, setNewMilestoneName] = useState("");
  const [newMilestoneDate, setNewMilestoneDate] = useState("");
  const [showAddMilestone, setShowAddMilestone] = useState(false);

  if (!isOpen || !investment) return null;

  const milestones = detail?.milestones || [];
  const bottlenecks = detail?.bottlenecks || [];
  const timeline = detail?.timeline || [];

  const handleAddMilestoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneName.trim() || !newMilestoneDate) return;
    if (onAddMilestone) {
      onAddMilestone({
        milestone_name: newMilestoneName,
        planned_completion_date: newMilestoneDate,
        status: "PENDING",
        progress_pct: 0,
      });
    }
    setNewMilestoneName("");
    setNewMilestoneDate("");
    setShowAddMilestone(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-card border border-border rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-border flex items-start justify-between bg-muted/30">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                {investment.investment_id}
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
                {investment.investor_category}
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 border border-blue-500/20">
                {investment.sector}
              </span>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded border ${
                  investment.project_status === "COMPLETED"
                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                    : investment.project_status === "DELAYED"
                    ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                    : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                }`}
              >
                {investment.project_status.replace(/_/g, " ")}
              </span>
            </div>
            <h2 className="text-lg font-bold text-foreground">
              {investment.project_name}
            </h2>
            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
              <span className="font-medium text-foreground">{investment.investor_name}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {investment.project_location} ({investment.district_name})
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-4 border-b border-border bg-card">
          <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
            <div className="text-[10px] uppercase font-semibold text-muted-foreground">Approved Capex</div>
            <div className="text-base font-bold text-foreground">
              ₹{investment.investment_approved_cr.toLocaleString("en-IN")} Cr
            </div>
            <div className="text-[10px] text-muted-foreground">
              Prop: ₹{investment.investment_proposed_cr.toLocaleString("en-IN")} Cr
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
            <div className="text-[10px] uppercase font-semibold text-emerald-600">Realized Capex</div>
            <div className="text-base font-bold text-emerald-600">
              ₹{investment.investment_realized_cr.toLocaleString("en-IN")} Cr
            </div>
            <div className="text-[10px] text-emerald-600/80">
              {investment.investment_approved_cr > 0
                ? Math.round((investment.investment_realized_cr / investment.investment_approved_cr) * 100)
                : 0}
              % realized
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-muted/40 border border-border/50">
            <div className="text-[10px] uppercase font-semibold text-muted-foreground">Execution Progress</div>
            <div className="text-base font-bold text-foreground">{investment.progress_pct}%</div>
            <div className="text-[10px] text-muted-foreground">Stage: {investment.pipeline_stage}</div>
          </div>

          <div className="p-2.5 rounded-lg bg-purple-500/5 border border-purple-500/20">
            <div className="text-[10px] uppercase font-semibold text-purple-600">Direct Jobs</div>
            <div className="text-base font-bold text-purple-600">
              {investment.actual_employment.toLocaleString("en-IN")}
            </div>
            <div className="text-[10px] text-purple-600/80">
              Committed: {investment.expected_employment.toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        {/* Tabs Nav */}
        <div className="flex items-center gap-1 px-5 border-b border-border bg-muted/20">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors ${
              activeTab === "overview"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Overview & Clearances
          </button>
          <button
            onClick={() => setActiveTab("milestones")}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "milestones"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Milestones Timeline
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-muted font-semibold">
              {milestones.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("bottlenecks")}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "bottlenecks"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Bottlenecks & Risk
            {bottlenecks.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500/15 text-rose-600 font-semibold">
                {bottlenecks.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("timeline")}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors ${
              activeTab === "timeline"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Governance Timeline
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3 p-3.5 rounded-lg border border-border/70 bg-card">
                  <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Statutory & Single Window Clearances
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">SIPB Clearance No:</span>
                      <span className="font-mono font-medium text-foreground">
                        {investment.sipb_clearance_number || "SIPB-AUTO-2024-NIL"}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">Proposal Submitted:</span>
                      <span className="font-medium text-foreground">{investment.proposal_date}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">SIPB Approval Date:</span>
                      <span className="font-medium text-foreground">{investment.approval_date || "Pending Approval"}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">Target Commissioning:</span>
                      <span className="font-medium text-foreground">
                        {investment.expected_completion_date || "Not Scheduled"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 p-3.5 rounded-lg border border-border/70 bg-card">
                  <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Department & Nodal Accountability
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">Nodal Department:</span>
                      <span className="font-medium text-foreground">{investment.responsible_department_code}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">Responsible Officer:</span>
                      <span className="font-medium text-foreground">{investment.responsible_officer || "District Magistrate / GM DIC"}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">Verification Status:</span>
                      <span className="font-medium text-emerald-600 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {investment.verification_status}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/40">
                      <span className="text-muted-foreground">Data Telemetry:</span>
                      <span className="font-medium text-foreground">{investment.data_source}</span>
                    </div>
                  </div>
                </div>
              </div>

              {investment.notes && (
                <div className="p-3.5 rounded-lg border border-border/70 bg-muted/20">
                  <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1.5">
                    Executive Notes & Observations
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {investment.notes}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === "milestones" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Execution Milestones ({milestones.length})
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Chronological milestone tracking and completion evidence
                  </p>
                </div>

                <button
                  onClick={() => setShowAddMilestone(!showAddMilestone)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Milestone
                </button>
              </div>

              {showAddMilestone && (
                <form
                  onSubmit={handleAddMilestoneSubmit}
                  className="p-3 bg-muted/40 border border-border rounded-lg space-y-3"
                >
                  <div className="text-xs font-semibold text-foreground">Record New Milestone</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Milestone name (e.g., Boiler foundation)"
                      value={newMilestoneName}
                      onChange={(e) => setNewMilestoneName(e.target.value)}
                      className="text-xs rounded border border-border px-2.5 py-1.5 bg-background text-foreground"
                      required
                    />
                    <input
                      type="date"
                      value={newMilestoneDate}
                      onChange={(e) => setNewMilestoneDate(e.target.value)}
                      className="text-xs rounded border border-border px-2.5 py-1.5 bg-background text-foreground"
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddMilestone(false)}
                      className="px-2.5 py-1 text-xs rounded border border-border"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-2.5 py-1 text-xs rounded bg-primary text-primary-foreground font-medium"
                    >
                      Save Milestone
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {milestones.length === 0 ? (
                  <div className="py-6 text-center text-xs text-muted-foreground">
                    No milestone records configured for this proposal yet.
                  </div>
                ) : (
                  milestones.map((ms) => (
                    <div
                      key={ms.milestone_id}
                      className="p-3 rounded-lg border border-border/70 bg-card hover:border-border transition-colors flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs text-foreground">
                            {ms.milestone_name}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.2 rounded-full border ${
                              ms.status === "COMPLETED"
                                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                : ms.status === "DELAYED"
                                ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                                : "bg-blue-500/10 text-blue-600 border-blue-500/20"
                            }`}
                          >
                            {ms.status}
                          </span>
                        </div>
                        {ms.description && (
                          <p className="text-xs text-muted-foreground">{ms.description}</p>
                        )}
                        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                          <span>Target: {ms.planned_completion_date}</span>
                          {ms.actual_completion_date && (
                            <span className="text-emerald-600">
                              Completed: {ms.actual_completion_date}
                            </span>
                          )}
                          {ms.responsible_agency && (
                            <span>Agency: {ms.responsible_agency}</span>
                          )}
                        </div>
                      </div>

                      <div className="text-right whitespace-nowrap">
                        <div className="text-xs font-bold text-foreground">{ms.progress_pct}%</div>
                        <div className="w-16 bg-muted rounded-full h-1.5 mt-1 overflow-hidden">
                          <div
                            className="bg-primary h-full rounded-full"
                            style={{ width: `${ms.progress_pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "bottlenecks" && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Bottlenecks & Regulatory Escalations ({bottlenecks.length})
              </h4>

              {bottlenecks.length === 0 ? (
                <div className="p-6 text-center text-xs text-emerald-600 bg-emerald-500/5 border border-emerald-500/20 rounded-lg">
                  <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-emerald-500" />
                  No open bottlenecks or operational delays flagged for this proposal.
                </div>
              ) : (
                bottlenecks.map((bnk) => (
                  <div
                    key={bnk.bottleneck_id}
                    className="p-3.5 rounded-lg border border-rose-500/30 bg-rose-500/5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-600 font-bold">
                          {bnk.severity}
                        </span>
                        <span className="text-xs font-semibold text-foreground">
                          {bnk.category.replace(/_/g, " ")}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground font-medium">
                        Status: {bnk.status}
                      </span>
                    </div>

                    <p className="text-xs text-foreground/90 leading-relaxed">
                      {bnk.description}
                    </p>

                    <div className="p-2.5 rounded bg-background/80 border border-border/60 text-[11px] space-y-1">
                      <div className="text-muted-foreground font-medium">
                        Triggering Rule: <span className="font-mono text-foreground">{bnk.triggering_rule}</span>
                      </div>
                      {bnk.resolution_notes && (
                        <div className="text-foreground">
                          <span className="text-muted-foreground">Resolution Action: </span>
                          {bnk.resolution_notes}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "timeline" && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Project Lifecycle Milestones
              </h4>
              <div className="border-l-2 border-primary/30 pl-4 ml-2 space-y-4 py-2">
                {timeline.length === 0 ? (
                  <div className="text-xs text-muted-foreground">No chronological history recorded.</div>
                ) : (
                  timeline.map((item, idx) => (
                    <div key={idx} className="relative">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-primary" />
                      <div className="text-xs font-semibold text-foreground">{item.event}</div>
                      <div className="text-[11px] text-muted-foreground">{item.date}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-muted/20 flex items-center justify-between">
          <div className="text-[11px] text-muted-foreground">
            {investment.is_demo ? "PROVISIONAL / DEMO DATA" : "OFFICIAL SIPB RECORD"}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-border hover:bg-muted text-foreground transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
