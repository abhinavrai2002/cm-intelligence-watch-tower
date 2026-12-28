"use client";

import React, { useState } from "react";
import {
  MapPin,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Flame,
} from "lucide-react";
import { DistrictGrievanceItem } from "@/types/grievanceIntelligence";

interface DistrictGrievancePanelProps {
  districts: DistrictGrievanceItem[];
  onSelectDistrict?: (districtCode: string) => void;
  loading?: boolean;
}

export function DistrictGrievancePanel({
  districts,
  onSelectDistrict,
  loading = false,
}: DistrictGrievancePanelProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("ALL");

  const divisions = [
    "ALL",
    "Patna",
    "Tirhut",
    "Magadh",
    "Bhagalpur",
    "Purnia",
    "Darbhanga",
    "Munger",
    "Saran",
    "Kosi",
  ];

  const filtered = districts.filter((d) => {
    const matchesDiv = selectedDivision === "ALL" || d.division === selectedDivision;
    const matchesSearch =
      d.district_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.district_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.top_category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDiv && matchesSearch;
  });

  const totalRec = districts.reduce((s, d) => s + d.total_grievances, 0);
  const totalPending = districts.reduce((s, d) => s + d.pending_grievances, 0);
  const totalOverdue = districts.reduce((s, d) => s + d.overdue_grievances, 0);
  const hotspotsCount = districts.filter((d) => d.is_hotspot).length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            District Grievance Redressal Telemetry (38 Districts)
          </h3>
          <p className="text-xs text-muted-foreground">
            Monitoring spatial grievance intake, disposal rates, overdue breaches, and chronic hotspot areas
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs flex-wrap">
          <div className="px-3 py-1.5 rounded-lg bg-card border border-border">
            <span className="text-muted-foreground">Total Logged: </span>
            <span className="font-semibold text-foreground">{totalRec.toLocaleString("en-IN")}</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <span className="text-amber-600 font-medium">Active Pending: </span>
            <span className="font-bold text-amber-600">{totalPending.toLocaleString("en-IN")}</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20">
            <span className="text-rose-600 font-medium">Hotspot Districts: </span>
            <span className="font-bold text-rose-600">{hotspotsCount}</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-muted/30 p-2.5 rounded-lg border border-border/50">
        <div className="relative sm:col-span-2">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search district, top category, or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
          />
        </div>

        <select
          value={selectedDivision}
          onChange={(e) => setSelectedDivision(e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          {divisions.map((div) => (
            <option key={div} value={div}>
              {div === "ALL" ? "All Administrative Divisions" : `${div} Division`}
            </option>
          ))}
        </select>
      </div>

      {/* Table view */}
      <div className="overflow-x-auto border border-border/70 rounded-md bg-card">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
            <tr>
              <th className="py-2.5 px-3">District</th>
              <th className="py-2.5 px-3">Division</th>
              <th className="py-2.5 px-3">Total Logged</th>
              <th className="py-2.5 px-3">Pending</th>
              <th className="py-2.5 px-3">Overdue Breaches</th>
              <th className="py-2.5 px-3">Resolution %</th>
              <th className="py-2.5 px-3">SLA Compliance</th>
              <th className="py-2.5 px-3">Avg Days</th>
              <th className="py-2.5 px-3">Top Complaint Category</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={9} className="py-3 px-3 bg-muted/20" />
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-muted-foreground">
                  No districts match current filter criteria.
                </td>
              </tr>
            ) : (
              filtered.map((d) => (
                <tr
                  key={d.district_code}
                  onClick={() => onSelectDistrict && onSelectDistrict(d.district_code)}
                  className="hover:bg-muted/40 cursor-pointer transition-colors"
                >
                  <td className="py-2.5 px-3 font-semibold text-foreground">
                    <div className="flex items-center gap-1.5">
                      <span>{d.district_name}</span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        ({d.district_code})
                      </span>
                      {d.is_hotspot && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-rose-500/15 text-rose-600 font-bold border border-rose-500/30">
                          HOTSPOT
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-2.5 px-3 text-muted-foreground">{d.division}</td>

                  <td className="py-2.5 px-3 font-medium text-foreground">
                    {d.total_grievances.toLocaleString("en-IN")}
                  </td>

                  <td className="py-2.5 px-3 text-amber-600 font-medium">
                    {d.pending_grievances.toLocaleString("en-IN")}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {d.overdue_grievances > 0 ? (
                      <span className="text-rose-600 font-bold flex items-center gap-0.5">
                        <AlertTriangle className="w-3 h-3" />
                        {d.overdue_grievances}
                      </span>
                    ) : (
                      <span className="text-emerald-600 font-medium">0</span>
                    )}
                  </td>

                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-foreground font-medium">{d.resolution_rate_pct}%</span>
                      <div className="w-12 bg-muted rounded-full h-1 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${Math.min(100, d.resolution_rate_pct)}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-3">
                    <span className="font-medium text-teal-600">{d.sla_compliance_rate_pct}%</span>
                  </td>

                  <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                    {d.avg_resolution_days} days
                  </td>

                  <td className="py-2.5 px-3 text-muted-foreground truncate max-w-[160px]">
                    {d.top_category}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
