"use client";

import React from "react";
import { AnnouncementKpiSummary } from "@/types/announcement";
import {
  Megaphone,
  CheckCircle2,
  Clock,
  Hourglass,
  AlertOctagon,
  CalendarDays,
  ShieldAlert,
  BadgeCheck,
} from "lucide-react";

interface AnnouncementKpiCardsProps {
  summary: AnnouncementKpiSummary;
  activeFilter?: { type: string; value: string } | null;
  onSelectFilter?: (type: string, value: string) => void;
}

export const AnnouncementKpiCards: React.FC<AnnouncementKpiCardsProps> = ({
  summary,
  activeFilter,
  onSelectFilter,
}) => {
  const handleClick = (type: string, value: string) => {
    if (onSelectFilter) {
      if (activeFilter?.type === type && activeFilter?.value === value) {
        onSelectFilter("ALL", "ALL");
      } else {
        onSelectFilter(type, value);
      }
    }
  };

  const isCardActive = (type: string, value: string) =>
    activeFilter?.type === type && activeFilter?.value === value;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
      {/* 1. Total Announcements */}
      <button
        onClick={() => handleClick("ALL", "ALL")}
        className={`text-left p-3 rounded-xl transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("ALL", "ALL")
            ? "ring-2 ring-saffron bg-slate-900 shadow-md"
            : "bg-slate-900 text-white hover:bg-slate-800 shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-400">
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Total Directives
          </span>
          <Megaphone className="w-3.5 h-3.5 text-saffron" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-white">
            {summary.total_announcements}
          </div>
          <div className="text-[10px] text-slate-300 truncate">
            CM Commitments
          </div>
        </div>
        <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-1 flex items-center justify-between">
          <span>Tracked</span>
          <span className="font-mono text-saffron text-[9px]">LIVE</span>
        </div>
      </button>

      {/* 2. Completed */}
      <button
        onClick={() => handleClick("status", "COMPLETED")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("status", "COMPLETED")
            ? "ring-2 ring-emerald-500 bg-emerald-50/60 border-emerald-300"
            : "bg-white border-slate-200/90 hover:border-emerald-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
            Completed
          </span>
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-emerald-700">
            {summary.completed_count}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            100% Progress
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Rate</span>
          <span className="font-semibold text-emerald-600">
            {summary.total_announcements > 0
              ? `${Math.round((summary.completed_count / summary.total_announcements) * 100)}%`
              : "0%"}
          </span>
        </div>
      </button>

      {/* 3. In Progress */}
      <button
        onClick={() => handleClick("status", "IN_PROGRESS")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("status", "IN_PROGRESS")
            ? "ring-2 ring-blue-500 bg-blue-50/60 border-blue-300"
            : "bg-white border-slate-200/90 hover:border-blue-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
            In Progress
          </span>
          <Clock className="w-3.5 h-3.5 text-blue-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-blue-700">
            {summary.in_progress_count}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Active Works
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Active</span>
          <span className="font-semibold text-blue-600">Executing</span>
        </div>
      </button>

      {/* 4. Not Started */}
      <button
        onClick={() => handleClick("status", "NOT_STARTED")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("status", "NOT_STARTED")
            ? "ring-2 ring-amber-500 bg-amber-50/60 border-amber-300"
            : "bg-white border-slate-200/90 hover:border-amber-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
            Not Started
          </span>
          <Hourglass className="w-3.5 h-3.5 text-amber-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-amber-700">
            {summary.not_started_count}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Pre-execution / DPR
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Stage</span>
          <span className="font-semibold text-amber-600">Pending</span>
        </div>
      </button>

      {/* 5. Overdue */}
      <button
        onClick={() => handleClick("status", "DELAYED")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("status", "DELAYED")
            ? "ring-2 ring-red-500 bg-red-50/70 border-red-300"
            : "bg-white border-slate-200/90 hover:border-red-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-red-800">
            Overdue
          </span>
          <AlertOctagon className="w-3.5 h-3.5 text-red-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-red-700">
            {summary.overdue_count}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Target Past Due
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Escalation</span>
          <span className="font-bold text-red-600 text-[9px]">ATTENTION</span>
        </div>
      </button>

      {/* 6. Upcoming Deadlines */}
      <button
        onClick={() => handleClick("deadlines", "UPCOMING")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("deadlines", "UPCOMING")
            ? "ring-2 ring-orange-500 bg-orange-50/60 border-orange-300"
            : "bg-white border-slate-200/90 hover:border-orange-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-orange-800">
            Upcoming
          </span>
          <CalendarDays className="w-3.5 h-3.5 text-orange-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-orange-700">
            {summary.upcoming_deadlines_count}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Within 30 Days
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Window</span>
          <span className="font-semibold text-orange-600">Near Term</span>
        </div>
      </button>

      {/* 7. At Risk */}
      <button
        onClick={() => handleClick("risk", "CRITICAL")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("risk", "CRITICAL")
            ? "ring-2 ring-rose-500 bg-rose-50/60 border-rose-300"
            : "bg-white border-slate-200/90 hover:border-rose-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800">
            At Risk
          </span>
          <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-rose-700">
            {summary.at_risk_count}
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Critical Bottlenecks
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Engine</span>
          <span className="font-semibold text-rose-600">Flagged</span>
        </div>
      </button>

      {/* 8. Verified Completion Rate */}
      <button
        onClick={() => handleClick("verification", "VERIFIED")}
        className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
          isCardActive("verification", "VERIFIED")
            ? "ring-2 ring-purple-500 bg-purple-50/60 border-purple-300"
            : "bg-white border-slate-200/90 hover:border-purple-300 hover:shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800">
            Verified Rate
          </span>
          <BadgeCheck className="w-3.5 h-3.5 text-purple-600" />
        </div>
        <div className="my-1.5">
          <div className="text-2xl font-black text-purple-700">
            {summary.verified_completion_rate}%
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            Third-Party Audit
          </div>
        </div>
        <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1 flex items-center justify-between">
          <span>Evidence</span>
          <span className="font-semibold text-purple-600">Authenticated</span>
        </div>
      </button>
    </div>
  );
};
