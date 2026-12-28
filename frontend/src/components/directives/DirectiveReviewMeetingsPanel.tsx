"use client";

import React, { useState } from "react";
import {
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  FileText,
  Building2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  DirectiveReviewMeetingItem,
  DirectiveReviewMeetingCreateRequest,
} from "@/types/cmDirectives";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface DirectiveReviewMeetingsPanelProps {
  meetings: DirectiveReviewMeetingItem[];
  onCreateMeeting: (payload: DirectiveReviewMeetingCreateRequest) => Promise<void>;
  onSelectDirective: (directiveId: string) => void;
}

export const DirectiveReviewMeetingsPanel: React.FC<DirectiveReviewMeetingsPanelProps> = ({
  meetings,
  onCreateMeeting,
  onSelectDirective,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [meetingTitle, setMeetingTitle] = useState("");
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().slice(0, 10));
  const [meetingType, setMeetingType] = useState("CHIEF_MINISTER_EXECUTIVE_REVIEW");
  const [chairedBy, setChairedBy] = useState("Hon'ble Chief Minister, Bihar");
  const [agenda, setAgenda] = useState("");
  const [summary, setSummary] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedMeetingId, setExpandedMeetingId] = useState<string | null>(meetings[0]?.meeting_id || null);

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingTitle || !agenda) return;
    setIsSubmitting(true);
    try {
      await onCreateMeeting({
        meeting_title: meetingTitle,
        meeting_date: meetingDate,
        meeting_type: meetingType,
        chaired_by: chairedBy,
        meeting_agenda: agenda,
        review_summary: summary || undefined,
        departments_involved: ["Road Construction", "Water Resources", "Revenue & Land Reforms"],
      });
      setShowCreateModal(false);
      setMeetingTitle("");
      setAgenda("");
      setSummary("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Chief Minister Executive Review Meetings & Decisions
            </h4>
            <p className="text-xs text-muted-foreground">
              Direct ministerial oversight sessions reviewing high-risk mandates, inter-departmental hurdles, and binding action items.
            </p>
          </div>
        </div>
        <Button
          size="sm"
          onClick={() => setShowCreateModal(true)}
          className="text-xs h-8 flex items-center gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          Convene Review Meeting
        </Button>
      </div>

      {/* Meetings List */}
      <div className="space-y-4">
        {meetings.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted-foreground bg-white dark:bg-slate-900 rounded-xl border">
            No executive review meetings registered yet.
          </div>
        ) : (
          meetings.map((m) => {
            const isExpanded = expandedMeetingId === m.meeting_id;
            return (
              <div
                key={m.meeting_id}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden"
              >
                {/* Meeting Header */}
                <div
                  onClick={() => setExpandedMeetingId(isExpanded ? null : m.meeting_id)}
                  className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary">{m.meeting_id}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {m.meeting_type.replace(/_/g, " ")}
                      </Badge>
                      <Badge variant={m.status === "COMPLETED" ? "default" : "secondary"} className="text-[10px]">
                        {m.status}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{m.meeting_title}</h3>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Chaired by: <strong className="text-slate-700 dark:text-slate-300">{m.chaired_by}</strong></span>
                      <span>Date: <strong className="font-mono">{m.meeting_date}</strong></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground font-mono">
                      {m.actions?.length || 0} Action Items
                    </span>
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    {/* Agenda & Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1">
                        <span className="font-bold uppercase tracking-wider text-muted-foreground block text-[10px]">
                          Meeting Agenda
                        </span>
                        <p className="text-slate-800 dark:text-slate-200">{m.meeting_agenda}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 space-y-1">
                        <span className="font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 block text-[10px]">
                          Chairperson Directives & Summary
                        </span>
                        <p className="text-slate-800 dark:text-slate-200">{m.review_summary || "Session completed."}</p>
                      </div>
                    </div>

                    {/* Linked Directives */}
                    {m.selected_directive_ids?.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-muted-foreground">Reviewed Directives:</span>
                        {m.selected_directive_ids.map((id) => (
                          <button
                            key={id}
                            onClick={() => onSelectDirective(id)}
                            className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-primary hover:underline border"
                          >
                            {id}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Action Items Table */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                        Binding Ministerial Action Items ({m.actions?.length || 0})
                      </h4>
                      <div className="space-y-2">
                        {m.actions?.map((act) => (
                          <div
                            key={act.action_id}
                            className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] text-muted-foreground">{act.action_id}</span>
                                <span className="font-bold text-slate-900 dark:text-slate-100">{act.decision}</span>
                                <Badge
                                  variant={act.follow_up_status === "COMPLETED" ? "outline" : "default"}
                                  className="text-[9px]"
                                >
                                  {act.follow_up_status}
                                </Badge>
                              </div>
                              <p className="text-slate-600 dark:text-slate-400">{act.action_item}</p>
                              <div className="text-[11px] text-muted-foreground">
                                Responsible: {act.responsible_department_name} ({act.responsible_user || "Nodal Lead"})
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-[10px] text-muted-foreground block">Deadline</span>
                              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                                {act.deadline}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Convene Meeting Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              Convene CM Executive Review Meeting
            </h3>
            <form onSubmit={handleCreateMeeting} className="space-y-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Meeting Title *</label>
                <input
                  type="text"
                  required
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  placeholder="e.g. High-Level Flood Defense & Irrigation Directive Review"
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">Meeting Date *</label>
                  <input
                    type="date"
                    required
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Chaired By *</label>
                  <input
                    type="text"
                    required
                    value={chairedBy}
                    onChange={(e) => setChairedBy(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Agenda & Directives for Deliberation *</label>
                <textarea
                  required
                  rows={2}
                  value={agenda}
                  onChange={(e) => setAgenda(e.target.value)}
                  placeholder="Points of order, departmental bottlenecks..."
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Executive Summary / Minute Notes</label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Executive decisions taken during review..."
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateModal(false)}
                  className="text-xs h-8"
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSubmitting} className="text-xs h-8">
                  {isSubmitting ? "Convening..." : "Convene Meeting"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
