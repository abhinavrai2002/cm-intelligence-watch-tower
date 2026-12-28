"use client";

import React, { useState } from "react";
import { X, Plus, FileText, Building2, Calendar, AlertCircle } from "lucide-react";
import { CMDirectiveCreateRequest, DirectivePriority, DirectiveCategory } from "@/types/cmDirectives";
import { Button } from "@/components/ui/Button";

interface DirectiveCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CMDirectiveCreateRequest) => Promise<void>;
}

const DEPARTMENTS = [
  { code: "DEPT-RCD", name: "Road Construction Department" },
  { code: "DEPT-WRD", name: "Water Resources Department" },
  { code: "DEPT-REV", name: "Revenue & Land Reforms Department" },
  { code: "DEPT-PRD", name: "Panchayati Raj Department" },
  { code: "DEPT-HLT", name: "Health Department" },
  { code: "DEPT-EDU", name: "Education Department" },
  { code: "DEPT-AGR", name: "Agriculture Department" },
  { code: "DEPT-ENG", name: "Energy Department" },
  { code: "DEPT-DIS", name: "Disaster Management Department" },
  { code: "DEPT-UDD", name: "Urban Development & Housing Department" },
  { code: "DEPT-HOM", name: "Home (Police) Department" },
];

const CATEGORIES: DirectiveCategory[] = [
  "INFRASTRUCTURE",
  "HEALTHCARE",
  "EDUCATION",
  "AGRICULTURE",
  "WATER_RESOURCES",
  "REVENUE_ADMINISTRATION",
  "URBAN_DEVELOPMENT",
  "ENERGY_POWER",
  "RURAL_WORKS",
  "LAW_ORDER",
  "SOCIAL_WELFARE",
  "DISASTER_MANAGEMENT",
];

export const DirectiveCreateModal: React.FC<DirectiveCreateModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("INFRASTRUCTURE");
  const [issuingAuthority, setIssuingAuthority] = useState("Hon'ble Chief Minister, Bihar");
  const [sourceType, setSourceType] = useState("CABINET_MEETING");
  const [sourceRef, setSourceRef] = useState("");
  const [priority, setPriority] = useState<DirectivePriority>("HIGH");
  const [deptCode, setDeptCode] = useState(DEPARTMENTS[0].code);
  const [officerName, setOfficerName] = useState("");
  const [officerDesignation, setOfficerDesignation] = useState("");
  const [districtName, setDistrictName] = useState("Patna");
  const [deadline, setDeadline] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !deadline) {
      setError("Please fill in all mandatory fields (Title, Description, Deadline).");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const selectedDept = DEPARTMENTS.find((d) => d.code === deptCode);
      await onSubmit({
        title,
        description,
        directive_category: category,
        issuing_authority: issuingAuthority,
        issue_date: new Date().toISOString().slice(0, 10),
        source_type: sourceType,
        source_reference: sourceRef || undefined,
        priority,
        primary_department_code: deptCode,
        primary_department_name: selectedDept?.name || deptCode,
        primary_officer_name: officerName || undefined,
        primary_officer_designation: officerDesignation || undefined,
        district_name: districtName || undefined,
        deadline,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to create directive");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Register New Executive CM Directive
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-lg border border-rose-200 dark:border-rose-900">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold block mb-1">Directive Title / Mandate Summary *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Expedite Bi-lane Highway Embankment Construction in Saran"
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Full Mandate Description & Expected Deliverables *</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed executive instructions, statutory compliance standards, and nodal deliverables..."
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Priority *</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as DirectivePriority)}
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                >
                  <option value="CRITICAL">CRITICAL (15d SLA)</option>
                  <option value="HIGH">HIGH (30d SLA)</option>
                  <option value="MEDIUM">MEDIUM (60d SLA)</option>
                  <option value="LOW">LOW (90d SLA)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Target Deadline *</label>
                <input
                  type="date"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                >
                </input>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Primary Department *</label>
                <select
                  value={deptCode}
                  onChange={(e) => setDeptCode(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">District / Territory</label>
                <input
                  type="text"
                  value={districtName}
                  onChange={(e) => setDistrictName(e.target.value)}
                  placeholder="e.g. Patna, Statewide"
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Lead Officer Name</label>
                <input
                  type="text"
                  value={officerName}
                  onChange={(e) => setOfficerName(e.target.value)}
                  placeholder="e.g. Shri Pratyaya Amrit, IAS"
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Officer Designation</label>
                <input
                  type="text"
                  value={officerDesignation}
                  onChange={(e) => setOfficerDesignation(e.target.value)}
                  placeholder="e.g. Additional Chief Secretary"
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Source Type</label>
                <select
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                >
                  <option value="CABINET_MEETING">Cabinet Resolution</option>
                  <option value="OFFICIAL_ORDER">CM Official Order</option>
                  <option value="FIELD_INSPECTION">Field Inspection / Aerial Tour</option>
                  <option value="JANTA_DARBAR">Janta Darbar Public Hearing</option>
                  <option value="BUDGET_SPEECH">Legislative Assembly Commitment</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Source Reference / Minute No.</label>
                <input
                  type="text"
                  value={sourceRef}
                  onChange={(e) => setSourceRef(e.target.value)}
                  placeholder="e.g. Cabinet Memo No. 44/2026"
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8">
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="text-xs h-8">
              {isSubmitting ? "Registering..." : "Register Directive"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
