"use client";

import React from "react";

export function V2LeaderCard() {
  return (
    <div className="w-full rounded-xl overflow-hidden shadow-md border-2 border-[#C2843A]/70 bg-[#FFFDF9] flex flex-col justify-between p-1 space-y-1 min-w-0">
      {/* CM Executive Office Portrait with Ashoka Stambh, National Flag & Teak Gold Background */}
      <div className="relative overflow-hidden rounded-lg shadow-inner border border-[#C2843A]/50 bg-gradient-to-b from-[#FFF8E7] via-[#FCE3A2] to-[#E2A944] h-[210px] sm:h-[235px] flex items-end justify-center">
        {/* Subtle Radial Sunburst / Gold Aura */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.7)_0%,transparent_75%)] pointer-events-none" />

        {/* 3D Golden Ashoka Stambh (Lion Capital of India) - Top Left */}
        <div className="absolute top-2 left-2 z-10 flex flex-col items-center select-none drop-shadow-md opacity-95">
          <div className="w-8 h-9 rounded bg-gradient-to-b from-[#FFE885] via-[#E5A93B] to-[#996515] p-0.5 border border-[#FFE885] shadow-xs flex flex-col items-center justify-center">
            {/* 3D Lions Glyph */}
            <svg className="w-5 h-5 text-[#4A2800]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C9.5 2 7.5 3.5 7 5.5c-.8.2-1.5.8-1.8 1.6-.5 1.2-.2 2.6.7 3.5-.2.6-.2 1.3 0 1.9.4 1.4 1.6 2.4 3.1 2.5V17H7a1 1 0 00-1 1v2h12v-2a1 1 0 00-1-1h-2v-2c1.5-.1 2.7-1.1 3.1-2.5.2-.6.2-1.3 0-1.9.9-.9 1.2-2.3.7-3.5-.3-.8-1-1.4-1.8-1.6C16.5 3.5 14.5 2 12 2z" />
            </svg>
            <span className="text-[5.5px] font-black text-[#3A1E00] tracking-tighter uppercase font-serif">
              सत्यमेव जयते
            </span>
          </div>
        </div>

        {/* Indian National Flag (Tricolor) - Left Pole */}
        <div className="absolute top-6 left-1.5 z-0 w-8 h-14 flex flex-col shadow-sm select-none opacity-90 rotate-[-4deg] rounded-xs overflow-hidden border border-amber-900/30">
          <div className="h-1/3 bg-[#FF9933]" />
          <div className="h-1/3 bg-white flex items-center justify-center relative">
            <div className="w-2 h-2 rounded-full border border-[#000080] flex items-center justify-center">
              <div className="w-0.5 h-0.5 rounded-full bg-[#000080]" />
            </div>
          </div>
          <div className="h-1/3 bg-[#138808]" />
        </div>

        {/* High-Resolution Official CM Shri Samrat Choudhary Portrait */}
        <img
          src="/images/cm_samrat_official.jpg"
          alt="माननीय मुख्यमंत्री श्री सम्राट चौधरी, बिहार | Shri Samrat Choudhary"
          className="relative z-10 w-full h-full object-cover object-top scale-110 translate-y-1 mx-auto block mix-blend-multiply drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]"
        />
      </div>

      {/* Curved Red Executive Nameplate matching reference image */}
      <div className="bg-gradient-to-r from-[#A8170D] via-[#CC2214] to-[#A8170D] border-2 border-[#E5B558] rounded-xl text-center py-2 px-1 text-white shadow-md">
        <p className="text-[10px] sm:text-[11px] font-black text-amber-200 tracking-wide leading-tight">
          माननीय मुख्यमंत्री
        </p>
        <h2 className="text-xs sm:text-[13px] font-black text-white tracking-wide leading-tight mt-0.5">
          श्री सम्राट चौधरी, बिहार
        </h2>
        <div className="w-12 h-0.5 bg-amber-300/40 mx-auto my-1 rounded-full" />
        <h3 className="text-[10.5px] sm:text-[11.5px] font-bold text-white/95 font-sans leading-tight">
          Shri Samrat Choudhary
        </h3>
        <p className="text-[9px] sm:text-[9.5px] text-amber-200/90 font-medium leading-tight">
          Hon&apos;ble Chief Minister, Bihar
        </p>
      </div>
    </div>
  );
}
