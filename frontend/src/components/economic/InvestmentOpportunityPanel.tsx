"use client";

import React, { useState } from "react";
import {
  Lightbulb,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  MapPin,
  Layers,
} from "lucide-react";
import { InvestmentOpportunityItem } from "@/types/economicIntelligence";

interface InvestmentOpportunityPanelProps {
  opportunities: InvestmentOpportunityItem[];
  loading?: boolean;
}

export function InvestmentOpportunityPanel({
  opportunities,
  loading = false,
}: InvestmentOpportunityPanelProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSector, setSelectedSector] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  const filtered = opportunities.filter((op) => {
    const matchesSearch =
      op.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.supporting_indicators.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSector = selectedSector === "ALL" || op.sector === selectedSector;
    const matchesStatus = selectedStatus === "ALL" || op.review_status === selectedStatus;
    return matchesSearch && matchesSector && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            Rule-Based Industrial Growth & Cluster Opportunities
          </h3>
          <p className="text-xs text-muted-foreground">
            Algorithmically generated value-addition recommendations backed by raw material surpluses and artisan clusters
          </p>
        </div>

        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/10 text-amber-600 border border-amber-500/20">
          {opportunities.length} Pipeline Opportunities
        </span>
      </div>

      {/* Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-muted/30 p-2.5 rounded-lg border border-border/50">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search opportunity title, raw material..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
          />
        </div>

        <select
          value={selectedSector}
          onChange={(e) => setSelectedSector(e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Sectors</option>
          <option value="Agro-Processing & Ethanol">Agro-Processing & Ethanol</option>
          <option value="Textile & Apparel">Textile & Apparel</option>
          <option value="IT & Electronics ESDM">IT & Electronics ESDM</option>
          <option value="Renewable Energy">Renewable Energy</option>
          <option value="General Manufacturing">General Manufacturing</option>
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Review Statuses</option>
          <option value="APPROVED_FOR_PROMOTION">Approved for Promotion</option>
          <option value="UNDER_POLICY_STUDY">Under Policy Study</option>
          <option value="IDENTIFIED">Identified</option>
        </select>
      </div>

      {/* Grid of opportunities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-44 bg-card border border-border/60 rounded-lg animate-pulse" />
          ))
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-8 text-center text-xs text-muted-foreground bg-card border border-border/60 rounded-lg">
            No industrial opportunities matching current criteria.
          </div>
        ) : (
          filtered.map((op) => (
            <div
              key={op.opportunity_id}
              className="p-4 rounded-lg border border-border/70 bg-card hover:border-amber-500/40 hover:shadow-xs transition-all flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {op.opportunity_id}
                    </span>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-blue-500/10 text-blue-600">
                      {op.sector}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      op.review_status === "APPROVED_FOR_PROMOTION"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                    }`}
                  >
                    {op.review_status.replace(/_/g, " ")}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-foreground mb-1">{op.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {op.description}
                </p>
              </div>

              {/* Supporting indicators */}
              <div className="p-2.5 rounded bg-amber-500/5 border border-amber-500/20 space-y-1 text-xs">
                <div className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider">
                  Supporting Economic Telemetry
                </div>
                <div className="text-foreground/90 font-medium">
                  {op.supporting_indicators}
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span>District: {op.district_code || "Statewide"}</span>
                </div>
                <span>Source: {op.data_source}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
