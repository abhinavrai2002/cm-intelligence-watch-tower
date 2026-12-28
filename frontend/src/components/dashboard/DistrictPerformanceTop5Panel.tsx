"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function DistrictPerformanceTop5Panel() {
  const topDistricts = [
    { rank: 1, name: "पटना", score: 86, width: "86%" },
    { rank: 2, name: "गया", score: 82, width: "82%" },
    { rank: 3, name: "मुजफ्फरपुर", score: 78, width: "78%" },
    { rank: 4, name: "नालंदा", score: 75, width: "75%" },
    { rank: 5, name: "पूर्णिया", score: 72, width: "72%" },
  ];

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs flex flex-col justify-between">
      {/* Header */}
      <div className="bg-[#0F2648] text-white px-2 py-1 flex items-center justify-between">
        <h3 className="text-[10px] font-bold tracking-wide truncate">
          जिला प्रदर्शन (Top 5 Districts)
        </h3>
        <Link
          href="/districts"
          className="text-[8.5px] text-orange-300 hover:text-white flex items-center gap-0.5 shrink-0"
        >
          <span>सभी 38</span>
          <ChevronRight className="w-2.5 h-2.5" />
        </Link>
      </div>

      {/* Rows */}
      <div className="p-1 space-y-1.5 flex-1 flex flex-col justify-around">
        {topDistricts.map((d) => (
          <div key={d.rank} className="flex items-center gap-1 text-xs">
            <span className="font-bold text-[9.5px] text-slate-800 w-3 text-center shrink-0">
              {d.rank}
            </span>
            <span className="text-[9.5px] font-bold text-slate-800 w-14 truncate shrink-0">
              {d.name}
            </span>
            <div className="flex-1 h-2 bg-slate-100 rounded-xs overflow-hidden border border-slate-200 min-w-[30px]">
              <div
                className="h-full bg-[#2E7D32] rounded-xs"
                style={{ width: d.width }}
              />
            </div>
            <span className="text-[9.5px] font-mono font-bold text-slate-800 w-5 text-right shrink-0">
              {d.score}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
