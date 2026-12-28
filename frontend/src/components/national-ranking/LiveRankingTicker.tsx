"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  Zap,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowUpRight,
  Radio,
  Building2,
  ExternalLink,
} from "lucide-react";
import { LiveRankingShiftAlert } from "@/types/nationalRanking";

interface LiveRankingTickerProps {
  alerts: LiveRankingShiftAlert[];
  onSelectIndex?: (indexId: string) => void;
}

export const LiveRankingTicker: React.FC<LiveRankingTickerProps> = ({
  alerts,
  onSelectIndex,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!alerts || alerts.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % alerts.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [alerts, isPaused]);

  if (!alerts || alerts.length === 0) return null;

  const current = alerts[currentIndex] || alerts[0];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % alerts.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + alerts.length) % alerts.length);
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-xl border border-amber-300/60 bg-gradient-to-r from-amber-50 via-white to-orange-50/60 shadow-sm transition-all duration-300 mb-5 p-3.5"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left Badge: Live Status */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600"></span>
          </span>
          <div className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide uppercase shadow-xs">
            <Zap className="w-3.5 h-3.5 text-white fill-white" />
            <span>लाइव रैंकिंग अपडेट</span>
          </div>
          <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-500 bg-white/80 px-2 py-0.5 rounded border border-slate-200">
            {currentIndex + 1} / {alerts.length}
          </span>
        </div>

        {/* Center: Live Alert Content */}
        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2">
          {/* Movement Pill */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-xs shadow-xs">
              <TrendingUp className="w-3 h-3 text-emerald-600" />
              {current.movement}
            </span>
            {current.score_delta && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200 font-bold text-[11px]">
                {current.score_delta}
              </span>
            )}
          </div>

          {/* Title and metadata */}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900 truncate tracking-tight" title={current.title_hi}>
              {current.title_hi}
            </p>
            <div className="flex items-center gap-2 text-[10px] text-slate-500 truncate mt-0.5">
              <span className="font-medium text-slate-700">{current.source}</span>
              <span>•</span>
              <span className="flex items-center gap-1 truncate text-slate-600">
                <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                {current.lead_dept}
              </span>
              <span>•</span>
              <span className="font-mono text-slate-400">{current.timestamp}</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & Drilldown */}
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
          {onSelectIndex && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (current?.index_id) {
                  onSelectIndex(current.index_id);
                }
              }}
              data-testid="live-ranking-ticker-dossier-btn"
              className="px-2.5 py-1 text-xs font-bold rounded bg-orange-100 hover:bg-orange-200 text-orange-950 border border-orange-300 flex items-center gap-1 transition-colors shadow-xs cursor-pointer relative z-20"
              title="सूचकांक का विस्तृत विवरण देखें (View detailed index dossier)"
            >
              <span>डॉसियर देखें</span>
              <ArrowUpRight className="w-3 h-3 text-orange-600" />
            </button>
          )}

          <div className="flex items-center bg-white rounded-md border border-slate-200 p-0.5 shadow-2xs">
            <button
              onClick={handlePrev}
              className="p-1 hover:bg-slate-100 rounded text-slate-600 transition-colors"
              title="Previous update"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="p-1 hover:bg-slate-100 rounded text-slate-600 transition-colors"
              title={isPaused ? "Resume auto-rotation" : "Pause auto-rotation"}
            >
              {isPaused ? <Play className="w-3.5 h-3.5 text-amber-600" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={handleNext}
              className="p-1 hover:bg-slate-100 rounded text-slate-600 transition-colors"
              title="Next update"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
