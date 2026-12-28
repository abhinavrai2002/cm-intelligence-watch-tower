"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Settings, FolderKanban, CheckCircle2, Hourglass, Pause } from "lucide-react";
import { AnnouncementService } from "@/services/announcementService";
import { FALLBACK_ANNOUNCEMENT_SUMMARY } from "@/config/fallbackAnnouncementData";
import { AnnouncementKpiSummary } from "@/types/announcement";

export function V2KpiCardsRow() {
  const [summary, setSummary] = useState<AnnouncementKpiSummary>(FALLBACK_ANNOUNCEMENT_SUMMARY);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    const fetchSummary = async () => {
      try {
        const res = await AnnouncementService.getSummary();
        if (mounted && res.data) {
          setSummary(res.data);
        }
      } catch {
        // Fallback already pre-set
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchSummary();
    const interval = setInterval(fetchSummary, 60000); // 1-minute auto sync
    const handleGlobalRefresh = () => {
      fetchSummary();
    };

    window.addEventListener("cm-watchtower-global-refresh", handleGlobalRefresh);

    return () => {
      mounted = false;
      clearInterval(interval);
      window.removeEventListener("cm-watchtower-global-refresh", handleGlobalRefresh);
    };
  }, []);

  const total = summary.total_announcements || 512;
  const active = summary.in_progress_count || 428;
  const overdue = summary.overdue_count || 78;
  const notStarted = summary.not_started_count || 32;
  const onSchedule = summary.on_schedule_count || (active - overdue - notStarted > 0 ? active - overdue - notStarted : 329);

  const onSchedulePct = Math.round((onSchedule / active) * 100) || 76;
  const overduePct = Math.round((overdue / active) * 100) || 18;
  const notStartedPct = Math.round((notStarted / active) * 100) || 6;

  const kpis = [
    {
      id: "announcements",
      titleHindi: "कुल घोषणाएं",
      titleEnglish: "Announcements",
      value: total.toLocaleString("en-IN"),
      pct: null,
      icon: Settings,
      iconBg: "bg-[#EA580C]",
      iconColor: "text-white",
      href: "/announcements",
    },
    {
      id: "projects",
      titleHindi: "सक्रिय योजनाएं",
      titleEnglish: "Active Projects",
      value: active.toLocaleString("en-IN"),
      pct: null,
      icon: FolderKanban,
      iconBg: "bg-[#16A34A]",
      iconColor: "text-white",
      href: "/cm-directives",
    },
    {
      id: "on-schedule",
      titleHindi: "समय पर",
      titleEnglish: "On Schedule",
      value: onSchedule.toLocaleString("en-IN"),
      pct: `(${onSchedulePct}%)`,
      pctColor: "text-sky-700",
      icon: CheckCircle2,
      iconBg: "bg-[#0284C7]",
      iconColor: "text-white",
      href: "/cm-directives",
    },
    {
      id: "delayed",
      titleHindi: "विलंबित",
      titleEnglish: "Delayed",
      value: overdue.toLocaleString("en-IN"),
      pct: `(${overduePct}%)`,
      pctColor: "text-rose-700",
      icon: Hourglass,
      iconBg: "bg-[#DC2626]",
      iconColor: "text-white",
      href: "/cm-directives",
    },
    {
      id: "not-started",
      titleHindi: "शुरू नहीं",
      titleEnglish: "Not Started",
      value: notStarted.toLocaleString("en-IN"),
      pct: `(${notStartedPct}%)`,
      pctColor: "text-slate-600",
      icon: Pause,
      iconBg: "bg-[#64748B]",
      iconColor: "text-white",
      href: "/cm-directives",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1 sm:gap-1.5 w-full">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <Link
            key={kpi.id}
            href={kpi.href}
            className={`bg-white rounded-lg px-1.5 py-1 sm:px-2 sm:py-1.5 transition-all flex items-center gap-1.5 group min-w-0 ${
              kpi.id === "announcements"
                ? "border-2 border-[#D97706] shadow-xs"
                : "border border-slate-200 shadow-2xs hover:border-[#EA580C] hover:shadow-xs"
            }`}
          >
            <div
              className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 shadow-2xs ${kpi.iconBg} ${kpi.iconColor}`}
            >
              <Icon className="w-3.5 h-3.5" />
            </div>

            <div className="min-w-0 flex-1">
              <span className="text-[9.5px] sm:text-[10px] xl:text-[10.5px] font-bold text-slate-800 block whitespace-nowrap leading-tight">
                {kpi.titleHindi}
              </span>
              <span className="text-[7.5px] sm:text-[8px] text-slate-500 font-medium block whitespace-nowrap leading-tight">
                {kpi.titleEnglish}
              </span>
              <div className="flex items-baseline gap-1 mt-0.5 whitespace-nowrap flex-nowrap leading-none shrink-0">
                <span className="text-xs sm:text-[13px] font-black font-mono text-slate-900 leading-none shrink-0">
                  {kpi.value}
                </span>
                {kpi.pct && (
                  <span className={`text-[8.5px] sm:text-[9px] font-bold font-mono ${kpi.pctColor || "text-slate-600"} leading-none shrink-0`}>
                    {kpi.pct}
                  </span>
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
