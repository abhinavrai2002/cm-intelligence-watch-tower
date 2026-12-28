"use client";

import React, { useState } from "react";
import {
  AnnouncementCreateRequest,
  CategoryItem,
  AnnouncementPriority,
  AnnouncementStatus,
  SourceType,
} from "@/types/announcement";
import {
  X,
  PlusCircle,
  Megaphone,
  Building,
  Calendar,
  MapPin,
  IndianRupee,
  FileText,
  AlertTriangle,
  User,
} from "lucide-react";

interface AnnouncementCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  onSubmit: (data: AnnouncementCreateRequest) => Promise<void>;
  isLoading?: boolean;
}

export const AnnouncementCreateModal: React.FC<AnnouncementCreateModalProps> = ({
  isOpen,
  onClose,
  categories,
  onSubmit,
  isLoading,
}) => {
  const [formData, setFormData] = useState<AnnouncementCreateRequest>({
    title: "",
    original_statement: "",
    summary: "",
    announced_date: new Date().toISOString().split("T")[0],
    announcement_location: "Patna",
    source_type: "SPEECH",
    source_name: "",
    source_url: "",
    category: "INFRASTRUCTURE",
    priority: "HIGH",
    department: "Road Construction Department",
    department_code: "RCD",
    district: "All 38 Districts",
    division: "Statewide",
    responsible_officer: "",
    responsible_designation: "",
    deadline: "2026-12-31",
    estimated_budget_cr: 100.0,
    initial_progress: 0,
    initial_status: "IDENTIFIED",
    notes: "",
  });

  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.title.trim()) {
      setFormError("Announcement title is mandatory.");
      return;
    }
    if (!formData.source_name.trim()) {
      setFormError("Source name or reference (e.g. Speech/Gazette) is mandatory.");
      return;
    }
    if (!formData.department.trim()) {
      setFormError("Lead department is mandatory.");
      return;
    }
    if (!formData.deadline) {
      setFormError("Target deadline date is mandatory.");
      return;
    }

    try {
      await onSubmit(formData);
      onClose();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Failed to create announcement.");
    }
  };

  const departmentsList = [
    { name: "Water Resources Department", code: "WRD" },
    { name: "Road Construction Department", code: "RCD" },
    { name: "Urban Development & Housing Department", code: "UDHD" },
    { name: "Health Department", code: "HEALTH" },
    { name: "Education Department", code: "EDU" },
    { name: "Energy Department", code: "ENERGY" },
    { name: "Agriculture Department", code: "AGRI" },
    { name: "General Administration Department", code: "GAD" },
    { name: "Industries Department", code: "IND" },
    { name: "Social Welfare Department", code: "SWD" },
    { name: "Disaster Management Department", code: "DMD" },
    { name: "Public Health Engineering Department", code: "PHED" },
    { name: "Rural Development Department", code: "RDD" },
    { name: "Home Department (Police)", code: "HOME" },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-saffron/20 border border-saffron/40 flex items-center justify-center text-saffron">
              <Megaphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                Ingest New CM Announcement / Commitment
              </h3>
              <p className="text-xs text-slate-400">
                Register a public directive, Cabinet resolution, or official promise into the Watchtower.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Title & Core Details */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Commitment Title <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. 4-Lane Elevated Bypass for Muzaffarpur Smart City"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy text-slate-900 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Original Hindi / Bilingual Statement (Optional)
            </label>
            <textarea
              rows={2}
              value={formData.original_statement || ""}
              onChange={(e) => setFormData({ ...formData, original_statement: e.target.value })}
              placeholder="मुख्यमंत्री द्वारा दी गई मूल घोषणा या वक्तव्य..."
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy text-slate-900"
            />
          </div>

          {/* Grid 2-cols: Sector & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Sector / Category <span className="text-rose-600">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy text-slate-900 font-medium"
              >
                {categories.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Executive Priority <span className="text-rose-600">*</span>
              </label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value as AnnouncementPriority })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy text-slate-900 font-medium"
              >
                <option value="CRITICAL">CRITICAL (Top CMO Priority)</option>
                <option value="HIGH">HIGH (Cabinet Mandated)</option>
                <option value="MEDIUM">MEDIUM (Regular Track)</option>
                <option value="LOW">LOW (Extended Timeline)</option>
              </select>
            </div>
          </div>

          {/* Source Metadata */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Source & Ingestion Metadata
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Source Type
                </label>
                <select
                  value={formData.source_type}
                  onChange={(e) => setFormData({ ...formData, source_type: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
                >
                  <option value="SPEECH">Public Speech / Address</option>
                  <option value="CABINET_DECISION">Cabinet Resolution</option>
                  <option value="PRESS_RELEASE">Official Press Release (IPRD)</option>
                  <option value="PUBLIC_MEETING">Vikas Samiksha / Public Tour</option>
                  <option value="OFFICIAL_ORDER">Government Order (GO)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Source Name / Event <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.source_name}
                  onChange={(e) => setFormData({ ...formData, source_name: e.target.value })}
                  placeholder="e.g. Independence Day Speech 2026"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Announced Date
                </label>
                <input
                  type="date"
                  value={formData.announced_date}
                  onChange={(e) => setFormData({ ...formData, announced_date: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Department & Accountability */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Lead Department & Accountability
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Executing Department <span className="text-rose-600">*</span>
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => {
                    const match = departmentsList.find((d) => d.name === e.target.value);
                    setFormData({
                      ...formData,
                      department: e.target.value,
                      department_code: match?.code || "DEPT",
                    });
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 font-medium"
                >
                  {departmentsList.map((d) => (
                    <option key={d.code} value={d.name}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  District / Geographic Scope
                </label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="e.g. Patna or All 38 Districts"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Responsible Nodal Officer
                </label>
                <input
                  type="text"
                  value={formData.responsible_officer || ""}
                  onChange={(e) => setFormData({ ...formData, responsible_officer: e.target.value })}
                  placeholder="e.g. Sri Anand Kishore, IAS"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Officer Designation
                </label>
                <input
                  type="text"
                  value={formData.responsible_designation || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, responsible_designation: e.target.value })
                  }
                  placeholder="e.g. Principal Secretary"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Budget & Deadlines */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Target Deadline <span className="text-rose-600">*</span>
              </label>
              <input
                type="date"
                required
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Estimated Budget (₹ Cr)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.estimated_budget_cr || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    estimated_budget_cr: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Initial Status
              </label>
              <select
                value={formData.initial_status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    initial_status: e.target.value as AnnouncementStatus,
                  })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 font-medium"
              >
                <option value="IDENTIFIED">IDENTIFIED (Newly Logged)</option>
                <option value="ASSIGNED">ASSIGNED (Nodal Designated)</option>
                <option value="IN_PROGRESS">IN_PROGRESS (Under Execution)</option>
              </select>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 text-xs font-bold text-white bg-navy rounded-lg hover:bg-slate-800 transition-colors shadow-xs disabled:opacity-50 flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{isLoading ? "Ingesting..." : "Register Commitment"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
