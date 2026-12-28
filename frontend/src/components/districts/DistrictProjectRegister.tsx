"use client";

import React, { useState } from "react";
import { DistrictProjectItem } from "@/types/districtIntelligence";
import { HardHat, Search, Filter, Calendar, MapPin, IndianRupee, Clock, CheckCircle2, AlertOctagon } from "lucide-react";

interface DistrictProjectRegisterProps {
  projects: DistrictProjectItem[];
  onSelectProject?: (project: DistrictProjectItem) => void;
}

export const DistrictProjectRegister: React.FC<DistrictProjectRegisterProps> = ({
  projects,
  onSelectProject,
}) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const categories = Array.from(new Set(projects.map((p) => p.project_category))).sort();

  const filtered = projects.filter((p) => {
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    if (categoryFilter !== "ALL" && p.project_category !== categoryFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.project_id.toLowerCase().includes(q) ||
        p.district_name.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <HardHat className="w-4 h-4 text-navy" />
            <h3 className="font-bold text-slate-900 text-sm">
              District Development Public Works Portfolio
            </h3>
            <span className="text-[10px] font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full">
              {filtered.length} Projects
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Capital expenditure schemes, bypasses, hospitals, and water reservoirs executing across Bihar districts.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search project, district..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700 w-44"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="DELAYED">Delayed</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Projects Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-700 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3">Project ID</th>
              <th className="py-2.5 px-3 min-w-[220px]">Title & Scope</th>
              <th className="py-2.5 px-3">District & Division</th>
              <th className="py-2.5 px-3">Department</th>
              <th className="py-2.5 px-3 min-w-[120px]">Target Date</th>
              <th className="py-2.5 px-3 min-w-[130px]">Progress</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Sanctioned Outlay</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  No projects match the criteria.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr
                  key={p.project_id}
                  onClick={() => onSelectProject && onSelectProject(p)}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                >
                  <td className="py-3 px-3 font-mono font-bold text-slate-800 text-[11px]">
                    {p.project_id}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900 group-hover:text-navy transition-colors">
                      {p.title}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <span className="font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.2 rounded">
                        {p.project_category}
                      </span>
                      {p.nodal_officer && <span>• Nodal: {p.nodal_officer}</span>}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900">{p.district_name}</div>
                    <div className="text-[10px] text-slate-500">{p.division} Div.</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">
                    <div>{p.department}</div>
                    <div className="font-mono text-[10px] text-slate-400">{p.department_code}</div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-mono text-slate-700">{p.target_completion_date}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex justify-between text-[11px] font-bold text-slate-900 mb-1">
                      <span>{p.progress_pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          p.progress_pct === 100
                            ? "bg-emerald-500"
                            : p.progress_pct >= 60
                            ? "bg-blue-600"
                            : "bg-amber-500"
                        }`}
                        style={{ width: `${p.progress_pct}%` }}
                      />
                    </div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        p.status === "COMPLETED"
                          ? "bg-emerald-100 text-emerald-800"
                          : p.status === "DELAYED"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-black text-slate-900 whitespace-nowrap">
                    ₹{p.sanctioned_budget_cr} Cr
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
