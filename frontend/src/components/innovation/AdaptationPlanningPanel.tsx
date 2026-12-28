"use client";

import React, { useState } from "react";
import {
  FileText,
  Plus,
  Building2,
  MapPin,
  Clock,
  IndianRupee,
  Users,
  Target,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  ChevronRight,
  Filter,
} from "lucide-react";
import {
  InnovationAdaptationPlanItem,
  InnovationAdaptationPlanCreateRequest,
  InnovationItem,
} from "@/types/otherStatesIntelligence";

interface AdaptationPlanningPanelProps {
  plans: InnovationAdaptationPlanItem[];
  innovations: InnovationItem[];
  onCreatePlan: (plan: InnovationAdaptationPlanCreateRequest) => Promise<boolean>;
  isLoading?: boolean;
}

export function AdaptationPlanningPanel({
  plans,
  innovations,
  onCreatePlan,
  isLoading,
}: AdaptationPlanningPanelProps) {
  const [selectedDepartment, setSelectedDepartment] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlanDetail, setSelectedPlanDetail] = useState<InnovationAdaptationPlanItem | null>(null);

  // Form state
  const [formData, setFormData] = useState<InnovationAdaptationPlanCreateRequest>({
    innovation_id: innovations[0]?.innovation_id || "INNOV-KL-001",
    title: "",
    bihar_department_code: "DEPT-RUR",
    bihar_department_name: "Rural Development Department",
    pilot_district_code: "DIST-PATNA",
    pilot_district_name: "Patna",
    implementing_agency: "BRLPS (JEEViKA)",
    adaptation_objectives: "",
    required_policy_changes: "",
    resource_requirements: "",
    estimated_budget_cr: 10.0,
    timeline_months: 12,
    target_beneficiaries_count: 50000,
    success_indicators: "",
    status: "DRAFTING",
    assigned_officer: "Principal Secretary, Rural Development",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Departments list for filter
  const departments = Array.from(new Set(plans.map((p) => p.bihar_department_name)));

  // Filter plans
  const filteredPlans = plans.filter((p) => {
    if (selectedDepartment !== "ALL" && p.bihar_department_name !== selectedDepartment) return false;
    if (selectedStatus !== "ALL" && p.status !== selectedStatus) return false;
    return true;
  });

  // Aggregated Stats
  const totalBudgetCr = plans.reduce((acc, p) => acc + (p.estimated_budget_cr || 0), 0);
  const totalBeneficiaries = plans.reduce((acc, p) => acc + (p.target_beneficiaries_count || 0), 0);
  const approvedPlansCount = plans.filter((p) => p.status === "APPROVED" || p.status === "PILOT_SCHEDULED").length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.adaptation_objectives.trim()) {
      alert("Please fill in the title and adaptation objectives.");
      return;
    }
    setIsSubmitting(true);
    try {
      const ok = await onCreatePlan(formData);
      if (ok) {
        setIsModalOpen(false);
        setFormData({
          innovation_id: innovations[0]?.innovation_id || "INNOV-KL-001",
          title: "",
          bihar_department_code: "DEPT-RUR",
          bihar_department_name: "Rural Development Department",
          pilot_district_code: "DIST-PATNA",
          pilot_district_name: "Patna",
          implementing_agency: "BRLPS (JEEViKA)",
          adaptation_objectives: "",
          required_policy_changes: "",
          resource_requirements: "",
          estimated_budget_cr: 10.0,
          timeline_months: 12,
          target_beneficiaries_count: 50000,
          success_indicators: "",
          status: "DRAFTING",
          assigned_officer: "Principal Secretary, Rural Development",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED":
      case "PILOT_SCHEDULED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
            <CheckCircle2 className="h-3 w-3" /> {status}
          </span>
        );
      case "SUBMITTED_FOR_APPROVAL":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
            <Clock className="h-3 w-3" /> UNDER REVIEW
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
            <FileText className="h-3 w-3" /> {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Plans</span>
            <FileCheck className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{plans.length}</span>
            <span className="text-xs text-slate-500">Operational Roadmaps</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Approved / Scheduled</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{approvedPlansCount}</span>
            <span className="text-xs text-slate-500">Ready for Pilot rollout</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Est. Financial Outlay</span>
            <IndianRupee className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">₹{totalBudgetCr.toFixed(1)}</span>
            <span className="text-xs text-slate-500">Crores</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Target Beneficiaries</span>
            <Users className="h-4 w-4 text-blue-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{totalBeneficiaries.toLocaleString()}</span>
            <span className="text-xs text-slate-500">Citizens across districts</span>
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
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="ALL">All Bihar Departments</option>
            {departments.map((d) => (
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
            <option value="DRAFTING">Drafting</option>
            <option value="SUBMITTED_FOR_APPROVAL">Submitted for Approval</option>
            <option value="APPROVED">Approved</option>
            <option value="PILOT_SCHEDULED">Pilot Scheduled</option>
          </select>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-sm transition-colors"
        >
          <Plus className="h-3.5 w-3.5" /> Create Adaptation Plan
        </button>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPlans.length === 0 ? (
          <div className="col-span-2 text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            <p className="text-sm text-slate-500">No adaptation plans match the selected criteria.</p>
          </div>
        ) : (
          filteredPlans.map((plan) => (
            <div
              key={plan.plan_id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm hover:border-indigo-400 dark:hover:border-indigo-600 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded">
                      {plan.plan_id}
                    </span>
                    <span className="text-xs text-slate-400">for {plan.innovation_id}</span>
                  </div>
                  {getStatusBadge(plan.status)}
                </div>

                <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2 leading-snug">
                  {plan.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mb-4">
                  {plan.adaptation_objectives}
                </p>

                {/* Key metadata chips */}
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400 mb-4 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-md">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                      {plan.bihar_department_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                      Pilot: {plan.pilot_district_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <IndianRupee className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>Est: ₹{plan.estimated_budget_cr} Cr</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>Duration: {plan.timeline_months} Months</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium truncate max-w-[200px]">
                  Lead: {plan.assigned_officer}
                </span>
                <button
                  onClick={() => setSelectedPlanDetail(plan)}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300"
                >
                  View Blueprint <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Blueprint Modal */}
      {selectedPlanDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {selectedPlanDetail.plan_id}
                  </span>
                  {getStatusBadge(selectedPlanDetail.status)}
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {selectedPlanDetail.title}
                </h2>
                <p className="text-xs text-slate-500">
                  Cross-referenced Origin Innovation: {selectedPlanDetail.innovation_id}
                </p>
              </div>
              <button
                onClick={() => setSelectedPlanDetail(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg text-xs">
              <div>
                <span className="text-slate-400 block">Lead Department</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {selectedPlanDetail.bihar_department_name}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Pilot District</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {selectedPlanDetail.pilot_district_name}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Allocated Outlay</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  ₹{selectedPlanDetail.estimated_budget_cr} Cr
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Target Beneficiaries</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {selectedPlanDetail.target_beneficiaries_count.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-1 text-[11px]">
                  1. Adaptation Objectives & Scope
                </h4>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-3 rounded border border-slate-200 dark:border-slate-800">
                  {selectedPlanDetail.adaptation_objectives}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-1 text-[11px]">
                  2. Required Policy & Regulatory Modifications
                </h4>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-3 rounded border border-slate-200 dark:border-slate-800">
                  {selectedPlanDetail.required_policy_changes || "No statutory legislative amendment required; executive notification sufficient."}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-1 text-[11px]">
                  3. Resource & Technology Prerequisites
                </h4>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-3 rounded border border-slate-200 dark:border-slate-800">
                  {selectedPlanDetail.resource_requirements}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-1 text-[11px]">
                  4. Key Success Indicators & Milestones
                </h4>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-3 rounded border border-slate-200 dark:border-slate-800">
                  {selectedPlanDetail.success_indicators}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setSelectedPlanDetail(null)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white text-xs font-semibold rounded hover:bg-slate-300 dark:hover:bg-slate-600"
              >
                Close Blueprint
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Plan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Draft Bihar Adaptation Blueprint
                </h2>
                <p className="text-xs text-slate-500">
                  Formulate departmental implementation parameters for adapting an external model.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-base font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Innovation
                </label>
                <select
                  value={formData.innovation_id}
                  onChange={(e) => setFormData({ ...formData, innovation_id: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  {innovations.map((i) => (
                    <option key={i.innovation_id} value={i.innovation_id}>
                      {i.origin_state_name}: {i.title} ({i.innovation_id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Adaptation Plan Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bihar Micro-Enterprise & Kudumbashree Adaptation Blueprint"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Responsible Bihar Department
                  </label>
                  <input
                    type="text"
                    value={formData.bihar_department_name}
                    onChange={(e) => setFormData({ ...formData, bihar_department_name: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Pilot District
                  </label>
                  <input
                    type="text"
                    value={formData.pilot_district_name}
                    onChange={(e) => setFormData({ ...formData, pilot_district_name: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Budget (₹ Cr)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.estimated_budget_cr}
                    onChange={(e) => setFormData({ ...formData, estimated_budget_cr: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Duration (Months)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.timeline_months}
                    onChange={(e) => setFormData({ ...formData, timeline_months: parseInt(e.target.value, 10) || 12 })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Citizens
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.target_beneficiaries_count}
                    onChange={(e) => setFormData({ ...formData, target_beneficiaries_count: parseInt(e.target.value, 10) || 0 })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Core Adaptation Objectives *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Specific objectives to be accomplished by transferring this practice..."
                  value={formData.adaptation_objectives}
                  onChange={(e) => setFormData({ ...formData, adaptation_objectives: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Required Policy Changes
                </label>
                <textarea
                  rows={2}
                  placeholder="Executive notifications, department rules or budget heads to be created..."
                  value={formData.required_policy_changes}
                  onChange={(e) => setFormData({ ...formData, required_policy_changes: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Success Indicators
                </label>
                <input
                  type="text"
                  placeholder="Key metrics to evaluate pilot feasibility..."
                  value={formData.success_indicators}
                  onChange={(e) => setFormData({ ...formData, success_indicators: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold shadow disabled:opacity-50"
                >
                  {isSubmitting ? "Registering..." : "Save Adaptation Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
