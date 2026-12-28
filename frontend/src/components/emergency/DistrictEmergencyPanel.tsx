"use client";

import React, { useState } from "react";
import { DistrictEmergencyItem } from "@/types/emergencyIntelligence";
import { Search, MapPin, Layers, Flame, LifeBuoy, Users, Tent, AlertOctagon } from "lucide-react";

interface DistrictEmergencyPanelProps {
  districts: DistrictEmergencyItem[];
}

export const DistrictEmergencyPanel: React.FC<DistrictEmergencyPanelProps> = ({ districts }) => {
  const [selectedDivision, setSelectedDivision] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const divisions = [
    "ALL",
    "Patna",
    "Tirhut",
    "Saran",
    "Darbhanga",
    "Kosi",
    "Purnia",
    "Bhagalpur",
    "Munger",
    "Magadh",
  ];

  const filtered = districts.filter((d) => {
    const matchDiv = selectedDivision === "ALL" || d.division.toLowerCase() === selectedDivision.toLowerCase();
    const matchSearch =
      !searchTerm ||
      d.district_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.top_hazard_type.toLowerCase().includes(searchTerm.toLowerCase());
    return matchDiv && matchSearch;
  });

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-purple-400" />
            38-District Spatial Telemetry Matrix
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            District-level aggregation of active incidents, affected blocks, camps, boats, and resource gaps
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search district..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            {divisions.map((div) => (
              <option key={div} value={div}>
                {div === "ALL" ? "All Divisions (9)" : `${div} Division`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/60 uppercase text-[10px] tracking-wider text-slate-400 border-b border-slate-800 font-semibold">
            <tr>
              <th className="px-3.5 py-3">District & Division</th>
              <th className="px-3.5 py-3">Top Hazard</th>
              <th className="px-3.5 py-3 text-center">Active Emergencies</th>
              <th className="px-3.5 py-3 text-center">Blocks Affected</th>
              <th className="px-3.5 py-3 text-center">Active Camps</th>
              <th className="px-3.5 py-3 text-center">Camp Occupancy</th>
              <th className="px-3.5 py-3 text-center">Boats Deployed</th>
              <th className="px-3.5 py-3 text-center">Response Force</th>
              <th className="px-3.5 py-3 text-right">Resource Gaps</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.map((d) => (
              <tr key={d.district_code} className="hover:bg-slate-800/40 transition">
                <td className="px-3.5 py-2.5 font-medium text-slate-100">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-blue-400 text-[11px]">{d.district_code}</span>
                    <span>{d.district_name}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">{d.division} Division</div>
                </td>

                <td className="px-3.5 py-2.5">
                  <span className="text-[11px] text-slate-300 font-medium px-2 py-0.5 rounded bg-slate-800 border border-slate-700/60">
                    {d.top_hazard_type}
                  </span>
                </td>

                <td className="px-3.5 py-2.5 text-center">
                  {d.active_incidents_count > 0 ? (
                    <span className="inline-flex items-center gap-1 font-bold font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                      <Flame className="w-3 h-3" />
                      {d.active_incidents_count}
                    </span>
                  ) : (
                    <span className="text-slate-600 font-mono">0</span>
                  )}
                </td>

                <td className="px-3.5 py-2.5 text-center font-mono">
                  {d.affected_blocks_count > 0 ? (
                    <span className="font-semibold text-amber-400">{d.affected_blocks_count}</span>
                  ) : (
                    <span className="text-slate-600">0</span>
                  )}
                </td>

                <td className="px-3.5 py-2.5 text-center font-mono">
                  {d.active_relief_camps_count > 0 ? (
                    <span className="inline-flex items-center gap-1 text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
                      <Tent className="w-3 h-3" />
                      {d.active_relief_camps_count}
                    </span>
                  ) : (
                    <span className="text-slate-600">0</span>
                  )}
                </td>

                <td className="px-3.5 py-2.5 text-center font-mono">
                  {d.total_camp_occupancy > 0 ? (
                    <span className="font-semibold text-white">{d.total_camp_occupancy.toLocaleString()}</span>
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </td>

                <td className="px-3.5 py-2.5 text-center font-mono">
                  {d.deployed_boats_count > 0 ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <LifeBuoy className="w-3 h-3" />
                      {d.deployed_boats_count}
                    </span>
                  ) : (
                    <span className="text-slate-600">0</span>
                  )}
                </td>

                <td className="px-3.5 py-2.5 text-center font-mono text-slate-300">
                  {d.deployed_personnel_count}
                </td>

                <td className="px-3.5 py-2.5 text-right font-mono">
                  {d.resource_gap_count > 0 ? (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20">
                      <AlertOctagon className="w-3 h-3" />
                      {d.resource_gap_count} Deficit
                    </span>
                  ) : (
                    <span className="text-emerald-500 text-[10px]">Optimal</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
