"use client";

import React, { useState } from "react";
import {
  CalendarClock,
  Play,
  Pause,
  Plus,
  RefreshCw,
  Clock,
  Layers,
  Send,
  CheckCircle,
  AlertCircle,
  Mail,
} from "lucide-react";
import { ReportScheduleItem, ReportScheduleCreateRequest, ReportTemplateItem } from "@/types/reports";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface ReportSchedulingPanelProps {
  schedules: ReportScheduleItem[];
  templates: ReportTemplateItem[];
  isLoading?: boolean;
  onToggleStatus: (scheduleId: string) => Promise<void>;
  onRunNow: (scheduleId: string) => Promise<void>;
  onCreateSchedule: (payload: ReportScheduleCreateRequest) => Promise<void>;
  onRefresh?: () => void;
}

export const ReportSchedulingPanel: React.FC<ReportSchedulingPanelProps> = ({
  schedules,
  templates,
  isLoading = false,
  onToggleStatus,
  onRunNow,
  onCreateSchedule,
  onRefresh,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // New Schedule form state
  const [title, setTitle] = useState("");
  const [templateId, setTemplateId] = useState(templates[0]?.template_id || "TMPL-A01");
  const [frequency, setFrequency] = useState("WEEKLY");
  const [deliveryChannels, setDeliveryChannels] = useState<string[]>(["IN_APP_DASHBOARD"]);
  const [recipientEmail, setRecipientEmail] = useState("cabinet.dossier@bihar.gov.in");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRunNow = async (schedId: string) => {
    setRunningId(schedId);
    setActionSuccessMsg(null);
    try {
      await onRunNow(schedId);
      setActionSuccessMsg(`Schedule ${schedId} triggered successfully. New dossier compiled.`);
      if (onRefresh) onRefresh();
    } catch {
      // Handled
    } finally {
      setRunningId(null);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onCreateSchedule({
        title: title || "Automated Governance Brief",
        template_id: templateId,
        frequency,
        delivery_channels: deliveryChannels,
        recipients: recipientEmail ? [recipientEmail] : [],
        created_by: "Chief Minister Secretariat",
      });
      setIsModalOpen(false);
      setTitle("");
      if (onRefresh) onRefresh();
    } catch {
      // Handled
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleChannel = (channel: string) => {
    if (deliveryChannels.includes(channel)) {
      if (deliveryChannels.length > 1) {
        setDeliveryChannels(deliveryChannels.filter((c) => c !== channel));
      }
    } else {
      setDeliveryChannels([...deliveryChannels, channel]);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-purple-600" />
            Automated Report Scheduling Engine
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure periodic autonomous dossier generation across daily, weekly, monthly and quarterly cadences.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              className="text-xs h-8 px-2"
              title="Refresh schedules"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            className="text-xs h-8 px-3 gap-1 font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            New Schedule
          </Button>
        </div>
      </div>

      {actionSuccessMsg && (
        <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* Schedules List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          <div className="col-span-2 py-8 text-center text-xs text-slate-400">
            Loading automated schedules...
          </div>
        ) : schedules.length === 0 ? (
          <div className="col-span-2 py-8 text-center text-xs text-slate-400">
            No recurring report schedules configured.
          </div>
        ) : (
          schedules.map((item) => (
            <div
              key={item.schedule_id}
              className={`p-4 rounded-xl border transition-all space-y-3 ${
                item.schedule_status === "ACTIVE"
                  ? "bg-slate-50/70 dark:bg-slate-850 border-slate-200 dark:border-slate-800"
                  : "bg-slate-100/50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-70"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-slate-500">
                      {item.schedule_id}
                    </span>
                    <Badge
                      variant={item.schedule_status === "ACTIVE" ? "success" : "secondary"}
                      className="text-[10px]"
                    >
                      {item.schedule_status}
                    </Badge>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-1">
                    {item.title}
                  </h4>
                </div>

                <Badge variant="navy" className="text-[10px]">
                  {item.frequency}
                </Badge>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
                <div className="flex items-center justify-between">
                  <span>Template:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    {item.template_id}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Next Automated Run:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {item.next_run ? new Date(item.next_run).toLocaleString() : "Scheduled"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Completed Runs:</span>
                  <span className="font-bold text-emerald-600">
                    {item.run_count} executed
                  </span>
                </div>
              </div>

              {/* Delivery Channels */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1">
                  {item.delivery_channels.map((ch) => (
                    <span
                      key={ch}
                      className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[9px] text-slate-600 dark:text-slate-300 font-mono"
                    >
                      {ch}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onToggleStatus(item.schedule_id)}
                    className="h-7 px-2 text-[11px] gap-1"
                    title={item.schedule_status === "ACTIVE" ? "Pause schedule" : "Resume schedule"}
                  >
                    {item.schedule_status === "ACTIVE" ? (
                      <>
                        <Pause className="h-3 w-3 text-amber-500" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 text-emerald-500" />
                        Resume
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={runningId === item.schedule_id}
                    onClick={() => handleRunNow(item.schedule_id)}
                    className="h-7 px-2 text-[11px] gap-1 font-semibold text-primary"
                    title="Run execution immediately"
                  >
                    <Play className="h-3 w-3" />
                    {runningId === item.schedule_id ? "Running..." : "Run Now"}
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Schedule Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-lg shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <CalendarClock className="h-4 w-4 text-purple-600" />
                Configure Automated Governance Schedule
              </h4>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSchedule} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Schedule Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Daily Cabinet Briefing Dossier"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Template to Execute
                </label>
                <select
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {templates.map((t) => (
                    <option key={t.template_id} value={t.template_id}>
                      [{t.template_id}] {t.template_name} ({t.frequency})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Frequency
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="DAILY">Daily (06:00 IST)</option>
                    <option value="WEEKLY">Weekly (Monday 08:00 IST)</option>
                    <option value="MONTHLY">Monthly (1st Day 09:00 IST)</option>
                    <option value="QUARTERLY">Quarterly Strategic</option>
                    <option value="ANNUAL">Annual Compendium</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Cabinet Recipient
                  </label>
                  <input
                    type="text"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="email / distribution list"
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Delivery Channels
                </label>
                <div className="flex gap-2">
                  {["IN_APP_DASHBOARD", "CABINET_PORTAL", "EMAIL_DIGEST"].map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => toggleChannel(ch)}
                      className={`text-[10px] px-2 py-1 rounded border font-medium transition-colors ${
                        deliveryChannels.includes(ch)
                          ? "bg-primary text-white border-primary"
                          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600"
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={isSubmitting}
                  className="text-xs font-bold"
                >
                  {isSubmitting ? "Activating..." : "Save & Activate Schedule"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
