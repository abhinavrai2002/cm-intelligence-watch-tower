"use client";

import React from "react";
import Link from "next/link";
import { Clock, Calendar, BarChart3, FileText, BookOpen } from "lucide-react";

export function ReportDeliveryPanel() {
  const reports = [
    {
      id: "daily",
      hindi: "दैनिक ब्रीफिंग",
      english: "Daily Brief",
      pages: "2 पेज",
      icon: Clock,
      href: "/reports",
    },
    {
      id: "weekly",
      hindi: "साप्ताहिक रिपोर्ट",
      english: "Weekly Report",
      pages: "10 पेज",
      icon: Calendar,
      href: "/reports",
    },
    {
      id: "monthly",
      hindi: "मासिक विभागीय रिपोर्ट",
      english: "Monthly Report",
      pages: "25 पेज",
      icon: BarChart3,
      href: "/reports",
    },
    {
      id: "quarterly",
      hindi: "त्रैमासिक रैंकिंग रिपोर्ट",
      english: "Quarterly Ranking",
      pages: "30 पेज",
      icon: FileText,
      href: "/reports",
    },
    {
      id: "annual",
      hindi: "वार्षिक विकास रिपोर्ट",
      english: "Annual Development",
      pages: "100 पेज",
      icon: BookOpen,
      href: "/reports",
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-2 shadow-xs space-y-1.5 flex flex-col justify-between">
      {/* Top Navy Pill */}
      <div>
        <div className="inline-block bg-[#102B55] text-white px-3 py-0.5 rounded-full text-[10.5px] font-bold shadow-xs">
          रिपोर्ट डिलीवरी (Report Delivery)
        </div>
      </div>

      {/* 5 Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
        {reports.map((r) => {
          const Icon = r.icon;
          return (
            <Link
              key={r.id}
              href={r.href}
              className="bg-slate-50/80 hover:bg-white rounded-md border border-slate-200 hover:border-[#102B55] p-1.5 text-center transition-all flex flex-col items-center justify-center group"
            >
              <Icon className="w-4 h-4 text-[#D34E17] group-hover:scale-110 transition-transform mb-0.5" />
              <span className="text-[10px] font-bold text-slate-800 leading-tight">
                {r.hindi}
              </span>
              <span className="text-[8px] text-slate-500 font-medium leading-tight">
                {r.english}
              </span>
              <span className="text-[9px] font-bold text-slate-600 bg-white px-1.5 py-0.2 rounded border border-slate-200 mt-1">
                ({r.pages})
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
