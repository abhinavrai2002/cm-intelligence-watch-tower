"use client";

import React, { useState } from "react";
import {
  Rocket,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Filter,
  UserCheck,
  Building2,
  Layers,
} from "lucide-react";
import { InnovationItem, InnovationUpdateRequest } from "@/types/otherStatesIntelligence";
import { otherStatesIntelligenceService } from "@/services/otherStatesIntelligenceService";

interface AdaptationPipelinePanelProps {
  innovations: InnovationItem[];
  onInnovationUpdated?: (item: InnovationItem) => void;
}

const PIPELINE_STAGES = [
  "Discovered",
  "Source Verified",
  "Under Evaluation",
  "Adaptation Recommended",
  "Pilot Approved",
  "Pilot in Progress",
  "Evaluated",
  "Approved for Scale",
  "Implemented",
];

export const AdaptationPipelinePanel: React.FC<AdaptationPipelinePanelProps> = ({
  innovations,
  onInnovationUpdated,
}) => {
  const [selectedInnovation, setSelectedInnovation] = useState<InnovationItem | null>(null);
  const [newStatus, setNewStatus] = useState("Under Evaluation");
  const [assignedDept, setAssignedDept] = useState("");
  const [updating, setUpdating] = useState(false);

  const handleOpenUpdate = (inn: InnovationItem) => {
    setSelectedInnovation(inn);
    setNewStatus(inn.evaluation_status);
    setAssignedDept(inn.assigned_department_code || "GAD");
  };

  const handleCommitStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInnovation) return;

    setUpdating(true);
    try {
      const payload: InnovationUpdateRequest = {
        evaluation_status: newStatus,
        assigned_department_code: assignedDept,
      };
      const updated = await otherStatesIntelligenceService.updateInnovation(selectedInnovation.innovation_id, payload);
      if (updated && onInnovationUpdated) {
        onInnovationUpdated(updated);
      }
      setSelectedInnovation(null);
    } catch {
      // handled
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Inter-State Policy Transfer & Adaptation Workflow Pipeline
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Stage-gate governance progression from sub-national discovery to statutory Bihar statewide scaling
          </p>
        </div>
      </div>

      {/* Pipeline Stage Badges Overview */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
        {PIPELINE_STAGES.map((stage, idx) => {
          const count = innovations.filter((i) => i.evaluation_status.toLowerCase() === stage.toLowerCase()).length;
          return (
            <div
              key={stage}
              className="flex items-center gap-1.5 bg-secondary/30 rounded-lg p-2.5 border border-border/60 min-w-[150px] shrink-0"
            >
              <span className="h-5 w-5 rounded-full bg-primary/10 text-primary font-mono text-[10px] flex items-center justify-center font-bold">
                {idx + 1}
              </span>
              <div>
                <span className="text-[11px] font-medium text-foreground block truncate max-w-[100px]">{stage}</span>
                <span className="text-[10px] text-muted-foreground font-mono">{count} Practices</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stage-wise Active Practices */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Under Evaluation */}
        <div className="rounded-xl border border-border/60 bg-secondary/15 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-border/40 pb-2">
            <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-blue-400" />
              Under Evaluation
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {innovations.filter((i) => i.evaluation_status === "Under Evaluation").length}
            </span>
          </div>

          <div className="space-y-2.5">
            {innovations
              .filter((i) => i.evaluation_status === "Under Evaluation")
              .map((inn) => (
                <div
                  key={inn.innovation_id}
                  onClick={() => handleOpenUpdate(inn)}
                  className="rounded-lg border border-border/50 bg-secondary/30 p-3 space-y-2 hover:border-primary/50 transition-all cursor-pointer"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-[10px] text-primary">{inn.innovation_id}</span>
                    <span className="font-mono text-[10px] font-bold text-emerald-400">{inn.bihar_relevance_score}% Rel</span>
                  </div>
                  <h4 className="font-semibold text-foreground text-xs line-clamp-2">{inn.title}</h4>
                  <p className="text-[10px] text-muted-foreground">{inn.origin_state_name} • {inn.sector_name}</p>
                </div>
              ))}
          </div>
        </div>

        {/* Adaptation Recommended */}
        <div className="rounded-xl border border-border/60 bg-secondary/15 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-border/40 pb-2">
            <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Adaptation Recommended
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {innovations.filter((i) => i.evaluation_status === "Adaptation Recommended").length}
            </span>
          </div>

          <div className="space-y-2.5">
            {innovations
              .filter((i) => i.evaluation_status === "Adaptation Recommended")
              .map((inn) => (
                <div
                  key={inn.innovation_id}
                  onClick={() => handleOpenUpdate(inn)}
                  className="rounded-lg border border-border/50 bg-secondary/30 p-3 space-y-2 hover:border-primary/50 transition-all cursor-pointer"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-[10px] text-primary">{inn.innovation_id}</span>
                    <span className="font-mono text-[10px] font-bold text-rose-400">{inn.bihar_relevance_score}% Rel</span>
                  </div>
                  <h4 className="font-semibold text-foreground text-xs line-clamp-2">{inn.title}</h4>
                  <p className="text-[10px] text-muted-foreground">{inn.origin_state_name} • {inn.sector_name}</p>
                </div>
              ))}
          </div>
        </div>

        {/* Pilot in Progress / Implemented */}
        <div className="rounded-xl border border-border/60 bg-secondary/15 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-border/40 pb-2">
            <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Rocket className="h-4 w-4 text-purple-400" />
              Pilot Active in Bihar
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {innovations.filter((i) => i.evaluation_status.includes("Pilot")).length}
            </span>
          </div>

          <div className="space-y-2.5">
            {innovations
              .filter((i) => i.evaluation_status.includes("Pilot"))
              .map((inn) => (
                <div
                  key={inn.innovation_id}
                  onClick={() => handleOpenUpdate(inn)}
                  className="rounded-lg border border-border/50 bg-secondary/30 p-3 space-y-2 hover:border-primary/50 transition-all cursor-pointer"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-[10px] text-purple-400">{inn.innovation_id}</span>
                    <span className="rounded-full bg-purple-500/10 text-purple-400 px-1.5 py-0.2 text-[9px] border border-purple-500/20">
                      {inn.evaluation_status}
                    </span>
                  </div>
                  <h4 className="font-semibold text-foreground text-xs line-clamp-2">{inn.title}</h4>
                  <p className="text-[10px] text-muted-foreground">{inn.origin_state_name} • {inn.sector_name}</p>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Update Pipeline Modal */}
      {selectedInnovation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border/80 bg-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              Update Adaptation Stage: {selectedInnovation.innovation_id}
            </h3>
            <p className="text-xs text-muted-foreground truncate">{selectedInnovation.title}</p>

            <form onSubmit={handleCommitStatus} className="space-y-3.5 text-xs">
              <div>
                <label className="text-muted-foreground block mb-1">New Pipeline Stage</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                >
                  {PIPELINE_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                  <option value="Rejected">Rejected</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Needs More Evidence">Needs More Evidence</option>
                </select>
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">Assigned Bihar Department</label>
                <select
                  value={assignedDept}
                  onChange={(e) => setAssignedDept(e.target.value)}
                  className="w-full rounded border border-border/80 bg-secondary/30 px-3 py-1.5 text-foreground"
                >
                  <option value="GAD">General Administration Department (GAD)</option>
                  <option value="AGR">Agriculture Department (AGR)</option>
                  <option value="RWD">Rural Works Department (RWD)</option>
                  <option value="HLT">Health Department (HLT)</option>
                  <option value="EDU">Education Department (EDU)</option>
                  <option value="PHED">Public Health Engineering Department (PHED)</option>
                  <option value="SWD">Social Welfare Department (SWD)</option>
                  <option value="DIS">Disaster Management Department (DIS)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setSelectedInnovation(null)}
                  className="rounded px-3 py-1.5 border border-border/80 text-muted-foreground hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="rounded bg-primary px-3 py-1.5 text-primary-foreground font-semibold hover:bg-primary/90"
                >
                  {updating ? "Committing..." : "Update Workflow Stage"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
