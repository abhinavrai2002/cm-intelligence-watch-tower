"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Award,
  FileCheck,
  CheckCircle2,
  Clock,
  Plus,
  Filter,
  ExternalLink,
  Search,
  BookOpen,
} from "lucide-react";
import {
  InnovationEvidenceItem,
  InnovationEvidenceCreateRequest,
  InnovationItem,
} from "@/types/otherStatesIntelligence";

interface EvidenceVerificationPanelProps {
  evidenceList: InnovationEvidenceItem[];
  innovations: InnovationItem[];
  onCreateEvidence: (data: InnovationEvidenceCreateRequest) => Promise<boolean>;
  isLoading?: boolean;
}

export function EvidenceVerificationPanel({
  evidenceList,
  innovations,
  onCreateEvidence,
  isLoading,
}: EvidenceVerificationPanelProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState<InnovationEvidenceCreateRequest>({
    innovation_id: innovations[0]?.innovation_id || "INNOV-KL-001",
    evidence_type: "THIRD_PARTY_EVALUATION",
    source_reference: "World Bank / J-PAL Evaluation Report 2024",
    outcome_evidence: "Rigorous longitudinal audit confirming 34% income enhancement and 91% institutional retention.",
    evaluation_methodology: "Randomized Controlled Trial (RCT) & Double-blind Econometric Assessment",
    verification_status: "INDEPENDENTLY_EVALUATED",
    reviewer_name: "Senior Governance Research Fellow, NITI Aayog Benchmarking Cell",
    review_notes: "Statistically sound methodology with validated control groups.",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter evidence
  const filteredList = evidenceList.filter((item) => {
    if (selectedStatus !== "ALL" && item.verification_status !== selectedStatus) return false;
    if (selectedType !== "ALL" && item.evidence_type !== selectedType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        item.source_reference.toLowerCase().includes(q) ||
        item.outcome_evidence.toLowerCase().includes(q) ||
        item.reviewer_name.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.source_reference.trim() || !formData.outcome_evidence.trim()) {
      alert("Please provide the source reference and outcome evidence.");
      return;
    }
    setIsSubmitting(true);
    try {
      const ok = await onCreateEvidence(formData);
      if (ok) {
        setIsModalOpen(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "INDEPENDENTLY_EVALUATED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
            <CheckCircle2 className="h-3 w-3" /> Independently Evaluated
          </span>
        );
      case "EVIDENCE_REVIEWED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-300 dark:border-blue-800">
            <ShieldCheck className="h-3 w-3" /> Evidence Reviewed
          </span>
        );
      case "SOURCE_VERIFIED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-800">
            <FileCheck className="h-3 w-3" /> Source Verified
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
            <Clock className="h-3 w-3" /> Provisional / Unverified
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Evidence Verification & Impact Audit Registry
            </h3>
            <p className="text-xs text-slate-500">
              Institutional repository of third-party evaluation reports, academic peer assessments, and administrative audits validating claimed governance outcomes.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-sm transition-colors"
          >
            <Plus className="h-3.5 w-3.5" /> Register Evaluation Evidence
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by reviewer, source, or finding..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-8 pr-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="ALL">All Verification Tiers</option>
            <option value="INDEPENDENTLY_EVALUATED">Independently Evaluated</option>
            <option value="EVIDENCE_REVIEWED">Evidence Reviewed</option>
            <option value="SOURCE_VERIFIED">Source Verified</option>
            <option value="UNVERIFIED">Unverified</option>
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="ALL">All Evidence Types</option>
            <option value="THIRD_PARTY_EVALUATION">Third-Party Evaluation</option>
            <option value="ADMINISTRATIVE_AUDIT">Administrative Audit</option>
            <option value="FIELD_STUDY">Field Study</option>
            <option value="CAG_REPORT">CAG / Statutory Report</option>
          </select>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing {filteredList.length} of {evidenceList.length} records
        </div>
      </div>

      {/* Evidence Cards List */}
      <div className="space-y-4">
        {filteredList.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            <p className="text-sm text-slate-500">No evidence verification records match your filters.</p>
          </div>
        ) : (
          filteredList.map((item) => (
            <div
              key={item.evidence_id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm space-y-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded">
                      {item.evidence_id}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {item.evidence_type.replace(/_/g, " ")}
                    </span>
                    <span className="text-xs text-slate-400">for {item.innovation_id}</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    {item.source_reference}
                  </h4>
                </div>

                <div>{getStatusBadge(item.verification_status)}</div>
              </div>

              {/* Outcome Evidence Body */}
              <div className="text-xs bg-slate-50 dark:bg-slate-800/40 p-3 rounded border border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 leading-relaxed">
                <strong className="text-slate-900 dark:text-white block mb-1 font-semibold">
                  Validated Outcome & Empirical Findings:
                </strong>
                {item.outcome_evidence}
              </div>

              {/* Review details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-400 pt-1">
                <div>
                  <span className="text-slate-400 block">Methodology:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {item.evaluation_methodology}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Reviewer & Date:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {item.reviewer_name} ({item.verification_date})
                  </span>
                </div>
              </div>

              {item.review_notes && (
                <div className="text-[11px] text-slate-500 dark:text-slate-400 italic pt-1">
                  Notes: {item.review_notes}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Register Evaluation Evidence
                </h2>
                <p className="text-xs text-slate-500">
                  Add audited study or third-party assessment data to validate an innovation.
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
                      {i.origin_state_name}: {i.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Evidence Type
                  </label>
                  <select
                    value={formData.evidence_type}
                    onChange={(e) => setFormData({ ...formData, evidence_type: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="THIRD_PARTY_EVALUATION">Third-Party Evaluation</option>
                    <option value="ADMINISTRATIVE_AUDIT">Administrative Audit</option>
                    <option value="FIELD_STUDY">Field Study</option>
                    <option value="CAG_REPORT">CAG / Statutory Report</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Verification Status
                  </label>
                  <select
                    value={formData.verification_status}
                    onChange={(e) => setFormData({ ...formData, verification_status: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="INDEPENDENTLY_EVALUATED">Independently Evaluated</option>
                    <option value="EVIDENCE_REVIEWED">Evidence Reviewed</option>
                    <option value="SOURCE_VERIFIED">Source Verified</option>
                    <option value="UNVERIFIED">Unverified</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Source Reference / Citation *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. World Bank Research Working Paper No. 9812 / NITI Aayog Best Practices 2024"
                  value={formData.source_reference}
                  onChange={(e) => setFormData({ ...formData, source_reference: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Methodology
                </label>
                <input
                  type="text"
                  placeholder="e.g. Quasi-experimental Difference-in-Differences analysis with 12,000 households"
                  value={formData.evaluation_methodology}
                  onChange={(e) => setFormData({ ...formData, evaluation_methodology: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Audited Outcome Evidence *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Specific measurable impact metrics, findings, and confidence intervals..."
                  value={formData.outcome_evidence}
                  onChange={(e) => setFormData({ ...formData, outcome_evidence: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Reviewer / Auditor Name
                  </label>
                  <input
                    type="text"
                    value={formData.reviewer_name}
                    onChange={(e) => setFormData({ ...formData, reviewer_name: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Review Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.review_notes || ""}
                    onChange={(e) => setFormData({ ...formData, review_notes: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded hover:bg-slate-100 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold shadow disabled:opacity-50"
                >
                  {isSubmitting ? "Registering..." : "Save Evidence"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
