"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";

export function KeyBenefitsPanel() {
  const col1 = [
    "तथ्य-आधारित त्वरित निर्णय",
    "रैंकिंग सुधार एवं विकास में गति",
    "परियोजनाओं की समयबद्ध पूर्णता",
  ];

  const col2 = [
    "जिला एवं विभागों में जवाबदेही",
    "जन समस्याओं का त्वरित समाधान",
    "अन्य राज्यों के सफल मॉडलों का अपनायन",
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-2 shadow-xs space-y-1.5 flex flex-col justify-between">
      {/* Top Navy Pill */}
      <div>
        <div className="inline-block bg-[#102B55] text-white px-3 py-0.5 rounded-full text-[10.5px] font-bold shadow-xs">
          मुख्य लाभ (Key Benefits)
        </div>
      </div>

      {/* 2 Columns of 3 items with green checkmarks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-2 gap-y-1.5 px-1 py-0.5">
        <div className="space-y-1.5">
          {col1.map((item, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
              <span className="text-[10px] font-bold text-slate-800 leading-tight">
                {item}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          {col2.map((item, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
              <span className="text-[10px] font-bold text-slate-800 leading-tight">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
