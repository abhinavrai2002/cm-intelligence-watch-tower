"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  HeartPulse,
  Building,
  Factory,
  Palmtree,
  Cpu,
  ChevronRight,
} from "lucide-react";

export function DepartmentPerformanceMiniPanel() {
  const departments = [
    {
      id: "edu",
      name: "शिक्षा (Education)",
      score: 82,
      color: "bg-[#2E7D32]",
      icon: GraduationCap,
      iconColor: "text-blue-600",
    },
    {
      id: "health",
      name: "स्वास्थ्य (Health)",
      score: 74,
      color: "bg-[#2E7D32]",
      icon: HeartPulse,
      iconColor: "text-rose-600",
    },
    {
      id: "infra",
      name: "अवसंरचना (Infra)",
      score: 85,
      color: "bg-[#2E7D32]",
      icon: Building,
      iconColor: "text-rose-700",
    },
    {
      id: "ind",
      name: "उद्योग (Industries)",
      score: 68,
      color: "bg-[#2E7D32]",
      icon: Factory,
      iconColor: "text-orange-600",
    },
    {
      id: "tour",
      name: "पर्यटन (Tourism)",
      score: 45,
      color: "bg-[#D35400]",
      icon: Palmtree,
      iconColor: "text-orange-500",
    },
    {
      id: "it",
      name: "डिजिटल शासन",
      score: 79,
      color: "bg-[#2E7D32]",
      icon: Cpu,
      iconColor: "text-emerald-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs flex flex-col justify-between">
      {/* Header bar */}
      <div className="bg-[#0F2648] text-white px-2 py-1 flex items-center justify-between">
        <h3 className="text-[10.5px] font-bold tracking-wide">
          विभागीय प्रदर्शन स्कोर (Department Performance)
        </h3>
        <Link
          href="/departments"
          className="text-[9px] text-orange-300 hover:text-white flex items-center gap-0.5"
        >
          <span>विस्तार</span>
          <ChevronRight className="w-2.5 h-2.5" />
        </Link>
      </div>

      {/* Rows with clear bars */}
      <div className="p-1.5 space-y-1.5 flex-1 flex flex-col justify-around">
        {departments.map((dept) => {
          const Icon = dept.icon;
          return (
            <div key={dept.id} className="flex items-center gap-1.5 text-xs">
              <div className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
                <Icon className={`w-3.5 h-3.5 ${dept.iconColor}`} />
              </div>
              <span className="text-[9.5px] font-bold text-slate-800 w-24 truncate shrink-0">
                {dept.name}
              </span>
              <div className="flex-1 h-2.5 bg-slate-100 rounded-xs overflow-hidden border border-slate-200 min-w-[50px]">
                <div
                  className={`h-full ${dept.color} rounded-xs transition-all`}
                  style={{ width: `${dept.score}%` }}
                />
              </div>
              <span className="text-[9.5px] font-mono font-bold text-slate-800 w-7 text-right shrink-0">
                {dept.score}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
