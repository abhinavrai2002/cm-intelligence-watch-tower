"use client";

import React, { useState } from "react";
import {
  Factory,
  Search,
  Filter,
  Zap,
  Droplets,
  Layers,
  MapPin,
  CheckCircle2,
  Clock,
  Building,
} from "lucide-react";
import { IndustrialInfrastructureItem } from "@/types/economicIntelligence";

interface IndustrialInfrastructurePanelProps {
  infrastructure: IndustrialInfrastructureItem[];
  loading?: boolean;
}

export function IndustrialInfrastructurePanel({
  infrastructure,
  loading = false,
}: IndustrialInfrastructurePanelProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  const filtered = infrastructure.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.district_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "ALL" || item.infra_type === selectedType;
    const matchesStatus = selectedStatus === "ALL" || item.status === selectedStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalAcres = infrastructure.reduce((s, i) => s + i.total_land_acres, 0);
  const allottedAcres = infrastructure.reduce((s, i) => s + i.allotted_land_acres, 0);
  const vacantAcres = infrastructure.reduce((s, i) => s + i.vacant_land_acres, 0);
  const activeUnits = infrastructure.reduce((s, i) => s + i.active_units_count, 0);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Factory className="w-4 h-4 text-primary" />
            BIADA Industrial Parks & Plug-and-Play Infrastructure
          </h3>
          <p className="text-xs text-muted-foreground">
            Monitoring state industrial land bank, estate occupancy, power evacuation, and vacant plots
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-3 py-1.5 rounded-lg bg-card border border-border text-xs">
            <span className="text-muted-foreground">Total Land: </span>
            <span className="font-semibold text-foreground">{totalAcres.toFixed(1)} Acres</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs">
            <span className="text-emerald-600 font-medium">Vacant Bank: </span>
            <span className="font-bold text-emerald-600">{vacantAcres.toFixed(1)} Acres</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs">
            <span className="text-blue-600 font-medium">Active Units: </span>
            <span className="font-bold text-blue-600">{activeUnits}</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-muted/30 p-2.5 rounded-lg border border-border/50">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search park name, location, district..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
          />
        </div>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Infrastructure Types</option>
          <option value="BIADA_ESTATE">BIADA Industrial Estate</option>
          <option value="MEGA_PARK">Mega Industrial Park</option>
          <option value="TEXTILE_PARK">Textile & Apparel Park</option>
          <option value="LOGISTICS_HUB">Logistics Hub & Dry Port</option>
          <option value="IT_TOWER">IT Tower / Software Hub</option>
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Operational Statuses</option>
          <option value="OPERATIONAL">Operational</option>
          <option value="EXPANDING">Expanding</option>
          <option value="UNDER_DEVELOPMENT">Under Development</option>
          <option value="PLANNED">Planned</option>
        </select>
      </div>

      {/* Grid of infrastructure cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 bg-card border border-border/60 rounded-lg animate-pulse" />
          ))
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-8 text-center text-xs text-muted-foreground">
            No industrial infrastructure assets found matching selected filters.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.infra_id}
              className="p-4 rounded-lg border border-border/70 bg-card flex flex-col justify-between space-y-3 shadow-xs hover:border-border transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                    {item.infra_id}
                  </span>
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                      item.status === "OPERATIONAL"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        : item.status === "EXPANDING"
                        ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                        : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-foreground line-clamp-1">{item.name}</h4>
                <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  <span className="truncate">{item.location} ({item.district_name})</span>
                </div>
              </div>

              {/* Land stats */}
              <div className="p-2.5 rounded bg-muted/40 border border-border/40 space-y-2 text-xs">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Occupancy Rate:</span>
                  <span className="font-semibold text-foreground">{item.occupancy_rate_pct}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full"
                    style={{ width: `${item.occupancy_rate_pct}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-1 pt-1 text-[10px] border-t border-border/40 text-center">
                  <div>
                    <div className="text-muted-foreground">Total</div>
                    <div className="font-medium text-foreground">{item.total_land_acres} Ac</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Allotted</div>
                    <div className="font-medium text-foreground">{item.allotted_land_acres} Ac</div>
                  </div>
                  <div>
                    <div className="text-emerald-600 font-medium">Vacant</div>
                    <div className="font-bold text-emerald-600">{item.vacant_land_acres} Ac</div>
                  </div>
                </div>
              </div>

              {/* Utility Capacities */}
              <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                <div className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>{item.power_capacity_mva} MVA</span>
                </div>
                <div className="flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-cyan-500" />
                  <span>{item.water_supply_mld} MLD</span>
                </div>
                <div className="flex items-center gap-1 text-foreground font-medium">
                  <Building className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>{item.active_units_count} Units</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
