"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, AlertOctagon, Megaphone, UserX, AlertTriangle } from "lucide-react";

export function V2AiAlertsPanel() {
  const alerts = [
    {
      id: "a1",
      icon: AlertOctagon,
      iconColor: "text-amber-600",
      text: "3 प्रमुख परियोजनाओं में समय से पीछे (जिला: पटना, मुजफ्फरपुर, गया)",
      href: "/cm-directives",
    },
    {
      id: "a2",
      icon: AlertTriangle,
      iconColor: "text-rose-600",
      text: "12 जिलों में बाढ़ प्रभावित क्षेत्र (तत्काल निगरानी)",
      href: "/emergency",
    },
    {
      id: "a3",
      icon: Megaphone,
      iconColor: "text-amber-600",
      text: "25 मेडिकल टीमों में आगमन में देरी (विशेष सतर्कता आवश्यक)",
      href: "/emergency",
    },
    {
      id: "a4",
      icon: UserX,
      iconColor: "text-orange-600",
      text: "गोपालगंज गांव में 3 अफसरों पर कार्रवाई की अनुशंसा",
      href: "/grievances",
    },
    {
      id: "a5",
      icon: AlertOctagon,
      iconColor: "text-rose-600",
      text: "गया जिले में जल भरी क्षेत्रों की चेतावनी (Red Alert)",
      href: "/emergency",
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between h-full">
      {/* Amber / Orange Header */}
      <div className="bg-gradient-to-r from-[#D94E1B] to-[#C04310] text-white px-2.5 py-1 flex items-center justify-between">
        <h3 className="text-[11px] font-bold tracking-wide flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-200" />
          <span>AI अलर्ट्स (AI Alerts)</span>
        </h3>
      </div>

      {/* 5 Alert Items */}
      <div className="p-1.5 space-y-1.5 flex-1 flex flex-col justify-around">
        {alerts.map((alert) => {
          const Icon = alert.icon;
          return (
            <Link
              key={alert.id}
              href={alert.href}
              className="flex items-start gap-1.5 p-1 rounded-md hover:bg-orange-50/70 transition-colors text-left group"
            >
              <Icon className={`w-3.5 h-3.5 ${alert.iconColor} shrink-0 mt-0.5 group-hover:scale-110 transition-transform`} />
              <p className="text-[9.5px] font-medium text-slate-800 leading-tight group-hover:text-[#D4380D]">
                {alert.text}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
