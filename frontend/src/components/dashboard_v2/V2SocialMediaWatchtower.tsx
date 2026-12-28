"use client";

import React from "react";
import {
  Radio,
  Heart,
  Hash,
  AlertTriangle,
  Flame,
  ShieldAlert,
  MapPin,
} from "lucide-react";
import { Social3DIcon } from "@/components/layout/Nav3DIcon";

export function V2SocialMediaWatchtower() {
  const platforms = [
    { name: "Facebook", count: "12.4 लाख", change: "+18%", icon: "FB", color: "bg-blue-600" },
    { name: "Instagram", count: "7.8 लाख", change: "+21%", icon: "IG", color: "bg-pink-600" },
    { name: "X", count: "18.6 लाख", change: "+32%", icon: "X", color: "bg-black" },
    { name: "YouTube", count: "9.2 लाख", change: "+17%", icon: "YT", color: "bg-red-600" },
    { name: "WhatsApp", count: "3.1 लाख", change: "+24%", icon: "WA", color: "bg-emerald-600" },
  ];

  const hashtags = [
    { num: 1, tag: "#BiharVikas", volume: "2.6 लाख" },
    { num: 2, tag: "#BiharJobs", volume: "1.9 लाख" },
    { num: 3, tag: "#NashamuktBihar", volume: "1.4 लाख" },
    { num: 4, tag: "#FloodReliefBihar", volume: "1.2 लाख" },
    { num: 5, tag: "#CMSamratChoudhary", volume: "1.1 लाख" },
  ];

  const socialAlerts = [
    { id: 1, icon: Flame, color: "text-rose-600", text: "गया में बाढ़ से प्रभावित ग्रामीणों के लिए अलर्ट" },
    { id: 2, icon: MapPin, color: "text-amber-600", text: "पटना में ट्रैफिक व्यवधान" },
    { id: 3, icon: ShieldAlert, color: "text-blue-600", text: "माहौल मीडिया पर भ्रामक खबरों से सावधान" },
  ];

  return (
    <div className="w-full bg-white rounded-xl border-2 border-orange-200 overflow-hidden shadow-md">
      {/* 4 Connected Columns across desktop (5 cols + 2 cols + 3 cols + 2 cols = 12 cols on desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 divide-y sm:divide-y-0 xl:divide-x divide-slate-200 min-w-0 overflow-hidden">
        {/* ============================================================== */}
        {/* Col 1: Social Media Watchtower (5 / 12 cols)                  */}
        {/* ============================================================== */}
        <div className="col-span-1 sm:col-span-1 xl:col-span-5 flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="bg-gradient-to-r from-[#D94E1B] to-[#C0390B] text-white px-2.5 py-1 flex items-center gap-1.5 shadow-2xs">
            <Radio className="w-3.5 h-3.5 text-amber-200 shrink-0" />
            <h4 className="text-[10px] sm:text-[11px] font-bold tracking-wide truncate">
              सोशल मीडिया वॉचटावर | Social Media Watchtower
            </h4>
          </div>

          <div className="p-1 sm:p-1.5 flex items-center gap-1 flex-1 min-w-0">
            {/* 5 Social Media Platform Boxes */}
            <div className="grid grid-cols-5 gap-0.5 sm:gap-1 flex-1 min-w-0">
              {platforms.map((p, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 rounded-lg p-0.5 sm:p-1 text-center border border-slate-200 flex flex-col items-center justify-between shadow-2xs min-w-0"
                >
                  <Social3DIcon platform={p.name} className="mb-0.5" />
                  <span className="text-[8.5px] sm:text-[10px] font-black font-mono text-slate-800 leading-tight truncate w-full">
                    {p.count}
                  </span>
                  <span className="text-[7px] sm:text-[8px] font-bold text-emerald-600 leading-tight truncate w-full">
                    ▲ {p.change}
                  </span>
                </div>
              ))}
            </div>

            {/* Total Mention Box */}
            <div className="w-16 sm:w-20 bg-amber-50 rounded-lg p-0.5 sm:p-1 text-center border border-amber-200 shrink-0 flex flex-col items-center justify-between shadow-2xs">
              <span className="text-[7.5px] sm:text-[8px] font-bold text-amber-800 leading-tight">
                कुल मेंशन
              </span>
              <span className="text-[9.5px] sm:text-[11px] font-black font-mono text-amber-900 leading-tight">
                1.24 लाख
              </span>
              <span className="text-[7px] sm:text-[7.5px] font-bold text-emerald-700 leading-tight">
                ▲ +18% (7D)
              </span>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* Col 2: Sentiment Analysis (2 / 12 cols)                       */}
        {/* ============================================================== */}
        <div className="col-span-1 sm:col-span-1 xl:col-span-2 flex flex-col justify-between min-w-0 overflow-hidden border-t sm:border-t-0 sm:border-l xl:border-l border-slate-200">
          <div className="bg-[#D94E1B] text-white px-2 py-1 flex items-center gap-1 shadow-2xs">
            <Heart className="w-3.5 h-3.5 text-amber-200" />
            <h4 className="text-[10px] sm:text-[11px] font-bold tracking-wide truncate">
              जन भावना / Sentiment
            </h4>
          </div>

          <div className="p-1.5 flex items-center gap-1.5 flex-1">
            {/* Donut circle */}
            <div className="w-11 h-11 rounded-full border-4 border-[#16A34A] border-t-[#EAB308] border-r-[#DC2626] flex flex-col items-center justify-center text-center shrink-0">
              <span className="text-[7.5px] font-black leading-none text-slate-800">1.24L</span>
              <span className="text-[6.5px] text-slate-500 leading-none">उल्लेख</span>
            </div>

            {/* 3 Sentiment lines */}
            <div className="space-y-0.5 text-[8.5px] leading-tight flex-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-700 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                  <span>सकारात्मक:</span>
                </span>
                <span className="font-mono font-bold text-[#16A34A]">68% ▲</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-700 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#EAB308]" />
                  <span>तटस्थ:</span>
                </span>
                <span className="font-mono font-bold text-amber-600">20% ▼</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-700 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                  <span>नकारात्मक:</span>
                </span>
                <span className="font-mono font-bold text-rose-600">12% ▼</span>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* Col 3: Trending Hashtags (3 / 12 cols)                        */}
        {/* ============================================================== */}
        <div className="col-span-1 sm:col-span-1 xl:col-span-3 flex flex-col justify-between min-w-0 overflow-hidden border-t xl:border-t-0 xl:border-l border-slate-200">
          <div className="bg-[#C84010] text-white px-2 py-1 flex items-center gap-1 shadow-2xs">
            <Hash className="w-3.5 h-3.5 text-amber-200 shrink-0" />
            <h4 className="text-[10px] sm:text-[11px] font-bold tracking-wide truncate">
              ट्रेंडिंग हैशटैग | Trending Hashtags
            </h4>
          </div>

          <div className="p-1 sm:p-1.5 space-y-0.5 flex-1 flex flex-col justify-around min-w-0">
            {hashtags.map((h) => (
              <div key={h.num} className="flex items-center justify-between text-[9px] leading-none min-w-0">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="w-3.5 h-3.5 rounded-full bg-blue-600 text-white text-[7.5px] font-bold flex items-center justify-center shrink-0">
                    {h.num}
                  </span>
                  <span className="font-bold text-blue-800 truncate">
                    {h.tag}
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-700 shrink-0 ml-1">
                  {h.volume}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================== */}
        {/* Col 4: AI Social Alerts (2 / 12 cols)                         */}
        {/* ============================================================== */}
        <div className="col-span-1 sm:col-span-1 xl:col-span-2 flex flex-col justify-between min-w-0 overflow-hidden border-t sm:border-t-0 sm:border-l xl:border-l border-slate-200">
          <div className="bg-[#B83206] text-white px-2 py-1 flex items-center gap-1 shadow-2xs">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-200 shrink-0" />
            <h4 className="text-[10px] sm:text-[11px] font-bold tracking-wide truncate">
              AI सोशल अलर्ट्स
            </h4>
          </div>

          <div className="p-1 sm:p-1.5 space-y-1 flex-1 flex flex-col justify-around min-w-0">
            {socialAlerts.map((a) => {
              const Icon = a.icon;
              return (
                <div key={a.id} className="flex items-start gap-1 text-[8.5px] leading-tight">
                  <Icon className={`w-3 h-3 ${a.color} shrink-0 mt-0.5`} />
                  <span className="font-medium text-slate-800 truncate">
                    {a.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
