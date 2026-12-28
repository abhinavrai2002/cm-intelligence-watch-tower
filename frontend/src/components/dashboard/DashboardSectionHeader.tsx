import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardSectionHeaderProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  badgeVariant?: "saffron" | "navy" | "default" | "critical";
  action?: React.ReactNode;
  actionLabel?: string;
  actionHref?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function DashboardSectionHeader({
  title,
  subtitle,
  badge,
  badgeVariant = "default",
  action,
  actionLabel,
  actionHref,
  icon,
  className,
}: DashboardSectionHeaderProps) {
  const getBadgeStyle = () => {
    switch (badgeVariant) {
      case "saffron":
        return "bg-amber-50 text-amber-800 border-amber-300";
      case "navy":
        return "bg-slate-100 text-navy border-slate-300";
      case "critical":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200/90",
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        {icon && (
          <div className="p-1.5 rounded bg-slate-100 text-navy shrink-0 mt-0.5">
            {icon}
          </div>
        )}
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-base tracking-tight font-sans">
              {title}
            </h3>
            {badge && typeof badge === "string" ? (
              <span
                className={cn(
                  "inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded border uppercase tracking-wider",
                  getBadgeStyle()
                )}
              >
                {badge}
              </span>
            ) : (
              badge
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {action}
        {!action && actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-navy-light transition-colors"
          >
            {actionLabel}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
