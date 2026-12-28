"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface Nav3DIconProps {
  name: string; // Nav item id, iconName, or key
  isActive?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * 3D High-Gloss Tactile Icons for CM Watchtower Navigation
 * Inspired by modern premium 3D app icons (Facebook, Instagram, X, WhatsApp, YouTube)
 * Features multi-stop vibrant gradients, specular glass reflection crescent,
 * beveled 3D rim highlights, deep floating shadows, and crisp white 3D embossed glyphs.
 */
export function Nav3DIcon({
  name,
  isActive = false,
  size = "md",
  className,
}: Nav3DIconProps) {
  const norm = (name || "").toLowerCase().trim();

  // Size dimensions
  const sizeClasses = {
    sm: "w-6 h-6 rounded-md",
    md: "w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-lg sm:rounded-xl",
    lg: "w-9 h-9 rounded-xl",
  }[size];

  const glyphSize = {
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  }[size];

  // Specific 3D Styling Configuration for each Navigation Item
  let gradient = "from-[#1877F2] via-[#0C63D4] to-[#00449E]"; // Default Facebook Royal Blue
  let glowColor = "rgba(24, 119, 242, 0.4)";
  let renderGlyph = null;

  // 1. DASHBOARD / OVERVIEW (Facebook 3D Royal Blue Style)
  if (
    norm.includes("dashboard") ||
    norm.includes("overview") ||
    norm === "home" ||
    norm === "layoutdashboard"
  ) {
    gradient = "from-[#2A85FF] via-[#0062FF] to-[#003BB3]";
    glowColor = "rgba(0, 98, 255, 0.5)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 4.5A1.5 1.5 0 014.5 3h5A1.5 1.5 0 0111 4.5v5A1.5 1.5 0 019.5 11h-5A1.5 1.5 0 013 9.5v-5zM13 4.5A1.5 1.5 0 0114.5 3h5A1.5 1.5 0 0121 4.5v3A1.5 1.5 0 0119.5 9h-5A1.5 1.5 0 0113 7.5v-3zM3 14.5A1.5 1.5 0 014.5 13h5a1.5 1.5 0 011.5 1.5v5A1.5 1.5 0 019.5 21h-5A1.5 1.5 0 013 19.5v-5zM13 12.5a1.5 1.5 0 011.5-1.5h5a1.5 1.5 0 011.5 1.5v7a1.5 1.5 0 01-1.5 1.5h-5a1.5 1.5 0 01-1.5-1.5v-7z" />
      </svg>
    );
  }

  // 2. NATIONAL RANKINGS (Module 1 - 3D Gold Trophy Champions Style)
  else if (norm.includes("ranking") || norm.includes("trophy")) {
    gradient = "from-[#FFD700] via-[#F59E0B] to-[#B45309]";
    glowColor = "rgba(245, 158, 11, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path d="M5.25 3A2.25 2.25 0 003 5.25v.5C3 8.32 5.08 10.4 7.6 10.48a6.52 6.52 0 003.65 3.25V17H9a1 1 0 00-1 1v2a1 1 0 001 1h6a1 1 0 001-1v-2a1 1 0 00-1-1h-2.25v-3.27a6.52 6.52 0 003.65-3.25C18.92 10.4 21 8.32 21 5.75v-.5A2.25 2.25 0 0018.75 3h-13.5zM4.5 5.25a.75.75 0 01.75-.75h1.5v4.32C5.35 8.44 4.5 7.19 4.5 5.75v-.5zm15 0v.5c0 1.44-.85 2.69-2.25 3.07V4.5h1.5a.75.75 0 01.75.75z" />
      </svg>
    );
  }

  // 3. CM ANNOUNCEMENTS (Module 2 - YouTube / Radiant Scarlet Megaphone Style)
  else if (norm.includes("announcement") || norm.includes("megaphone") || norm === "bell") {
    gradient = "from-[#FF416C] via-[#FF4B2B] to-[#C9002B]";
    glowColor = "rgba(255, 65, 108, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.75 9.04L8.85 4.67A2 2 0 006 6.53v4.97H4.5A2.5 2.5 0 002 14v1.5A2.5 2.5 0 004.5 18H6v1.5a2 2 0 002.85 1.83l10.9-4.37a2 2 0 001.25-1.85V10.9a2 2 0 00-1.25-1.86zM6 13.5v-2h6.5v2H6zm14.5 1.57L9.5 19.5v-3H13a1 1 0 000-2H9.5v-7l11 4.4v3.17z" />
      </svg>
    );
  }

  // 4. DISTRICT PERFORMANCE (38 Districts - Google Maps / Apple Emerald Jade Style)
  else if (norm.includes("district") || norm.includes("mappin")) {
    gradient = "from-[#00E676] via-[#00C853] to-[#007E33]";
    glowColor = "rgba(0, 200, 83, 0.5)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
      </svg>
    );
  }

  // 5. DEPARTMENT PERFORMANCE (44 Depts - Royal Violet Secretariat Style)
  else if (norm.includes("department") || norm.includes("building")) {
    gradient = "from-[#A855F7] via-[#7C3AED] to-[#4C1D95]";
    glowColor = "rgba(124, 58, 237, 0.5)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M3 2.25a.75.75 0 00-.75.75v18a.75.75 0 00.75.75h18a.75.75 0 00.75-.75V3a.75.75 0 00-.75-.75H3zM6 6a.75.75 0 01.75-.75h2.5A.75.75 0 0110 6v1.5a.75.75 0 01-.75.75h-2.5A.75.75 0 016 7.5V6zm0 4.5a.75.75 0 01.75-.75h2.5a.75.75 0 01.75.75v1.5a.75.75 0 01-.75.75h-2.5a.75.75 0 01-.75-.75v-1.5zm0 4.5a.75.75 0 01.75-.75h2.5a.75.75 0 01.75.75v1.5a.75.75 0 01-.75.75h-2.5a.75.75 0 01-.75-.75v-1.5zm8-9a.75.75 0 00-.75.75v1.5c0 .414.336.75.75.75h2.5A.75.75 0 0018 7.5V6a.75.75 0 00-.75-.75h-2.5zm-.75 5.25a.75.75 0 01.75-.75h2.5a.75.75 0 01.75.75v1.5a.75.75 0 01-.75.75h-2.5a.75.75 0 01-.75-.75v-1.5zm.75 3.75a.75.75 0 00-.75.75v1.5c0 .414.336.75.75.75h2.5a.75.75 0 00.75-.75v-1.5a.75.75 0 00-.75-.75h-2.5z" clipRule="evenodd" />
      </svg>
    );
  }

  // 6. PUBLIC GRIEVANCE (Module 6 - WhatsApp / Jade Bubble Style)
  else if (norm.includes("grievance") || norm.includes("message") || norm.includes("shikayat")) {
    gradient = "from-[#25D366] via-[#128C7E] to-[#075E54]";
    glowColor = "rgba(37, 211, 102, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M4.804 21.644A6.707 6.707 0 006 21.75a6.721 6.721 0 003.583-1.029c.774.182 1.584.279 2.417.279 5.322 0 9.75-3.97 9.75-9 0-5.03-4.428-9-9.75-9s-9.75 3.97-9.75 9c0 2.409 1.025 4.587 2.674 6.192.232.226.277.428.254.543a3.73 3.73 0 01-.814 1.686.75.75 0 00.444 1.223zM12 9a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3A.75.75 0 0112 9zm0 6.5a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
      </svg>
    );
  }

  // 7. MEDIA & PUBLIC ISSUES (Module 7 - Instagram Ultra Multi-Gradient Style)
  else if (norm.includes("media") || norm.includes("radio") || norm.includes("broadcast")) {
    gradient = "from-[#833AB4] via-[#FD1D1D] to-[#FCB045]";
    glowColor = "rgba(253, 29, 29, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 20.3a1 1 0 001.35 1.35l2.69-.62C9.93 21.26 10.94 21.5 12 21.5c4.97 0 9-4.03 9-9s-4.03-9-9-9zm0 4a5 5 0 015 5c0 1.22-.44 2.34-1.17 3.2l-.4.47-.47-.4A3.01 3.01 0 0012 14.5a3 3 0 01-3-3c0-.6.18-1.16.48-1.63l.4-.47-.4-.47A4.96 4.96 0 0112 7zm0 3a2 2 0 100 4 2 2 0 000-4z" />
      </svg>
    );
  }

  // 8. ECONOMIC & INVESTMENT (Module 5 - Bullion & Growth Mint Style)
  else if (norm.includes("economic") || norm.includes("investment") || norm.includes("trending")) {
    gradient = "from-[#00F260] via-[#0575E6] to-[#02298A]";
    glowColor = "rgba(0, 242, 96, 0.5)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M15.22 6.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L17.94 12l-2.72-2.72a.75.75 0 010-1.06zM3.75 12a.75.75 0 01.75-.75h14a.75.75 0 010 1.5h-14a.75.75 0 01-.75-.75z" clipRule="evenodd" />
        <path d="M12.97 3.97a.75.75 0 011.06 0l7.25 7.25a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 11-1.06-1.06l5.97-5.97H3.75a.75.75 0 010-1.5h15.19l-5.97-5.97a.75.75 0 010-1.06z" />
      </svg>
    );
  }

  // 9. DISASTER MANAGEMENT (Telemetry - 3D Safety Siren Alert Style)
  else if (norm.includes("disaster") || norm.includes("emergency") || norm.includes("alert")) {
    gradient = "from-[#FF2A6D] via-[#D00000] to-[#7F0000]";
    glowColor = "rgba(255, 42, 109, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
      </svg>
    );
  }

  // 10. FINANCIAL PROGRESS (Module 9 - Reserve Bank Vault Gold Style)
  else if (norm.includes("financ") || norm.includes("landmark") || norm.includes("bank")) {
    gradient = "from-[#FBBF24] via-[#D97706] to-[#78350F]";
    glowColor = "rgba(217, 119, 6, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L2 7v2h20V7L12 2zm-8 8v8h3v-8H4zm6 0v8h3v-8h-3zm6 0v8h3v-8h-3zM2 20v2h20v-2H2z" />
      </svg>
    );
  }

  // 11. OTHER STATES INNOVATION (Module 10 - Cyber Cyan Edison Bulb Style)
  else if (norm.includes("innovation") || norm.includes("lightbulb") || norm.includes("other-states")) {
    gradient = "from-[#00E5FF] via-[#00A0FF] to-[#0051C7]";
    glowColor = "rgba(0, 229, 255, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2a7 7 0 00-7 7c0 2.38 1.19 4.47 3 5.74V17a1 1 0 001 1h6a1 1 0 001-1v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 00-7-7zm-3 18a1 1 0 001 1h4a1 1 0 001-1v-1H9v1z" />
      </svg>
    );
  }

  // 12. AI INTELLIGENCE (Cosmic Holographic Star Style)
  else if (norm.includes("ai") || norm.includes("sparkles") || norm.includes("assistant") || norm.includes("copilot")) {
    gradient = "from-[#F43F5E] via-[#8B5CF6] to-[#3B82F6]";
    glowColor = "rgba(139, 92, 246, 0.6)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l2.4 6.8 6.8 2.4-6.8 2.4L12 20.4l-2.4-6.8-6.8-2.4 6.8-2.4L12 2zm7 13l1.2 3.4 3.4 1.2-3.4 1.2L19 24l-1.2-3.4-3.4-1.2 3.4-1.2L19 15zM6 4l1 2.8 2.8 1-2.8 1L6 11.6l-1-2.8L2.2 7.8 5 6.8 6 4z" />
      </svg>
    );
  }

  // 13. CM DIRECTIVES (Module 14 - Royal Sapphire Mandate Style)
  else if (norm.includes("directive") || norm.includes("filetext")) {
    gradient = "from-[#38BDF8] via-[#0284C7] to-[#0369A1]";
    glowColor = "rgba(2, 132, 199, 0.5)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M5.625 1.5H9a3.75 3.75 0 013.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 013.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 01-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875zM9.75 14.25a.75.75 0 000 1.5H15a.75.75 0 000-1.5H9.75zm0 3a.75.75 0 000 1.5h3a.75.75 0 000-1.5h-3z" clipRule="evenodd" />
        <path d="M14.25 5.25a5.23 5.23 0 00-1.279-3.434 9.768 9.768 0 016.963 6.963A5.23 5.23 0 0016.5 7.5h-1.875a.375.375 0 01-.375-.375V5.25z" />
      </svg>
    );
  }

  // 14. REPORTS & ANALYTICS (Module 15 - 3D Column Chart Sunset Style)
  else if (norm.includes("report") || norm.includes("barchart")) {
    gradient = "from-[#FB923C] via-[#EA580C] to-[#C2410C]";
    glowColor = "rgba(234, 88, 12, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 19h16v2H2V4h2v15zm3-2h2.5V9H7v8zm4.5 0H14V5h-2.5v12zm4.5 0h2.5v-6H16v6z" />
      </svg>
    );
  }

  // 15. SECURITY & ADMINISTRATION (Module 16 - X / Obsidian Titanium Style)
  else if (norm.includes("security") || norm.includes("admin") || norm.includes("shield")) {
    gradient = "from-[#475569] via-[#1E293B] to-[#020617]";
    glowColor = "rgba(30, 41, 59, 0.65)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
      </svg>
    );
  }

  // 16. SETTINGS / CONFIGURATION (Metallic Chrome Gear Style)
  else if (norm.includes("setting") || norm.includes("config")) {
    gradient = "from-[#94A3B8] via-[#64748B] to-[#334155]";
    glowColor = "rgba(100, 116, 139, 0.5)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.493 7.493 0 00-.986.57c-.166.115-.314.126-.418.067L6.07 5.143c-.812-.46-1.838-.205-2.344.595l-1.06 1.674c-.506.8-.328 1.838.418 2.4l1.01.76c.105.08.136.21.092.373a7.433 7.433 0 00-.001 1.118c.044.163.013.293-.092.373l-1.01.76c-.746.562-.924 1.6-.418 2.4l1.06 1.674c.506.8 1.532 1.055 2.344.595l1.279-.731c.104-.059.252-.048.418.067.31.217.64.408.986.57.182.088.277.228.297.349l.178 1.071c.151.904.933 1.567 1.85 1.567h2.12c.917 0 1.699-.663 1.85-1.567l.178-1.072c.02-.12.115-.26.297-.349.347-.16.677-.352.986-.57.166-.115.314-.126.418-.067l1.28.731c.811.46 1.837.205 2.343-.595l1.06-1.674c.506-.8.329-1.838-.417-2.4l-1.01-.76c-.105-.08-.136-.21-.092-.373a7.433 7.433 0 000-1.118c-.044-.163-.013-.293.092-.373l1.01-.76c.746-.562.924-1.6.418-2.4l-1.06-1.674c-.506-.8-1.532-1.055-2.344-.595l-1.28.731c-.104.059-.252.048-.418-.067a7.493 7.493 0 00-.986-.57c-.182-.088-.277-.228-.297-.349l-.178-1.071A1.875 1.875 0 0013.198 2.25h-2.12zM12 9a3 3 0 100 6 3 3 0 000-6z" clipRule="evenodd" />
      </svg>
    );
  }

  // 17. LANGUAGE CONVERTER (Bilingual English <-> Hindi Translation)
  else if (norm.includes("language") || norm.includes("translat") || norm.includes("convert")) {
    gradient = "from-[#FF9966] via-[#FF5E62] to-[#D34E17]";
    glowColor = "rgba(255, 94, 98, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m5 8 6 6" />
        <path d="m4 14 6-6 2-3" />
        <path d="M2 5h12" />
        <path d="M7 2h1" />
        <path d="m22 22-5-10-5 10" />
        <path d="M14 18h6" />
      </svg>
    );
  }

  // 18. UPCOMING GOVT EVENTS (State Calendar & Programs)
  else if (norm.includes("event") || norm.includes("calendar") || norm.includes("upcoming")) {
    gradient = "from-[#0EA5E9] via-[#0284C7] to-[#0369A1]";
    glowColor = "rgba(14, 165, 233, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    );
  }

  // 19. LAW & ORDER WATCHTOWER (Police, Security, Justice)
  else if (norm.includes("law") || norm.includes("order") || norm.includes("police") || norm.includes("shieldalert")) {
    gradient = "from-[#EF4444] via-[#DC2626] to-[#991B1B]";
    glowColor = "rgba(239, 68, 68, 0.55)";
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    );
  }

  // Fallback icon
  if (!renderGlyph) {
    renderGlyph = (
      <svg className={glyphSize} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
      </svg>
    );
  }

  return (
    <div
      className={cn(
        "relative flex items-center justify-center shrink-0 select-none group-hover:scale-110 group-hover:-translate-y-0.5 transition-all duration-200 ease-out",
        sizeClasses,
        `bg-gradient-to-br ${gradient}`,
        // 3D Rim Highlights and Deep Ambient Drop Shadow
        "border-t border-l border-white/60 border-r border-b border-black/30",
        "shadow-[0_4px_8px_-1px_rgba(0,0,0,0.45),0_2px_4px_-1px_rgba(0,0,0,0.3),inset_0_1px_1px_0_rgba(255,255,255,0.7),inset_0_-2px_3px_0_rgba(0,0,0,0.35)]",
        // Active ring & glow
        isActive && "ring-2 ring-amber-300 ring-offset-1 ring-offset-[#541400] shadow-[0_0_12px_rgba(251,191,36,0.65)]",
        className
      )}
      style={{
        boxShadow: isActive
          ? `0 0 14px ${glowColor}, inset 0 1px 1.5px rgba(255,255,255,0.8), inset 0 -2px 3px rgba(0,0,0,0.4)`
          : undefined,
      }}
    >
      {/* Specular Curved Glass Highlight Reflection (Upper Crescent) */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[46%] rounded-t-[7px] sm:rounded-t-[10px] bg-gradient-to-b from-white/55 via-white/20 to-transparent pointer-events-none"
      />

      {/* 3D Embossed Crisp White Glyph with Depth Drop Shadow */}
      <div className="relative z-10 text-white drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.75)] flex items-center justify-center">
        {renderGlyph}
      </div>
    </div>
  );
}

/**
 * Brand Logo 3D Emblem for CM Watchtower Header
 */
export function Brand3DEmblem({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative w-8 h-8 rounded-xl flex items-center justify-center shrink-0 select-none",
        "bg-gradient-to-br from-[#FFE259] via-[#FFA751] to-[#D97706]",
        "border-t border-l border-white/70 border-r border-b border-amber-900/40",
        "shadow-[0_4px_10px_rgba(0,0,0,0.4),inset_0_1px_1.5px_rgba(255,255,255,0.8),inset_0_-2px_3px_rgba(0,0,0,0.35)]",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[48%] rounded-t-[10px] bg-gradient-to-b from-white/60 to-transparent pointer-events-none"
      />
      <svg
        className="w-5 h-5 text-amber-950 drop-shadow-[0_1px_1.5px_rgba(255,255,255,0.6)] relative z-10"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z" />
      </svg>
    </div>
  );
}

/**
 * 3D Social Media Platform Badges for Social Watchtower
 * Authentic 3D shapes for Facebook, Instagram, X, YouTube, and WhatsApp
 */
export function Social3DIcon({
  platform,
  className,
}: {
  platform: "facebook" | "instagram" | "x" | "youtube" | "whatsapp" | string;
  className?: string;
}) {
  const p = platform.toLowerCase();

  if (p === "facebook" || p === "fb") {
    return (
      <div
        className={cn(
          "relative w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 select-none",
          "bg-gradient-to-br from-[#1877F2] via-[#0C63D4] to-[#04449E]",
          "border-t border-l border-white/60 border-r border-b border-blue-900/50",
          "shadow-[0_3px_6px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.7),inset_0_-1.5px_2px_rgba(0,0,0,0.35)]",
          className
        )}
      >
        <span className="absolute inset-x-0 top-0 h-[45%] rounded-t-[7px] bg-gradient-to-b from-white/50 to-transparent pointer-events-none" />
        <span className="text-white font-black text-sm font-sans drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.6)] relative z-10">
          f
        </span>
      </div>
    );
  }

  if (p === "instagram" || p === "ig") {
    return (
      <div
        className={cn(
          "relative w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 select-none",
          "bg-gradient-to-tr from-[#FFDC80] via-[#FD1D1D] to-[#833AB4]",
          "border-t border-l border-white/60 border-r border-b border-pink-900/50",
          "shadow-[0_3px_6px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.7),inset_0_-1.5px_2px_rgba(0,0,0,0.35)]",
          className
        )}
      >
        <span className="absolute inset-x-0 top-0 h-[45%] rounded-t-[7px] bg-gradient-to-b from-white/50 to-transparent pointer-events-none" />
        <svg
          className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.6)] relative z-10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      </div>
    );
  }

  if (p === "x" || p === "twitter") {
    return (
      <div
        className={cn(
          "relative w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 select-none",
          "bg-gradient-to-br from-[#2D3748] via-[#1A202C] to-[#000000]",
          "border-t border-l border-white/40 border-r border-b border-black",
          "shadow-[0_3px_6px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.6),inset_0_-1.5px_2px_rgba(0,0,0,0.5)]",
          className
        )}
      >
        <span className="absolute inset-x-0 top-0 h-[45%] rounded-t-[7px] bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
        <svg
          className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.8)] relative z-10"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </div>
    );
  }

  if (p === "youtube" || p === "yt") {
    return (
      <div
        className={cn(
          "relative w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 select-none",
          "bg-gradient-to-br from-[#FF0000] via-[#D90000] to-[#990000]",
          "border-t border-l border-white/60 border-r border-b border-red-950",
          "shadow-[0_3px_6px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.7),inset_0_-1.5px_2px_rgba(0,0,0,0.35)]",
          className
        )}
      >
        <span className="absolute inset-x-0 top-0 h-[45%] rounded-t-[7px] bg-gradient-to-b from-white/50 to-transparent pointer-events-none" />
        <svg
          className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.6)] relative z-10"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      </div>
    );
  }

  // WhatsApp
  return (
    <div
      className={cn(
        "relative w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 select-none",
        "bg-gradient-to-br from-[#25D366] via-[#128C7E] to-[#075E54]",
        "border-t border-l border-white/60 border-r border-b border-emerald-950",
        "shadow-[0_3px_6px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.7),inset_0_-1.5px_2px_rgba(0,0,0,0.35)]",
        className
      )}
    >
      <span className="absolute inset-x-0 top-0 h-[45%] rounded-t-[7px] bg-gradient-to-b from-white/50 to-transparent pointer-events-none" />
      <svg
        className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.6)] relative z-10"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M17.472 14.382c-.301-.15-1.782-.88-2.059-.98-.276-.1-.478-.15-.679.15-.201.3-.778.98-.954 1.18-.176.2-.352.225-.653.075-.301-.15-1.272-.469-2.423-1.496-.896-.799-1.5-1.786-1.677-2.087-.176-.3-.019-.462.132-.612.136-.135.301-.35.452-.525.15-.175.201-.3.301-.5.101-.2.05-.375-.025-.525-.075-.15-.679-1.636-.93-2.241-.245-.589-.494-.509-.679-.519l-.578-.01c-.201 0-.528.075-.804.375-.276.3-1.055 1.03-1.055 2.511s1.08 2.912 1.231 3.113c.151.2 2.126 3.245 5.151 4.551.72.311 1.282.497 1.72.636.723.23 1.381.197 1.901.12.579-.087 1.782-.728 2.033-1.431.251-.703.251-1.306.176-1.431-.075-.125-.276-.201-.577-.351zM12.04 2C6.54 2 2.08 6.46 2.08 11.96c0 1.97.58 3.81 1.58 5.37L2 22l4.82-1.57c1.51.92 3.26 1.45 5.14 1.45 5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2z" />
      </svg>
    </div>
  );
}
