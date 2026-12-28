"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ActivityFeedResponse, ActivityFeedItem } from "@/types/dashboard";
import { DashboardSectionHeader } from "./DashboardSectionHeader";
import {
  Activity,
  Bell,
  Clock,
  ExternalLink,
  Filter,
  FileText,
  MapPin,
  Building2,
  AlertTriangle,
  HelpCircle,
  Wallet,
  ArrowRight,
} from "lucide-react";

interface IntelligenceActivityFeedSectionProps {
  data: ActivityFeedResponse;
}

const MODULE_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  ANNOUNCEMENT: FileText,
  DISTRICT: MapPin,
  DEPARTMENT: Building2,
  ALERT: AlertTriangle,
  GRIEVANCE: HelpCircle,
  FINANCE: Wallet,
};

const SEVERITY_BADGES: Record<string, string> = {
  CRITICAL: "bg-red-50 text-red-700 border-red-200",
  WARNING: "bg-amber-50 text-amber-700 border-amber-200",
  NORMAL: "bg-slate-50 text-slate-600 border-slate-200",
};

export const IntelligenceActivityFeedSection: React.FC<
  IntelligenceActivityFeedSectionProps
> = ({ data }) => {
  const [filterType, setFilterType] = useState<string>("ALL");

  const filterTabs = [
    { key: "ALL", label: "All Activity" },
    { key: "ANNOUNCEMENT", label: "Announcements" },
    { key: "DISTRICT", label: "Districts" },
    { key: "DEPARTMENT", label: "Departments" },
    { key: "ALERT", label: "Alerts" },
    { key: "GRIEVANCE", label: "Grievances" },
    { key: "FINANCE", label: "Financial" },
  ];

  const filteredActivities = useMemo(() => {
    return (data.activities || []).filter((item) => {
      if (filterType === "ALL") return true;
      return item.activity_type === filterType;
    });
  }, [data.activities, filterType]);

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6 mb-6">
      <DashboardSectionHeader
        title="Cross-Module Intelligence & Activity Feed"
        subtitle="Chronological audit stream of state governance events, district milestone completions, and departmental updates"
        badge="Live Activity Stream"
        badgeVariant="navy"
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 border-b border-slate-100">
        <span className="text-[11px] font-semibold text-slate-400 mr-2 flex items-center gap-1">
          <Filter className="w-3 h-3" /> Filter Stream:
        </span>
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterType(tab.key)}
            className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors whitespace-nowrap ${
              filterType === tab.key
                ? "bg-navy text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Activity Timeline List */}
      <div className="divide-y divide-slate-100">
        {filteredActivities.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No events found for this filter.
          </div>
        ) : (
          filteredActivities.map((act) => {
            const Icon = MODULE_ICON_MAP[act.activity_type] || Activity;
            const severityClass =
              SEVERITY_BADGES[act.severity || "NORMAL"] ||
              SEVERITY_BADGES.NORMAL;

            return (
              <div
                key={act.id}
                className="py-3 px-2 hover:bg-slate-50/80 rounded-lg transition-colors flex items-start gap-3.5"
              >
                {/* Module Icon */}
                <div className="p-2 rounded-lg bg-slate-100 text-slate-600 shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {act.type_badge}
                    </span>

                    {act.status_tag && (
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${severityClass}`}
                      >
                        {act.status_tag}
                      </span>
                    )}

                    <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1 ml-auto">
                      <Clock className="w-3 h-3" />
                      {act.timestamp}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 mt-1">
                    {act.title}
                  </h4>

                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {act.description}
                  </p>

                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-mono text-[10px]">
                      Source: {act.source_module}
                    </span>
                    {act.link && (
                      <Link
                        href={act.link}
                        className="text-navy hover:text-navy-light font-semibold inline-flex items-center gap-1 text-xs"
                      >
                        Navigate
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
        <span>Audited by Chief Minister&apos;s Secretariat Monitoring Cell</span>
        <span className="font-mono text-[10px] text-slate-400">
          [SIMULATED ACTIVITY FEED]
        </span>
      </div>
    </div>
  );
};
