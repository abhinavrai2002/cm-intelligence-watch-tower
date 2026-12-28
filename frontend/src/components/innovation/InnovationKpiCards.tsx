"use client";

import React from "react";
import {
  Lightbulb,
  MapPin,
  Clock,
  CheckCircle2,
  Rocket,
  Award,
  Layers,
  ArrowUpRight,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";
import { InnovationOverviewKpis } from "@/types/otherStatesIntelligence";

interface InnovationKpiCardsProps {
  kpis: InnovationOverviewKpis;
  activeFilter?: string;
  onFilterChange?: (filterKey: string) => void;
}

export const InnovationKpiCards: React.FC<InnovationKpiCardsProps> = ({
  kpis,
  activeFilter,
  onFilterChange,
}) => {
  const cards = [
    {
      id: "tracked",
      label: "Innovations Tracked",
      value: kpis.innovations_tracked_count.toString(),
      subtext: "Across Indian States & UTs",
      icon: Lightbulb,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/30",
      accent: "from-amber-600 to-yellow-500",
      progress: 100,
      progressLabel: "Active Surveillance",
    },
    {
      id: "states",
      label: "States Covered",
      value: `${kpis.states_covered_count} States`,
      subtext: "Southern, Western & Eastern Hubs",
      icon: MapPin,
      color: "text-blue-400 bg-blue-500/10 border-blue-500/30",
      accent: "from-blue-600 to-cyan-500",
      progress: (kpis.states_covered_count / 28) * 100,
      progressLabel: `${Math.round((kpis.states_covered_count / 28) * 100)}% of States`,
    },
    {
      id: "evaluation",
      label: "Under Evaluation",
      value: kpis.under_evaluation_count.toString(),
      subtext: "Active Departmental Review",
      icon: Clock,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
      accent: "from-indigo-600 to-violet-500",
      progress: (kpis.under_evaluation_count / Math.max(1, kpis.innovations_tracked_count)) * 100,
      progressLabel: "In Pipeline",
    },
    {
      id: "adaptable",
      label: "Potentially Adaptable",
      value: kpis.adaptable_count.toString(),
      subtext: "Feasible for Bihar Governance",
      icon: CheckCircle2,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
      accent: "from-emerald-600 to-teal-500",
      progress: (kpis.adaptable_count / Math.max(1, kpis.innovations_tracked_count)) * 100,
      progressLabel: "High Fit Rate",
    },
    {
      id: "pilots",
      label: "Innovations in Pilot",
      value: `${kpis.in_pilot_count} District Pilots`,
      subtext: "Patna & Nalanda Execution",
      icon: Rocket,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/30",
      accent: "from-purple-600 to-pink-500",
      progress: 50,
      progressLabel: "Field Trials Active",
    },
    {
      id: "implemented",
      label: "Scaled / Implemented",
      value: kpis.implemented_count.toString(),
      subtext: "Adopted State Directives",
      icon: Award,
      color: "text-teal-400 bg-teal-500/10 border-teal-500/30",
      accent: "from-teal-600 to-emerald-500",
      progress: 25,
      progressLabel: "Statewide Expansion",
    },
    {
      id: "relevance",
      label: "High Bihar Relevance",
      value: `${kpis.high_bihar_relevance_count} Models`,
      subtext: "Relevance Score ≥ 85%",
      icon: TrendingUp,
      color: "text-rose-400 bg-rose-500/10 border-rose-500/30",
      accent: "from-rose-600 to-red-500",
      progress: (kpis.high_bihar_relevance_count / Math.max(1, kpis.innovations_tracked_count)) * 100,
      progressLabel: "CM Priority Alignment",
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Inter-State Innovation Surveillance Telemetry
          </span>
          {kpis.is_demo_data && (
            <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-400 border border-amber-500/20">
              DEMO DATA / PROVISIONAL
            </span>
          )}
        </div>
        <div className="text-xs text-muted-foreground">
          Updated: <span className="font-mono text-foreground">{kpis.last_synced}</span> via NITI Aayog Best Practices Registry
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          const isSelected = activeFilter === card.id;

          return (
            <div
              key={card.id}
              onClick={() => onFilterChange && onFilterChange(card.id)}
              className={`group relative overflow-hidden rounded-xl border p-3.5 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "border-primary bg-accent/30 shadow-md ring-1 ring-primary/40"
                  : "border-border/60 bg-card/60 hover:border-border hover:bg-card/90 hover:shadow-sm"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-[11px] font-medium text-muted-foreground tracking-wide line-clamp-1">
                    {card.label}
                  </p>
                  <p className="text-xl font-bold tracking-tight text-foreground font-mono">
                    {card.value}
                  </p>
                </div>
                <div className={`rounded-lg p-2 border ${card.color} transition-transform group-hover:scale-105 shrink-0`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>{card.progressLabel}</span>
                  <span className="font-mono font-medium">{Math.min(100, Math.round(card.progress))}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/50">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${card.accent} transition-all duration-500`}
                    style={{ width: `${Math.min(100, Math.max(6, card.progress))}%` }}
                  />
                </div>
              </div>

              <div className="mt-2 pt-1.5 border-t border-border/40 text-[10px] text-muted-foreground truncate">
                {card.subtext}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
