"use client";

import React, { useState } from "react";
import {
  MapPin,
  Search,
  Filter,
  DollarSign,
  TrendingUp,
  Briefcase,
  Users,
  AlertTriangle,
  Layers,
} from "lucide-react";
import { DistrictInvestmentItem } from "@/types/economicIntelligence";

interface DistrictInvestmentPanelProps {
  districts: DistrictInvestmentItem[];
  onSelectDistrict?: (districtCode: string) => void;
  loading?: boolean;
}

export function DistrictInvestmentPanel({
  districts,
  onSelectDistrict,
  loading = false,
}: DistrictInvestmentPanelProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("ALL");

  const divisions = [
    "ALL",
    "Patna",
    "Tirhut",
    "Purnia",
    "Bhagalpur",
    "Munger",
    "Magadh",
    "Saran",
    "Darbhanga",
    "Kosi",
  ];

  const filteredDistricts = districts.filter((d) => {
    const matchesDiv = selectedDivision === "ALL" || d.division === selectedDivision;
    const matchesSearch =
      d.district_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.district_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.primary_sector.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDiv && matchesSearch;
  });

  const totalProposed = districts.reduce((sum, d) => sum + d.proposed_cr, 0);
  const totalRealized = districts.reduce((sum, d) => sum + d.realized_cr, 0);
  const districtsWithProjects = districts.filter((d) => d.total_proposals > 0).length;

  return (
    <div className="space-y-4">
      {/* Header and stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            District-Wise Industrial Penetration (38 Districts)
          </h3>
          <p className="text-xs text-muted-foreground">
            Monitoring spatial investment distribution, decentralized manufacturing, and district job telemetry
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs bg-muted/40 px-3 py-1.5 rounded-lg border border-border/60">
          <div>
            <span className="text-muted-foreground">Penetration: </span>
            <span className="font-semibold text-foreground">{districtsWithProjects}/38 Districts</span>
          </div>
          <span>•</span>
          <div>
            <span className="text-muted-foreground">Realized Capex: </span>
            <span className="font-semibold text-emerald-600">₹{totalRealized.toLocaleString("en-IN")} Cr</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-2.5 bg-muted/30 p-2.5 rounded-lg border border-border/50">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search district, sector, or code..."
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
              <th className="py-2.5 px-3">Proposals</th>
              <th className="py-2.5 px-3">Proposed (₹ Cr)</th>
              <th className="py-2.5 px-3">Realized (₹ Cr)</th>
              <th className="py-2.5 px-3">Realization %</th>
              <th className="py-2.5 px-3">Projects</th>
              <th className="py-2.5 px-3">Jobs Realized</th>
              <th className="py-2.5 px-3">Primary Sector</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={9} className="py-3 px-3 bg-muted/20" />
                </tr>
              ))
            ) : filteredDistricts.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-muted-foreground">
                  No districts match current search criteria.
                </td>
              </tr>
            ) : (
              filteredDistricts.map((d) => {
                const realizationPct = d.approved_cr > 0
                  ? Math.round((d.realized_cr / d.approved_cr) * 100)
                  : 0;

                return (
                  <tr
                    key={d.district_code}
                    onClick={() => onSelectDistrict && onSelectDistrict(d.district_code)}
                    className="hover:bg-muted/40 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3 font-semibold text-foreground">
                      {d.district_name}
                      <span className="text-[10px] text-muted-foreground font-mono ml-1.5">
                        ({d.district_code})
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-muted-foreground">{d.division}</td>

                    <td className="py-2.5 px-3">
                      <span className="font-medium text-foreground">{d.total_proposals}</span>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {d.proposed_cr > 0 ? `₹${d.proposed_cr.toLocaleString("en-IN")}` : "-"}
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap font-medium text-emerald-600">
                      {d.realized_cr > 0 ? `₹${d.realized_cr.toLocaleString("en-IN")}` : "-"}
                    </td>

                    <td className="py-2.5 px-3">
                      {d.approved_cr > 0 ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-foreground font-medium">{realizationPct}%</span>
                          <div className="w-12 bg-muted rounded-full h-1 overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full"
                              style={{ width: `${Math.min(100, realizationPct)}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {d.active_projects > 0 ? (
                        <span className="text-blue-500 font-medium">
                          {d.active_projects} active
                        </span>
                      ) : (
                        <span className="text-muted-foreground">0</span>
                      )}
                      {d.delayed_projects > 0 && (
                        <span className="text-rose-500 font-medium ml-1.5">
                          ({d.delayed_projects} delayed)
                        </span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {d.employment_realized > 0 ? (
                        <span className="text-purple-600 font-medium">
                          {d.employment_realized.toLocaleString("en-IN")}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 text-muted-foreground truncate max-w-[150px]">
                      {d.primary_sector || "-"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
