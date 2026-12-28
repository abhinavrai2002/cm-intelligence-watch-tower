"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function V2DistrictGrowthPanels() {
  const topGrowing = [
    { name: "पटना", growth: "+12.4%", width: "95%" },
    { name: "गया", growth: "+11.8%", width: "90%" },
    { name: "नालंदा", growth: "+11.2%", width: "85%" },
    { name: "मुजफ्फरपुर", growth: "+10.6%", width: "80%" },
    { name: "भागलपुर", growth: "+10.1%", width: "75%" },
  ];

  const topDeclining = [
    { name: "अररिया", decline: "-6.8%", width: "85%" },
    { name: "किशनगंज", decline: "-6.1%", width: "78%" },
    { name: "सीवान", decline: "-5.9%", width: "74%" },
    { name: "रोहतास", decline: "-5.4%", width: "68%" },
    { name: "जमुई", decline: "-5.2%", width: "65%" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 h-full">
      {/* 1. Top 5 Growing Districts (Green Header) */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between h-full">
        <div className="bg-[#15803D] text-white px-2 py-1 flex items-center justify-between">
          <h3 className="text-[10px] sm:text-[10.5px] font-bold tracking-tight whitespace-nowrap">
            शीर्ष 5 वृद्धि जिले (Growing)
          </h3>
          <Link
            href="/districts"
            className="text-[8.5px] text-emerald-200 hover:text-white flex items-center gap-0.5 shrink-0"
          >
            <span>सभी 38</span>
            <ChevronRight className="w-2.5 h-2.5" />
          </Link>
        </div>

        <div className="grid grid-cols-12 text-[8.5px] font-bold text-slate-500 bg-slate-50 border-b border-slate-200 px-1.5 py-0.5">
          <span className="col-span-5">जिला (District)</span>
          <span className="col-span-7 text-right">वृद्धि दर (Growth)</span>
        </div>

        <div className="p-1 space-y-1.5 flex-1 flex flex-col justify-around">
          {topGrowing.map((d, idx) => (
            <div key={idx} className="grid grid-cols-12 items-center gap-1 text-xs">
              <span className="col-span-5 text-[9.5px] font-bold text-slate-800 truncate">
                {d.name}
              </span>
              <div className="col-span-7 flex items-center gap-1 justify-end">
                <div className="flex-1 h-2 bg-slate-100 rounded-xs overflow-hidden border border-slate-200 max-w-[60px]">
                  <div
                    className="h-full bg-[#16A34A] rounded-xs"
                    style={{ width: d.width }}
                  />
                </div>
                <span className="text-[9.5px] font-mono font-bold text-[#15803D] w-11 text-right shrink-0">
                  {d.growth}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Top 5 Declining Districts (Red Header) */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between h-full">
        <div className="bg-[#B91C1C] text-white px-2 py-1 flex items-center justify-between">
          <h3 className="text-[10px] sm:text-[10.5px] font-bold tracking-tight whitespace-nowrap">
            शीर्ष 5 गिरावट जिले (Declining)
          </h3>
          <Link
            href="/districts"
            className="text-[8.5px] text-rose-200 hover:text-white flex items-center gap-0.5 shrink-0"
          >
            <span>सभी 38</span>
            <ChevronRight className="w-2.5 h-2.5" />
          </Link>
        </div>

        <div className="grid grid-cols-12 text-[8.5px] font-bold text-slate-500 bg-slate-50 border-b border-slate-200 px-1.5 py-0.5">
          <span className="col-span-5">जिला (District)</span>
          <span className="col-span-7 text-right">गिरावट दर (Decline)</span>
        </div>

        <div className="p-1 space-y-1.5 flex-1 flex flex-col justify-around">
          {topDeclining.map((d, idx) => (
            <div key={idx} className="grid grid-cols-12 items-center gap-1 text-xs">
              <span className="col-span-5 text-[9.5px] font-bold text-slate-800 truncate">
                {d.name}
              </span>
              <div className="col-span-7 flex items-center gap-1 justify-end">
                <div className="flex-1 h-2 bg-slate-100 rounded-xs overflow-hidden border border-slate-200 max-w-[60px]">
                  <div
                    className="h-full bg-[#DC2626] rounded-xs"
                    style={{ width: d.width }}
                  />
                </div>
                <span className="text-[9.5px] font-mono font-bold text-[#B91C1C] w-11 text-right shrink-0">
                  {d.decline}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
