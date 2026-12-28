import React from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowDownRight, Minus, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ExecutiveKpiCard } from "@/types";

interface DashboardKpiCardProps {
  kpi: ExecutiveKpiCard;
  className?: string;
}

export function DashboardKpiCard({ kpi, className }: DashboardKpiCardProps) {
  const isUp = kpi.change_direction === "UP";
  const isDown = kpi.change_direction === "DOWN";
  const isCritical = kpi.status_indicator === "CRITICAL";
  const isPositive = kpi.status_indicator === "POSITIVE";
  const isWarning = kpi.status_indicator === "WARNING";

  return (
    <Link
      href={kpi.target_module_route}
      className={cn(
        "group bg-white rounded-lg border p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden select-none cursor-pointer",
        isCritical
          ? "border-red-200/90 bg-gradient-to-b from-red-50/20 to-white hover:border-red-400"
          : isWarning
          ? "border-amber-200/90 bg-gradient-to-b from-amber-50/20 to-white hover:border-amber-400"
          : isPositive
          ? "border-slate-200/90 hover:border-emerald-400"
          : "border-slate-200/90 hover:border-navy-400",
        className
      )}
    >
      {/* Top category row & Target Route hint */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 truncate">
          {kpi.category}
        </span>
        <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-navy-900 group-hover:translate-x-0.5 transition-all shrink-0" />
      </div>

      {/* Metric Label */}
      <h4 className="text-xs font-semibold text-slate-700 leading-snug line-clamp-1 mb-1">
        {kpi.title}
      </h4>

      {/* Main Metric Value */}
      <div className="flex items-baseline gap-1.5 my-1">
        <span
          className={cn(
            "text-2xl font-extrabold tracking-tight font-sans",
            isCritical
              ? "text-red-700"
              : isPositive
              ? "text-navy-950"
              : "text-navy-900"
          )}
        >
          {kpi.formatted_value}
        </span>
        {kpi.unit && (
          <span className="text-[11px] text-slate-500 font-normal truncate">
            {kpi.unit}
          </span>
        )}
      </div>

      {/* Bottom change trajectory */}
      <div className="flex items-center gap-1.5 text-[11px] pt-2 border-t border-slate-100 mt-2">
        {isUp && (
          <span
            className={cn(
              "inline-flex items-center font-semibold",
              isCritical ? "text-red-600" : "text-emerald-700"
            )}
          >
            <ArrowUpRight className="w-3 h-3 mr-0.5 shrink-0" />
          </span>
        )}
        {isDown && (
          <span
            className={cn(
              "inline-flex items-center font-semibold",
              isCritical ? "text-emerald-700" : "text-red-600"
            )}
          >
            <ArrowDownRight className="w-3 h-3 mr-0.5 shrink-0" />
          </span>
        )}
        {!isUp && !isDown && (
          <span className="inline-flex items-center text-slate-400 font-medium">
            <Minus className="w-3 h-3 mr-0.5 shrink-0" />
          </span>
        )}
        <span className="text-slate-500 truncate">
          {kpi.change_vs_previous || "Stable"}
        </span>
      </div>
    </Link>
  );
}
