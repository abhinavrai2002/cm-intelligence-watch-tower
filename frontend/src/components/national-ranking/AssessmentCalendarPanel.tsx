"use client";

import React, { useState } from "react";
import { AssessmentCalendarItem } from "@/types/nationalRanking";
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building2,
  FileCheck,
  Filter,
} from "lucide-react";

interface AssessmentCalendarPanelProps {
  calendarItems: AssessmentCalendarItem[];
}

const PREPARATION_STATUS_CONFIG: Record<
  string,
  { label: string; badgeClass: string }
> = {
  ON_SCHEDULE: {
    label: "On Schedule",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  PREPARATION_UNDERWAY: {
    label: "Preparation Underway",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  DELAYED_SUBMISSION: {
    label: "Submission Delayed",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200 font-semibold",
  },
  COMPLETED: {
    label: "Data Completed",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export const AssessmentCalendarPanel: React.FC<AssessmentCalendarPanelProps> = ({
  calendarItems,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const filtered = calendarItems.filter((item) => {
    if (statusFilter === "ALL") return true;
    return item.preparation_status === statusFilter;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              National Assessment Calendar & Readiness Roadmap
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded border border-slate-200">
              Evaluation Schedule
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Upcoming central evaluations, state data submission deadlines, and nodal department readiness audits
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { key: "ALL", label: "All Schedules" },
            { key: "ON_SCHEDULE", label: "On Schedule" },
            { key: "PREPARATION_UNDERWAY", label: "Underway" },
            { key: "DELAYED_SUBMISSION", label: "Attention" },
          ].map((pill) => (
            <button
              key={pill.key}
              onClick={() => setStatusFilter(pill.key)}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors whitespace-nowrap ${
                statusFilter === pill.key
                  ? "bg-[#FFEDD5] text-orange-950 border border-orange-400 font-bold shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {filtered.map((item) => {
          const prep =
            PREPARATION_STATUS_CONFIG[item.preparation_status] ||
            PREPARATION_STATUS_CONFIG.PREPARATION_UNDERWAY;

          return (
            <div
              key={item.index_id}
              className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-[10px] text-slate-400">
                  {item.index_id}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${prep.badgeClass}`}
                >
                  {prep.label}
                </span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                  {item.index_name}
                </h4>
                <div className="text-xs text-slate-500 mt-0.5">
                  Publisher: <span className="font-semibold text-slate-700">{item.publisher}</span>
                </div>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Expected Window
                  </div>
                  <div className="font-bold text-navy mt-0.5">
                    {item.expected_period}
                  </div>
                  {item.is_estimated_date && (
                    <div className="text-[9px] text-slate-400 italic">Estimated Period</div>
                  )}
                </div>

                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase flex items-center gap-1">
                    <FileCheck className="w-3 h-3" /> Data Collection
                  </div>
                  <div className="font-bold text-slate-800 mt-0.5">
                    {item.data_collection_status.replace("_", " ")}
                  </div>
                  <div className="text-[9px] text-slate-500">
                    Last: {item.last_assessment_year}
                  </div>
                </div>
              </div>

              {item.notes && (
                <div className="text-xs text-slate-600 bg-white p-2 rounded border border-slate-100">
                  <strong>Readiness Note:</strong> {item.notes}
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {item.responsible_department}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  SCHEDULE ESTIMATE
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
