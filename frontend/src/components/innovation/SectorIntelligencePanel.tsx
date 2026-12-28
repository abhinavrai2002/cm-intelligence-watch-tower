"use client";

import React, { useState } from "react";
import {
  Layers,
  Sprout,
  GraduationCap,
  HeartPulse,
  Laptop,
  Home,
  Droplets,
  Users,
  HeartHandshake,
  Building2,
  Scale,
  AlertTriangle,
  TrendingUp,
  Filter,
} from "lucide-react";
import { InnovationSectorItem } from "@/types/otherStatesIntelligence";

interface SectorIntelligencePanelProps {
  sectors: InnovationSectorItem[];
  onSelectSector?: (sectorCode: string) => void;
}

const ICON_MAP: Record<string, any> = {
  Sprout,
  GraduationCap,
  HeartPulse,
  Laptop,
  Home,
  Droplets,
  Users,
  HeartHandshake,
  Building2,
  Scale,
  AlertTriangle,
  TrendingUp,
};

export const SectorIntelligencePanel: React.FC<SectorIntelligencePanelProps> = ({
  sectors,
  onSelectSector,
}) => {
  const [priorityFilter, setPriorityFilter] = useState("all");

  const filtered = sectors.filter((sec) => {
    if (priorityFilter !== "all" && sec.bihar_priority_level !== priorityFilter) return false;
    return true;
  });

  const getPriorityBadge = (p: string) => {
    switch (p.toUpperCase()) {
      case "CRITICAL":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      case "HIGH":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      default:
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Sector-Wise Governance Intelligence & Bihar Priority Focus
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Inter-state innovation concentration across key developmental verticals with strategic relevance weighting
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Bihar Priorities</option>
            <option value="CRITICAL">Critical Priority</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
          </select>
        </div>
      </div>

      {/* Sectors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((sec) => {
          const Icon = ICON_MAP[sec.icon_name] || Layers;

          return (
            <div
              key={sec.sector_code}
              onClick={() => onSelectSector && onSelectSector(sec.sector_code)}
              className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3 hover:border-border hover:bg-secondary/30 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-lg p-2 bg-primary/10 border border-primary/20 text-primary group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">
                      {sec.sector_name}
                    </h4>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      Code: {sec.sector_code}
                    </span>
                  </div>
                </div>

                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold border ${getPriorityBadge(sec.bihar_priority_level)}`}>
                  {sec.bihar_priority_level}
                </span>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                {sec.description}
              </p>

              <div className="pt-2 border-t border-border/40 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Available Best Practices:</span>
                <span className="font-mono font-bold text-foreground">
                  {sec.innovations_count} Practices
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
