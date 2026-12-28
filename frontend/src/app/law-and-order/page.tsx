"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ArrowLeft,
  RefreshCw,
  Share2,
  Download,
  AlertTriangle,
  Scale,
  Clock,
  FolderOpen,
  MapPin,
  CheckCircle2,
  Users,
} from "lucide-react";
import { LawAndOrderWatchtowerSection } from "@/components/law-and-order/LawAndOrderWatchtowerSection";
import { BiharPoliceLogo } from "@/components/common/BiharPoliceLogo";
import { FALLBACK_LAW_AND_ORDER_SUMMARY } from "@/services/lawAndOrderService";

export default function LawAndOrderPage() {
  const [refreshing, setRefreshing] = useState(false);
  const data = FALLBACK_LAW_AND_ORDER_SUMMARY;

  const handleRefresh = async () => {
    setRefreshing(true);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("cm-law-and-order-refresh"));
    }
    setTimeout(() => setRefreshing(false), 1200);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-slate-800 p-3 sm:p-5 md:p-6 space-y-4">
      {/* 1. Breadcrumbs & Top Actions with Bihar Police Insignia */}
      <div className="flex items-center justify-between text-xs text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2.5 font-medium">
          <Link
            href="/"
            className="hover:text-orange-600 flex items-center gap-1 text-slate-600 font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>मुख्य डैशबोर्ड</span>
          </Link>
          <span className="text-slate-300">/</span>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-slate-950 border border-amber-400/80 flex items-center justify-center p-0.5 shrink-0 shadow-xs">
              <BiharPoliceLogo size={24} />
            </div>
            <span className="font-black text-slate-900 text-sm">
              बिहार पुलिस मुख्यालय • विधि-व्यवस्था वॉचटावर
            </span>
            <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-300 hidden md:inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
              LIVE TELEMETRY
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 text-xs font-black text-slate-900 bg-gradient-to-r from-amber-400 to-orange-400 border border-amber-500 px-3.5 py-1.5 rounded-lg shadow-xs hover:from-amber-300 hover:to-orange-300 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-slate-950" : ""}`} />
            <span>लाइव सिंक</span>
          </button>
        </div>
      </div>


      {/* 2. Main Law & Order Watchtower Component Section */}
      <LawAndOrderWatchtowerSection />
    </div>
  );
}
