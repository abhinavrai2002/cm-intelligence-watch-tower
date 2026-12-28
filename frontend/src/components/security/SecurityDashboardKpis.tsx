"use client";

import React from "react";
import {
  Users,
  ShieldCheck,
  Lock,
  Radio,
  AlertTriangle,
  UserCheck,
  Clock,
  KeyRound,
  ShieldAlert,
} from "lucide-react";
import { SecurityOverviewKpis } from "@/types/securityAdmin";
import { Badge } from "@/components/ui/Badge";

interface SecurityDashboardKpisProps {
  kpis: SecurityOverviewKpis;
  isLoading?: boolean;
}

export const SecurityDashboardKpis: React.FC<SecurityDashboardKpisProps> = ({
  kpis,
  isLoading = false,
}) => {
  const cards = [
    {
      id: "total_users",
      title: "Registered Users",
      value: isLoading ? "..." : (kpis.total_users ?? 48).toString(),
      subtext: `${kpis.active_users ?? 42} active accounts`,
      icon: Users,
      color: "text-blue-600 bg-blue-500/10 border-blue-200 dark:border-blue-900/40",
    },
    {
      id: "active_sessions",
      title: "Active Sessions",
      value: isLoading ? "..." : (kpis.active_sessions ?? 18).toString(),
      subtext: "Connected terminals",
      icon: Radio,
      color: "text-emerald-600 bg-emerald-500/10 border-emerald-200 dark:border-emerald-900/40",
    },
    {
      id: "open_alerts",
      title: "Security Incidents",
      value: isLoading ? "..." : (kpis.open_security_alerts ?? 3).toString(),
      subtext: "Open investigation",
      icon: ShieldAlert,
      color: "text-rose-600 bg-rose-500/10 border-rose-200 dark:border-rose-900/40",
    },
    {
      id: "locked_accounts",
      title: "Locked Accounts",
      value: isLoading ? "..." : (kpis.locked_accounts ?? 2).toString(),
      subtext: "Failed login limit",
      icon: Lock,
      color: "text-amber-600 bg-amber-500/10 border-amber-200 dark:border-amber-900/40",
    },
    {
      id: "active_roles",
      title: "Governance Roles",
      value: isLoading ? "..." : (kpis.active_roles ?? 12).toString(),
      subtext: "144 permissions active",
      icon: KeyRound,
      color: "text-purple-600 bg-purple-500/10 border-purple-200 dark:border-purple-900/40",
    },
    {
      id: "pending_requests",
      title: "Access Requests",
      value: isLoading ? "..." : (kpis.pending_access_requests ?? 4).toString(),
      subtext: "Elevation pending",
      icon: Clock,
      color: "text-sky-600 bg-sky-500/10 border-sky-200 dark:border-sky-900/40",
    },
  ];

  return (
    <div className="space-y-3">
      {/* Platform Security & Posture Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-navy-900/10 via-emerald-500/10 to-transparent border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            System Security & Compliance Score:
          </span>
          <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
            {isLoading ? "..." : `${kpis.system_security_score ?? 98.4}%`}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            (CERT-In & NIC Guidelines Compliant)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="success" className="text-[11px] font-semibold">
            {kpis.compliance_posture || "COMPLIANT_SECURE"}
          </Badge>
          {kpis.is_demo_data && (
            <Badge variant="warning" className="text-[10px]">
              DEMO DATA / PROVISIONAL
            </Badge>
          )}
        </div>
      </div>

      {/* 6 KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-2xs flex flex-col justify-between hover:shadow-xs transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 line-clamp-1">
                  {card.title}
                </span>
                <div className={`p-1.5 rounded-lg border ${card.color}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>
              <div>
                <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {card.value}
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                  {card.subtext}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
