import React from "react";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({
  message = "Loading Watchtower intelligence feeds...",
  className,
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-4 text-center space-y-4",
        className
      )}
    >
      <div className="relative w-10 h-10">
        <div className="w-10 h-10 rounded-full border-2 border-slate-200 border-t-navy-900 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-saffron-500" />
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-700">{message}</p>
        <p className="text-xs text-slate-400 mt-1">
          Synchronizing with state analytics repository
        </p>
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm animate-pulse space-y-3">
      <div className="h-3 bg-slate-200 rounded w-1/3" />
      <div className="h-6 bg-slate-200 rounded w-2/3" />
      <div className="h-2 bg-slate-100 rounded w-full" />
    </div>
  );
}
