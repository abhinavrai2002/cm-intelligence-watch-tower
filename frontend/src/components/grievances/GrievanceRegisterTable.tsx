"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  MapPin,
  Building,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import {
  GrievanceRecordItem,
  GrievancePriority,
  GrievanceStatus,
} from "@/types/grievanceIntelligence";

interface GrievanceRegisterTableProps {
  grievances: GrievanceRecordItem[];
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (newPage: number) => void;
  onSelectGrievance: (grv: GrievanceRecordItem) => void;
  onAddGrievance?: () => void;
  onExportCsv?: () => void;
  onFilterChange: (filters: {
    category?: string;
    district?: string;
    department?: string;
    priority?: string;
    status?: string;
    sla_status?: string;
    search?: string;
  }) => void;
  loading?: boolean;
}

export function GrievanceRegisterTable({
  grievances,
  total,
  page,
  pageSize,
  onPageChange,
  onSelectGrievance,
  onAddGrievance,
  onExportCsv,
  onFilterChange,
  loading = false,
}: GrievanceRegisterTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedDistrict, setSelectedDistrict] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedSla, setSelectedSla] = useState("ALL");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({
      search: searchTerm,
      category: selectedCategory,
      district: selectedDistrict,
      priority: selectedPriority,
      status: selectedStatus,
      sla_status: selectedSla,
    });
  };

  const handleFilterChange = (
    key: "category" | "district" | "priority" | "status" | "sla_status",
    val: string
  ) => {
    if (key === "category") setSelectedCategory(val);
    if (key === "district") setSelectedDistrict(val);
    if (key === "priority") setSelectedPriority(val);
    if (key === "status") setSelectedStatus(val);
    if (key === "sla_status") setSelectedSla(val);

    onFilterChange({
      search: searchTerm,
      category: key === "category" ? val : selectedCategory,
      district: key === "district" ? val : selectedDistrict,
      priority: key === "priority" ? val : selectedPriority,
      status: key === "status" ? val : selectedStatus,
      sla_status: key === "sla_status" ? val : selectedSla,
    });
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const getPriorityBadge = (priority: GrievancePriority) => {
    switch (priority) {
      case "CRITICAL":
        return "bg-rose-500/15 text-rose-600 border-rose-500/30";
      case "HIGH":
        return "bg-amber-500/15 text-amber-600 border-amber-500/30";
      case "MEDIUM":
        return "bg-blue-500/15 text-blue-600 border-blue-500/30";
      case "LOW":
        return "bg-emerald-500/15 text-emerald-600 border-emerald-500/30";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  const getStatusBadge = (status: GrievanceStatus) => {
    switch (status) {
      case "VERIFIED":
      case "CLOSED":
        return "bg-emerald-500/15 text-emerald-600 border-emerald-500/30";
      case "RESOLVED":
      case "PENDING_VERIFICATION":
        return "bg-teal-500/15 text-teal-600 border-teal-500/30";
      case "IN_PROGRESS":
      case "ASSIGNED":
        return "bg-blue-500/15 text-blue-600 border-blue-500/30";
      case "ESCALATED":
        return "bg-purple-500/15 text-purple-600 border-purple-500/30";
      case "REOPENED":
        return "bg-orange-500/15 text-orange-600 border-orange-500/30";
      case "REJECTED":
        return "bg-rose-500/15 text-rose-600 border-rose-500/30";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="bg-card border border-border/70 rounded-lg p-4 space-y-4 shadow-xs">
      {/* Header controls & actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            Bihar Citizen Grievance Register
          </h3>
          <p className="text-xs text-muted-foreground">
            Centralized intake across BPGRA (Lok Shikayat), CM Janta Darbar, and 1076 Helpline ({total} total)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onExportCsv && (
            <button
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-border bg-card hover:bg-muted text-foreground transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          )}

          {onAddGrievance && (
            <button
              onClick={onAddGrievance}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Register Grievance
            </button>
          )}
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 bg-muted/40 p-2.5 rounded-lg border border-border/50">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:col-span-2">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search subject, grievance ID, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
          />
        </form>

        <select
          value={selectedCategory}
          onChange={(e) => handleFilterChange("category", e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Categories</option>
          <option value="CAT-ROADS">Roads & Connectivity</option>
          <option value="CAT-ELEC">Electricity & Power</option>
          <option value="CAT-WATER">Drinking Water & PHED</option>
          <option value="CAT-PDS">Public Distribution (PDS)</option>
          <option value="CAT-LAND">Land Records & Mutation</option>
          <option value="CAT-HEALTH">Health & PHC Services</option>
          <option value="CAT-EDU">Education & MDM</option>
          <option value="CAT-POL">Law & Order / Encroachment</option>
        </select>

        <select
          value={selectedDistrict}
          onChange={(e) => handleFilterChange("district", e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Districts</option>
          <option value="BR-PAT">Patna</option>
          <option value="BR-MUZ">Muzaffarpur</option>
          <option value="BR-PUR">Purnia</option>
          <option value="BR-BHA">Bhagalpur</option>
          <option value="BR-GAY">Gaya</option>
          <option value="BR-SAM">Samastipur</option>
          <option value="BR-BUX">Buxar</option>
          <option value="BR-BEG">Begusarai</option>
          <option value="BR-NAL">Nalanda</option>
        </select>

        <select
          value={selectedPriority}
          onChange={(e) => handleFilterChange("priority", e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Priorities</option>
          <option value="CRITICAL">Critical Priority</option>
          <option value="HIGH">High Priority</option>
          <option value="MEDIUM">Medium Priority</option>
          <option value="LOW">Low Priority</option>
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => handleFilterChange("status", e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Statuses</option>
          <option value="REGISTERED">Registered</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="PENDING_VERIFICATION">Awaiting Verification</option>
          <option value="VERIFIED">Verified Satisfactory</option>
          <option value="REOPENED">Reopened</option>
          <option value="ESCALATED">Escalated</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-border/70 rounded-md">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
            <tr>
              <th className="py-2.5 px-3">Grievance & Subject</th>
              <th className="py-2.5 px-3">Category & Dept</th>
              <th className="py-2.5 px-3">District & Block</th>
              <th className="py-2.5 px-3">Priority</th>
              <th className="py-2.5 px-3">Channel & Date</th>
              <th className="py-2.5 px-3">SLA Deadline</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={8} className="py-4 px-3 bg-muted/20" />
                </tr>
              ))
            ) : grievances.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-muted-foreground">
                  No citizen grievances found matching current filters.
                </td>
              </tr>
            ) : (
              grievances.map((grv) => (
                <tr
                  key={grv.grievance_id}
                  onClick={() => onSelectGrievance(grv)}
                  className="hover:bg-muted/40 cursor-pointer transition-colors group"
                >
                  <td className="py-3 px-3 max-w-[280px]">
                    <div className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {grv.subject}
                    </div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                      <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-muted">
                        {grv.grievance_id}
                      </span>
                      <span>•</span>
                      <span className="text-foreground/80 font-medium">{grv.citizen_name_masked}</span>
                      {grv.is_recurring && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-600 font-semibold">
                          Recurring
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-medium text-foreground">{grv.category_name}</div>
                    <div className="text-[11px] text-muted-foreground">{grv.department_name}</div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-medium text-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                      {grv.district_name}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {grv.block_name || grv.division}
                    </div>
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getPriorityBadge(
                        grv.priority
                      )}`}
                    >
                      {grv.priority}
                    </span>
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-medium text-foreground text-[11px]">
                      {grv.source_channel.replace(/_/g, " ")}
                    </div>
                    <div className="text-[10px] text-muted-foreground">{grv.registration_date}</div>
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className={`font-semibold text-[11px] ${grv.is_overdue ? "text-rose-600" : "text-foreground"}`}>
                      {grv.sla_deadline_date}
                    </div>
                    {grv.is_overdue ? (
                      <span className="text-[10px] text-rose-500 font-semibold flex items-center gap-0.5">
                        <AlertTriangle className="w-3 h-3" /> SLA Breached
                      </span>
                    ) : (
                      <span className="text-[10px] text-emerald-600">Within {grv.sla_deadline_days}d SLA</span>
                    )}
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="flex flex-col gap-1 items-start">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium border ${getStatusBadge(
                          grv.status
                        )}`}
                      >
                        {grv.status.replace(/_/g, " ")}
                      </span>
                      {grv.escalation_level > 0 && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-600 font-bold border border-purple-500/20">
                          Level {grv.escalation_level} Escalated
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectGrievance(grv);
                      }}
                      className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs"
                      title="View details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline text-[11px]">Details</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
        <div>
          Showing {Math.min(total, (page - 1) * pageSize + 1)} to{" "}
          {Math.min(total, page * pageSize)} of {total} grievances
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-1 rounded border border-border disabled:opacity-40 hover:bg-muted"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 font-medium text-foreground">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-1 rounded border border-border disabled:opacity-40 hover:bg-muted"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
