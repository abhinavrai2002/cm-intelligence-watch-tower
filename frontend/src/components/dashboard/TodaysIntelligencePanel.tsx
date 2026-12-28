"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, AlertTriangle, Info, Calendar } from "lucide-react";

export function TodaysIntelligencePanel() {
  const items = [
    {
      id: "pos",
      type: "सकारात्मक:",
      text: "शिक्षा स्कोर में सुधार, नया निवेश अनुमोदित।",
      icon: CheckCircle2,
      iconColor: "text-emerald-600",
      typeColor: "text-emerald-700",
      href: "/economic",
    },
    {
      id: "concern",
      type: "चिंताजनक:",
      text: "पर्यटन रैंकिंग में गिरावट, जलापूर्ति शिकायतें बढ़ीं।",
      icon: AlertTriangle,
      iconColor: "text-rose-600",
      typeColor: "text-rose-700",
      href: "/grievances",
    },
    {
      id: "decision",
      type: "निर्णय हेतु:",
      text: "पर्यटन सुधार योजना, त्वरित परियोजनाओं की समीक्षा।",
      icon: Info,
      iconColor: "text-blue-600",
      typeColor: "text-blue-700",
      href: "/cm-directives",
    },
    {
      id: "upcoming",
      type: "आगामी:",
      text: "3 प्रमुख परियोजनाओं की समय-सीमा अगले 15 दिनों में।",
      icon: Calendar,
      iconColor: "text-orange-600",
      typeColor: "text-orange-700",
      href: "/announcements",
    },
  ];

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs flex flex-col justify-between">
      {/* Header */}
      <div className="bg-[#0F2648] text-white px-2 py-1 flex items-center justify-between">
        <h3 className="text-[11px] font-bold tracking-wide">
          आज की प्रमुख सूचना (Today&apos;s Intelligence)
        </h3>
      </div>

      {/* 4 Items */}
      <div className="p-1.5 space-y-1 flex-1 flex flex-col justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.href}
              className="flex items-start gap-1.5 p-1 rounded hover:bg-slate-50 transition-colors text-left"
            >
              <Icon className={`w-3.5 h-3.5 ${item.iconColor} shrink-0 mt-0.5`} />
              <div className="text-[9.5px] leading-tight">
                <span className={`font-bold mr-1 ${item.typeColor}`}>
                  {item.type}
                </span>
                <span className="text-slate-700">{item.text}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
