"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { AlertsOverviewResponse, ExecutiveAlertItem } from "@/types/dashboard";
import { DashboardSectionHeader } from "./DashboardSectionHeader";
import {
  AlertTriangle,
  AlertCircle,
  ShieldAlert,
  Flame,
  ArrowRight,
  Filter,
  Building2,
  MapPin,
  Clock,
  CheckCircle,
} from "lucide-react";

interface AlertsPanelSectionProps {
  data: AlertsOverviewResponse;
}

const PRIORITY_BADGES: Record<
  string,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  CRITICAL: {
    label: "Critical Escalation",
    badgeClass: "bg-red-50 text-red-700 border-red-200 font-bold",
    icon: Flame,
  },
  HIGH: {
    label: "High Priority",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200 font-semibold",
    icon: AlertTriangle,
  },
  MEDIUM: {
    label: "Operational Watch",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    icon: AlertCircle,
  },
  LOW: {
    label: "Information",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    icon: CheckCircle,
  },
};

export const AlertsPanelSection: React.FC<AlertsPanelSectionProps> = ({ data }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedPriority, setSelectedPriority] = useState<string>("ALL");
  const [acknowledgedIds, setAcknowledgedIds] = useState<Set<string>>(new Set());

  // Available categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    (data.alerts || []).forEach((a) => {
      if (a.category_label) set.add(a.category_label);
    });
    return Array.from(set);
  }, [data.alerts]);

  const filteredAlerts = useMemo(() => {
    return (data.alerts || []).filter((a) => {
      if (selectedCategory !== "ALL" && a.category_label !== selectedCategory) {
        return false;
      }
      if (selectedPriority !== "ALL" && a.priority !== selectedPriority) {
        return false;
      }
      return true;
    });
  }, [data.alerts, selectedCategory, selectedPriority]);

  const handleAcknowledge = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAcknowledgedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6 mb-6">
      <DashboardSectionHeader
        title="Executive Alerts & Priority Directives"
        subtitle="Critical cross-departmental escalations, impending statutory deadlines, flood watches, and service interruptions"
        badge="Directives & Alerts"
        badgeVariant="saffron"
        actionLabel="Emergency Operations Center"
        actionHref="/emergency"
      />

      {/* Counter summary bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide">
            Active Alerts
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {data.total_alerts}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Requiring CM visibility</div>
        </div>

        <div className="p-3 bg-red-50/70 border border-red-200 rounded-lg">
          <div className="text-xs text-red-800 font-semibold uppercase tracking-wide flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-red-600" />
            Critical Red Alerts
          </div>
          <div className="text-2xl font-bold text-red-800 mt-1">
            {data.critical_alerts_count}
          </div>
          <div className="text-xs text-red-700 mt-0.5">Immediate intervention</div>
        </div>

        <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg">
          <div className="text-xs text-amber-800 font-semibold uppercase tracking-wide flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            High Priority
          </div>
          <div className="text-2xl font-bold text-amber-800 mt-1">
            {data.high_alerts_count}
          </div>
          <div className="text-xs text-amber-700 mt-0.5">48-hour SLA deadline</div>
        </div>

        <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg">
          <div className="text-xs text-blue-800 font-semibold uppercase tracking-wide flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            Watchlist Items
          </div>
          <div className="text-2xl font-bold text-blue-800 mt-1">
            {data.medium_alerts_count}
          </div>
          <div className="text-xs text-blue-700 mt-0.5">Monitoring progress</div>
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        {/* Category Filter */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Category:
          </span>
          <button
            onClick={() => setSelectedCategory("ALL")}
            className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors whitespace-nowrap ${
              selectedCategory === "ALL"
                ? "bg-navy text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? "bg-navy text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-semibold text-slate-400 mr-1">
            Priority:
          </span>
          {["ALL", "CRITICAL", "HIGH", "MEDIUM"].map((p) => (
            <button
              key={p}
              onClick={() => setSelectedPriority(p)}
              className={`px-2 py-0.5 text-[11px] rounded font-medium transition-colors ${
                selectedPriority === p
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts Stream List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 border border-slate-200 rounded-lg">
            No active alerts found matching your selected criteria.
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const priorityInfo =
              PRIORITY_BADGES[alert.priority] || PRIORITY_BADGES.MEDIUM;
            const PriorityIcon = priorityInfo.icon;
            const isAck = acknowledgedIds.has(alert.id);

            return (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border transition-all ${
                  alert.priority === "CRITICAL"
                    ? "border-red-200 bg-red-50/30 hover:border-red-300"
                    : alert.priority === "HIGH"
                    ? "border-amber-200 bg-amber-50/20 hover:border-amber-300"
                    : "border-slate-200 bg-white hover:border-slate-300"
                } ${isAck ? "opacity-60 bg-slate-50" : ""}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                        alert.priority === "CRITICAL"
                          ? "bg-red-100 text-red-700"
                          : alert.priority === "HIGH"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      <PriorityIcon className="w-4 h-4" />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${priorityInfo.badgeClass}`}
                        >
                          {priorityInfo.label}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          {alert.category_label}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {alert.code}
                        </span>
                        {isAck && (
                          <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded font-semibold">
                            Acknowledged
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 mt-1.5">
                        {alert.title}
                      </h4>

                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {alert.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[11px] text-slate-500">
                        {alert.department && (
                          <span className="flex items-center gap-1 font-medium text-slate-700">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            {alert.department}
                          </span>
                        )}
                        {alert.district && (
                          <span className="flex items-center gap-1 font-medium text-slate-700">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {alert.district}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-slate-400 font-mono text-[10px]">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {alert.date_timestamp}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions column */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <Link
                      href={alert.action_route || "/"}
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                        alert.priority === "CRITICAL"
                          ? "bg-red-600 hover:bg-red-700 text-white shadow-xs"
                          : "bg-navy hover:bg-navy-light text-white shadow-xs"
                      }`}
                    >
                      {alert.action_label}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      onClick={(e) => handleAcknowledge(alert.id, e)}
                      className="text-[11px] text-slate-500 hover:text-slate-800 px-2 py-1 rounded hover:bg-slate-100 transition-colors"
                    >
                      {isAck ? "Mark Unread" : "Acknowledge"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
        <span>Integrated with Bihar Emergency Response Support System (ERSS-112)</span>
        <span className="font-mono text-[10px] text-slate-400">
          [SIMULATED EXECUTIVE ALERTS]
        </span>
      </div>
    </div>
  );
};
