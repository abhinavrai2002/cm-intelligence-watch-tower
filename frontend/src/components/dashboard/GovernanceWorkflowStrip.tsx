"use client";

import React from "react";
import Link from "next/link";
import {
  Database,
  Cpu,
  FileBarChart,
  UserCheck,
  Send,
  LineChart,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

export function GovernanceWorkflowStrip() {
  const steps = [
    {
      num: 1,
      hindi: "डेटा संग्रह",
      english: "Data Collection",
      icon: Database,
      href: "/districts",
    },
    {
      num: 2,
      hindi: "AI विश्लेषण",
      english: "AI Analysis",
      icon: Cpu,
      href: "/ai-assistant",
    },
    {
      num: 3,
      hindi: "विश्लेषण रिपोर्ट",
      english: "Intelligence Report",
      icon: FileBarChart,
      href: "/reports",
    },
    {
      num: 4,
      hindi: "CM निर्णय",
      english: "CM Decision",
      icon: UserCheck,
      href: "/cm-directives",
    },
    {
      num: 5,
      hindi: "विभागीय कार्यवाही",
      english: "Departmental Action",
      icon: Send,
      href: "/departments",
    },
    {
      num: 6,
      hindi: "प्रगति निगरानी",
      english: "Progress Tracking",
      icon: LineChart,
      href: "/announcements",
    },
    {
      num: 7,
      hindi: "परिणाम",
      english: "Outcome",
      icon: CheckCircle2,
      isOutcome: true,
      href: "/",
    },
  ];

  return (
    <div className="bg-gradient-to-r from-[#B93E0E] via-[#D34E17] to-[#B93E0E] rounded-xl p-2 text-white shadow-md space-y-1.5 border border-orange-600/40">
      {/* Header Pill */}
      <div className="text-center">
        <div className="inline-block bg-[#992E06] text-white px-4 py-0.5 rounded-full text-[11px] font-bold border border-orange-400/40 shadow-xs">
          कार्यप्रवाह : डेटा से निर्णय तक (Workflow : From Data to Decision)
        </div>
      </div>

      {/* 7 Connected Steps */}
      <div className="flex items-center justify-between gap-1 overflow-x-auto py-0.5">
        {steps.map((s, idx) => {
          const Icon = s.icon;
          return (
            <React.Fragment key={s.num}>
              <Link
                href={s.href}
                className="bg-white rounded-lg p-1.5 text-center flex-1 min-w-[90px] shadow-xs hover:shadow-md transition-all hover:scale-102 flex flex-col items-center justify-center group"
              >
                <div className="flex items-center justify-center gap-1">
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      s.isOutcome ? "text-emerald-600" : "text-[#D34E17]"
                    } group-hover:scale-110 transition-transform`}
                  />
                  <span className="text-[10px] font-bold text-slate-800 leading-tight">
                    {s.hindi}
                  </span>
                </div>
                <span className="text-[8px] text-slate-500 font-medium block mt-0.5 leading-tight">
                  {s.english}
                </span>
              </Link>

              {idx < steps.length - 1 && (
                <div className="text-white/80 shrink-0 font-bold text-xs px-0.5">
                  →
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
