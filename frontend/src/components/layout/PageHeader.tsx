import React from "react";
import { Breadcrumbs, BreadcrumbItem } from "./Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs: BreadcrumbItem[];
  statusLabel?: string;
  action?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  statusLabel = "Phase 1 Foundation",
  action,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("space-y-2 pb-6 border-b border-slate-200", className)}>
      <Breadcrumbs items={breadcrumbs} className="mb-2" />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-navy-950 font-sans">
              {title}
            </h1>
            {statusLabel && (
              <Badge variant="outline" className="text-[11px] font-mono border-slate-300">
                {statusLabel}
              </Badge>
            )}
          </div>
          {description && (
            <p className="text-xs md:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
      </div>
    </div>
  );
}
