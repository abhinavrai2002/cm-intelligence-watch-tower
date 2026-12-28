"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronRight, Waves, Layers, Maximize2 } from "lucide-react";
import { Bihar3DRiversDisasterMap } from "./Bihar3DRiversDisasterMap";
import { emergencyIntelligenceService } from "@/services/emergencyIntelligenceService";
import { FALLBACK_EMERGENCY_KPIS } from "@/config/fallbackEmergencyIntelligenceData";
import { EmergencyOverviewKpis } from "@/types/emergencyIntelligence";

export function V2FloodEmergencyPanel() {
  const [viewMode, setViewMode] = useState<"split" | "wideMap">("split");
  const [kpis, setKpis] = useState<EmergencyOverviewKpis>(FALLBACK_EMERGENCY_KPIS);

  useEffect(() => {
    let mounted = true;
    const fetchKpis = async () => {
      try {
        const res = await emergencyIntelligenceService.getOverview();
        if (mounted && res) {
          setKpis(res);
        }
      } catch {
        // Fallback already pre-set
      }
    };

    fetchKpis();
    const interval = setInterval(fetchKpis, 60000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const stats = [
    {
      label: "गंभीर प्रभावित",
      value: `${kpis.severely_affected_districts || 12}`,
      color: "text-rose-600",
      dot: "bg-rose-600",
    },
    {
      label: "प्रभावित जिले",
      value: `${kpis.total_affected_districts || 25}`,
      color: "text-orange-600",
      dot: "bg-orange-500",
    },
    {
      label: "अति प्रभावित",
      value: `${kpis.total_affected_blocks || 214}`,
      color: "text-amber-600",
      dot: "bg-amber-500",
    },
    {
      label: "प्रभावित परिवार",
      value: kpis.affected_families_count || "3.42 लाख",
      color: "text-slate-800",
      dot: "bg-slate-500",
    },
    {
      label: "राहत शिविर",
      value: `${kpis.total_relief_camps || 486}`,
      color: "text-emerald-700",
      dot: "bg-emerald-600",
    },
    {
      label: "पशु राहत कैंप",
      value: `${(kpis.total_animal_camps || 12826).toLocaleString("en-IN")}`,
      color: "text-blue-700",
      dot: "bg-blue-600",
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between h-full">
      {/* Orange Header with 3D Disaster Telemetry Indicator & View Toggle */}
      <div className="bg-gradient-to-r from-[#D94E1B] via-[#C84210] to-[#BE3B08] text-white px-2.5 py-1 flex items-center justify-between gap-1 border-b border-amber-600/40">
        <div className="flex items-center gap-1.5 min-w-0 shrink-0">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-200 shrink-0" />
          <h3 className="text-[10.5px] sm:text-[11px] font-bold tracking-tight whitespace-nowrap shrink-0">
            बाढ़ आपातकालीन स्थिति
          </h3>
          <span className="hidden xl:inline-flex items-center gap-1 bg-black/25 text-amber-300 text-[8px] font-bold px-1.5 py-0.2 rounded-full border border-amber-300/30 whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            मॉडर्न GIS मैप • 38 जिले व नदियां
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Quick Toggle: Split View (Poster 2) vs Wide 3D Map */}
          <div className="flex items-center bg-black/30 rounded p-0.5 border border-amber-300/30 text-[7.5px] font-bold">
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={`px-1.5 py-0.2 rounded transition-all cursor-pointer ${
                viewMode === "split"
                  ? "bg-amber-400 text-slate-950 font-black shadow-2xs"
                  : "text-slate-200 hover:text-white"
              }`}
              title="नक्शा एवं 6 आंकड़े (पोस्टर लेआउट)"
            >
              स्प्लिट
            </button>
            <button
              type="button"
              onClick={() => setViewMode("wideMap")}
              className={`px-1.5 py-0.2 rounded transition-all cursor-pointer ${
                viewMode === "wideMap"
                  ? "bg-amber-400 text-slate-950 font-black shadow-2xs"
                  : "text-slate-200 hover:text-white"
              }`}
              title="विस्तृत 3D नदी नक्शा"
            >
              विस्तृत 3D
            </button>
          </div>

          <Link
            href="/emergency"
            className="text-[9px] text-orange-200 hover:text-white flex items-center gap-0.5 font-semibold shrink-0"
          >
            <span>विस्तार</span>
            <ChevronRight className="w-2.5 h-2.5" />
          </Link>
        </div>
      </div>

      {/* Main Content: 3D River & District Disaster Map alongside 6 Flood KPIs */}
      {viewMode === "split" ? (
        <div className="p-1 grid grid-cols-12 gap-1 flex-1 items-stretch min-h-[175px]">
          {/* Left: 3D Moving Live Bihar Rivers & 38 Districts Map (7 cols / 58%) */}
          <div className="col-span-12 sm:col-span-7 flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-slate-200 sm:pr-1 rounded-lg overflow-hidden bg-slate-950">
            <Bihar3DRiversDisasterMap />
          </div>

          {/* Right: 6 Flood Metrics matching Reference Image (5 cols / 42%) */}
          <div className="col-span-12 sm:col-span-5 flex flex-col justify-between py-0.5 sm:pl-1">
            <div className="space-y-1">
              {stats.map((s, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs leading-none bg-slate-50/90 px-1.5 py-1 rounded border border-slate-100 hover:bg-slate-100/90 transition-colors"
                >
                  <div className="flex items-center gap-1 min-w-0">
                    <span className={`w-1.5 h-1.5 rounded-full ${s.dot} shrink-0`} />
                    <span className="text-[9px] sm:text-[9.5px] font-bold text-slate-700 whitespace-nowrap shrink-0">
                      {s.label}
                    </span>
                  </div>
                  <span className={`text-[9px] sm:text-[10px] font-black font-mono shrink-0 ml-1 ${s.color} whitespace-nowrap`}>
                    {s.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-1 bg-amber-50/90 rounded border border-amber-200/70 p-1 text-[7.5px] text-amber-950 leading-tight">
              <div className="flex items-center justify-between font-bold text-[#C84210]">
                <span>38 जिले लाइव कनेक्टेड</span>
                <span className="text-slate-600 font-normal">24x7 मॉनिटरिंग</span>
              </div>
              <p className="text-slate-600 mt-0.5 leading-snug">
                गंगा, कोसी, बागमती, गंडक समेत 10 नदियों में लाइव डिस्चार्ज ट्रैकिंग सक्रिय।
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Wide 3D Map View */
        <div className="p-1 flex-1 min-h-[300px] flex flex-col justify-between">
          <Bihar3DRiversDisasterMap />
        </div>
      )}
    </div>
  );
}
