"use client";

import React from "react";
import Link from "next/link";
import { Landmark, AlertCircle, BarChart2, TrendingUp, ChevronRight } from "lucide-react";

export function V2FiscalStatusPanel() {
  const items = [
    { label: "कुल बजट (FY 2026-27)", value: "₹2,76,465 Cr", icon: Landmark, color: "text-amber-600" },
    { label: "कुल व्यय (YTD)", value: "₹2,34,890 Cr (84.9%)", icon: BarChart2, color: "text-blue-600" },
    { label: "कुल राजस्व प्राप्ति (YTD)", value: "₹2,12,845 Cr", icon: TrendingUp, color: "text-emerald-600" },
    { label: "राजकोषीय घाटा", value: "2.8% of GSDP", icon: AlertCircle, color: "text-rose-600" },
    { label: "राजस्व घाटा / GSDP", value: "38.4%", icon: AlertCircle, color: "text-amber-600" },
    { label: "राजस्व से GSDP अनुपात", value: "26.9%", icon: BarChart2, color: "text-indigo-600" },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between h-full">
      {/* Orange Header */}
      <div className="bg-gradient-to-r from-[#D94E1B] to-[#BE3B08] text-white px-2.5 py-1 flex items-center justify-between">
        <h3 className="text-[10.5px] sm:text-[11px] font-bold tracking-tight whitespace-nowrap">
          वित्तीय एवं राजकोषीय स्थिति
        </h3>
        <Link
          href="/financial-intelligence"
          className="text-[9px] text-orange-200 hover:text-white flex items-center gap-0.5"
        >
          <span>विवरण</span>
          <ChevronRight className="w-2.5 h-2.5" />
        </Link>
      </div>

      {/* 6 Metric Rows */}
      <div className="p-1.5 space-y-1.5 flex-1 flex flex-col justify-around">
        {items.map((m, idx) => {
          const Icon = m.icon;
          return (
            <div key={idx} className="flex items-center justify-between text-xs leading-none">
              <div className="flex items-center gap-1.5 min-w-0">
                <Icon className={`w-3.5 h-3.5 ${m.color} shrink-0`} />
                <span className="text-[9.5px] font-bold text-slate-700 truncate">
                  {m.label}
                </span>
              </div>
              <span className="text-[10px] font-black font-mono text-slate-900 shrink-0 ml-1">
                {m.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
