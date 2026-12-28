"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  HeartPulse,
  Factory,
  Palmtree,
  Laptop,
  ChevronRight,
} from "lucide-react";

export function RankingMovementPanel() {
  const rankingRows = [
    {
      sector: "शिक्षा",
      icon: GraduationCap,
      iconColor: "text-blue-600",
      prevRank: 29,
      currRank: 24,
      change: "+5",
      isPositive: true,
    },
    {
      sector: "स्वास्थ्य",
      icon: HeartPulse,
      iconColor: "text-rose-600",
      prevRank: 27,
      currRank: 25,
      change: "+2",
      isPositive: true,
    },
    {
      sector: "उद्योग",
      icon: Factory,
      iconColor: "text-orange-600",
      prevRank: 26,
      currRank: 23,
      change: "+3",
      isPositive: true,
    },
    {
      sector: "पर्यटन",
      icon: Palmtree,
      iconColor: "text-orange-500",
      prevRank: 32,
      currRank: 34,
      change: "-2",
      isPositive: false,
    },
    {
      sector: "डिजिटल शासन",
      icon: Laptop,
      iconColor: "text-indigo-600",
      prevRank: 24,
      currRank: 18,
      change: "+6",
      isPositive: true,
    },
  ];

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs flex flex-col justify-between">
      {/* Header bar */}
      <div className="bg-[#0F2648] text-white px-2 py-1 flex items-center justify-between">
        <h3 className="text-[11px] font-bold tracking-wide">
          बिहार की राष्ट्रीय रैंकिंग में बदलाव (Key Sector Ranking Movement)
        </h3>
        <Link
          href="/national-ranking"
          className="text-[9px] text-orange-300 hover:text-white flex items-center gap-0.5"
        >
          <span>विस्तार</span>
          <ChevronRight className="w-2.5 h-2.5" />
        </Link>
      </div>

      {/* Table */}
      <div className="p-1 flex-1 flex flex-col justify-around">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-[9px] font-bold text-slate-600 bg-slate-50">
              <th className="py-1 px-1.5">क्षेत्र (Sector)</th>
              <th className="py-1 px-1 text-center">पिछला रैंक</th>
              <th className="py-1 px-1 text-center">वर्तमान रैंक</th>
              <th className="py-1 px-1 text-center">बदलाव</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {rankingRows.map((row, idx) => {
              const Icon = row.icon;
              return (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-1 px-1.5 flex items-center gap-1.5">
                    <Icon className={`w-3.5 h-3.5 ${row.iconColor} shrink-0`} />
                    <span className="text-[10px] font-bold text-slate-800 truncate">
                      {row.sector}
                    </span>
                  </td>
                  <td className="py-1 px-1 text-center font-mono text-[10px] text-slate-700">
                    {row.prevRank}
                  </td>
                  <td className="py-1 px-1 text-center font-mono text-[10px] font-bold text-slate-900">
                    {row.currRank}
                  </td>
                  <td className="py-1 px-1 text-center">
                    <span
                      className={`inline-flex items-center justify-center font-bold font-mono text-[10px] ${
                        row.isPositive
                          ? "text-emerald-700"
                          : "text-rose-700"
                      }`}
                    >
                      {row.isPositive ? `↑ ${row.change.replace("+", "")}` : `↓ ${row.change.replace("-", "")}`}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
