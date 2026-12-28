"use client";

import React, { useState } from "react";
import {
  EmergencyOperationItem,
  EmergencyOperationCreateRequest,
} from "@/types/emergencyIntelligence";
import {
  LifeBuoy,
  PlusCircle,
  Users,
  Clock,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Send,
  Building,
} from "lucide-react";

interface EmergencyOperationsTrackerProps {
  operations: EmergencyOperationItem[];
  onCreateOperation: (payload: EmergencyOperationCreateRequest) => Promise<void>;
  onUpdateOperation: (operationId: string, updates: Partial<EmergencyOperationItem>) => Promise<void>;
}

export const EmergencyOperationsTracker: React.FC<EmergencyOperationsTrackerProps> = ({
  operations,
  onCreateOperation,
  onUpdateOperation,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [opName, setOpName] = useState("");
  const [incidentId, setIncidentId] = useState("INC-2026-001");
  const [opType, setOpType] = useState("Evacuation & Rescue");
  const [desc, setDesc] = useState("");
  const [distCode, setDistCode] = useState("SUP");
  const [distName, setDistName] = useState("Supaul");
  const [location, setLocation] = useState("");
  const [personnel, setPersonnel] = useState(25);
  const [priority, setPriority] = useState("HIGH");
  const [targetMetric, setTargetMetric] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opName || !desc || !location) return;
    setSubmitting(true);
    try {
      await onCreateOperation({
        operation_name: opName,
        related_incident_id: incidentId,
        operation_type: opType,
        description: desc,
        district_code: distCode,
        district_name: distName,
        location,
        personnel_count: Number(personnel),
        priority,
        target_metric: targetMetric || undefined,
      });
      setShowModal(false);
      setOpName("");
      setDesc("");
      setLocation("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <LifeBuoy className="w-4 h-4 text-emerald-400" />
            Tactical Emergency Operations Tracker
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time monitoring of evacuation drives, rescue sorties, medical triage, and embankment armoring
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition self-start md:self-auto"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          Deploy New Operation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {operations.map((op) => (
          <div
            key={op.operation_id}
            className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[11px] font-bold text-blue-400">{op.operation_id}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                      {op.operation_type}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                        op.priority === "CRITICAL"
                          ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                      }`}
                    >
                      {op.priority}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-100">{op.operation_name}</h4>
                </div>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                    op.status === "Completed"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                      : "bg-blue-500/10 text-blue-400 border-blue-500/30"
                  }`}
                >
                  {op.status}
                </span>
              </div>

              <p className="text-xs text-slate-300 mb-3">{op.description}</p>

              {/* Progress bar */}
              <div className="space-y-1 mb-3">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Operational Execution</span>
                  <span className="font-mono font-bold text-slate-200">{op.progress_pct}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      op.progress_pct >= 100 ? "bg-emerald-500" : "bg-blue-500"
                    }`}
                    style={{ width: `${op.progress_pct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 mb-3 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>{op.district_name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  <span>{op.personnel_count} Personnel</span>
                </div>
                <div className="col-span-2 text-slate-300 text-[10px] line-clamp-1">
                  <span className="text-slate-500">Teams:</span> {op.teams_deployed || "SDRF Squads"}
                </div>
              </div>

              {op.completed_actions && (
                <div className="text-[11px] text-emerald-400/90 mb-1 flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
                  <span>{op.completed_actions}</span>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-[10px] text-slate-500 font-mono">Linked: {op.related_incident_id}</span>
              {op.status !== "Completed" && (
                <button
                  onClick={() =>
                    onUpdateOperation(op.operation_id, {
                      progress_pct: Math.min(100, op.progress_pct + 25),
                      status: op.progress_pct + 25 >= 100 ? "Completed" : "In Progress",
                    })
                  }
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 font-medium text-[11px] border border-slate-700 transition"
                >
                  Increment Progress (+25%)
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Creation Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-2xl p-5 shadow-2xl">
            <h3 className="text-sm font-bold text-white mb-3">Deploy Tactical Emergency Operation</h3>
            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Operation Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Diara Motorboat Evacuation Drive"
                  value={opName}
                  onChange={(e) => setOpName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Operation Type</label>
                  <select
                    value={opType}
                    onChange={(e) => setOpType(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200"
                  >
                    <option value="Evacuation & Rescue">Evacuation & Rescue</option>
                    <option value="Embankment Protection">Embankment Protection</option>
                    <option value="Relief Distribution">Relief Distribution</option>
                    <option value="Medical Outreach">Medical Outreach</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MODERATE">Moderate</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">District</label>
                  <input
                    type="text"
                    required
                    value={distName}
                    onChange={(e) => setDistName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Personnel Deployed</label>
                  <input
                    type="number"
                    value={personnel}
                    onChange={(e) => setPersonnel(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Location / Target Sector *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kosi Left Embankment km 44"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Operational Description *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Scope of rescue sorties, boat deployment, or emergency armoring..."
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                >
                  {submitting ? "Deploying..." : "Launch Operation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
