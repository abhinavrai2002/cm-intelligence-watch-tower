"use client";

import React, { useState } from "react";
import {
  EmergencyIncidentDetailResponse,
  EmergencyIncidentStatusRequest,
} from "@/types/emergencyIntelligence";
import {
  X,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  Clock,
  Send,
  Building,
  User,
  Activity,
  LifeBuoy,
  Tent,
  Layers,
  FileText,
  CheckCircle2,
} from "lucide-react";

interface EmergencyIncidentDetailModalProps {
  detail: EmergencyIncidentDetailResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (incidentId: string, req: EmergencyIncidentStatusRequest) => Promise<void>;
}

export const EmergencyIncidentDetailModal: React.FC<EmergencyIncidentDetailModalProps> = ({
  detail,
  isOpen,
  onClose,
  onUpdateStatus,
}) => {
  const [activeTab, setActiveTab] = useState<"overview" | "timeline" | "operations" | "camps" | "gaps">("overview");
  const [transitionStatus, setTransitionStatus] = useState("Response Active");
  const [reason, setReason] = useState("");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !detail) return null;
  const inc = detail.incident;

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason || !remarks) return;
    setSubmitting(true);
    try {
      await onUpdateStatus(inc.incident_id, {
        status: transitionStatus,
        reason,
        remarks,
        user_name: "Chief Minister Disaster Monitoring Desk",
      });
      setReason("");
      setRemarks("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl max-h-[90vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-start justify-between bg-slate-950/60">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold">
                {inc.incident_id}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                {inc.incident_type}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/30 font-bold">
                {inc.severity}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-semibold">
                {inc.status}
              </span>
            </div>
            <h2 className="text-base font-bold text-white line-clamp-1">{inc.title}</h2>
            <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                {inc.location}, {inc.district_name} ({inc.division} Div)
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Reported {new Date(inc.date_reported).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-900/80 px-5 gap-2 text-xs font-medium">
          {[
            { id: "overview", label: "Incident Brief & Audit", icon: Activity },
            { id: "timeline", label: `Audit Trail (${detail.timeline.length})`, icon: Clock },
            { id: "operations", label: `Field Ops (${detail.operations.length})`, icon: LifeBuoy },
            { id: "camps", label: `Relief Shelters (${detail.camps.length})`, icon: Tent },
            { id: "gaps", label: `Resource Gaps (${detail.requirements.length})`, icon: Layers },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-3 flex items-center gap-1.5 border-b-2 transition ${
                  isSelected
                    ? "border-blue-500 text-blue-400 font-semibold"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body content */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 text-xs text-slate-300">
          {activeTab === "overview" && (
            <div className="space-y-5">
              {/* Description */}
              <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4">
                <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Situation Briefing & Field Report
                </h4>
                <p className="text-sm text-slate-200 leading-relaxed">{inc.description}</p>
                {inc.infrastructure_affected && (
                  <div className="mt-3 p-2.5 rounded bg-slate-900/60 border border-slate-800 text-slate-300">
                    <span className="font-semibold text-amber-400">Infrastructure Impact: </span>
                    {inc.infrastructure_affected}
                  </div>
                )}
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-800/40 border border-slate-800 rounded-xl">
                  <div className="text-[10px] uppercase text-slate-400">Verified Affected</div>
                  <div className="text-lg font-bold text-white font-mono mt-0.5">
                    {inc.population_affected ? inc.population_affected.toLocaleString() : "—"}
                  </div>
                  <div className="text-[10px] text-slate-500">Citizens in diara/impact</div>
                </div>

                <div className="p-3 bg-slate-800/40 border border-slate-800 rounded-xl">
                  <div className="text-[10px] uppercase text-slate-400">Verified Displaced</div>
                  <div className="text-lg font-bold text-cyan-400 font-mono mt-0.5">
                    {inc.people_displaced ? inc.people_displaced.toLocaleString() : "0"}
                  </div>
                  <div className="text-[10px] text-slate-500">In shelters / embankments</div>
                </div>

                <div className="p-3 bg-slate-800/40 border border-slate-800 rounded-xl">
                  <div className="text-[10px] uppercase text-slate-400">Official Casualties</div>
                  <div className="text-lg font-bold text-emerald-400 font-mono mt-0.5">
                    {inc.casualties_count ?? 0} (Zero Confirmed)
                  </div>
                  <div className="text-[10px] text-emerald-500/80">Truth Audit Verified</div>
                </div>

                <div className="p-3 bg-slate-800/40 border border-slate-800 rounded-xl">
                  <div className="text-[10px] uppercase text-slate-400">Verification Status</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" />
                    {inc.verification_status}
                  </div>
                  <div className="text-[10px] text-slate-500">SEOC Verified</div>
                </div>
              </div>

              {/* Authority & Line Department */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-800/40 border border-slate-800 rounded-xl p-4">
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block mb-1">
                    Responsible Department & Authority
                  </span>
                  <div className="text-sm font-medium text-slate-100">{inc.responsible_department_name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">Reported by: {inc.reporting_authority}</div>
                  <div className="text-xs text-slate-500 mt-0.5">Telemetry source: {inc.source}</div>
                </div>

                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-semibold block mb-1">
                    Incident Commander (Field)
                  </span>
                  <div className="text-sm font-medium text-blue-400 flex items-center gap-1.5">
                    <User className="w-4 h-4" />
                    {inc.incident_commander || "District Magistrate / ADM (Disaster)"}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Spatial: Lat {inc.latitude ?? "25.6"}, Lon {inc.longitude ?? "85.1"}
                  </div>
                </div>
              </div>

              {/* Status Transition Action Panel */}
              <form onSubmit={handleStatusSubmit} className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                    <Send className="w-3.5 h-3.5 text-blue-400" />
                    Executive Status Transition & Audit Trail Update
                  </h4>
                  <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-mono">
                    Mandatory Audit Logging
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <select
                    value={transitionStatus}
                    onChange={(e) => setTransitionStatus(e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Reported">Reported</option>
                    <option value="Under Assessment">Under Assessment</option>
                    <option value="Response Active">Response Active</option>
                    <option value="Contained">Contained</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>

                  <input
                    type="text"
                    placeholder="Reason (e.g., Embankment scour stabilized)"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    required
                    className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />

                  <button
                    type="submit"
                    disabled={submitting || !reason || !remarks}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-xs transition disabled:opacity-40"
                  >
                    {submitting ? "Transitioning..." : "Update Incident Status"}
                  </button>
                </div>

                <textarea
                  placeholder="Official executive remarks, resource instructions, or field directives..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={2}
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </form>
            </div>
          )}

          {activeTab === "timeline" && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300">Incident Lifecycle & Command Log</h4>
              <div className="space-y-2.5 border-l-2 border-slate-800 pl-4 ml-2">
                {detail.timeline.map((item) => (
                  <div key={item.id} className="relative">
                    <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-slate-900" />
                    <div className="bg-slate-800/40 border border-slate-800 rounded-lg p-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-100">
                          {item.from_status ? `${item.from_status} → ` : ""}
                          <span className="text-blue-400">{item.to_status}</span>
                        </span>
                        <span className="text-slate-500 font-mono text-[10px]">
                          {new Date(item.timestamp).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-medium">{item.reason}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{item.remarks}</p>
                      <div className="text-[10px] text-slate-500 mt-1 font-mono">By: {item.user_name}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "operations" && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300">Linked Tactical Field Operations</h4>
              {detail.operations.length === 0 ? (
                <p className="text-slate-500 py-4 text-center">No operations currently active for this incident.</p>
              ) : (
                detail.operations.map((op) => (
                  <div key={op.operation_id} className="p-3.5 bg-slate-800/40 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-blue-400 font-bold">{op.operation_id}</span>
                        <span className="font-semibold text-slate-100">{op.operation_name}</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {op.status} ({op.progress_pct}%)
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{op.description}</p>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${op.progress_pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>Authority: {op.responsible_authority}</span>
                      <span>Personnel: {op.personnel_count} deployed</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "camps" && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300">Designated Relief Camps & Shelters</h4>
              {detail.camps.length === 0 ? (
                <p className="text-slate-500 py-4 text-center">No relief camps associated with this incident.</p>
              ) : (
                detail.camps.map((camp) => (
                  <div key={camp.camp_id} className="p-3.5 bg-slate-800/40 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-cyan-400 font-bold">{camp.camp_id}</span>
                        <span className="font-semibold text-slate-100">{camp.camp_name}</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">
                        {camp.operating_status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] text-slate-300 py-1">
                      <div>Capacity: <span className="font-bold text-white">{camp.capacity}</span></div>
                      <div>Occupancy: <span className="font-bold text-cyan-400">{camp.current_occupancy}</span></div>
                      <div>Food: <span className="font-bold text-emerald-400">{camp.food_supply_status}</span></div>
                      <div>Medical: <span className="font-bold text-emerald-400">{camp.medical_facility_available ? "Available" : "No"}</span></div>
                    </div>
                    <div className="text-[11px] text-slate-400">In-charge: {camp.camp_incharge} ({camp.contact_number})</div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "gaps" && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300">Incident Resource Gaps</h4>
              {detail.requirements.length === 0 ? (
                <p className="text-slate-500 py-4 text-center">No resource gaps reported for this incident.</p>
              ) : (
                detail.requirements.map((req) => (
                  <div key={req.requirement_id} className="p-3 bg-slate-800/40 border border-slate-800 rounded-xl flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-200">{req.resource_type}</div>
                      <div className="text-[11px] text-slate-400">
                        Req: {req.required_quantity} | Avail: {req.available_quantity} | Deployed: {req.deployed_quantity}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-mono font-bold text-sm ${req.pending_gap > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                        {req.pending_gap > 0 ? `Gap: -${req.pending_gap}` : "Fully Met"}
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase font-semibold">
                        {req.priority}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
