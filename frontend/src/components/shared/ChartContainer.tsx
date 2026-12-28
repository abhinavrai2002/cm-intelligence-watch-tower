import React from "react";
import { cn } from "@/lib/utils";

interface ChartContainerProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  height?: number | string;
  className?: string;
}

export function ChartContainer({
  title,
  subtitle,
  action,
  children,
  height = 280,
  className,
}: ChartContainerProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-lg border border-slate-200/90 p-5 shadow-sm flex flex-col",
        className
      )}
    >
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
        <div>
          <h4 className="font-semibold text-slate-800 text-sm">{title}</h4>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div style={{ height, width: "100%" }} className="relative">
        {children}
      </div>
    </div>
  );
}
