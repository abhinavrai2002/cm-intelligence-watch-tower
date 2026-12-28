"use client";

import React, { useState } from "react";
import { AnnouncementItem, ProgressUpdateCreateRequest } from "@/types/announcement";
import { X, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";

interface AnnouncementProgressUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  announcement: AnnouncementItem | null;
  onSubmit: (announcementId: string, data: ProgressUpdateCreateRequest) => Promise<void>;
  isLoading?: boolean;
}

export const AnnouncementProgressUpdateModal: React.FC<AnnouncementProgressUpdateModalProps> = ({
  isOpen,
  onClose,
  announcement,
  onSubmit,
  isLoading,
}) => {
  const [newProgress, setNewProgress] = useState<number>(
    announcement ? announcement.progress_pct : 50
  );
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [evidenceAttached, setEvidenceAttached] = useState(false);
  const [updatedBy, setUpdatedBy] = useState(
    announcement?.responsible_officer || "Executive Monitoring Engineer"
  );
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (announcement) {
      setNewProgress(announcement.progress_pct);
      setUpdatedBy(announcement.responsible_officer || "Executive Monitoring Engineer");
      setMilestoneTitle("");
      setNotes("");
      setEvidenceAttached(false);
      setError(null);
    }
  }, [announcement]);

  if (!isOpen || !announcement) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!milestoneTitle.trim()) {
      setError("Milestone title / activity description is required.");
      return;
    }

    try {
      await onSubmit(announcement.announcement_id, {
        new_progress_pct: Number(newProgress),
        milestone_title: milestoneTitle,
        notes: notes.trim() || undefined,
        evidence_attached: evidenceAttached,
        updated_by: updatedBy,
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to record progress update.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Record Progress Milestone</h3>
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
              Current Registered Progress: <span className="font-bold text-slate-800">{announcement.progress_pct}%</span>
            </div>
          </div>

          {/* Progress Slider */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between font-bold text-slate-800 mb-2">
              <span>Updated Completion Percentage:</span>
              <span className="text-base text-navy font-black">{newProgress}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={newProgress}
              onChange={(e) => setNewProgress(Number(e.target.value))}
              className="w-full accent-navy cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>0% (Initiated)</span>
              <span>50% (Mid-term)</span>
              <span>100% (Completed)</span>
            </div>
          </div>

          {/* Milestone Title */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
              Milestone Summary / Completed Work <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={milestoneTitle}
              onChange={(e) => setMilestoneTitle(e.target.value)}
              placeholder="e.g. Foundation piling completed for 12 piers"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
              Field Engineer Observations / Bottlenecks (Optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Details on ground conditions, inspection findings, or resource deployment..."
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy"
            />
          </div>

          {/* Submitter */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
              Submitting Authority / Designee
            </label>
            <input
              type="text"
              value={updatedBy}
              onChange={(e) => setUpdatedBy(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
            />
          </div>

          {/* Evidence Attached Checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="evAttached"
              checked={evidenceAttached}
              onChange={(e) => setEvidenceAttached(e.target.checked)}
              className="rounded border-slate-300 text-navy focus:ring-navy"
            />
            <label htmlFor="evAttached" className="text-xs text-slate-700 font-medium cursor-pointer">
              Verification evidence / certificate will be attached separately
            </label>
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
              className="px-4 py-1.5 font-bold text-white bg-navy rounded-lg hover:bg-slate-800 transition-colors shadow-xs disabled:opacity-50"
            >
              {isLoading ? "Saving..." : "Commit Milestone"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
