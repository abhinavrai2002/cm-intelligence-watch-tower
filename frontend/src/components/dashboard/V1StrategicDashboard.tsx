"use client";

import React from "react";
import Link from "next/link";
import {
  Layers,
  MapPin,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  ChevronRight,
  Sparkles,
  Trophy,
  Megaphone,
  Building2,
  MessageSquareWarning,
  Radio,
  Landmark,
  Lightbulb,
  FileText,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  Shield,
  Briefcase,
  Users,
  Compass,
  Umbrella,
  Coins,
  Cpu,
} from "lucide-react";

export function V1StrategicDashboard() {
  return (
    <div className="w-full max-w-[1600px] bg-[#FFFDF9] rounded-2xl border-[3px] border-[#C2843A] shadow-2xl p-1 sm:p-1.5 md:p-2 space-y-1.5 text-slate-800 font-sans overflow-x-hidden min-w-0">
      {/* 1. TOP BANNER HEADER */}
      <div className="relative rounded-xl overflow-hidden border border-[#D9A75E] bg-gradient-to-r from-[#FFFDF9] via-white to-[#FBEAD2] p-1.5 sm:p-2 shadow-xs flex items-center justify-between">
        {/* Left Seal & Nalanda Stupa Artwork */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Bihar Sarkar Emblem */}
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-emerald-900 border border-amber-300 flex flex-col items-center justify-center text-amber-200 text-[9px] font-black shadow-xs">
              <span>बिहार</span>
              <span className="text-[7px] text-amber-100">सरकार</span>
            </div>
            <div className="leading-tight">
              <div className="text-[12px] sm:text-[14px] font-black text-slate-900 tracking-wide">
                बिहार सरकार
              </div>
              <div className="text-[8.5px] sm:text-[9.5px] font-semibold text-slate-600">
                Government of Bihar
              </div>
            </div>
          </div>

          {/* Nalanda Ancient Stupa & Temple Artwork from reference image */}
          <div className="hidden md:flex items-center pl-2 border-l border-amber-200/80">
            <div className="h-10 w-28 sm:w-36 overflow-hidden rounded border border-amber-300/40 shadow-2xs">
              <img
                src="/images/v1_header_heritage.png"
                alt="नालंदा स्तूप एवं बिहार धरोहर"
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            </div>
          </div>
        </div>

        {/* Center Title */}
        <div className="flex-1 text-center px-1 sm:px-2">
          <div className="flex items-center justify-center gap-1.5">
            <h1 className="text-sm sm:text-lg md:text-xl font-black text-[#0A1D37] tracking-wider uppercase drop-shadow-xs">
              CM <span className="text-[#D34E17]">WATCHTOWER</span>
            </h1>
            <span className="hidden sm:inline-block text-base">📡</span>
          </div>
          <div className="text-xs sm:text-sm font-black text-[#D34E17] mt-0.5 tracking-wide">
            मुख्यमंत्री वॉचटावर
          </div>
          <div className="inline-block bg-[#0A1D37] text-white text-[8.5px] sm:text-[9.5px] font-bold px-3 py-0.5 rounded-full mt-1 tracking-wide shadow-xs border border-amber-400/40">
            समेकित शासन, सतत निगरानी और त्वरित निर्णय सहायता प्रणाली
          </div>
        </div>

        {/* Right Badge: Bihar Governance Intelligence Platform */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:flex flex-col items-center">
            <span className="text-lg">🗼</span>
            <span className="text-[7.5px] font-bold text-slate-500">CONTROL</span>
          </div>
          <div className="bg-gradient-to-r from-[#D34E17] via-[#B93808] to-[#8E2200] text-white px-2.5 py-1.5 rounded-lg shadow-sm text-right border border-amber-300">
            <div className="text-[10px] sm:text-[11px] font-black leading-tight tracking-wide">
              Bihar Governance
            </div>
            <div className="text-[8.5px] font-bold text-amber-100 leading-tight flex items-center justify-end gap-1">
              <span>Intelligence Platform</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN 3-SECTION WORKSPACE */}
      <div className="grid grid-cols-12 gap-1.5 items-stretch">
        {/* SECTION A (LEFT): CM Leader Card on Far Left + 11-Item Dark Blue Navigation Rail -> 3 Cols */}
        <div className="col-span-12 lg:col-span-3 flex gap-1.5 items-stretch">
          {/* Column A1 (FAR LEFT): CM Shri Samrat Choudhary Card with Wood Texture & Gold Ashok Emblem */}
          <div className="w-32 sm:w-36 shrink-0 rounded-xl overflow-hidden border-[2px] border-[#C2843A] shadow-md flex flex-col justify-between bg-[#5D3616] relative">
            {/* CM Portrait with Wood paneling, Ashoka Pillar, & Tiranga flag */}
            <div className="relative w-full flex-1 overflow-hidden bg-gradient-to-b from-[#FFF6DF] via-[#FCE3A2] to-[#E2A944] flex flex-col justify-start">
              <img
                src="/images/cm_samrat_official.jpg"
                alt="माननीय मुख्यमंत्री श्री सम्राट चौधरी"
                className="w-full h-auto object-cover object-top mix-blend-multiply"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/images/v2_cm_portrait.png";
                }}
              />
            </div>

            {/* Red & Gold Curved Nameplate at Bottom of CM Card */}
            <div className="w-full bg-gradient-to-b from-[#8B1E1E] via-[#751515] to-[#550C0C] text-white py-1.5 px-1 rounded-b-xl border-t-2 border-[#D9A75E] shadow-inner text-center shrink-0">
              <div className="text-xs sm:text-[13px] font-black text-[#FFE699] tracking-wide leading-tight drop-shadow-xs">
                श्री सम्राट चौधरी
              </div>
              <div className="text-[9.5px] font-bold text-white leading-tight mt-0.5">
                मुख्यमंत्री, बिहार
              </div>
              <div className="border-t border-[#D9A75E]/40 my-0.5 pt-0.5">
                <div className="text-[8.5px] font-bold text-[#FFE699] leading-tight">
                  Shri Samrat Choudhary
                </div>
                <div className="text-[7.5px] font-medium text-amber-100/80 leading-tight">
                  Chief Minister, Bihar
                </div>
              </div>
            </div>
          </div>

          {/* Column A2: 11-Item Dark Blue Navigation Rail matching Image 1 exactly */}
          <div className="flex-1 min-w-0 bg-gradient-to-b from-[#0A1D37] via-[#0E2544] to-[#122A4E] text-white rounded-xl p-1 shadow-md flex flex-col justify-between border border-[#23406D]">
            <div className="space-y-0.5">
              {/* Active Home Item */}
              <div className="bg-[#D34E17] text-white px-2 py-1 rounded text-[9.5px] font-black flex items-center gap-1.5 shadow-2xs border border-amber-300/40">
                <span>🏠</span>
                <span className="truncate">डैशबोर्ड Dashboard</span>
              </div>

              {[
                { label: "राष्ट्रीय रैंकिंग", en: "National Rankings", href: "/national-ranking", icon: "🏆" },
                { label: "मुख्यमंत्री घोषणाएं", en: "CM Announcements", href: "/announcements", icon: "📢" },
                { label: "जिला प्रदर्शन", en: "District Performance", href: "/districts", icon: "📍" },
                { label: "विभागीय प्रदर्शन", en: "Department Performance", href: "/departments", icon: "🏛️" },
                { label: "जन शिकायत", en: "Public Grievance", href: "/grievances", icon: "👥" },
                { label: "मीडिया एवं जन मुद्दे", en: "Media & Public Issues", href: "/media", icon: "📰" },
                { label: "आर्थिक एवं निवेश", en: "Economic & Investment", href: "/economic", icon: "💼" },
                { label: "आपदा प्रबंधन", en: "Disaster Management", href: "/emergency", icon: "🌧️" },
                { label: "वित्तीय प्रगति", en: "Financial Progress", href: "/financial-intelligence", icon: "💰" },
                { label: "अन्य राज्यों के नवाचार", en: "Other States Innovation", href: "/other-states-intelligence", icon: "💡" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[8.5px] font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition-all group"
                >
                  <span className="text-[9.5px] w-3.5 shrink-0 text-center">{item.icon}</span>
                  <div className="truncate">
                    <span className="text-slate-100 group-hover:text-amber-200">{item.label}</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="text-[7.5px] text-amber-200/70 text-center font-mono pt-0.5 border-t border-white/10">
              V1.0 STRATEGIC
            </div>
          </div>
        </div>

        {/* SECTION B (CENTER): Bihar at a Glance + Performance + Ranking Movement + Districts & Map + Today's Intel -> 6 Cols */}
        <div className="col-span-12 lg:col-span-6 space-y-1.5 flex flex-col justify-between">
          {/* B1: Bihar at a Glance (Last 6 Months) */}
          <div className="bg-[#0A1D37] text-white rounded-xl p-1.5 border border-[#23406D] shadow-xs">
            <div className="text-[9.5px] font-bold text-amber-300 mb-1 px-1 flex items-center justify-between">
              <span>बिहार एक नजर में (पिछले 6 माह) • Bihar at a Glance (Last 6 Months)</span>
              <span className="text-[8px] text-slate-300 font-mono">Q3 2026-27</span>
            </div>
            <div className="grid grid-cols-6 gap-1 text-center">
              <div className="bg-white text-slate-900 rounded p-1 border border-slate-200 shadow-2xs">
                <div className="text-xs font-black text-[#0A1D37]">25</div>
                <div className="text-[8px] font-bold text-slate-600">विकास क्षेत्र</div>
                <div className="text-[7px] text-slate-400">Sectors</div>
              </div>
              <div className="bg-white text-slate-900 rounded p-1 border border-slate-200 shadow-2xs">
                <div className="text-xs font-black text-[#D34E17]">38</div>
                <div className="text-[8px] font-bold text-slate-600">जिले</div>
                <div className="text-[7px] text-slate-400">Districts</div>
              </div>
              <div className="bg-emerald-50 text-emerald-900 rounded p-1 border border-emerald-300 shadow-2xs">
                <div className="text-xs font-black text-emerald-700">↑ 12</div>
                <div className="text-[8px] font-bold text-emerald-800">रैंक में सुधार</div>
                <div className="text-[7px] text-emerald-600">Rank Improved</div>
              </div>
              <div className="bg-rose-50 text-rose-900 rounded p-1 border border-rose-300 shadow-2xs">
                <div className="text-xs font-black text-rose-700">↓ 7</div>
                <div className="text-[8px] font-bold text-rose-800">रैंक में गिरावट</div>
                <div className="text-[7px] text-rose-600">Rank Declined</div>
              </div>
              <div className="bg-blue-50 text-blue-900 rounded p-1 border border-blue-300 shadow-2xs">
                <div className="text-xs font-black text-blue-700">🎯 42</div>
                <div className="text-[8px] font-bold text-blue-800">परियोजनाएं निगरानी</div>
                <div className="text-[7px] text-blue-600">Projects on Track</div>
              </div>
              <div className="bg-amber-50 text-amber-900 rounded p-1 border border-amber-300 shadow-2xs">
                <div className="text-xs font-black text-amber-700">⚠️ 8</div>
                <div className="text-[8px] font-bold text-amber-800">तत्काल ध्यान</div>
                <div className="text-[7px] text-amber-600">Priority Issues</div>
              </div>
            </div>
          </div>

          {/* B2: Middle Row (Department Performance Score + Key Sector Ranking Movement) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 flex-1 items-stretch">
            {/* Department Performance Score */}
            <div className="sm:col-span-6 bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex flex-col justify-between">
              <div className="bg-[#0A1D37] text-white text-[9px] font-bold px-2 py-0.5 rounded flex items-center justify-between mb-1">
                <span>विभागीय प्रदर्शन स्कोर (Department Performance)</span>
                <span className="text-[7.5px] text-amber-300">Live</span>
              </div>
              <div className="space-y-1">
                {[
                  { name: "शिक्षा (Education)", score: 82, color: "bg-emerald-500", icon: "🎓" },
                  { name: "स्वास्थ्य (Health)", score: 74, color: "bg-emerald-500", icon: "🩺" },
                  { name: "अवसंरचना (Infrastructure)", score: 85, color: "bg-emerald-500", icon: "🏗️" },
                  { name: "उद्योग (Industries)", score: 68, color: "bg-amber-500", icon: "🏭" },
                  { name: "पर्यटन (Tourism)", score: 45, color: "bg-rose-500", icon: "🏛️" },
                  { name: "डिजिटल शासन (Digital Governance)", score: 79, color: "bg-emerald-500", icon: "⚙️" },
                ].map((dept) => (
                  <div key={dept.name} className="flex items-center gap-1.5 text-[8.5px]">
                    <span className="text-[9.5px] w-3.5 shrink-0">{dept.icon}</span>
                    <span className="w-28 truncate font-medium text-slate-700">{dept.name}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                      <div
                        className={`h-full ${dept.color} rounded-full`}
                        style={{ width: `${dept.score}%` }}
                      />
                    </div>
                    <span className="w-7 text-right font-black text-slate-900">{dept.score}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Sector Ranking Movement */}
            <div className="sm:col-span-6 bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex flex-col justify-between">
              <div className="bg-[#0A1D37] text-white text-[9px] font-bold px-2 py-0.5 rounded flex items-center justify-between mb-1">
                <span>बिहार राष्ट्रीय रैंकिंग बदलाव बार ग्राफ (Rank Comparison)</span>
                <Link href="/national-ranking" className="text-[7.5px] text-amber-300 hover:underline">
                  पूर्ण मॉड्यूल 1 →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[8.5px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-[8px]">
                      <th className="pb-0.5">क्षेत्र (Sector)</th>
                      <th className="pb-0.5 text-center">पिछला</th>
                      <th className="pb-0.5 text-center">वर्तमान</th>
                      <th className="pb-0.5 text-center">बार ग्राफ तुलना</th>
                      <th className="pb-0.5 text-center">बदलाव</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { sector: "शिक्षा", prev: 24, cur: 20, diff: "+4", up: true },
                      { sector: "स्वास्थ्य", prev: 19, cur: 18, diff: "+1", up: true },
                      { sector: "अर्थव्यवस्था", prev: 14, cur: 11, diff: "+3", up: true },
                      { sector: "कृषि", prev: 10, cur: 8, diff: "+2", up: true },
                      { sector: "कानून-व्यवस्था", prev: 15, cur: 12, diff: "+3", up: true },
                      { sector: "बुनियादी सुविधाएँ", prev: 7, cur: 5, diff: "+2", up: true },
                    ].map((row) => (
                      <tr key={row.sector} className="hover:bg-slate-50">
                        <td className="py-0.5 font-bold text-slate-800">{row.sector}</td>
                        <td className="py-0.5 text-center text-slate-600 font-mono">#{row.prev}</td>
                        <td className="py-0.5 text-center font-black text-[#D34E17] font-mono">#{row.cur}</td>
                        <td className="py-0.5 px-1">
                          <div className="flex items-center gap-1">
                            {/* Prev bar (gray) */}
                            <div className="h-1.5 rounded-full bg-slate-300" style={{ width: `${Math.max(10, (30 - row.prev) * 3)}px` }} title={`पिछली: #${row.prev}`} />
                            {/* Cur bar (saffron) */}
                            <div className="h-2 rounded-full bg-[#D34E17]" style={{ width: `${Math.max(10, (30 - row.cur) * 3)}px` }} title={`वर्तमान: #${row.cur}`} />
                          </div>
                        </td>
                        <td className="py-0.5 text-center">
                          <span
                            className={`font-bold px-1 py-0.2 rounded text-[7.5px] ${
                              row.up
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {row.up ? "▲ " : "▼ "}
                            {row.diff}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* B3: Lower Row (District Performance + Bihar Map + Today's Intelligence) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 flex-1 items-stretch">
            {/* Top 5 Districts */}
            <div className="sm:col-span-4 bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs">
              <div className="bg-[#0A1D37] text-white text-[9px] font-bold px-2 py-0.5 rounded mb-1">
                जिला प्रदर्शन (Top 5 Districts)
              </div>
              <div className="space-y-1">
                {[
                  { rank: 1, name: "पटना", score: 86 },
                  { rank: 2, name: "गया", score: 82 },
                  { rank: 3, name: "मुजफ्फरपुर", score: 78 },
                  { rank: 4, name: "नालंदा", score: 75 },
                  { rank: 5, name: "पूर्णिया", score: 72 },
                ].map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-[8.5px]">
                    <span className="w-3 text-slate-400 font-mono font-bold">{d.rank}</span>
                    <span className="font-bold text-slate-800 w-16 truncate">{d.name}</span>
                    <div className="flex-1 mx-1.5 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${d.score}%` }}
                      />
                    </div>
                    <span className="font-mono font-black text-slate-900 text-[8.5px]">{d.score}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bihar Map Representation from Reference Image */}
            <div className="sm:col-span-4 bg-gradient-to-b from-slate-50 to-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex flex-col items-center justify-between">
              <div className="w-full text-center">
                <span className="text-[8.5px] font-black text-[#0A1D37]">बिहार जिला मानचित्र प्रदर्शन</span>
              </div>
              <div className="relative w-full h-20 flex items-center justify-center overflow-hidden rounded">
                <img
                  src="/images/v1_bihar_map.png"
                  alt="बिहार जिला मानचित्र"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              </div>
              <div className="w-full flex items-center justify-around text-[7px] border-t border-slate-100 pt-0.5">
                <span className="flex items-center gap-1 font-semibold text-emerald-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  उत्कृष्ट (75+)
                </span>
                <span className="flex items-center gap-1 font-semibold text-amber-800">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  मध्यम (60-74)
                </span>
                <span className="flex items-center gap-1 font-semibold text-rose-800">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  सुधार आवश्यक (&lt;60)
                </span>
              </div>
            </div>

            {/* Today's Intelligence Panel */}
            <div className="sm:col-span-4 bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex flex-col justify-between">
              <div className="bg-[#0A1D37] text-white text-[9px] font-bold px-2 py-0.5 rounded mb-1 flex items-center justify-between">
                <span>आज की प्रमुख सूचना</span>
                <span className="text-[7.5px] text-amber-300">Today&apos;s Intel</span>
              </div>
              <div className="space-y-1 text-[8px] leading-tight">
                <div className="flex items-start gap-1 p-0.5 rounded bg-emerald-50/80 border border-emerald-200">
                  <span className="text-emerald-700 font-bold shrink-0">✓ सकारात्मक:</span>
                  <span className="text-slate-700">शिक्षा स्कोर में सुधार, नया निवेश अनुमोदित।</span>
                </div>
                <div className="flex items-start gap-1 p-0.5 rounded bg-rose-50/80 border border-rose-200">
                  <span className="text-rose-700 font-bold shrink-0">⚠ चिंताजनक:</span>
                  <span className="text-slate-700">पर्यटन रैंकिंग में गिरावट, जलापूर्ति शिकायतें बढ़ी।</span>
                </div>
                <div className="flex items-start gap-1 p-0.5 rounded bg-amber-50/80 border border-amber-200">
                  <span className="text-amber-800 font-bold shrink-0">📌 निर्णय हेतु:</span>
                  <span className="text-slate-700">पर्यटन सुधार योजना, त्वरित परियोजनाओं की समीक्षा।</span>
                </div>
                <div className="flex items-start gap-1 p-0.5 rounded bg-blue-50/80 border border-blue-200">
                  <span className="text-blue-800 font-bold shrink-0">📅 आगामी:</span>
                  <span className="text-slate-700">3 प्रमुख परियोजनाओं की समय-सीमा अगले 15 दिनों में।</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION C (RIGHT): 10 Intelligence Modules -> 3 Cols */}
        <div className="col-span-12 lg:col-span-3 bg-gradient-to-b from-[#FFFDF9] to-[#FBEAD2] rounded-xl p-1.5 border border-[#D9A75E] shadow-sm flex flex-col justify-between">
          <div className="bg-[#D34E17] text-white text-center py-1 rounded-lg shadow-xs mb-1">
            <div className="text-xs font-black tracking-wide">10 मुख्य मॉड्यूल</div>
            <div className="text-[8px] font-bold text-amber-100">(10 Core Governance Modules)</div>
          </div>

          <div className="space-y-0.5 flex-1">
            {[
              { num: "01", hi: "राष्ट्रीय रैंकिंग", en: "National Ranking", href: "/national-ranking", icon: "🏆" },
              { num: "02", hi: "आपदा प्रबंधन", en: "Disaster Management", href: "/emergency", icon: "🌧️" },
              { num: "03", hi: "मुख्यमंत्री घोषणाएं", en: "CM Announcements", href: "/announcements", icon: "📢" },
              { num: "04", hi: "आर्थिक एवं निवेश", en: "Economic & Investment", href: "/economic", icon: "💼" },
              { num: "05", hi: "वित्तीय प्रगति", en: "Financial Progress", href: "/financial-intelligence", icon: "💰" },
              { num: "06", hi: "जिला प्रदर्शन", en: "District Performance", href: "/districts", icon: "📍" },
              { num: "07", hi: "विभागीय प्रदर्शन", en: "Department Performance", href: "/departments", icon: "🏛️" },
              { num: "08", hi: "जन शिकायत", en: "Public Grievance", href: "/grievances", icon: "👥" },
              { num: "09", hi: "मीडिया एवं जन मुद्दे", en: "Media & Public Issues", href: "/media", icon: "📰" },
              { num: "10", hi: "अन्य राज्य नवाचार", en: "Other States Innovation", href: "/other-states-intelligence", icon: "💡" },
            ].map((m) => (
              <Link
                key={m.num}
                href={m.href}
                className="flex items-center gap-1 p-0.5 rounded-md bg-white border border-amber-200/80 hover:border-[#D34E17] hover:shadow-2xs transition-all group"
              >
                <span className="w-4 h-4 rounded-md bg-[#0A1D37] text-amber-300 font-mono font-black text-[8px] flex items-center justify-center shrink-0">
                  {m.num}
                </span>
                <span className="text-[9.5px] shrink-0">{m.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-[8.5px] font-black text-slate-800 group-hover:text-[#D34E17] truncate leading-tight">
                    {m.hi}
                  </div>
                  <div className="text-[7px] text-slate-500 truncate leading-tight">
                    {m.en}
                  </div>
                </div>
                <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-[#D34E17] shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 3. WORKFLOW : FROM DATA TO DECISION (Full Width Stepper) */}
      <div className="bg-gradient-to-r from-[#FFF5E6] via-white to-[#FFF5E6] rounded-xl border border-[#D9A75E] p-1.5 shadow-xs">
        <div className="text-center mb-1">
          <span className="bg-[#D34E17] text-white text-[9px] font-black px-3 py-0.5 rounded-full shadow-2xs">
            कार्यप्रवाह : डेटा से निर्णय तक (Workflow : From Data to Decision)
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center items-center">
          {[
            { step: 1, hi: "डेटा संग्रह", en: "Data Collection", icon: "🗄️" },
            { step: 2, hi: "AI विश्लेषण", en: "AI Analysis", icon: "🧠" },
            { step: 3, hi: "विश्लेषण रिपोर्ट", en: "Analytics Report", icon: "📑" },
            { step: 4, hi: "CM निर्णय", en: "CM Decision", icon: "🎯" },
            { step: 5, hi: "विभागीय कार्यवाही", en: "Departmental Action", icon: "⚙️" },
            { step: 6, hi: "प्रगति निगरानी", en: "Progress Tracking", icon: "📊" },
            { step: 7, hi: "परिणाम", en: "Outcome", icon: "✅" },
          ].map((st, i) => (
            <div key={st.step} className="flex items-center justify-center gap-1">
              <div className="flex-1 bg-white p-1 rounded-lg border border-amber-200/90 shadow-2xs">
                <div className="text-[11px]">{st.icon}</div>
                <div className="text-[8px] font-black text-slate-900 leading-tight">{st.hi}</div>
                <div className="text-[6.5px] text-slate-500 leading-tight">{st.en}</div>
              </div>
              {i < 6 && (
                <span className="text-[#D34E17] font-black text-xs hidden sm:inline">➔</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 4. BOTTOM TWO BOXES: REPORT DELIVERY + KEY BENEFITS */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-1.5">
        {/* Report Delivery */}
        <div className="md:col-span-6 bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="bg-[#0A1D37] text-white text-[9px] font-bold px-2 py-0.5 rounded mb-1 flex items-center justify-between">
            <span>रिपोर्ट डिलिवरी (Report Delivery)</span>
            <span className="text-[7.5px] text-amber-300">Dossiers</span>
          </div>
          <div className="grid grid-cols-5 gap-1 text-center">
            {[
              { title: "दैनिक ब्रीफिंग", sub: "Daily Brief", pages: "2 पेज", icon: "📰" },
              { title: "साप्ताहिक रिपोर्ट", sub: "Weekly Report", pages: "10 पेज", icon: "📅" },
              { title: "मासिक विभागीय", sub: "Monthly Report", pages: "25 पेज", icon: "📑" },
              { title: "त्रैमासिक रैंकिंग", sub: "Quarterly Ranking", pages: "30 पेज", icon: "📊" },
              { title: "वार्षिक विकास", sub: "Annual Development", pages: "100 पेज", icon: "📖" },
            ].map((rep) => (
              <div key={rep.sub} className="bg-slate-50 p-1 rounded border border-slate-200">
                <span className="text-[11px]">{rep.icon}</span>
                <div className="text-[7.5px] font-black text-slate-800 leading-tight">{rep.title}</div>
                <div className="text-[6.5px] text-slate-500 leading-tight">{rep.sub}</div>
                <div className="text-[7px] font-bold text-[#D34E17] mt-0.5 font-mono">({rep.pages})</div>
              </div>
            ))}
          </div>
        </div>

        {/* Key Benefits */}
        <div className="md:col-span-6 bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="bg-[#0A1D37] text-white text-[9px] font-bold px-2 py-0.5 rounded mb-1 flex items-center justify-between">
            <span>मुख्य लाभ (Key Benefits)</span>
            <span className="text-[7.5px] text-emerald-400">Governance Value</span>
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[8px] text-slate-700">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>तथ्य-आधारित त्वरित निर्णय</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>जिला एवं विभागों में जवाबदेही</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>रैंकिंग सुधार एवं विकास में गति</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>जन समस्याओं का त्वरित समाधान</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>परियोजनाओं की समयबद्ध पूर्णता</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>अन्य राज्यों के सफल मॉडलों का अपनायन</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
