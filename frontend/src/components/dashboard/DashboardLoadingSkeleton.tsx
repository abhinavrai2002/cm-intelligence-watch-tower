import React from "react";

export const DashboardLoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-2">
          <div className="h-4 w-40 bg-slate-200 rounded" />
          <div className="h-7 w-80 bg-slate-300 rounded" />
          <div className="h-3.5 w-64 bg-slate-200 rounded" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 bg-slate-200 rounded-lg" />
          <div className="h-9 w-32 bg-slate-200 rounded-lg" />
        </div>
      </div>

      {/* 8 KPI Cards Skeleton Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="p-4 bg-white rounded-xl border border-slate-200 space-y-3"
          >
            <div className="flex justify-between items-start">
              <div className="h-3 w-28 bg-slate-200 rounded" />
              <div className="h-4 w-12 bg-slate-100 rounded" />
            </div>
            <div className="h-8 w-20 bg-slate-300 rounded" />
            <div className="h-3 w-36 bg-slate-100 rounded" />
          </div>
        ))}
      </div>

      {/* Map Skeleton */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="h-5 w-60 bg-slate-200 rounded mb-4" />
        <div className="h-96 w-full bg-slate-100 rounded-xl" />
      </div>

      {/* 2-Column Sections Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="h-5 w-52 bg-slate-200 rounded" />
          <div className="h-64 bg-slate-100 rounded-lg" />
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="h-5 w-52 bg-slate-200 rounded" />
          <div className="h-64 bg-slate-100 rounded-lg" />
        </div>
      </div>
    </div>
  );
};
