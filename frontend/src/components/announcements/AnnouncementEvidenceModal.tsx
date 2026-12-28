"use client";

import React, { useState } from "react";
import { AnnouncementItem, EvidenceCreateRequest, EvidenceType } from "@/types/announcement";
import { X, FileCheck2, Link, AlertTriangle } from "lucide-react";

interface AnnouncementEvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  announcement: AnnouncementItem | null;
  onSubmit: (announcementId: string, data: EvidenceCreateRequest) => Promise<void>;
  isLoading?: boolean;
}

export const AnnouncementEvidenceModal: React.FC<AnnouncementEvidenceModalProps> = ({
  isOpen,
  onClose,
  announcement,
  onSubmit,
  isLoading,
}) => {
  const [evidenceType, setEvidenceType] = useState<EvidenceType>("OFFICIAL_DOCUMENT");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [submittedBy, setSubmittedBy] = useState(
    announcement?.responsible_officer || "Field Inspection Officer"
  );
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (announcement) {
      setTitle("");
      setDescription("");
      setFileUrl("");
      setSubmittedBy(announcement.responsible_officer || "Field Inspection Officer");
      setError(null);
    }
  }, [announcement]);

  if (!isOpen || !announcement) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Document / Evidence title is required.");
      return;
    }
    if (!fileUrl.trim()) {
      setError("Document URL or repository file link is required.");
      return;
    }

    try {
      await onSubmit(announcement.announcement_id, {
        evidence_type: evidenceType,
        title: title.trim(),
        description: description.trim() || undefined,
        file_url: fileUrl.trim(),
        submitted_by: submittedBy,
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to attach evidence.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-400">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Attach Verification Evidence</h3>
              <p className="text-[11px] text-slate-400 font-mono">
                {announcement.announcement_id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <div className="font-semibold text-slate-900 text-xs mb-1 line-clamp-1">
              {announcement.title}
            </div>
            <div className="text-[11px] text-slate-500">
              Department: <span className="font-semibold text-slate-800">{announcement.department}</span>
            </div>
          </div>

          {/* Evidence Type */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
              Evidence Classification <span className="text-rose-600">*</span>
            </label>
            <select
              value={evidenceType}
              onChange={(e) => setEvidenceType(e.target.value as EvidenceType)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy font-medium"
            >
              <option value="OFFICIAL_DOCUMENT">Official Government Resolution / Order</option>
              <option value="PROGRESS_REPORT">Departmental Progress & Financial Report</option>
              <option value="INSPECTION_REPORT">Third-Party Field Inspection Certificate</option>
              <option value="GEOTAGGED_PHOTO">Geo-tagged Site Photographs</option>
              <option value="PHOTOGRAPH">Standard Photographs</option>
              <option value="VIDEO_REF">Video Drone Inspection Record</option>
              <option value="OFFICIAL_URL">Official Portal / Dashboard URL</option>
              <option value="FINANCIAL_RECORD">Audit & Expenditure Utilization Certificate</option>
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
              Document / Certificate Title <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Structural Stability & Soil Bearing Capacity Certificate"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy"
            />
          </div>

          {/* File URL */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
              Document URL / Secure File Repository Link <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <Link className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                required
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://evidence.bihar.gov.in/docs/sample.pdf"
                className="w-full pl-8 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy font-mono text-[11px]"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
              Inspection Description & Scope (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of what this document certifies or verifies..."
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy"
            />
          </div>

          {/* Submitter */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
              Submitted By (Authorized Officer / Agency)
            </label>
            <input
              type="text"
              value={submittedBy}
              onChange={(e) => setSubmittedBy(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-1.5 font-bold text-white bg-purple-700 rounded-lg hover:bg-purple-800 transition-colors shadow-xs disabled:opacity-50"
            >
              {isLoading ? "Uploading..." : "Attach to Record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
