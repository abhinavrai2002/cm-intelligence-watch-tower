"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  Clock,
  Shield,
  Activity,
  Menu,
  Sparkles,
  Radio,
  Layers,
  ChevronDown,
  Languages,
  CalendarDays,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  onToggleMobile: () => void;
  collapsed: boolean;
}

export function AppHeader({ onToggleMobile, collapsed }: AppHeaderProps) {
  const [currentDateTime, setCurrentDateTime] = useState<string>("");
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentDateTime(
        now.toLocaleString("en-IN", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-gradient-to-r from-[#FFFDF9] via-[#FAF6F0] to-[#F5EFE6] text-slate-900 border-b-2 border-[#D34E17] sticky top-0 z-20 shadow-xs">
      {/* Main Top Header Strip */}
      <div className="px-3 sm:px-4 md:px-6 py-2 flex items-center justify-between gap-3">
        {/* Left Section: Bihar Government Branding */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleMobile}
            className="md:hidden p-1.5 text-slate-700 hover:text-slate-900 rounded-md hover:bg-slate-200"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link href="/" className="flex items-center gap-2.5 group">
            {/* Bodhi Tree Government Motif Emblem */}
            <div className="relative w-10 h-10 rounded-full bg-gradient-to-b from-[#FFF5E6] to-[#FFE0B2] border-2 border-[#D34E17] flex items-center justify-center p-1 shadow-xs shrink-0">
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Bodhi Tree Symbolism */}
                <circle cx="50" cy="50" r="46" stroke="#92400E" strokeWidth="3" />
                <path
                  d="M50 20 C40 32, 25 45, 30 65 C35 78, 50 82, 50 82 C50 82, 65 78, 70 65 C75 45, 60 32, 50 20 Z"
                  fill="#78350F"
                />
                <circle cx="50" cy="38" r="8" fill="#D97706" />
                <circle cx="38" cy="52" r="6" fill="#D97706" />
                <circle cx="62" cy="52" r="6" fill="#D97706" />
                <path d="M50 82 L50 60" stroke="#451A03" strokeWidth="4" />
              </svg>
              <span className="absolute -bottom-1 text-[8px] font-bold bg-[#D34E17] text-white px-1 rounded-xs tracking-tighter">
                BIHAR
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-xs md:text-sm font-black text-slate-900 tracking-wide flex items-center gap-1.5 leading-none">
                <span>बिहार सरकार</span>
                <span className="text-[#D34E17] text-[10px] font-bold border border-[#D34E17]/40 px-1 rounded bg-[#FFF5E6]">
                  GOVERNMENT OF BIHAR
                </span>
              </span>
              <span className="text-[10px] text-slate-600 font-medium tracking-tight mt-0.5 hidden sm:block">
                मंत्रिमंडल सचिवालय • Cabinet Secretariat
              </span>
            </div>
          </Link>
        </div>

        {/* Center Section: CM INTELLIGENCE WATCHTOWER Title & Hindi Subtitle */}
        <div className="hidden 2xl:flex flex-col items-center text-center px-2">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D34E17]" />
            <h1 className="text-sm font-black tracking-wider uppercase text-[#0A1D37] font-sans drop-shadow-xs">
              CM <span className="text-[#D34E17]">WATCHTOWER</span>
            </h1>
            <span className="w-1.5 h-1.5 rounded-full bg-[#D34E17]" />
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[11px] font-bold text-[#D34E17] tracking-wide">
              मुख्यमंत्री वॉचटावर
            </span>
            <span className="text-slate-400 text-[9px]">•</span>
            <span className="text-[9px] bg-[#0A1D37] text-white px-2 py-0.2 rounded-full font-bold">
              समेकित शासन, सतत निगरानी और त्वरित निर्णय सहायता प्रणाली
            </span>
          </div>
        </div>

        {/* Right Section: Platform Branding, System Status & CM Samrat Picture */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Quick Access Language Converter Pill */}
          <Link
            href="/language-converter"
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-orange-950 bg-gradient-to-r from-amber-50 to-orange-100 hover:from-amber-100 hover:to-orange-200 border border-orange-300 rounded-lg transition-all shadow-2xs cursor-pointer hover:border-orange-400"
            title="द्विभाषी अनुवादक (English ⇄ हिन्दी Converter)"
          >
            <Languages className="w-3.5 h-3.5 text-orange-600" />
            <span>Eng ⇄ हिं अनुवादक</span>
          </Link>

          {/* Quick Access Bihar Govt Upcoming Events Pill */}
          <Link
            href="/upcoming-events"
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-blue-950 bg-gradient-to-r from-blue-50 to-indigo-100 hover:from-blue-100 hover:to-indigo-200 border border-blue-300 rounded-lg transition-all shadow-2xs cursor-pointer hover:border-blue-400"
            title="बिहार सरकार के आगामी कार्यक्रम (Upcoming Bihar Govt Events)"
          >
            <CalendarDays className="w-3.5 h-3.5 text-blue-600" />
            <span>📅 आगामी कार्यक्रम</span>
          </Link>

          {/* Quick Access Law & Order Watchtower Pill */}
          <Link
            href="/law-and-order"
            className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-rose-950 bg-gradient-to-r from-rose-50 to-red-100 hover:from-rose-100 hover:to-red-200 border border-rose-300 rounded-lg transition-all shadow-2xs cursor-pointer hover:border-rose-400"
            title="कानून एवं व्यवस्था वॉचटावर (Law & Order Watchtower)"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            <span>कानून-व्यवस्था</span>
          </Link>
          {/* Live System Connectivity Pill */}
          <div className="hidden sm:flex items-center gap-1.5 bg-emerald-50 border border-emerald-400/60 px-2 py-0.5 rounded-full shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <div className="flex flex-col text-left">
              <span className="text-[9.5px] font-bold text-emerald-800 leading-tight">
                लाइव सिस्टम • Online
              </span>
              <span className="text-[7.5px] text-emerald-600 font-mono hidden md:block">
                38 Districts Synchronized
              </span>
            </div>
          </div>

          {/* Real-time IST Clock */}
          <div className="hidden 2xl:flex items-center gap-1.5 bg-white border border-slate-300 px-2 py-1 rounded text-xs text-slate-700 font-mono shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-[#D34E17]" />
            <span className="font-semibold text-[11px]">{currentDateTime || "IST Live"}</span>
          </div>

          {/* Alerts Bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotificationMenu(!showNotificationMenu)}
              className="p-1.5 text-slate-700 hover:text-slate-900 rounded-lg bg-white border border-slate-300 hover:border-[#D34E17] relative transition-colors shadow-2xs"
              title="State Emergency & Priority Alerts"
            >
              <Bell className="w-4 h-4 text-slate-700" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#C83D3D] rounded-full ring-2 ring-white" />
            </button>

            {showNotificationMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-300 rounded-lg shadow-2xl py-2 z-50 text-xs text-slate-800">
                <div className="px-3 py-1.5 border-b border-slate-200 flex items-center justify-between">
                  <span className="font-bold text-slate-900">उच्च प्राथमिकता अलर्ट</span>
                  <span className="text-[10px] font-bold bg-[#C83D3D] px-1.5 py-0.2 rounded text-white">
                    6 Critical
                  </span>
                </div>
                <div className="p-2 space-y-1.5">
                  <div className="p-2 bg-amber-50/70 rounded border border-amber-200 text-[11px]">
                    <span className="font-bold text-amber-900 block">Kosi Embankment Alert</span>
                    <span className="text-slate-600 text-[10px]">Birpur barrage discharge monitoring active.</span>
                  </div>
                  <div className="p-2 bg-emerald-50/70 rounded border border-emerald-200 text-[11px]">
                    <span className="font-bold text-emerald-900 block">Har Ghar Nal Ka Jal</span>
                    <span className="text-slate-600 text-[10px]">District review completed in Nalanda & Patna.</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* CM Shri Samrat Choudhary Portrait Badge (TOP RIGHT) */}
          <div className="flex items-center gap-2 pl-2 sm:pl-2.5 border-l border-slate-300">
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-[#D34E17] shadow-sm overflow-hidden bg-gradient-to-b from-[#FFF6DF] to-[#FCE3A2] shrink-0">
              <img
                src="/images/cm_samrat_official.jpg"
                alt="माननीय मुख्यमंत्री श्री सम्राट चौधरी"
                className="w-full h-full object-cover object-top mix-blend-multiply"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/images/v2_cm_portrait.png";
                }}
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white" />
            </div>
            <div className="hidden sm:flex flex-col text-left leading-tight">
              <span className="text-[11px] font-black text-slate-900 tracking-tight">
                श्री सम्राट चौधरी
              </span>
              <span className="text-[9px] font-bold text-[#D34E17]">
                मुख्यमंत्री, बिहार
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Bihar Tri-color / Accent Border Understrip */}
      <div className="h-0.5 bg-gradient-to-r from-[#D34E17] via-white to-[#32944B]" />
    </header>
  );
}
