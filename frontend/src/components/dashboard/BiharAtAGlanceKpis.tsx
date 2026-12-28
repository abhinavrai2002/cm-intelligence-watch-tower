"use client";

import React from "react";
import Link from "next/link";
import {
  Layers,
  MapPin,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
} from "lucide-react";

interface BiharAtAGlanceKpisProps {
  sectorsCount?: number;
  districtsCount?: number;
  rankImprovedCount?: number;
  rankDeclinedCount?: number;
  projectsOnTrackCount?: number;
  priorityIssuesCount?: number;
}

export function BiharAtAGlanceKpis({
  sectorsCount = 25,
  districtsCount = 38,
  rankImprovedCount = 12,
  rankDeclinedCount = 7,
  projectsOnTrackCount = 42,
  priorityIssuesCount = 8,
}: BiharAtAGlanceKpisProps) {
  const cards = [
    {
      id: "sectors",
      num: sectorsCount,
      hindi: "विकास क्षेत्र",
      english: "Sectors",
      icon: Layers,
      iconColor: "text-blue-600",
      numColor: "text-slate-900",
      href: "/departments",
    },
    {
      id: "districts",
      num: districtsCount,
      hindi: "जिले",
      english: "Districts",
      icon: MapPin,
      iconColor: "text-[#D34E17]",
      numColor: "text-slate-900",
      href: "/districts",
    },
    {
      id: "improved",
      prefix: "↑",
      num: rankImprovedCount,
      hindi: "रैंक में सुधार",
      english: "Rank Improved",
      icon: TrendingUp,
      iconColor: "text-emerald-600",
      numColor: "text-emerald-700",
      href: "/national-ranking",
    },
    {
      id: "declined",
      prefix: "↓",
      num: rankDeclinedCount,
      hindi: "रैंक में गिरावट",
      english: "Rank Declined",
      icon: TrendingDown,
      iconColor: "text-rose-600",
      numColor: "text-rose-700",
      href: "/national-ranking",
    },
    {
      id: "projects",
      num: projectsOnTrackCount,
      hindi: "परियोजनाएं निगरानी में",
      english: "Projects on Track",
      icon: Target,
      iconColor: "text-orange-600",
      numColor: "text-slate-900",
      href: "/announcements",
    },
    {
      id: "priority",
      num: priorityIssuesCount,
      hindi: "तत्काल ध्यान",
      english: "Priority Issues",
      icon: AlertTriangle,
      iconColor: "text-amber-500",
      numColor: "text-amber-700",
      href: "/emergency",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 p-1.5 bg-slate-50/70 border-b border-slate-200">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Link
            key={c.id}
            href={c.href}
            className="bg-white rounded-md border border-slate-200 hover:border-[#102B55] p-1.5 text-center transition-all hover:shadow-xs flex flex-col items-center justify-center group"
          >
            <div className="flex items-center justify-center gap-1">
              <Icon className={`w-3.5 h-3.5 ${c.iconColor} shrink-0`} />
              <span className={`text-base sm:text-lg font-black font-mono leading-none ${c.numColor}`}>
                {c.prefix && <span className="text-xs mr-0.5">{c.prefix}</span>}
                {c.num}
              </span>
            </div>
            <div className="mt-0.5">
              <span className="text-[10px] font-bold text-slate-800 block leading-tight">
                {c.hindi}
              </span>
              <span className="text-[8px] text-slate-500 font-medium block leading-tight">
                {c.english}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
