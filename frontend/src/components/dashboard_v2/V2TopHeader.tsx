"use client";

import React from "react";
import Link from "next/link";
import { BarChart3 } from "lucide-react";

export function V2TopHeader() {
  return (
    <header className="flex flex-row items-center justify-between gap-1.5 border-b-2 border-[#C2843A]/30 pb-1.5 px-1 bg-white/70 rounded-xl min-w-0 overflow-hidden">
      {/* Left: Bihar Seal & Mahabodhi Temple Stupa */}
      <div className="shrink-0 flex items-center min-w-0">
        <img
          src="/images/v2_header_left.png"
          alt="बिहार सरकार Government of Bihar"
          className="h-9 sm:h-11 md:h-13 w-auto object-contain drop-shadow-xs max-w-[25vw] sm:max-w-none"
        />
      </div>

      {/* Center: Main Watchtower Title, Hindi Subtitle & Pill */}
      <div className="text-center flex-1 px-1 min-w-0">
        <div className="flex items-center justify-center gap-1 sm:gap-1.5 flex-wrap">
          <span className="text-[#0A1D37] font-black text-base sm:text-2xl md:text-3xl tracking-tight leading-none">
            CM INTELLIGENCE
          </span>
          <span className="text-[#E03E15] font-black text-base sm:text-2xl md:text-3xl tracking-tight leading-none">
            WATCHTOWER
          </span>
        </div>
        <h1 className="text-[#C02015] font-black text-xs sm:text-base md:text-lg tracking-wide mt-0.5 leading-tight truncate">
          मुख्यमंत्री डैशबोर्ड वॉचटावर
        </h1>
        <div className="mt-0.5">
          <span className="inline-block bg-[#0A1D37] text-white px-2.5 sm:px-4 py-0.5 rounded-full text-[8.5px] sm:text-[10px] font-semibold shadow-xs tracking-wider truncate max-w-full">
            योजना | क्रियान्वयन | निगरानी | जन प्रतिक्रिया | परिणाम
          </span>
        </div>
      </div>

      {/* Right: Broadcast Tower, Secretariat & Platform Badge */}
      <div className="shrink-0 flex items-center min-w-0">
        <img
          src="/images/v2_header_right.png"
          alt="Bihar Governance Intelligence Platform (Real-time Monitoring)"
          className="h-9 sm:h-11 md:h-13 w-auto object-contain drop-shadow-xs max-w-[25vw] sm:max-w-none"
        />
      </div>
    </header>
  );
}
