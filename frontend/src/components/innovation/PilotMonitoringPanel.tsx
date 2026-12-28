"use client";

import React, { useState } from "react";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  MapPin,
  Building2,
  IndianRupee,
  Users,
  TrendingUp,
  Plus,
  Edit3,
  Filter,
  Layers,
} from "lucide-react";
import {
  InnovationPilotItem,
  InnovationPilotUpdateRequest,
  InnovationPilotCreateRequest,
  InnovationItem,
} from "@/types/otherStatesIntelligence";

interface PilotMonitoringPanelProps {
  pilots: InnovationPilotItem[];
  innovations: InnovationItem[];
  onUpdatePilot: (pilotId: string, updates: InnovationPilotUpdateRequest) => Promise<boolean>;
  onCreatePilot: (pilot: InnovationPilotCreateRequest) => Promise<boolean>;
  isLoading?: boolean;
}

export function PilotMonitoringPanel({
  pilots,
  innovations,
  onUpdatePilot,
  onCreatePilot,
  isLoading,
}: PilotMonitoringPanelProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("ALL");
  const [editingPilot, setEditingPilot] = useState<InnovationPilotItem | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Update form state
  const [updateData, setUpdateData] = useState<InnovationPilotUpdateRequest>({
    milestones_completed: 0,
    progress_pct: 0,
    expenditure_cr: 0,
    beneficiaries_reached: 0,
    pilot_status: "ACTIVE",
    key_findings: "",
  });

  // Create form state
  const [newPilotData, setNewPilotData] = useState<InnovationPilotCreateRequest>({
    innovation_id: innovations[0]?.innovation_id || "INNOV-KL-001",
    pilot_title: "",
    district_code: "DIST-PATNA",
    district_name: "Patna",
    department_code: "DEPT-RUR",
    department_name: "Rural Development Department",
    start_date: new Date().toISOString().split("T")[0],
    end_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    milestones_total: 5,
    milestones_completed: 1,
    allocated_budget_cr: 2.5,
    expenditure_cr: 0.5,
    beneficiaries_reached: 5000,
    pilot_status: "ACTIVE",
    key_findings: "Initial baseline survey commenced across designated panchayats.",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Districts list for filter
  const districts = Array.from(new Set(pilots.map((p) => p.district_name)));

  // Filtered pilots
  const filteredPilots = pilots.filter((p) => {
    if (selectedStatus !== "ALL" && p.pilot_status !== selectedStatus) return false;
    if (selectedDistrict !== "ALL" && p.district_name !== selectedDistrict) return false;
    return true;
  });

  // Summary Metrics
  const activeCount = pilots.filter((p) => p.pilot_status === "ACTIVE").length;
  const delayedCount = pilots.filter((p) => p.pilot_status === "MILESTONE_DELAYED").length;
  const totalAllocatedCr = pilots.reduce((acc, p) => acc + (p.allocated_budget_cr || 0), 0);
  const totalExpendedCr = pilots.reduce((acc, p) => acc + (p.expenditure_cr || 0), 0);
  const totalBeneficiaries = pilots.reduce((acc, p) => acc + (p.beneficiaries_reached || 0), 0);
  const avgProgress =
    pilots.length > 0 ? Math.round(pilots.reduce((acc, p) => acc + (p.progress_pct || 0), 0) / pilots.length) : 0;

  const openEditModal = (pilot: InnovationPilotItem) => {
    setEditingPilot(pilot);
    setUpdateData({
      milestones_completed: pilot.milestones_completed,
      progress_pct: pilot.progress_pct,
      expenditure_cr: pilot.expenditure_cr,
      beneficiaries_reached: pilot.beneficiaries_reached,
      pilot_status: pilot.pilot_status,
      key_findings: pilot.key_findings,
    });
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPilot) return;
    setIsSubmitting(true);
    try {
      const ok = await onUpdatePilot(editingPilot.pilot_id, updateData);
      if (ok) {
        setEditingPilot(null);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPilotData.pilot_title.trim()) {
      alert("Please provide a pilot title.");
      return;
    }
    setIsSubmitting(true);
    try {
      const ok = await onCreatePilot(newPilotData);
      if (ok) {
        setIsCreateModalOpen(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
            <Activity className="h-3 w-3 animate-pulse" /> ACTIVE
          </span>
        );
      case "MILESTONE_DELAYED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
            <AlertTriangle className="h-3 w-3" /> DELAYED
          </span>
        );
      case "SCALING_RECOMMENDED":
      case "SUCCESS_EVALUATED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-300 dark:border-blue-800">
            <CheckCircle2 className="h-3 w-3" /> {status}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Pilots Underway</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{pilots.length}</span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">({activeCount} Active)</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Avg Progress</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{avgProgress}%</span>
            <span className="text-xs text-slate-500">Milestone Index</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Outlay vs Spent</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xl font-bold text-slate-900 dark:text-white">₹{totalExpendedCr.toFixed(1)}</span>
            <span className="text-xs text-slate-500">/ ₹{totalAllocatedCr.toFixed(1)} Cr</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Beneficiaries</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{totalBeneficiaries.toLocaleString()}</span>
            <span className="text-xs text-slate-500">Citizens reached</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Attention Required</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">{delayedCount}</span>
            <span className="text-xs text-slate-500">Delayed pilots</span>
          </div>
        </div>
      </div>

      {/* Control bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Filter className="h-3.5 w-3.5" /> Filters:
          </div>

          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="ALL">All Pilot Districts</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="MILESTONE_DELAYED">Milestone Delayed</option>
            <option value="SUCCESS_EVALUATED">Success Evaluated</option>
            <option value="SCALING_RECOMMENDED">Scaling Recommended</option>
          </select>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-sm transition-colors"
        >
          <Plus className="h-3.5 w-3.5" /> Launch New District Pilot
        </button>
      </div>

      {/* Pilots List */}
      <div className="space-y-4">
        {filteredPilots.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            <p className="text-sm text-slate-500">No pilot projects found matching current criteria.</p>
          </div>
        ) : (
          filteredPilots.map((pilot) => (
            <div
              key={pilot.pilot_id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded">
                      {pilot.pilot_id}
                    </span>
                    <span className="text-xs text-slate-400">Tracking {pilot.innovation_id}</span>
                    {pilot.is_demo && (
                      <span className="text-[10px] uppercase font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded">
                        DEMO / FIELD DATA
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {pilot.pilot_title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" /> District: <strong className="text-slate-800 dark:text-slate-200">{pilot.district_name}</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" /> Dept: <strong className="text-slate-800 dark:text-slate-200">{pilot.department_name}</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" /> Timeline: {pilot.start_date} to {pilot.end_date}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(pilot.pilot_status)}
                  <button
                    onClick={() => openEditModal(pilot)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Update Progress
                  </button>
                </div>
              </div>

              {/* Progress & Telemetry Bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                {/* Milestone Progress */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-600 dark:text-slate-400">Milestones Realization</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {pilot.milestones_completed} / {pilot.milestones_total} ({pilot.progress_pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(0, pilot.progress_pct))}%` }}
                    />
                  </div>
                </div>

                {/* Financial Utilization */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-600 dark:text-slate-400">Fund Utilization</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      ₹{pilot.expenditure_cr} Cr of ₹{pilot.allocated_budget_cr} Cr
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (pilot.expenditure_cr / (pilot.allocated_budget_cr || 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Citizen Reach */}
                <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-800/40 rounded border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs">
                    <Users className="h-4 w-4 text-blue-500" />
                    <span className="text-slate-500">Citizen Coverage:</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {pilot.beneficiaries_reached.toLocaleString()} beneficiaries
                  </span>
                </div>
              </div>

              {/* Key Findings / Field Notes */}
              {pilot.key_findings && (
                <div className="text-xs bg-slate-50 dark:bg-slate-800/20 p-2.5 rounded border-l-2 border-indigo-500 text-slate-700 dark:text-slate-300">
                  <strong className="font-semibold text-slate-900 dark:text-white mr-1.5">Field Telemetry & Findings:</strong>
                  {pilot.key_findings}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Edit Pilot Progress Modal */}
      {editingPilot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Update Pilot Progress & Telemetry
                </h2>
                <p className="text-xs text-slate-500">
                  {editingPilot.pilot_title} ({editingPilot.district_name})
                </p>
              </div>
              <button
                onClick={() => setEditingPilot(null)}
                className="text-slate-400 hover:text-slate-600 text-base font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Milestones Completed (of {editingPilot.milestones_total})
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={editingPilot.milestones_total}
                    value={updateData.milestones_completed}
                    onChange={(e) => {
                      const completed = parseInt(e.target.value, 10) || 0;
                      const pct = Math.round((completed / (editingPilot.milestones_total || 1)) * 100);
                      setUpdateData({
                        ...updateData,
                        milestones_completed: completed,
                        progress_pct: pct,
                      });
                    }}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Progress %
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={updateData.progress_pct}
                    onChange={(e) =>
                      setUpdateData({ ...updateData, progress_pct: parseInt(e.target.value, 10) || 0 })
                    }
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Expenditure to Date (₹ Cr)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={updateData.expenditure_cr}
                    onChange={(e) =>
                      setUpdateData({ ...updateData, expenditure_cr: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Beneficiaries Reached
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={updateData.beneficiaries_reached}
                    onChange={(e) =>
                      setUpdateData({ ...updateData, beneficiaries_reached: parseInt(e.target.value, 10) || 0 })
                    }
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Operational Status
                </label>
                <select
                  value={updateData.pilot_status}
                  onChange={(e) => setUpdateData({ ...updateData, pilot_status: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  <option value="ACTIVE">ACTIVE — In Progress</option>
                  <option value="MILESTONE_DELAYED">MILESTONE_DELAYED — Requires Escalation</option>
                  <option value="SUCCESS_EVALUATED">SUCCESS_EVALUATED — Pilot Objectives Met</option>
                  <option value="SCALING_RECOMMENDED">SCALING_RECOMMENDED — Statewide Expansion</option>
                  <option value="TERMINATED">TERMINATED — Discontinued</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Field Telemetry, Bottlenecks & Findings
                </label>
                <textarea
                  rows={3}
                  value={updateData.key_findings}
                  onChange={(e) => setUpdateData({ ...updateData, key_findings: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingPilot(null)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded hover:bg-slate-100 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold shadow disabled:opacity-50"
                >
                  {isSubmitting ? "Updating..." : "Record Telemetry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create New Pilot Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Commission District Pilot Project
                </h2>
                <p className="text-xs text-slate-500">
                  Establish an operational pilot in a designated Bihar district.
                </p>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-base font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Innovation
                </label>
                <select
                  value={newPilotData.innovation_id}
                  onChange={(e) => setNewPilotData({ ...newPilotData, innovation_id: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  {innovations.map((i) => (
                    <option key={i.innovation_id} value={i.innovation_id}>
                      {i.origin_state_name}: {i.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Pilot Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nalanda Digital Service Delivery Prototype"
                  value={newPilotData.pilot_title}
                  onChange={(e) => setNewPilotData({ ...newPilotData, pilot_title: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    value={newPilotData.district_name}
                    onChange={(e) => setNewPilotData({ ...newPilotData, district_name: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={newPilotData.department_name}
                    onChange={(e) => setNewPilotData({ ...newPilotData, department_name: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Allocated Budget (₹ Cr)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newPilotData.allocated_budget_cr}
                    onChange={(e) =>
                      setNewPilotData({ ...newPilotData, allocated_budget_cr: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Total Milestones Count
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newPilotData.milestones_total}
                    onChange={(e) =>
                      setNewPilotData({ ...newPilotData, milestones_total: parseInt(e.target.value, 10) || 1 })
                    }
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded hover:bg-slate-100 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold shadow disabled:opacity-50"
                >
                  {isSubmitting ? "Registering..." : "Commission Pilot"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
