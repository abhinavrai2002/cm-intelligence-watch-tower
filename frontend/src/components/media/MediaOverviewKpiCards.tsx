"use client";

import React from "react";
import {
  Newspaper,
  Calendar,
  AlertOctagon,
  Flame,
  TrendingUp,
  AlertTriangle,
  MessageCircle,
  CheckCircle2,
  MapPin,
  Building2,
  ShieldAlert,
  Radio,
} from "lucide-react";
import { MediaOverviewKpis } from "@/types/mediaIntelligence";

interface MediaOverviewKpiCardsProps {
  kpis: MediaOverviewKpis;
  activeFilter?: string;
  onFilterChange?: (filterKey: string) => void;
}

export const MediaOverviewKpiCards: React.FC<MediaOverviewKpiCardsProps> = ({
  kpis,
  activeFilter,
  onFilterChange,
}) => {
  const cards = [
    {
      id: "total_articles",
      label: "Monitored Articles",
      value: kpis.total_monitored_articles.toLocaleString(),
      subtext: "Across print, digital & broadcast",
      icon: Newspaper,
      color: "text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-900/60 dark:text-blue-400",
      trend: "+12.4% vs last mo",
    },
    {
      id: "today",
      label: "Articles Today",
      value: kpis.articles_today.toLocaleString(),
      subtext: "Ingested past 24 hrs",
      icon: Calendar,
      color: "text-indigo-600 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/40 dark:border-indigo-900/60 dark:text-indigo-400",
      trend: "Peak 07:00-09:00",
    },
    {
      id: "this_week",
      label: "Articles This Week",
      value: kpis.articles_this_week.toLocaleString(),
      subtext: "Rolling 7-day volume",
      icon: Radio,
      color: "text-sky-600 bg-sky-50 border-sky-200 dark:bg-sky-950/40 dark:border-sky-900/60 dark:text-sky-400",
      trend: "+8.2%",
    },
    {
      id: "this_month",
      label: "Articles This Month",
      value: kpis.articles_this_month.toLocaleString(),
      subtext: "Current cycle intake",
      icon: Newspaper,
      color: "text-slate-600 bg-slate-50 border-slate-200 dark:bg-slate-900/40 dark:border-slate-800 dark:text-slate-300",
      trend: "Statewide pulse",
    },
    {
      id: "active_issues",
      label: "Active Public Issues",
      value: kpis.active_public_issues,
      subtext: "Verified ongoing concerns",
      icon: MessageCircle,
      color: "text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-400",
      trend: "Under surveillance",
    },
    {
      id: "emerging_issues",
      label: "Emerging Issues",
      value: kpis.emerging_issues,
      subtext: "Volume surge detected",
      icon: Flame,
      color: "text-orange-600 bg-orange-50 border-orange-200 dark:bg-orange-950/40 dark:border-orange-900/60 dark:text-orange-400",
      trend: "Rule-based spike",
    },
    {
      id: "escalating_issues",
      label: "Escalating Issues",
      value: kpis.escalating_issues,
      subtext: "Coverage + grievance surge",
      icon: TrendingUp,
      color: "text-rose-600 bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/60 dark:text-rose-400",
      trend: "Immediate focus",
    },
    {
      id: "critical_issues",
      label: "Critical Issues",
      value: kpis.critical_issues,
      subtext: "Severity tier: Critical",
      icon: AlertOctagon,
      color: "text-red-700 bg-red-50 border-red-200 dark:bg-red-950/50 dark:border-red-900/70 dark:text-red-400",
      trend: "Priority 1",
    },
    {
      id: "req_response",
      label: "Response Required",
      value: kpis.issues_requiring_response,
      subtext: "Pending official action",
      icon: AlertTriangle,
      color: "text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/50 dark:border-amber-900 dark:text-amber-400",
      trend: "Department queue",
    },
    {
      id: "doc_response",
      label: "Documented Responses",
      value: kpis.issues_with_documented_response,
      subtext: "Rebuttal / action logged",
      icon: CheckCircle2,
      color: "text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-400",
      trend: "77.8% coverage",
    },
    {
      id: "active_districts",
      label: "Districts with Issues",
      value: `${kpis.districts_with_active_issues} / 38`,
      subtext: "Geographic spread",
      icon: MapPin,
      color: "text-teal-600 bg-teal-50 border-teal-200 dark:bg-teal-950/40 dark:border-teal-900/60 dark:text-teal-400",
      trend: "38 Districts covered",
    },
    {
      id: "healthy_sources",
      label: "Healthy Media Sources",
      value: kpis.healthy_sources_count,
      subtext: "Active RSS/API feeds",
      icon: ShieldAlert,
      color: "text-cyan-600 bg-cyan-50 border-cyan-200 dark:bg-cyan-950/40 dark:border-cyan-900/60 dark:text-cyan-400",
      trend: "Zero ingestion fails",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
      {cards.map((c) => {
        const Icon = c.icon;
        const isSelected = activeFilter === c.id;
        return (
          <div
            key={c.id}
            onClick={() => onFilterChange && onFilterChange(c.id)}
            className={`cursor-pointer rounded-xl border p-3.5 transition-all duration-200 hover:shadow-md ${
              isSelected
                ? "ring-2 ring-primary border-primary bg-primary/5"
                : "bg-card text-card-foreground border-border hover:border-border/80"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-muted-foreground line-clamp-1">
                {c.label}
              </span>
              <div className={`p-1.5 rounded-lg border ${c.color}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-xl font-bold tracking-tight text-foreground">
              {c.value}
            </div>
            <div className="flex items-center justify-between mt-1 pt-1 border-t border-border/50 text-[11px] text-muted-foreground">
              <span className="truncate">{c.subtext}</span>
              <span className="font-semibold text-primary shrink-0 ml-1">
                {c.trend}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
