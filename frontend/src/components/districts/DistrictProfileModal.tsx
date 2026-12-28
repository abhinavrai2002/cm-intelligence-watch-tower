"use client";

import React, { useState } from "react";
import { DistrictProfileResponse, DistrictOverviewItem } from "@/types/districtIntelligence";
import {
  X,
  MapPin,
  Building,
  Trophy,
  HardHat,
  MessageSquareWarning,
  AlertTriangle,
  Clock,
  CheckCircle2,
  TrendingUp,
  FileText,
  Calendar,
  Layers,
  IndianRupee,
  Activity,
  Megaphone,
} from "lucide-react";

interface DistrictProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: DistrictProfileResponse | null;
  isLoading?: boolean;
}

export const DistrictProfileModal: React.FC<DistrictProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  isLoading,
}) => {
  const [activeTab, setActiveTab] = useState<
    "overview" | "indicators" | "projects" | "announcements" | "departments" | "grievances" | "alerts"
  >("overview");

  if (!isOpen || !profile) return null;

  const d = profile.district;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-900 text-white flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold text-saffron bg-slate-800 px-2 py-0.5 rounded">
                {d.code}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-900/80 text-blue-200 border border-blue-700/50">
                {d.division} Division
              </span>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  d.performance_status === "EXCELLENT"
                    ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                    : d.performance_status === "NORMAL"
                    ? "bg-blue-950 text-blue-300 border border-blue-800"
                    : "bg-amber-950 text-amber-300 border border-amber-800"
                }`}
              >
                {d.performance_status}
              </span>
              <span className="text-[10px] font-semibold text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                DEMO DATA
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <span>{d.name} District Intelligence Profile</span>
              <span className="text-sm font-bold text-saffron font-mono">
                #{d.composite_rank} in Bihar
              </span>
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2">
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Headquarters: <b>{d.headquarters}</b></span>
              </div>
              <span>•</span>
              <div>Area: {d.area_sq_km ? `${d.area_sq_km.toLocaleString()} sq km` : "N/A"}</div>
              <span>•</span>
              <div>Population: {d.population_approx ? `${(d.population_approx / 100000).toFixed(1)} Lakh` : "N/A"}</div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 sm:px-6 overflow-x-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab("overview")}
            className={`py-3 px-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "overview"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            Executive Summary
          </button>
          <button
            onClick={() => setActiveTab("indicators")}
            className={`py-3 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === "indicators"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Indicators</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 text-slate-700">
              {profile.indicators.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("projects")}
            className={`py-3 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === "projects"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Public Works</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 text-slate-700">
              {profile.projects.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("announcements")}
            className={`py-3 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === "announcements"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Megaphone className="w-3.5 h-3.5 text-saffron" />
            <span>CM Commitments</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-saffron/20 text-slate-900 font-bold">
              {profile.announcements.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("departments")}
            className={`py-3 px-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "departments"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            Departments
          </button>
          <button
            onClick={() => setActiveTab("grievances")}
            className={`py-3 px-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "grievances"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            Grievances & Finance
          </button>
          <button
            onClick={() => setActiveTab("alerts")}
            className={`py-3 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === "alerts"
                ? "border-navy text-navy"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Alerts & Activity</span>
            {profile.alerts.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-100 text-rose-800 font-bold">
                {profile.alerts.length}
              </span>
            )}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          {/* Tab 1: Overview */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Composite Rank</div>
                  <div className="text-2xl font-black text-slate-900 mt-1">#{d.composite_rank}</div>
                  <div className="text-[10px] text-slate-500">Out of 38 Districts</div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">KPI Score</div>
                  <div className="text-2xl font-black text-navy mt-1">{d.composite_kpi_score}</div>
                  <div className="text-[10px] text-slate-500">Composite Index</div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Development Velocity</div>
                  <div className="text-2xl font-black text-emerald-700 mt-1">{d.development_progress_pct}%</div>
                  <div className="text-[10px] text-slate-500">Across All Schemes</div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Active Works</div>
                  <div className="text-2xl font-black text-slate-900 mt-1">{d.active_projects_count}</div>
                  <div className="text-[10px] text-slate-500">Infrastructure Sites</div>
                </div>
              </div>

              {/* Administrative Overview */}
              <div className="p-4 bg-white rounded-xl border border-slate-200">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-3">
                  District Administrative Governance Overview
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Division Jurisdiction:</span>
                    <span className="font-semibold text-slate-800">{d.division} Administrative Division</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">District Magistrate / Collector HQ:</span>
                    <span className="font-semibold text-slate-800">Collectorate, {d.headquarters}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Grievances Resolution SLA Rate:</span>
                    <span className="font-semibold text-emerald-700">{d.grievances_resolution_rate}% Cleared on Time</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">District Plan Budget Spend Rate:</span>
                    <span className="font-semibold text-blue-700">{d.budget_spend_rate}% Financial Utilization</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Development Indicators */}
          {activeTab === "indicators" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Multi-sector development telemetry benchmarked against state policy targets.
              </p>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                {profile.indicators.map((ind) => (
                  <div key={ind.indicator_id} className="p-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{ind.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Category: {ind.category} • Source: {ind.data_source} ({ind.reporting_period})
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-black text-slate-900">
                        {ind.value} {ind.unit}
                      </div>
                      <div className="text-[10px] text-emerald-700 font-semibold">
                        {ind.trend} (Benchmark: {ind.benchmark || "N/A"} {ind.unit})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Public Works Projects */}
          {activeTab === "projects" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Active and completed public works projects currently executing in {d.name}.
              </p>
              {profile.projects.length === 0 ? (
                <div className="py-8 text-center text-slate-400">No projects mapped.</div>
              ) : (
                profile.projects.map((p) => (
                  <div key={p.project_id} className="p-3.5 bg-white rounded-xl border border-slate-200">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-slate-400">{p.project_id}</span>
                          <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                            {p.project_category}
                          </span>
                        </div>
                        <h5 className="font-bold text-slate-900 text-xs mt-1">{p.title}</h5>
                        {p.description && <p className="text-slate-600 text-[11px] mt-0.5">{p.description}</p>}
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                        p.status === "COMPLETED" ? "bg-emerald-100 text-emerald-800" : p.status === "DELAYED" ? "bg-rose-100 text-rose-800" : "bg-blue-100 text-blue-800"
                      }`}>
                        {p.status}
                      </span>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-2">
                      <div>
                        Budget: <b>₹{p.sanctioned_budget_cr} Cr</b> • Spent: <b>₹{p.expenditure_cr} Cr</b>
                      </div>
                      <div>Target: <b>{p.target_completion_date}</b></div>
                      <div className="font-bold text-slate-900">Progress: {p.progress_pct}%</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 4: Phase 4 CM Announcements */}
          {activeTab === "announcements" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Directives, promises, and Cabinet commitments made by the Chief Minister for {d.name} (Integrated from Phase 4).
              </p>
              {profile.announcements.length === 0 ? (
                <div className="py-8 text-center text-slate-400">
                  No district-specific commitments logged.
                </div>
              ) : (
                profile.announcements.map((a: any) => (
                  <div key={a.announcement_id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-saffron bg-slate-900 px-1.5 py-0.5 rounded">
                            {a.announcement_id}
                          </span>
                          <span className="text-[10px] font-bold bg-white text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
                            {a.category}
                          </span>
                        </div>
                        <h5 className="font-bold text-slate-900 text-xs mt-1">{a.title}</h5>
                      </div>
                      <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded shrink-0">
                        {a.status}
                      </span>
                    </div>
                    <div className="mt-2 text-[11px] text-slate-600 flex justify-between items-center border-t border-slate-200/80 pt-1.5">
                      <span>Department: {a.department}</span>
                      <span>Progress: <b>{a.progress_pct}%</b></span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 5: Department Performance */}
          {activeTab === "departments" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Departmental task execution velocity and active works inside {d.name}.
              </p>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                {profile.department_performance.map((dept, i) => (
                  <div key={i} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{dept.department_name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Code: {dept.department_code}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-slate-900">{dept.progress_pct}%</div>
                      <div className="text-[10px] text-slate-500">{dept.active_projects} Active Works</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 6: Grievances & Financials */}
          {activeTab === "grievances" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="font-bold text-xs text-slate-900 mb-2">Public Grievances Telemetry</div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Logged:</span>
                      <span className="font-bold">{profile.grievance_overview.total_grievances}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Pending Resolution:</span>
                      <span className="font-bold text-amber-700">{profile.grievance_overview.pending_grievances}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">SLA Clearance Rate:</span>
                      <span className="font-bold text-emerald-700">{profile.grievance_overview.resolution_rate_pct}%</span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="font-bold text-xs text-slate-900 mb-2">District Plan Financial Overview</div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Sanctioned Outlay:</span>
                      <span className="font-bold">₹{profile.financial_overview.sanctioned_budget_cr} Cr</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Expenditure to Date:</span>
                      <span className="font-bold text-blue-700">₹{profile.financial_overview.expenditure_cr} Cr</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Spend Rate:</span>
                      <span className="font-bold text-emerald-700">{profile.financial_overview.utilization_rate_pct}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 7: Alerts & Activity Feed */}
          {activeTab === "alerts" && (
            <div className="space-y-4">
              <div>
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-2">Active Alerts</h5>
                {profile.alerts.length === 0 ? (
                  <div className="p-3 bg-emerald-50 rounded-xl text-emerald-800 text-xs">No active alerts.</div>
                ) : (
                  profile.alerts.map((al) => (
                    <div key={al.alert_id} className="p-3 bg-rose-50/60 rounded-xl border border-rose-200 mb-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-rose-900 text-xs">{al.title}</span>
                        <span className="text-[10px] font-mono text-slate-500">{al.detected_date}</span>
                      </div>
                      <p className="text-xs text-slate-700 mt-1">{al.description}</p>
                      <div className="mt-2 text-[10px] text-slate-600 bg-white/80 p-1.5 rounded">
                        <span className="font-bold">Action:</span> {al.recommended_action}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div>
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-2">Recent Activity Stream</h5>
                <div className="space-y-2">
                  {profile.activity_feed.map((act) => (
                    <div key={act.activity_id} className="p-2.5 bg-white rounded-lg border border-slate-200 text-xs flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-slate-900">{act.title}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{act.actor}</div>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">{act.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Bihar Governance Intelligence Watchtower • District #{d.composite_rank}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-xs"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
};
