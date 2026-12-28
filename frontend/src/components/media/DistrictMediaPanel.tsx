"use client";

import React, { useState } from "react";
import {
  MapPin,
  Search,
  Filter,
  Flame,
  AlertOctagon,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { DistrictMediaItem } from "@/types/mediaIntelligence";

interface DistrictMediaPanelProps {
  districts: DistrictMediaItem[];
  onSelectDistrict?: (districtCode: string) => void;
}

export const DistrictMediaPanel: React.FC<DistrictMediaPanelProps> = ({
  districts,
  onSelectDistrict,
}) => {
  const [selectedDivision, setSelectedDivision] = useState("");
  const [search, setSearch] = useState("");

  const divisions = [
    "Patna",
    "Magadh",
    "Tirhut",
    "Saran",
    "Darbhanga",
    "Kosi",
    "Purnia",
    "Bhagalpur",
    "Munger",
  ];

  const filtered = districts.filter((d) => {
    if (selectedDivision && d.division !== selectedDivision) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        d.district_name.toLowerCase().includes(q) ||
        d.district_code.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-4">
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            38-District Media & Public Issue Intelligence Matrix
          </h3>
          <p className="text-xs text-muted-foreground">
            Spatial monitoring across 9 administrative divisions of Bihar
          </p>
        </div>
      </div>

      {/* 2. Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search district name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground"
          />
        </div>

        <select
          value={selectedDivision}
          onChange={(e) => setSelectedDivision(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground"
        >
          <option value="">All 9 Administrative Divisions</option>
          {divisions.map((div) => (
            <option key={div} value={div}>
              {div} Division
            </option>
          ))}
        </select>
      </div>

      {/* 3. Table */}
      <div className="overflow-x-auto rounded-lg border border-border/80">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/50 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
            <tr>
              <th className="p-3">District</th>
              <th className="p-3">Division</th>
              <th className="p-3">Monitored Articles</th>
              <th className="p-3">Active Issues</th>
              <th className="p-3">Emerging</th>
              <th className="p-3">Critical</th>
              <th className="p-3">Response Rate</th>
              <th className="p-3">Top Category</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {filtered.map((d) => (
              <tr
                key={d.district_code}
                onClick={() => onSelectDistrict && onSelectDistrict(d.district_code)}
                className="hover:bg-muted/40 cursor-pointer transition-colors"
              >
                <td className="p-3 font-semibold text-foreground flex items-center gap-1.5 whitespace-nowrap">
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                  {d.district_name}
                </td>

                <td className="p-3 text-muted-foreground whitespace-nowrap">
                  {d.division}
                </td>

                <td className="p-3 font-bold text-foreground whitespace-nowrap">
                  {d.total_articles.toLocaleString()}
                </td>

                <td className="p-3 whitespace-nowrap">
                  <span className="font-semibold text-foreground">
                    {d.active_issues}
                  </span>
                </td>

                <td className="p-3 whitespace-nowrap">
                  {d.emerging_issues > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-100 dark:bg-orange-950/60 px-1.5 py-0.2 rounded">
                      <Flame className="w-3 h-3 text-orange-500" />
                      {d.emerging_issues}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>

                <td className="p-3 whitespace-nowrap">
                  {d.critical_issues > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-100 dark:bg-red-950/60 px-1.5 py-0.2 rounded">
                      <AlertOctagon className="w-3 h-3 text-red-500" />
                      {d.critical_issues}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>

                <td className="p-3 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">
                      {d.response_rate_pct}%
                    </span>
                    <div className="w-14 bg-muted rounded-full h-1.5">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full"
                        style={{ width: `${Math.min(100, d.response_rate_pct)}%` }}
                      />
                    </div>
                  </div>
                </td>

                <td className="p-3 whitespace-nowrap">
                  <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-foreground">
                    {d.top_category}
                  </span>
                </td>

                <td className="p-3 text-right whitespace-nowrap">
                  <span className="text-xs text-primary font-semibold hover:underline inline-flex items-center gap-0.5">
                    Filter <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
