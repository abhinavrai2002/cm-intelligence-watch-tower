"use client";

import React, { useState } from "react";
import {
  EmergencyIncidentItem,
  EmergencyIncidentListResponse,
} from "@/types/emergencyIntelligence";
import {
  Search,
  Filter,
  Download,
  PlusCircle,
  Eye,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle,
  Clock,
  Layers,
} from "lucide-react";

interface DisasterIncidentRegisterTableProps {
  data: EmergencyIncidentListResponse;
  onSelectIncident: (incidentId: string) => void;
  onOpenCreateModal: () => void;
  onFilterChange: (filters: {
    severity?: string;
    status?: string;
    district?: string;
    incident_type?: string;
    search?: string;
    page?: number;
  }) => void;
  exportCsvUrl: string;
}

const SEVERITY_BADGES: Record<string, string> = {
  CRITICAL: "bg-rose-500/10 text-rose-400 border-rose-500/30",
  HIGH: "bg-orange-500/10 text-orange-400 border-orange-500/30",
  MODERATE: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  LOW: "bg-blue-500/10 text-blue-400 border-blue-500/30",
};

const STATUS_BADGES: Record<string, string> = {
  Reported: "bg-purple-500/10 text-purple-400 border-purple-500/30",
  "Under Assessment": "bg-amber-500/10 text-amber-400 border-amber-500/30",
  "Response Active": "bg-rose-500/10 text-rose-400 border-rose-500/30",
  Contained: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
  Resolved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  Closed: "bg-slate-700/50 text-slate-400 border-slate-600",
};

export const DisasterIncidentRegisterTable: React.FC<DisasterIncidentRegisterTableProps> = ({
  data,
  onSelectIncident,
  onOpenCreateModal,
  onFilterChange,
  exportCsvUrl,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedType, setSelectedType] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({
      search: searchTerm,
      severity: selectedSeverity || undefined,
      status: selectedStatus || undefined,
      incident_type: selectedType || undefined,
      page: 1,
    });
  };

  const handleFilterReset = () => {
    setSearchTerm("");
    setSelectedSeverity("");
    setSelectedStatus("");
    setSelectedType("");
    onFilterChange({ page: 1 });
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 mb-6">
      {/* Header bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-100">Disaster & Emergency Incident Ledger</h2>
            <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
              {data.total} Registered
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time incident dispatch, severity triage, and verification audit trail across 38 districts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={exportCsvUrl}
            download
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </a>
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 transition"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Log New Emergency
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5 mb-4">
        <form onSubmit={handleSearchSubmit} className="md:col-span-2 relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search incident, village, river or authority..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800/80 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </form>

        <select
          value={selectedSeverity}
          onChange={(e) => {
            setSelectedSeverity(e.target.value);
            onFilterChange({
              severity: e.target.value || undefined,
              status: selectedStatus || undefined,
              incident_type: selectedType || undefined,
              search: searchTerm || undefined,
              page: 1,
            });
          }}
          className="bg-slate-800/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
        >
          <option value="">All Severities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MODERATE">Moderate</option>
          <option value="LOW">Low</option>
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => {
            setSelectedStatus(e.target.value);
            onFilterChange({
              status: e.target.value || undefined,
              severity: selectedSeverity || undefined,
              incident_type: selectedType || undefined,
              search: searchTerm || undefined,
              page: 1,
            });
          }}
          className="bg-slate-800/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="Reported">Reported</option>
          <option value="Under Assessment">Under Assessment</option>
          <option value="Response Active">Response Active</option>
          <option value="Contained">Contained</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>

        <select
          value={selectedType}
          onChange={(e) => {
            setSelectedType(e.target.value);
            onFilterChange({
              incident_type: e.target.value || undefined,
              severity: selectedSeverity || undefined,
              status: selectedStatus || undefined,
              search: searchTerm || undefined,
              page: 1,
            });
          }}
          className="bg-slate-800/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
        >
          <option value="">All Hazard Types</option>
          <option value="FLOOD">Flood & Discharge</option>
          <option value="LANDSLIDE">Embankment Scour</option>
          <option value="HEATWAVE">Severe Heatwave</option>
          <option value="LIGHTNING">Indravajra Lightning</option>
          <option value="INDUSTRIAL_ACCIDENT">Industrial Incident</option>
          <option value="PUBLIC_SAFETY_EMERGENCY">Public Safety Emergency</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-800/60 uppercase text-[10px] tracking-wider text-slate-400 border-b border-slate-800 font-semibold">
            <tr>
              <th className="px-3.5 py-3">Incident ID & Hazard</th>
              <th className="px-3.5 py-3">Location & District</th>
              <th className="px-3.5 py-3">Severity</th>
              <th className="px-3.5 py-3">Status</th>
              <th className="px-3.5 py-3">Affected / Displaced</th>
              <th className="px-3.5 py-3">Casualties</th>
              <th className="px-3.5 py-3">Verification</th>
              <th className="px-3.5 py-3 text-right">Audit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {data.items.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-8 text-slate-500">
                  No emergency incidents found matching criteria.
                </td>
              </tr>
            ) : (
              data.items.map((inc) => (
                <tr
                  key={inc.incident_id}
                  onClick={() => onSelectIncident(inc.incident_id)}
                  className="hover:bg-slate-800/40 cursor-pointer transition"
                >
                  <td className="px-3.5 py-3">
                    <div className="font-semibold text-slate-100 flex items-center gap-1.5">
                      <span className="font-mono text-blue-400 text-[11px]">{inc.incident_id}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {inc.incident_type}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300 line-clamp-1 mt-0.5 max-w-xs">
                      {inc.title}
                    </div>
                  </td>

                  <td className="px-3.5 py-3">
                    <div className="text-slate-200 font-medium">{inc.district_name}</div>
                    <div className="text-[10px] text-slate-400 line-clamp-1">
                      {inc.block_name ? `${inc.block_name} • ` : ""}
                      {inc.division} Div
                    </div>
                  </td>

                  <td className="px-3.5 py-3">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${
                        SEVERITY_BADGES[inc.severity] || "bg-slate-800 text-slate-300 border-slate-700"
                      }`}
                    >
                      {inc.severity}
                    </span>
                  </td>

                  <td className="px-3.5 py-3">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border ${
                        STATUS_BADGES[inc.status] || "bg-slate-800 text-slate-300 border-slate-700"
                      }`}
                    >
                      {inc.status}
                    </span>
                  </td>

                  <td className="px-3.5 py-3">
                    <div className="text-slate-200 font-mono text-[11px]">
                      {inc.population_affected ? `${inc.population_affected.toLocaleString()} aff.` : "—"}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {inc.people_displaced ? `${inc.people_displaced.toLocaleString()} disp.` : "0 disp."}
                    </div>
                  </td>

                  <td className="px-3.5 py-3">
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      <CheckCircle className="w-3 h-3" />
                      {inc.casualties_count ?? 0}
                    </span>
                  </td>

                  <td className="px-3.5 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                        inc.verification_status === "Verified"
                          ? "text-emerald-400 bg-emerald-500/10"
                          : "text-amber-400 bg-amber-500/10"
                      }`}
                    >
                      {inc.verification_status === "Verified" ? (
                        <ShieldCheck className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {inc.verification_status}
                    </span>
                  </td>

                  <td className="px-3.5 py-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectIncident(inc.incident_id);
                      }}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 transition"
                      title="Inspect incident deep-dive"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
        <div>
          Showing page {data.page} of {data.total_pages} ({data.total} total incidents)
        </div>
        <div className="flex items-center gap-1">
          <button
            disabled={data.page <= 1}
            onClick={() => onFilterChange({ page: data.page - 1 })}
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 py-0.5 font-mono text-slate-200 bg-slate-800 rounded">
            {data.page}
          </span>
          <button
            disabled={data.page >= data.total_pages}
            onClick={() => onFilterChange({ page: data.page + 1 })}
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
