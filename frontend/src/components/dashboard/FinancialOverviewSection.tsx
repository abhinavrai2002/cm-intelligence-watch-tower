"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FinancialOverviewResponse,
  FlagshipProjectFinancial,
} from "@/types/dashboard";
import { DashboardSectionHeader } from "./DashboardSectionHeader";
import {
  Wallet,
  TrendingUp,
  Landmark,
  PieChart as PieIcon,
  ShieldCheck,
  Building,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface FinancialOverviewSectionProps {
  data: FinancialOverviewResponse;
}

const PROJECT_STATUS_CONFIG: Record<
  string,
  { label: string; badgeClass: string; bgClass: string }
> = {
  ON_TRACK: {
    label: "On Track",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    bgClass: "bg-emerald-600",
  },
  DELAYED: {
    label: "Delayed",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    bgClass: "bg-amber-500",
  },
  CRITICAL: {
    label: "Critical Concern",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    bgClass: "bg-rose-600",
  },
};

export const FinancialOverviewSection: React.FC<
  FinancialOverviewSectionProps
> = ({ data }) => {
  const [selectedProject, setSelectedProject] =
    useState<FlagshipProjectFinancial | null>(null);

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6 mb-6">
      <DashboardSectionHeader
        title="State Financial & Budget Execution Intelligence"
        subtitle="Consolidated state expenditure tracking, capital outlay acceleration, and flagship infrastructure financial burn rates"
        badge="CFMS 2.0 / Finance"
        badgeVariant="saffron"
        actionLabel="Financial Intelligence"
        actionHref="/financial"
      />

      {/* Top Fiscal KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-slate-900 text-white rounded-xl">
          <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold flex items-center justify-between">
            <span>State Budget Allocation</span>
            <Wallet className="w-4 h-4 text-saffron" />
          </div>
          <div className="text-2xl font-extrabold text-white mt-2">
            ₹{data.total_budget_allocated_cr.toLocaleString("en-IN")} Cr
          </div>
          <div className="text-xs text-slate-300 mt-1">
            FY 2026-27 Approved Outlay
          </div>
        </div>

        <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl">
          <div className="text-xs uppercase tracking-wider text-blue-900 font-semibold flex items-center justify-between">
            <span>Expenditure to Date</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-blue-900 mt-2">
            ₹{data.total_expenditure_cr.toLocaleString("en-IN")} Cr
          </div>
          <div className="flex items-center justify-between text-xs text-blue-700 mt-1">
            <span>Utilization Rate:</span>
            <span className="font-bold text-blue-900">
              {data.utilization_percentage}%
            </span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-1.5 mt-2">
            <div
              className="bg-blue-600 h-1.5 rounded-full"
              style={{ width: `${data.utilization_percentage}%` }}
            />
          </div>
        </div>

        <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl">
          <div className="text-xs uppercase tracking-wider text-emerald-900 font-semibold flex items-center justify-between">
            <span>Capital Outlay</span>
            <Landmark className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-900 mt-2">
            ₹{data.capital_outlay_cr.toLocaleString("en-IN")} Cr
          </div>
          <div className="text-xs text-emerald-700 mt-1">
            {data.capital_outlay_pct}% of total outlay (Asset creation)
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="text-xs uppercase tracking-wider text-slate-700 font-semibold flex items-center justify-between">
            <span>Fiscal Deficit (% GSDP)</span>
            <ShieldCheck className="w-4 h-4 text-slate-500" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold text-slate-900">
              {data.fiscal_deficit_pct_gsdp}%
            </span>
            <span className="text-xs text-emerald-700 font-semibold">
              (FRBM Limit: {data.frbm_target_pct}%)
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Compliant with FRBM Act statutory limit
          </div>
        </div>
      </div>

      {/* Main Grid: Department Budget Chart + Flagship Infrastructure Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Department Budget Comparison Recharts Bar Chart */}
        <div className="lg:col-span-6 bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Top Departmental Budget vs Actual Spend
              </h4>
              <span className="text-[10px] text-slate-400 font-mono">
                Figures in ₹ Crores
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Allocated vs realized expenditure across major administrative secretariats
            </p>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.department_comparisons || []}
                  margin={{ top: 10, right: 10, left: 0, bottom: 25 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="department_code"
                    tick={{ fontSize: 11, fill: "#475569" }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    tickFormatter={(val) => `₹${val / 1000}k`}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      color: "#f8fafc",
                      borderRadius: "6px",
                      fontSize: "12px",
                      border: "none",
                    }}
                    formatter={(val: number, name: string) => [
                      `₹${val.toLocaleString("en-IN")} Cr`,
                      name,
                    ]}
                  />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    iconSize={8}
                    wrapperStyle={{ fontSize: "11px", paddingBottom: "6px" }}
                  />
                  <Bar
                    dataKey="budget_allocated_cr"
                    name="Allocated Budget"
                    fill="#94a3b8"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="expenditure_cr"
                    name="Actual Spend"
                    fill="#1e3a8a"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span>Direct feed from Comprehensive Financial Management System</span>
            <span className="font-mono text-[10px] text-slate-400">
              [CFMS 2.0 DEMO INTEGRATION]
            </span>
          </div>
        </div>

        {/* Right: Flagship Infrastructure Projects Progress Table */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Flagship State Infrastructure Projects
            </h4>
            <span className="text-[11px] text-slate-500">
              Physical vs Financial Burn
            </span>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden flex-1 bg-white">
            <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200 font-semibold z-10">
                  <tr>
                    <th className="py-2 px-3">Project & Dept</th>
                    <th className="py-2 px-3">Sanctioned</th>
                    <th className="py-2 px-3">Financial Burn</th>
                    <th className="py-2 px-3">Physical Progress</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {(data.flagship_projects || []).map((proj) => {
                    const statusInfo =
                      PROJECT_STATUS_CONFIG[proj.status] ||
                      PROJECT_STATUS_CONFIG.ON_TRACK;

                    return (
                      <tr
                        key={proj.project_code}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-2.5 px-3 max-w-[160px]">
                          <div className="font-semibold text-slate-900 truncate">
                            {proj.project_name}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {proj.department} • {proj.project_code}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-medium text-slate-800">
                          ₹{proj.sanctioned_cost_cr.toLocaleString("en-IN")} Cr
                        </td>
                        <td className="py-2.5 px-3 w-28">
                          <div className="flex justify-between text-[10px] mb-0.5">
                            <span className="font-semibold text-slate-800">
                              {proj.financial_burn_rate_pct}%
                            </span>
                            <span className="text-slate-400 font-mono">
                              ₹{proj.expenditure_to_date_cr} Cr
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full bg-navy"
                              style={{
                                width: `${proj.financial_burn_rate_pct}%`,
                              }}
                            />
                          </div>
                        </td>
                        <td className="py-2.5 px-3 w-28">
                          <div className="flex justify-between text-[10px] mb-0.5">
                            <span className="font-semibold text-slate-800">
                              {proj.physical_progress_pct}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full ${statusInfo.bgClass}`}
                              style={{
                                width: `${proj.physical_progress_pct}%`,
                              }}
                            />
                          </div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border ${statusInfo.badgeClass}`}
                          >
                            {statusInfo.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">
                Audited against state treasury clearing accounts
              </span>
              <Link
                href="/financial"
                className="text-navy hover:text-navy-light font-semibold inline-flex items-center gap-1"
              >
                Comprehensive Fiscal Ledger
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
