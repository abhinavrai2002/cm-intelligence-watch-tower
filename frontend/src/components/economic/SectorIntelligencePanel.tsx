"use client";

import React, { useState } from "react";
import {
  Layers,
  TrendingUp,
  Briefcase,
  AlertTriangle,
  CheckCircle2,
  Users,
  MapPin,
  ChevronRight,
  PieChart,
} from "lucide-react";
import { SectorSummaryItem } from "@/types/economicIntelligence";

interface SectorIntelligencePanelProps {
  sectors: SectorSummaryItem[];
  onSelectSector?: (sectorName: string) => void;
  loading?: boolean;
}

export function SectorIntelligencePanel({
  sectors,
  onSelectSector,
  loading = false,
}: SectorIntelligencePanelProps) {
  const [selectedSector, setSelectedSector] = useState<SectorSummaryItem | null>(null);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-44 bg-card border border-border/60 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            Sectoral Investment & Industrial Diversity
          </h3>
          <p className="text-xs text-muted-foreground">
            Analysis of capex realization, industrial clusters, and job potential by sector
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {sectors.map((sec) => {
          const realizationPct = sec.approved_cr > 0
            ? Math.round((sec.realized_cr / sec.approved_cr) * 100)
            : 0;

          return (
            <div
              key={sec.sector_name}
              onClick={() => {
                setSelectedSector(sec);
                if (onSelectSector) onSelectSector(sec.sector_name);
              }}
              className="p-4 rounded-lg border border-border/70 bg-card hover:border-primary/50 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-foreground line-clamp-1">
                    {sec.sector_name}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    {sec.proposal_count} {sec.proposal_count === 1 ? "Project" : "Projects"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs py-1.5 border-y border-border/40">
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase">Proposed Capex</div>
                    <div className="font-semibold text-foreground">
                      ₹{sec.proposed_cr.toLocaleString("en-IN")} Cr
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-emerald-600 uppercase">Realized Capex</div>
                    <div className="font-semibold text-emerald-600">
                      ₹{sec.realized_cr.toLocaleString("en-IN")} Cr
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Realization Rate</span>
                  <span className="font-semibold text-foreground">{realizationPct}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, realizationPct)}%` }}
                  />
                </div>
              </div>

              {/* Metrics strip */}
              <div className="grid grid-cols-3 gap-1 text-[11px] text-muted-foreground pt-1">
                <div>
                  <span className="text-foreground font-medium">{sec.active_projects}</span> active
                </div>
                <div>
                  <span className="text-rose-500 font-medium">{sec.delayed_projects}</span> delayed
                </div>
                <div>
                  <span className="text-purple-600 font-medium">
                    {sec.employment_realized.toLocaleString("en-IN")}
                  </span> jobs
                </div>
              </div>

              {/* Top districts */}
              {sec.top_districts && sec.top_districts.length > 0 && (
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground pt-1 border-t border-border/40">
                  <MapPin className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  <span className="truncate">
                    Hubs: {sec.top_districts.join(", ")}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
