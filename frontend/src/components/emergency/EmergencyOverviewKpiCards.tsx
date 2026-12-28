"use client";

import React from "react";
import {
  AlertTriangle,
  Flame,
  MapPin,
  Home,
  Users,
  LifeBuoy,
  HeartHandshake,
  Tent,
  Layers,
  ShieldCheck,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { EmergencyOverviewKpis } from "@/types/emergencyIntelligence";

interface EmergencyOverviewKpiCardsProps {
  kpis: EmergencyOverviewKpis;
  activeFilter?: string;
  onFilterChange?: (filterKey: string) => void;
}

export const EmergencyOverviewKpiCards: React.FC<EmergencyOverviewKpiCardsProps> = ({
  kpis,
  activeFilter,
  onFilterChange,
}) => {
  const cards = [
    {
      id: "active",
      label: "Active Emergencies",
      value: kpis.active_emergencies.toLocaleString(),
      subtext: "Response / containment active",
      icon: Flame,
      color: "text-amber-500 bg-amber-500/10 border-amber-500/30",
      trend: "Under constant monitoring",
    },
    {
      id: "critical",
      label: "Critical Emergencies",
      value: kpis.critical_emergencies.toLocaleString(),
      subtext: "Tier-1 / High priority",
      icon: AlertTriangle,
      color: "text-rose-500 bg-rose-500/10 border-rose-500/30",
      trend: "Immediate escalation",
    },
    {
      id: "districts_affected",
      label: "Districts Affected",
      value: `${kpis.districts_affected} / 38`,
      subtext: `${kpis.blocks_affected} Blocks experiencing impact`,
      icon: MapPin,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/30",
      trend: "Telemetry linked",
    },
    {
      id: "affected_verified",
      label: "Verified Affected",
      value: kpis.people_affected_verified.toLocaleString(),
      subtext: "Truth in Governance (Verified)",
      icon: Users,
      color: "text-blue-400 bg-blue-500/10 border-blue-500/30",
      trend: "0 unverified casualty claims",
    },
    {
      id: "displaced_verified",
      label: "Verified Displaced",
      value: kpis.people_displaced_verified.toLocaleString(),
      subtext: "In camps or higher embankments",
      icon: Home,
      color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30",
      trend: "Safe evacuation priority",
    },
    {
      id: "rescue_ops",
      label: "Rescue Operations",
      value: kpis.active_rescue_operations.toLocaleString(),
      subtext: "SDRF & boat squads deployed",
      icon: LifeBuoy,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
      trend: "14 stranded saved in Dehri",
    },
    {
      id: "relief_ops",
      label: "Relief Operations",
      value: kpis.active_relief_operations.toLocaleString(),
      subtext: "Ration & clean water distribution",
      icon: HeartHandshake,
      color: "text-teal-400 bg-teal-500/10 border-teal-500/30",
      trend: "3,200 kits delivered",
    },
    {
      id: "camps_active",
      label: "Active Relief Camps",
      value: kpis.relief_camps_active.toLocaleString(),
      subtext: `${kpis.total_camp_occupancy.toLocaleString()} Current occupants`,
      icon: Tent,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
      trend: "Food & medical staff 24x7",
    },
    {
      id: "resource_gaps",
      label: "Critical Resource Gaps",
      value: kpis.critical_resource_gaps_count.toLocaleString(),
      subtext: "Pumps / Geo-bags / RO units",
      icon: Layers,
      color: "text-orange-400 bg-orange-500/10 border-orange-500/30",
      trend: "Supply replenishment en route",
    },
    {
      id: "attention_required",
      label: "Requires CM Attention",
      value: kpis.emergencies_requiring_attention.toLocaleString(),
      subtext: "Critical & High urgency",
      icon: ShieldCheck,
      color: "text-red-400 bg-red-500/10 border-red-500/30",
      trend: "Direct oversight review",
    },
    {
      id: "awaiting_verification",
      label: "Under Verification",
      value: kpis.incidents_awaiting_verification.toLocaleString(),
      subtext: "District field teams probing",
      icon: Clock,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/30",
      trend: "Truth audit filter applied",
    },
    {
      id: "zero_casualty",
      label: "Official Casualties",
      value: "0 (Confirmed)",
      subtext: "Strict zero-casualty audit",
      icon: CheckCircle2,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
      trend: "Verified ground reports",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {cards.map((card) => {
        const IconComponent = card.icon;
        const isSelected = activeFilter === card.id;

        return (
          <div
            key={card.id}
            onClick={() => onFilterChange && onFilterChange(card.id)}
            className={`cursor-pointer rounded-xl p-3.5 border transition-all duration-200 relative overflow-hidden flex flex-col justify-between ${
              isSelected
                ? "bg-slate-800/90 border-blue-500 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500"
                : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50"
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-[11px] font-medium tracking-wide uppercase text-slate-400 line-clamp-1">
                {card.label}
              </span>
              <div className={`p-1.5 rounded-lg border text-xs ${card.color}`}>
                <IconComponent className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <div className="text-xl font-bold tracking-tight text-white mb-0.5">
                {card.value}
              </div>
              <div className="text-[11px] text-slate-400 line-clamp-1 mb-1">
                {card.subtext}
              </div>
              <div className="text-[10px] font-medium text-slate-500 flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-400" />
                {card.trend}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
