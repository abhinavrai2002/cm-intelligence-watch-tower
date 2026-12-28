"use client";

import React, { useState } from "react";
import {
  EmergencyResourceItem,
  EmergencyResourceRequirementItem,
  EmergencyResourceRequirementCreateRequest,
} from "@/types/emergencyIntelligence";
import {
  Layers,
  PlusCircle,
  Truck,
  RotateCcw,
  AlertOctagon,
  CheckCircle2,
  Package,
  Building,
} from "lucide-react";

interface EmergencyResourceManagementPanelProps {
  resources: EmergencyResourceItem[];
  requirements: EmergencyResourceRequirementItem[];
  onDeployResource: (resourceId: string, quantity: number) => Promise<void>;
  onReturnResource: (resourceId: string, quantity: number) => Promise<void>;
  onCreateRequirement: (payload: EmergencyResourceRequirementCreateRequest) => Promise<void>;
}

export const EmergencyResourceManagementPanel: React.FC<EmergencyResourceManagementPanelProps> = ({
  resources,
  requirements,
  onDeployResource,
  onReturnResource,
  onCreateRequirement,
}) => {
  const [showReqModal, setShowReqModal] = useState(false);
  const [incId, setIncId] = useState("INC-2026-001");
  const [resType, setResType] = useState("Inflatable Motorized Rescue Boats (OBL)");
  const [reqQty, setReqQty] = useState(10);
  const [dist, setDist] = useState("Supaul");
  const [priority, setPriority] = useState("HIGH");
  const [submitting, setSubmitting] = useState(false);

  const handleReqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreateRequirement({
        incident_id: incId,
        resource_type: resType,
        required_quantity: Number(reqQty),
        priority,
        requesting_district: dist,
      });
      setShowReqModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 mb-6">
      {/* 1. Staged Resource Inventory */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Package className="w-4 h-4 text-blue-400" />
              Regional Response Stockpile & Logistics Staging
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Available, deployed, and reserve staging pools across north and south Bihar depots
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {resources.map((res) => (
            <div
              key={res.resource_id}
              className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-[10px] text-blue-400 font-bold">{res.resource_id}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      res.status === "Available"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-amber-500/10 text-amber-400"
                    }`}
                  >
                    {res.status}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-100 mb-1">{res.resource_name}</h4>
                <div className="text-[10px] text-slate-400 mb-3">{res.location}</div>

                <div className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-900/80 rounded-lg border border-slate-800/80 mb-3">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase">Available</div>
                    <div className="text-base font-bold font-mono text-emerald-400">
                      {res.quantity_available}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase">Deployed</div>
                    <div className="text-base font-bold font-mono text-blue-400">
                      {res.quantity_deployed}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase">Reserve</div>
                    <div className="text-base font-bold font-mono text-slate-400">
                      {res.quantity_reserved}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-800 text-xs">
                <button
                  disabled={res.quantity_available <= 0}
                  onClick={() => onDeployResource(res.resource_id, 2)}
                  className="flex-1 flex items-center justify-center gap-1 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium disabled:opacity-40 text-[11px] transition"
                >
                  <Truck className="w-3 h-3" />
                  Deploy 2
                </button>
                <button
                  disabled={res.quantity_deployed <= 0}
                  onClick={() => onReturnResource(res.resource_id, 2)}
                  className="flex-1 flex items-center justify-center gap-1 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium disabled:opacity-40 text-[11px] transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  Return 2
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Critical Resource Gap Calculator */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-rose-400" />
              Incident Resource Gap Analysis & Deficit Calculator
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live calculation of equipment deficits (Pending Gap = Required - Available - Deployed)
            </p>
          </div>

          <button
            onClick={() => setShowReqModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 transition self-start md:self-auto"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Log Resource Requirement
          </button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/60 uppercase text-[10px] tracking-wider text-slate-400 border-b border-slate-800 font-semibold">
              <tr>
                <th className="px-3.5 py-3">Req ID & Incident</th>
                <th className="px-3.5 py-3">Resource Type</th>
                <th className="px-3.5 py-3">District</th>
                <th className="px-3.5 py-3 text-center">Required</th>
                <th className="px-3.5 py-3 text-center">Allocated</th>
                <th className="px-3.5 py-3 text-center">Pending Gap</th>
                <th className="px-3.5 py-3 text-center">Priority</th>
                <th className="px-3.5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {requirements.map((req) => (
                <tr key={req.requirement_id} className="hover:bg-slate-800/40 transition">
                  <td className="px-3.5 py-2.5">
                    <span className="font-mono text-blue-400 font-bold block">{req.requirement_id}</span>
                    <span className="text-[10px] text-slate-500">{req.incident_id}</span>
                  </td>
                  <td className="px-3.5 py-2.5 font-medium text-slate-100">{req.resource_type}</td>
                  <td className="px-3.5 py-2.5 text-slate-300">{req.requesting_district}</td>
                  <td className="px-3.5 py-2.5 text-center font-mono font-bold text-white">
                    {req.required_quantity}
                  </td>
                  <td className="px-3.5 py-2.5 text-center font-mono text-emerald-400">
                    {req.available_quantity + req.deployed_quantity}
                  </td>
                  <td className="px-3.5 py-2.5 text-center font-mono font-bold">
                    {req.pending_gap > 0 ? (
                      <span className="text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                        -{req.pending_gap}
                      </span>
                    ) : (
                      <span className="text-emerald-400">0 (Met)</span>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        req.priority === "CRITICAL"
                          ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      {req.priority}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-medium">
                    <span
                      className={`text-[11px] ${
                        req.status === "Met" ? "text-emerald-400" : "text-amber-400"
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Requirement Modal */}
      {showReqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl p-5 shadow-2xl">
            <h3 className="text-sm font-bold text-white mb-3">Log Incident Resource Requirement</h3>
            <form onSubmit={handleReqSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Related Incident</label>
                <input
                  type="text"
                  required
                  value={incId}
                  onChange={(e) => setIncId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Resource Type</label>
                <select
                  value={resType}
                  onChange={(e) => setResType(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200"
                >
                  <option value="Inflatable Motorized Rescue Boats (OBL)">Inflatable Motorized Rescue Boats (OBL)</option>
                  <option value="Heavy-Duty Diesel Dewatering Pumps (60 & 100 HP)">Heavy Dewatering Pumps (60 & 100 HP)</option>
                  <option value="Advanced Life Support (ALS) Disaster Ambulances">ALS Disaster Ambulances</option>
                  <option value="Heavy Synthetic Geo-Mattresses & Sandbags">Geo-Mattresses & Sandbags</option>
                  <option value="SDRF Disaster Response Force Personnel">SDRF Response Personnel</option>
                  <option value="Mobile Water Purification Treatment Units (RO on Wheels)">Mobile Water Treatment RO Units</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Required Quantity</label>
                  <input
                    type="number"
                    value={reqQty}
                    onChange={(e) => setReqQty(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                  />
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

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Requesting District</label>
                <input
                  type="text"
                  required
                  value={dist}
                  onChange={(e) => setDist(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowReqModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold"
                >
                  {submitting ? "Logging..." : "Log Requirement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
