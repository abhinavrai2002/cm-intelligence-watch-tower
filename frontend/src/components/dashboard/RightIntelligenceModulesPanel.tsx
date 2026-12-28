"use client";

import React from "react";
import Link from "next/link";
import {
  Trophy,
  Megaphone,
  MapPin,
  Building2,
  TrendingUp,
  MessageSquareWarning,
  Radio,
  AlertTriangle,
  Landmark,
  Lightbulb,
} from "lucide-react";

export function RightIntelligenceModulesPanel() {
  const modules = [
    {
      num: "01",
      hindi: "राष्ट्रीय रैंकिंग",
      english: "National Ranking",
      href: "/national-ranking",
      icon: Trophy,
    },
    {
      num: "02",
      hindi: "आपदा प्रबंधन",
      english: "Disaster Management",
      href: "/emergency",
      icon: AlertTriangle,
    },
    {
      num: "03",
      hindi: "मुख्यमंत्री घोषणाएं",
      english: "CM Announcements",
      href: "/announcements",
      icon: Megaphone,
    },
    {
      num: "04",
      hindi: "आर्थिक एवं निवेश",
      english: "Economic & Investment",
      href: "/economic",
      icon: TrendingUp,
    },
    {
      num: "05",
      hindi: "वित्तीय प्रगति",
      english: "Financial Progress",
      href: "/financial-intelligence",
      icon: Landmark,
    },
    {
      num: "06",
      hindi: "जिला प्रदर्शन",
      english: "District Performance",
      href: "/districts",
      icon: MapPin,
    },
    {
      num: "07",
      hindi: "विभागीय प्रदर्शन",
      english: "Department Performance",
      href: "/departments",
      icon: Building2,
    },
    {
      num: "08",
      hindi: "जन शिकायत",
      english: "Public Grievance",
      href: "/grievances",
      icon: MessageSquareWarning,
    },
    {
      num: "09",
      hindi: "मीडिया एवं जन मुद्दे",
      english: "Media & Public Issues",
      href: "/media",
      icon: Radio,
    },
    {
      num: "10",
      hindi: "अन्य राज्य नवाचार",
      english: "Other States Innovation",
      href: "/other-states-intelligence",
      icon: Lightbulb,
    },
  ];

  return (
    <div className="bg-white rounded-xl border-2 border-orange-200 overflow-hidden shadow-md flex flex-col h-full">
      {/* Orange Header matching reference image */}
      <div className="bg-gradient-to-r from-[#D34E17] via-[#C04310] to-[#A8370B] text-white py-1.5 px-3 text-center shadow-xs">
        <h2 className="text-sm font-black tracking-wide leading-tight">
          10 मुख्य मॉड्यूल
        </h2>
        <p className="text-[10px] text-orange-100 font-medium leading-tight">
          (10 Core Governance Modules)
        </p>
      </div>

      {/* 10 Module Rows */}
      <div className="p-1 space-y-0.5 flex-1 flex flex-col justify-between">
        {modules.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.num}
              href={m.href}
              className="flex items-center gap-2 p-1 rounded-md hover:bg-orange-50/80 transition-all border border-transparent hover:border-orange-200 group"
            >
              {/* Circular Orange Badge 01..10 */}
              <span className="w-5 h-5 rounded-full bg-[#E87924] text-white flex items-center justify-center text-[10px] font-black font-mono shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                {m.num}
              </span>

              {/* Icon */}
              <Icon className="w-3.5 h-3.5 text-slate-600 group-hover:text-[#D34E17] shrink-0 transition-colors" />

              {/* Text */}
              <div className="min-w-0 leading-tight">
                <span className="font-bold text-slate-800 text-[10.5px] block truncate group-hover:text-[#D34E17]">
                  {m.hindi}
                </span>
                <span className="text-[8.5px] text-slate-500 block truncate font-medium">
                  {m.english}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
