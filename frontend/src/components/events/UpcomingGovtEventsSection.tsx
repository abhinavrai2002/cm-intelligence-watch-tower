"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  GovtEventItem,
  GovtEventsSummary,
  GovtEventsListResponse,
} from "@/types/events";
import {
  EventsService,
  FALLBACK_GOVT_EVENTS,
  FALLBACK_GOVT_EVENTS_SUMMARY,
} from "@/services/eventsService";
import { EventDetailModal } from "./EventDetailModal";
import {
  CalendarDays,
  Clock,
  MapPin,
  ChevronRight,
  ExternalLink,
  Sparkles,
  ArrowRight,
  Filter,
  CheckCircle2,
  AlertCircle,
  Building2,
  Users,
  Flame,
  Radio,
} from "lucide-react";

export const UpcomingGovtEventsSection: React.FC = () => {
  const [events, setEvents] = useState<GovtEventItem[]>(FALLBACK_GOVT_EVENTS);
  const [summary, setSummary] = useState<GovtEventsSummary>(
    FALLBACK_GOVT_EVENTS_SUMMARY
  );
  const [timeframe, setTimeframe] = useState<"ALL" | "WEEK" | "MONTH">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedEvent, setSelectedEvent] = useState<GovtEventItem | null>(null);

  useEffect(() => {
    let mounted = true;
    async function loadEvents() {
      setLoading(true);
      const res = await EventsService.getUpcomingEvents({
        timeframe,
        category: selectedCategory,
      });
      if (mounted && res.data) {
        setEvents(res.data.events);
        if (res.data.summary) {
          setSummary(res.data.summary);
        }
      }
      if (mounted) setLoading(false);
    }
    loadEvents();
    return () => {
      mounted = false;
    };
  }, [timeframe, selectedCategory]);

  const categories = [
    { key: "ALL", label: "सभी कार्यक्रम (All)" },
    { key: "CABINET", label: "कैबिनेट बैठक" },
    { key: "INVESTOR_SUMMIT", label: "उद्योग एवं निवेश" },
    { key: "EMPLOYMENT", label: "रोजगार व नियुक्तियां" },
    { key: "AGRICULTURE", label: "कृषि व ग्रामीण" },
    { key: "CULTURE", label: "संस्कृति व पर्यटन" },
    { key: "SPORTS", label: "खेल व युवा" },
    { key: "INFRASTRUCTURE", label: "अवसंरचना व जल" },
    { key: "PLANNING", label: "राज्य महोत्सव योजना" },
  ];

  return (
    <section className="bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F5EFE6] rounded-xl border-2 border-[#D34E17]/40 shadow-md p-3 sm:p-4 text-slate-800">
      {/* 1. Header with Title, Live Badge & Link to Full Page */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-amber-200/80">
        <div className="flex items-start sm:items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D34E17] to-[#B03C0D] flex items-center justify-center text-white shadow-xs shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-wide flex items-center gap-1.5">
                <span>बिहार सरकार के आगामी कार्यक्रम एवं महत्वपूर्ण आयोजन</span>
                <span className="text-[10px] font-bold text-[#D34E17] bg-[#FFF5E6] border border-[#D34E17]/30 px-1.5 py-0.2 rounded hidden md:inline-block">
                  Upcoming Govt Programs
                </span>
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {summary.total_upcoming_events} कार्यक्रम सूचीबद्ध
              </span>
            </div>
            <p className="text-[11px] text-slate-600 font-medium mt-0.5">
              माननीय मुख्यमंत्री श्री सम्राट चौधरी की उपस्थिति एवं अध्यक्षता में निर्धारित राज्यस्तरीय प्राथमिक आयोजन
            </p>
          </div>
        </div>

        {/* Action button to dedicated page */}
        <Link
          href="/upcoming-events"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#541400] bg-amber-100/90 hover:bg-amber-200 border border-amber-300 rounded-lg transition-all shadow-2xs group shrink-0"
        >
          <span>पूर्ण कार्यक्रम विवरण एवं कैलेंडर</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* 2. Interactive Filter Controls (Timeframe & Category Pills) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pt-2.5 pb-1">
        {/* Timeframe switch */}
        <div className="flex items-center gap-1 bg-amber-100/60 p-0.5 rounded-lg border border-amber-200 shrink-0">
          <button
            onClick={() => setTimeframe("ALL")}
            className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${
              timeframe === "ALL"
                ? "bg-[#D34E17] text-white shadow-2xs"
                : "text-slate-700 hover:text-slate-900"
            }`}
          >
            सभी आगामी
          </button>
          <button
            onClick={() => setTimeframe("WEEK")}
            className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${
              timeframe === "WEEK"
                ? "bg-[#D34E17] text-white shadow-2xs"
                : "text-slate-700 hover:text-slate-900"
            }`}
          >
            <span>इस सप्ताह</span>
            <span className="text-[10px] bg-black/20 px-1 rounded">
              {summary.this_week_events_count}
            </span>
          </button>
          <button
            onClick={() => setTimeframe("MONTH")}
            className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${
              timeframe === "MONTH"
                ? "bg-[#D34E17] text-white shadow-2xs"
                : "text-slate-700 hover:text-slate-900"
            }`}
          >
            <span>इस माह</span>
            <span className="text-[10px] bg-black/20 px-1 rounded">
              {summary.this_month_events_count}
            </span>
          </button>
        </div>

        {/* Category Pills Slider / Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => setSelectedCategory(c.key)}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all border ${
                selectedCategory === c.key
                  ? "bg-[#0A1D37] text-white border-[#0A1D37] shadow-2xs"
                  : "bg-white text-slate-700 border-slate-300 hover:border-amber-400 hover:bg-amber-50"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Event Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5 mt-2.5">
        {events.length === 0 ? (
          <div className="col-span-full py-8 text-center bg-white rounded-xl border border-slate-200">
            <p className="text-sm font-bold text-slate-500">
              चयनित फ़िल्टर के अनुसार कोई आगामी कार्यक्रम उपलब्ध नहीं है।
            </p>
            <button
              onClick={() => {
                setTimeframe("ALL");
                setSelectedCategory("ALL");
              }}
              className="mt-2 text-xs font-bold text-[#D34E17] underline"
            >
              सभी कार्यक्रम देखें
            </button>
          </div>
        ) : (
          events.map((event) => {
            const isCritical = event.priority_level === "CRITICAL";
            return (
              <div
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                className="bg-white rounded-xl border border-amber-200/90 hover:border-[#D34E17] shadow-2xs hover:shadow-md transition-all flex flex-col justify-between p-3 cursor-pointer group relative overflow-hidden"
              >
                {/* Top Accent Strip */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 ${
                    isCritical
                      ? "bg-rose-500"
                      : event.category === "CABINET"
                      ? "bg-[#D34E17]"
                      : "bg-amber-500"
                  }`}
                />

                {/* Card Top: Badges & Countdown */}
                <div>
                  <div className="flex items-center justify-between gap-1.5 mb-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      {event.category_label_hi}
                    </span>

                    {/* Countdown Pill */}
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full shadow-2xs ${
                        event.days_remaining <= 3
                          ? "bg-rose-100 text-rose-800 border border-rose-300 animate-pulse"
                          : event.days_remaining <= 7
                          ? "bg-amber-100 text-amber-800 border border-amber-300"
                          : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      <span>{event.countdown_label}</span>
                    </span>
                  </div>

                  {/* Event Title (Hindi bold & English secondary) */}
                  <h3 className="text-xs sm:text-[13px] font-black text-slate-900 group-hover:text-[#D34E17] transition-colors leading-snug line-clamp-2">
                    {event.title_hi}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5 line-clamp-1">
                    {event.title_en}
                  </p>

                  {/* Venue, Date & District */}
                  <div className="mt-2.5 space-y-1 text-[11px] text-slate-600 bg-amber-50/50 p-2 rounded-lg border border-amber-200/50">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <CalendarDays className="w-3.5 h-3.5 text-[#D34E17] shrink-0" />
                      <span>{event.event_date}</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-[10.5px] font-medium text-slate-700">
                        {event.event_time}
                      </span>
                    </div>

                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                      <span className="line-clamp-1 font-medium text-slate-700">
                        {event.venue} ({event.district})
                      </span>
                    </div>
                  </div>

                  {/* Presided by CM badge */}
                  <div className="mt-2 flex items-center gap-1.5 text-[10.5px] font-bold text-amber-950 bg-amber-100/70 px-2 py-1 rounded border border-amber-300/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D34E17]" />
                    <span className="truncate">{event.presided_by}</span>
                  </div>

                  {/* Agenda Highlight Bullet */}
                  {event.agenda_points && event.agenda_points.length > 0 && (
                    <div className="mt-2 text-[10.5px] text-slate-600 line-clamp-2">
                      <span className="font-bold text-slate-700">एजेंडा: </span>
                      {event.agenda_points[0]}
                    </div>
                  )}
                </div>

                {/* Card Bottom CTA */}
                <div className="pt-2.5 mt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[10px] font-semibold text-slate-500">
                    {event.status_label_hi}
                  </span>
                  <span className="text-[11px] font-bold text-[#D34E17] group-hover:text-[#B03C0D] inline-flex items-center gap-1">
                    <span>ब्रीफिंग देखें</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Inspector */}
      <EventDetailModal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
      />
    </section>
  );
};
