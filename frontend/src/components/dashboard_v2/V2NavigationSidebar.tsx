"use client";

import React from "react";
import Link from "next/link";
import {
  Home,
  Trophy,
  ShieldAlert,
  AlertTriangle,
  Megaphone,
  TrendingUp,
  Landmark,
  MapPin,
  Building2,
  MessageSquareWarning,
  Radio,
  Lightbulb,
  CalendarDays,
} from "lucide-react";
import { Nav3DIcon } from "@/components/layout/Nav3DIcon";

export function V2NavigationSidebar() {
  const items = [
    {
      id: "dashboard",
      title: "Dashboard",
      icon: Home,
      href: "/",
      isActive: true,
      badge: "मुख्य",
    },
    {
      id: "nav-national-ranking",
      title: "1. Ranking",
      icon: Trophy,
      href: "/national-ranking",
      badge: "Mod 1",
    },
    {
      id: "law-and-order",
      title: "2. Law/Order",
      icon: ShieldAlert,
      href: "/law-and-order",
      badge: "Mod 2",
    },
    {
      id: "announcements",
      title: "3. Directives",
      icon: Megaphone,
      href: "/announcements",
      badge: "Mod 3",
    },
    {
      id: "nav-economic",
      title: "4. Economy",
      icon: TrendingUp,
      href: "/economic",
      badge: "Mod 4",
    },
    {
      id: "nav-finance",
      title: "5. Finance",
      icon: Landmark,
      href: "/financial-intelligence",
      badge: "Mod 5",
    },
    {
      id: "districts",
      title: "Districts",
      icon: MapPin,
      href: "/districts",
      badge: "38 Dist",
    },
    {
      id: "departments",
      title: "Depts",
      icon: Building2,
      href: "/departments",
      badge: "44 Dept",
    },
    {
      id: "grievances",
      title: "Grievances",
      icon: MessageSquareWarning,
      href: "/grievances",
      badge: "Mod 8",
    },
    {
      id: "media",
      title: "Media",
      icon: Radio,
      href: "/media",
      badge: "Mod 9",
    },
    {
      id: "nav-innovation",
      title: "Innovation",
      icon: Lightbulb,
      href: "/other-states-intelligence",
      badge: "Mod 10",
    },
    {
      id: "upcoming-events",
      title: "Events",
      icon: CalendarDays,
      href: "/upcoming-events",
      badge: "State",
    },
  ];

  return (
    <div className="w-full h-full bg-white rounded-xl border border-slate-200 shadow-sm p-1 flex flex-col justify-between min-w-0 overflow-hidden">
      <div className="flex flex-col space-y-0.5 min-w-0">
        {items.map((item) => {
          if (item.isActive) {
            return (
              <Link
                key={item.id}
                href={item.href}
                className="bg-gradient-to-r from-[#F04419] to-[#D4380D] text-white rounded-lg p-1 sm:p-1.5 flex items-center justify-between gap-1 shadow-xs font-bold text-[9.5px] sm:text-[10px] leading-tight"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Nav3DIcon name={item.id} size="sm" isActive={true} />
                  <span className="whitespace-nowrap">{item.title}</span>
                </div>
                {item.badge && (
                  <span className="hidden xl:inline-block text-[7.5px] bg-white/20 text-white px-1 py-0.2 rounded font-mono shrink-0">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              className="text-slate-700 hover:text-[#D4380D] hover:bg-orange-50 rounded-lg p-1 sm:p-1.5 flex items-center justify-between gap-1 transition-colors font-medium text-[9.5px] sm:text-[10px] leading-tight group"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <Nav3DIcon name={item.id} size="sm" isActive={false} />
                <span className="whitespace-nowrap group-hover:font-semibold">{item.title}</span>
              </div>
              {item.badge && (
                <span className="hidden xl:inline-block text-[7.5px] bg-slate-100 text-slate-500 group-hover:bg-amber-100 group-hover:text-amber-900 px-1 py-0.2 rounded font-mono shrink-0">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Emergency Quick Dispatch & System Status Dock at Bottom of Left Rail */}
      <div className="mt-1 pt-1 border-t border-slate-200/80 bg-gradient-to-b from-amber-50/70 to-orange-50/50 rounded-lg p-1 text-[7.5px] space-y-1 shrink-0">
        <div className="flex items-center justify-between font-bold text-slate-700">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[8px] font-black">कमांड हेल्पडेस्क</span>
          </span>
          <span className="text-[6.5px] text-emerald-700 font-bold bg-emerald-100 px-1 py-0.2 rounded font-mono">
            LIVE
          </span>
        </div>
        <div className="grid grid-cols-2 gap-0.5 text-[7px] font-semibold text-slate-700">
          <div className="bg-white/90 p-0.5 rounded border border-slate-200 text-center shadow-2xs">
            🚨 डायल 112
          </div>
          <div className="bg-white/90 p-0.5 rounded border border-slate-200 text-center shadow-2xs">
            📞 1076 CM
          </div>
        </div>
        <div className="text-[6.5px] text-slate-500 text-center font-mono pt-0.5">
          24×7 आपातकालीन रिस्पॉन्स
        </div>
      </div>
    </div>
  );
}
