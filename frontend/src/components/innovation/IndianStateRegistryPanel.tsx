"use client";

import React, { useState } from "react";
import {
  MapPin,
  Search,
  Filter,
  ExternalLink,
  Award,
  Layers,
  Rocket,
  Building2,
  Users,
} from "lucide-react";
import { IndianStateItem } from "@/types/otherStatesIntelligence";

interface IndianStateRegistryPanelProps {
  states: IndianStateItem[];
  onSelectState?: (stateCode: string) => void;
}

const REGIONS = ["All Regions", "SOUTH", "WEST", "NORTH", "EAST", "CENTRAL", "NORTH_EAST"];

export const IndianStateRegistryPanel: React.FC<IndianStateRegistryPanelProps> = ({
  states,
  onSelectState,
}) => {
  const [selectedRegion, setSelectedRegion] = useState("All Regions");
  const [search, setSearch] = useState("");

  const filtered = states.filter((s) => {
    if (selectedRegion !== "All Regions" && s.region !== selectedRegion) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!s.state_name.toLowerCase().includes(q) && !s.state_code.toLowerCase().includes(q) && !s.capital.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Indian State & Union Territory Innovation Directory
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Profiles of sub-national governance models, administrative capacities, and documented best practice counts
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search State or Code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-border/70 bg-secondary/30 pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary w-40 sm:w-48"
            />
          </div>
        </div>
      </div>

      {/* Region Selector Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
        {REGIONS.map((reg) => (
          <button
            key={reg}
            onClick={() => setSelectedRegion(reg)}
            className={`px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap transition-all ${
              selectedRegion === reg
                ? "bg-primary text-primary-foreground shadow-sm font-semibold"
                : "bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            {reg}
          </button>
        ))}
      </div>

      {/* States Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filtered.map((st) => (
          <div
            key={st.state_code}
            onClick={() => onSelectState && onSelectState(st.state_code)}
            className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3 hover:border-border hover:bg-secondary/30 transition-all cursor-pointer group"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] text-primary px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20">
                  {st.state_code}
                </span>
                <h4 className="font-bold text-foreground text-sm mt-1 group-hover:text-primary transition-colors">
                  {st.state_name}
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Capital: {st.capital} • {st.region} Region
                </p>
              </div>

              <div className="text-right">
                <span className="font-mono font-bold text-xs text-emerald-400">
                  {st.governance_index_score.toFixed(1)}
                </span>
                <span className="block text-[9px] text-muted-foreground">Governance Index</span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-border/40">
              <div>
                <span className="text-[10px] text-muted-foreground block">Population</span>
                <span className="font-mono font-medium text-foreground">{st.population_cr} Cr</span>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground block">Innovations</span>
                <span className="font-mono font-bold text-primary">{st.innovations_count} Practices</span>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground block">Bihar Pilots</span>
                <span className="font-mono font-bold text-purple-400">{st.active_pilots_count} Active</span>
              </div>
            </div>

            {/* Lead sectors */}
            <div className="pt-1.5 border-t border-border/40 text-[11px]">
              <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Lead Innovation Hubs</span>
              <p className="text-foreground truncate">{st.lead_sectors}</p>
            </div>

            {st.portal_url && (
              <div className="pt-1 flex items-center justify-end text-[10px] text-primary hover:underline">
                <a
                  href={st.portal_url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
