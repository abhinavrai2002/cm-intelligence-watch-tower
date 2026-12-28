"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Info,
  ExternalLink,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { DistrictGeoItem, DistrictMapResponse } from "@/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/shared/SearchInput";
import { cn } from "@/lib/utils";

interface DistrictMapSectionProps {
  data: DistrictMapResponse;
}

export function DistrictMapSection({ data }: DistrictMapSectionProps) {
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictGeoItem>(
    data.districts[0] || null
  );
  const [divisionFilter, setDivisionFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const divisions = Array.from(new Set(data.districts.map((d) => d.division)));

  const filteredDistricts = data.districts.filter((d) => {
    const matchesDiv =
      divisionFilter === "ALL" || d.division.toLowerCase() === divisionFilter.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.headquarters.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDiv && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "EXCELLENT":
        return "bg-emerald-500 border-emerald-600 text-white";
      case "NORMAL":
        return "bg-navy-700 border-navy-800 text-white";
      case "NEEDS_ATTENTION":
        return "bg-amber-500 border-amber-600 text-white";
      case "CRITICAL":
        return "bg-red-500 border-red-600 text-white";
      default:
        return "bg-slate-400 border-slate-500 text-white";
    }
  };

  const getStatusPillColor = (status: string) => {
    switch (status) {
      case "EXCELLENT":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "NORMAL":
        return "bg-navy-50 text-navy-800 border-navy-200";
      case "NEEDS_ATTENTION":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "CRITICAL":
        return "bg-red-50 text-red-800 border-red-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200/90 shadow-2xs overflow-hidden">
      {/* Header bar */}
      <div className="p-4 md:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-base">
              Bihar 38-District Spatial Telemetry & Performance Map
            </h3>
            <Badge variant="default" className="text-[10px]">
              Spatial Radar
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Select any district across Bihar's 9 divisions to inspect real-time development progress, active grievances, and alerts.
          </p>
        </div>
        <Link href="/districts">
          <Button variant="outline" size="sm" className="text-xs">
            Open 38-District League Table →
          </Button>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="px-4 py-3 bg-slate-50/70 border-b border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="font-semibold text-slate-600 shrink-0">Division:</span>
          <select
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
            className="h-8 px-2 bg-white border border-slate-300 rounded text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-navy-600"
          >
            <option value="ALL">All 9 Divisions</option>
            {divisions.map((div) => (
              <option key={div} value={div}>
                {div} Division
              </option>
            ))}
          </select>
        </div>

        <div className="w-full sm:w-64">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search district name or code..."
          />
        </div>
      </div>

      {/* Main Grid: Interactive Map Grid + District Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {/* Left Side: Spatial District Interactive Selector Grid (7 cols) */}
        <div className="lg:col-span-7 p-4 md:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="font-semibold text-slate-700">
                District Spatial Grid ({filteredDistricts.length} shown)
              </span>
              <span className="text-[11px] text-slate-400">
                State Avg Score:{" "}
                <strong className="text-navy-900">{data.state_average_score}</strong>
              </span>
            </div>

            {/* Visual Spatial District Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[380px] overflow-y-auto p-1 custom-scrollbar">
              {filteredDistricts.map((district) => {
                const isSelected = selectedDistrict?.code === district.code;
                return (
                  <button
                    key={district.code}
                    onClick={() => setSelectedDistrict(district)}
                    className={cn(
                      "p-2.5 rounded-md border text-left transition-all relative flex flex-col justify-between",
                      isSelected
                        ? "border-navy-900 bg-navy-50/80 ring-2 ring-navy-700 shadow-xs"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                    )}
                  >
                    <div className="flex items-center justify-between gap-1 w-full mb-1">
                      <span className="font-bold text-xs text-slate-900 truncate">
                        {district.name}
                      </span>
                      <span
                        className={cn(
                          "w-2 h-2 rounded-full shrink-0",
                          district.performance_status === "EXCELLENT"
                            ? "bg-emerald-500"
                            : district.performance_status === "NORMAL"
                            ? "bg-navy-600"
                            : district.performance_status === "NEEDS_ATTENTION"
                            ? "bg-amber-500"
                            : "bg-red-500"
                        )}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>Rank #{district.composite_rank}</span>
                      <span className="font-mono font-semibold text-navy-900">
                        {district.composite_kpi_score.toFixed(1)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Performance Status Legend */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
            <span className="font-semibold text-slate-700">Legend:</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Excellent (&gt;=80)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-navy-600" />
              <span>Normal (70-79)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Attention (65-69)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span>Critical (&lt;65)</span>
            </div>
          </div>
        </div>

        {/* Right Side: Selected District Detail Inspector (5 cols) */}
        <div className="lg:col-span-5 p-4 md:p-5 bg-slate-50/40 flex flex-col justify-between">
          {selectedDistrict ? (
            <div className="space-y-4">
              {/* District Title Bar */}
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-lg font-bold text-navy-950 font-sans">
                      {selectedDistrict.name} District
                    </h4>
                    <span
                      className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded border uppercase",
                        getStatusPillColor(selectedDistrict.performance_status)
                      )}
                    >
                      {selectedDistrict.performance_status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedDistrict.division} Division • HQ: {selectedDistrict.headquarters} • Code: {selectedDistrict.code}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">State Rank</span>
                  <span className="text-xl font-extrabold text-navy-900">
                    #{selectedDistrict.composite_rank}
                  </span>
                </div>
              </div>

              {/* Core Indicators Quad */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-white border border-slate-200 shadow-2xs space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-medium uppercase">
                    Composite Score
                  </span>
                  <p className="text-xl font-bold text-navy-900">
                    {selectedDistrict.composite_kpi_score.toFixed(1)}
                    <span className="text-xs text-slate-400 font-normal"> / 100</span>
                  </p>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full bg-navy-700 rounded-full"
                      style={{ width: `${selectedDistrict.composite_kpi_score}%` }}
                    />
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-white border border-slate-200 shadow-2xs space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-medium uppercase">
                    Development Progress
                  </span>
                  <p className="text-xl font-bold text-emerald-700">
                    {selectedDistrict.development_progress_pct}%
                  </p>
                  <span className="text-[10px] text-emerald-600 font-medium">
                    {selectedDistrict.active_projects_count} Priority Schemes
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-white border border-slate-200 shadow-2xs space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-medium uppercase">
                    Active Grievances
                  </span>
                  <p className="text-xl font-bold text-slate-800">
                    {selectedDistrict.active_grievances}
                  </p>
                  <span className="text-[10px] text-slate-500">
                    {selectedDistrict.grievances_resolution_rate}% Resolution Rate
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-white border border-slate-200 shadow-2xs space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-medium uppercase">
                    Pending Announcements
                  </span>
                  <p className="text-xl font-bold text-slate-800">
                    {selectedDistrict.pending_announcements}
                  </p>
                  <span className="text-[10px] text-slate-500">
                    {selectedDistrict.alert_count} Active Alerts
                  </span>
                </div>
              </div>

              {/* Spatial Coordinates & Geo Data Notice */}
              <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="font-medium">Geographic Centroid:</span>
                  <code className="text-[11px] font-mono text-navy-900 bg-slate-100 px-1.5 py-0.5 rounded">
                    {selectedDistrict.lat.toFixed(4)}° N, {selectedDistrict.lng.toFixed(4)}° E
                  </code>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="font-medium">District Area / Pop:</span>
                  <span className="text-slate-700">
                    {selectedDistrict.area_sq_km ? `${selectedDistrict.area_sq_km.toLocaleString()} sq km` : "N/A"} •{" "}
                    {selectedDistrict.population_approx ? `${(selectedDistrict.population_approx / 100000).toFixed(1)} Lakh` : "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="font-medium">Budget Spend Pace:</span>
                  <span className="font-semibold text-navy-900">{selectedDistrict.budget_spend_rate}%</span>
                </div>
              </div>

              {/* Link to Dedicated District Profile */}
              <Link
                href={`/districts`}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 transition-colors"
              >
                <span>View Complete {selectedDistrict.name} District Dossier</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">
              Select a district to inspect governance telemetry.
            </div>
          )}

          {/* GeoJSON Documentation Notice */}
          <div className="mt-3 pt-2 text-[10px] text-slate-400 border-t border-slate-200/80">
            <strong>GeoJSON Integration:</strong> Boundary polygon vectors can be connected via{" "}
            <code className="font-mono text-slate-600 bg-slate-100 px-1 py-0.2 rounded">
              /public/geojson/bihar_districts.json
            </code>{" "}
            for full Leaflet choropleth rendering.
          </div>
        </div>
      </div>
    </div>
  );
}
