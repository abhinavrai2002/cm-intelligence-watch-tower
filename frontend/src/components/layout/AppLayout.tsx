"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { AppSidebar } from "./AppSidebar";
import { AppHeader } from "./AppHeader";
import { cn } from "@/lib/utils";
import { GlobalAIProvider } from "@/context/GlobalAIContext";
import { GlobalAIAssistant } from "@/components/copilot/GlobalAIAssistant";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHomePage = pathname === "/";

  return (
    <GlobalAIProvider>
      {isHomePage ? (
        // Dedicated full-frame layout on homepage matching executive reference image
        <div className="min-h-screen w-full max-w-full bg-[#ECE7DF] text-slate-900 flex flex-col font-sans antialiased overflow-x-hidden selection:bg-[#E87924] selection:text-white">
          <main className="flex-1 w-full max-w-full p-0.5 sm:p-1 md:p-1.5 mx-auto overflow-x-hidden flex flex-col">
            {children}
          </main>
        </div>
      ) : (
        <div className="min-h-screen bg-[#FAF8F5] text-slate-900 flex font-sans antialiased selection:bg-[#D34E17] selection:text-white">
          {/* Sidebar (Desktop and Mobile Drawer with vibrant Orange background) */}
          <AppSidebar
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed(!collapsed)}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />

          {/* Main Content Area (Off-white / Light theme) */}
          <div
            className={cn(
              "flex-1 flex flex-col min-h-screen transition-all duration-200 ease-in-out bg-[#FAF8F5] overflow-x-hidden",
              collapsed ? "md:ml-16" : "md:ml-64"
            )}
          >
            <AppHeader
              onToggleMobile={() => setMobileOpen(true)}
              collapsed={collapsed}
            />
            <main className="flex-1 p-2 sm:p-4 md:p-5 max-w-[1780px] w-full mx-auto">
              {children}
            </main>
          </div>
        </div>
      )}

      {/* Global AI Governance Copilot (Accessible across all routes) */}
      <GlobalAIAssistant />
    </GlobalAIProvider>
  );
}

