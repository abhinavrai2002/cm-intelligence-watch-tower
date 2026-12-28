import React from "react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { KpiMetric } from "@/types";

interface KPICardProps {
  metric: KpiMetric;
  icon?: React.ReactNode;
  className?: string;
}

export function KPICard({ metric, icon, className }: KPICardProps) {
  const isUp = metric.change_direction === "UP";
  const isDown = metric.change_direction === "DOWN";

  // For critical metrics (like delayed projects), down is positive, up is negative
  const isAlertCard = metric.status === "CRITICAL";

  return (
    <div
      className={cn(
        "bg-white rounded-lg border p-5 shadow-sm transition-all hover:shadow-md relative overflow-hidden flex flex-col justify-between",
        isAlertCard
          ? "border-amber-200/90 bg-gradient-to-b from-amber-50/20 to-white"
          : "border-slate-200/90",
        className
      )}
    >
      {/* Top row: Category tag & Icon */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500">
          {metric.category}
        </span>
        {icon && (
          <div className="text-slate-400 p-1.5 rounded bg-slate-50 border border-slate-100">
            {icon}
          </div>
        )}
      </div>

      {/* Metric Title */}
      <h4 className="text-sm font-medium text-slate-700 leading-snug line-clamp-1 mb-1">
        {metric.title}
      </h4>

      {/* Main Metric Value */}
      <div className="flex items-baseline gap-2 mb-2">
        <span className="text-2xl font-bold tracking-tight text-navy-900 font-sans">
          {metric.value}
        </span>
        {metric.unit && metric.unit !== "%" && metric.unit !== "Score" && (
          <span className="text-xs text-slate-500 font-normal">{metric.unit}</span>
        )}
      </div>

      {/* Bottom change trajectory */}
      <div className="flex items-center gap-1.5 text-xs pt-2 border-t border-slate-100 mt-auto">
        {isUp && (
          <span
            className={cn(
              "inline-flex items-center font-medium",
              isAlertCard ? "text-red-700" : "text-emerald-700"
            )}
          >
            <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
            {metric.change_percentage !== undefined ? `+${metric.change_percentage}%` : ""}
          </span>
        )}
        {isDown && (
          <span
            className={cn(
              "inline-flex items-center font-medium",
              isAlertCard ? "text-emerald-700" : "text-red-700"
            )}
          >
            <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
            {metric.change_percentage !== undefined ? `-${metric.change_percentage}%` : ""}
          </span>
        )}
        {!isUp && !isDown && (
          <span className="inline-flex items-center text-slate-500 font-medium">
            <Minus className="w-3.5 h-3.5 mr-0.5" />
            Steady
          </span>
        )}
        <span className="text-slate-400 text-[11px] truncate">
          {metric.change_period || "vs baseline"}
        </span>
      </div>
    </div>
  );
}
