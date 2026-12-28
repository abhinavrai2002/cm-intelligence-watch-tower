"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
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
  Sparkles,
  FileText,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ShieldAlert,
  Languages,
  CalendarDays,
  X,
} from "lucide-react";
import { NAVIGATION_CONFIG, NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Nav3DIcon, Brand3DEmblem } from "./Nav3DIcon";

// Map icon string name to Lucide component
const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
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
  Sparkles,
  FileText,
  BarChart3,
  Settings,
  ShieldCheck,
  ShieldAlert,
  Languages,
  CalendarDays,
};

interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AppSidebarProps) {
  const pathname = usePathname();

  const renderNavGroup = (title: string, hindiSubtitle: string, items: NavItem[]) => (
    <div className="py-2">
      {!collapsed && (
        <div className="px-3 mb-1.5 flex items-baseline justify-between select-none">
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-200 drop-shadow-2xs">
            {title}
          </span>
          <span className="text-[9px] text-amber-100/90 font-bold">
            {hindiSubtitle}
          </span>
        </div>
      )}
      <ul className="space-y-0.5">
        {items.map((item) => {
          const Icon = iconMap[item.iconName] || LayoutDashboard;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <li key={item.id}>
              <Link
                href={item.href}
                onClick={onCloseMobile}
                title={collapsed ? `${item.title} (${item.hindiTitle})` : undefined}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-1.5 rounded-md text-xs transition-all relative group select-none",
                  isActive
                    ? "bg-[#541400] text-white font-black shadow-inner border-l-4 border-amber-300 pl-2.5"
                    : "text-white/90 hover:text-white hover:bg-black/15 border-l-4 border-transparent pl-2.5",
                  collapsed && "justify-center px-2 border-l-0 pl-0"
                )}
              >
                <Nav3DIcon
                  name={item.iconName || item.id}
                  isActive={isActive}
                  size="md"
                />

                {!collapsed && (
                  <div className="flex-1 min-w-0 flex items-center justify-between gap-1">
                    <div className="truncate">
                      <span className="font-bold block truncate leading-tight">
                        {item.title}
                      </span>
                      {item.hindiTitle && (
                        <span
                          className={cn(
                            "text-[10px] font-medium block truncate leading-tight",
                            isActive ? "text-amber-200" : "text-amber-100/70"
                          )}
                        >
                          {item.hindiTitle}
                        </span>
                      )}
                    </div>
                    {item.badge && (
                      <span
                        className={cn(
                          "text-[9px] px-1 py-0.2 rounded font-mono shrink-0",
                          isActive
                            ? "bg-amber-400 text-slate-950 font-black shadow-xs"
                            : "bg-black/25 text-amber-100 border border-amber-300/30"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const overviewItems = NAVIGATION_CONFIG.filter((n) => n.category === "OVERVIEW");
  const coreModules = NAVIGATION_CONFIG.filter((n) => n.category === "CORE_MODULES");
  const executiveTools = NAVIGATION_CONFIG.filter((n) => n.category === "EXECUTIVE_TOOLS");
  const systemItems = NAVIGATION_CONFIG.filter((n) => n.category === "SYSTEM");

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#D34E17] via-[#C03E0B] to-[#992E06] text-white border-r-2 border-[#802503] shadow-2xl select-none relative overflow-hidden">
      {/* Official Watermark: Hon'ble CM Shri Samrat Choudhary */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] z-0 overflow-hidden select-none"
      >
        <div
          className="w-full h-full bg-no-repeat transition-all duration-300"
          style={{
            backgroundImage: `url('/images/cm_samrat_watermark.jpg')`,
            backgroundPosition: "center bottom",
            backgroundSize: "cover",
            mixBlendMode: "multiply",
            opacity: 0.28,
            filter: "contrast(125%) brightness(105%)",
            maskImage:
              "radial-gradient(ellipse 85% 75% at 50% 80%, black 30%, rgba(0,0,0,0.4) 65%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 85% 75% at 50% 80%, black 30%, rgba(0,0,0,0.4) 65%, transparent 100%)",
          }}
        />
      </div>

      {/* Brand Header */}
      <div className="h-16 px-3 flex items-center justify-between border-b border-amber-400/30 shrink-0 bg-[#B83E0E]/90 backdrop-blur-xs relative z-10">
        <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
          <Brand3DEmblem />
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="text-xs font-black tracking-wider uppercase text-white truncate flex items-center gap-1">
                <span>CM WATCHTOWER</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
              </span>
              <span className="text-[10px] text-amber-100 font-bold tracking-tight truncate">
                बिहार शासन
              </span>
            </div>
          )}
        </Link>

        {/* Desktop Collapse Button */}
        <button
          onClick={onToggleCollapse}
          className="hidden md:flex p-1.5 text-amber-200 hover:text-white rounded hover:bg-black/20 transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        {/* Mobile Close Button */}
        <button
          onClick={onCloseMobile}
          className="md:hidden p-1.5 text-amber-200 hover:text-white rounded hover:bg-black/20"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links Scrollable List */}
      <div className="flex-1 overflow-y-auto px-2 py-2 divide-y divide-amber-400/20 custom-scrollbar space-y-1 relative z-10">
        {renderNavGroup("Dashboard", "डैशबोर्ड", overviewItems)}
        {renderNavGroup("Core Modules", "कोर मॉड्यूल", coreModules)}
        {renderNavGroup("Decision Support", "निर्णय सहायता", executiveTools)}
        {renderNavGroup("Administration", "प्रशासन", systemItems)}
      </div>

      {/* Footer Status Pill */}
      {!collapsed && (
        <div className="p-2.5 border-t border-amber-400/30 bg-[#802503]/90 backdrop-blur-xs shrink-0 relative z-10">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-white">
                लाइव कमांड रूम • Live Hub
              </span>
              <span className="text-[8.5px] text-amber-200/90 font-mono">
                16 Modules Synchronized
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={cn(
          "hidden md:block fixed inset-y-0 left-0 z-30 transition-all duration-200 ease-in-out shadow-xl",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Mobile Drawer Panel */}
      <aside
        className={cn(
          "md:hidden fixed inset-y-0 left-0 z-50 w-72 transition-transform duration-300 ease-in-out shadow-2xl",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
