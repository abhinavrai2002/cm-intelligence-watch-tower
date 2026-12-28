"use client";

import React, { useState, useEffect, useMemo } from "react";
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
import { EventDetailModal } from "@/components/events/EventDetailModal";
import {
  CalendarDays,
  Clock,
  MapPin,
  Building2,
  Users,
  Search,
  Filter,
  ArrowLeft,
  ChevronRight,
  Download,
  Share2,
  Radio,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Calendar,
} from "lucide-react";

export default function UpcomingEventsPage() {
  const [events, setEvents] = useState<GovtEventItem[]>(FALLBACK_GOVT_EVENTS);
  const [summary, setSummary] = useState<GovtEventsSummary>(
    FALLBACK_GOVT_EVENTS_SUMMARY
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [districtFilter, setDistrictFilter] = useState<string>("ALL");
  const [timeframe, setTimeframe] = useState<"ALL" | "WEEK" | "MONTH">("ALL");
  const [selectedEvent, setSelectedEvent] = useState<GovtEventItem | null>(null);

  const fetchEvents = async () => {
    setLoading(true);
    const res = await EventsService.getUpcomingEvents({
      category: categoryFilter,
      district: districtFilter,
      timeframe,
      search,
    });
    if (res.data) {
      setEvents(res.data.events);
      if (res.data.summary) {
        setSummary(res.data.summary);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEvents();
  }, [categoryFilter, districtFilter, timeframe, search]);

  const categories = [
    { key: "ALL", label: "सभी श्रेणियां (All)" },
    { key: "CABINET", label: "कैबिनेट बैठक (Cabinet)" },
    { key: "INVESTOR_SUMMIT", label: "उद्योग एवं निवेश (Investors)" },
    { key: "EMPLOYMENT", label: "रोजगार व नियुक्तियां (Employment)" },
    { key: "AGRICULTURE", label: "कृषि व ग्रामीण विकास (Agri)" },
    { key: "CULTURE", label: "संस्कृति व पर्यटन (Culture)" },
    { key: "SPORTS", label: "खेल व युवा कल्याण (Sports)" },
    { key: "INFRASTRUCTURE", label: "अवसंरचना व स्वच्छता (Infra)" },
    { key: "PLANNING", label: "राज्य गौरव व योजना (Planning)" },
  ];

  const districts = [
    "ALL",
    "Patna",
    "Gaya",
    "Saran",
    "Samastipur",
    "Nalanda",
    "Darbhanga",
    "Nawada",
    "Lakhisarai",
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-slate-800 p-3 sm:p-5 md:p-6 space-y-4">
      {/* 1. Breadcrumbs & Quick Back Link */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1.5 font-medium">
          <Link
            href="/"
            className="hover:text-[#D34E17] flex items-center gap-1 text-slate-600"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>मुख्य डैशबोर्ड (Main Dashboard)</span>
          </Link>
          <span>/</span>
          <span className="font-bold text-[#D34E17]">
            आगामी सरकारी कार्यक्रम (Upcoming Events)
          </span>
        </div>

        <button
          onClick={fetchEvents}
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-300 px-2.5 py-1 rounded-md shadow-2xs transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>ताज़ा करें (Sync)</span>
        </button>
      </div>

      {/* 2. Top Header Banner with Bihar Government Styling */}
      <div className="bg-gradient-to-r from-[#0A1D37] via-[#102A4E] to-[#1E3A8A] text-white rounded-2xl p-4 sm:p-6 shadow-xl border-b-4 border-[#D34E17] relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-400 text-slate-900">
                उच्च प्राथमिकता आयोजन कैलेंडर • EXECUTIVE ITINERARY
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                लाइव मॉनिटरिंग सक्रिय
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-wide leading-tight">
              बिहार सरकार के आगामी कार्यक्रम एवं महत्वपूर्ण आयोजन
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-3xl leading-relaxed">
              माननीय मुख्यमंत्री श्री सम्राट चौधरी की गरिमामयी उपस्थिति एवं अध्यक्षता में निर्धारित सर्वोच्च प्राथमिकता वाले राज्य स्तरीय समारोह, समीक्षा बैठकें एवं विकास उत्सव
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 shrink-0">
            <div className="bg-white/10 backdrop-blur-xs border border-white/20 p-3 rounded-xl text-right">
              <span className="block text-[10px] text-amber-200 font-bold uppercase tracking-wider">
                माननीय मुख्यमंत्री कार्यक्रम
              </span>
              <span className="text-lg font-black text-white">
                {summary.cm_events_count} उच्चस्तरीय कार्यक्रम
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Executive KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="bg-white p-3 rounded-xl border border-amber-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 block uppercase">
            कुल आगामी कार्यक्रम
          </span>
          <span className="text-xl font-black text-slate-900 mt-0.5 block">
            {summary.total_upcoming_events}
          </span>
          <span className="text-[10px] font-medium text-emerald-700">
            राज्य स्तरीय 100% संरेखित
          </span>
        </div>

        <div className="bg-white p-3 rounded-xl border border-amber-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 block uppercase">
            मुख्यमंत्री नेतृत्व
          </span>
          <span className="text-xl font-black text-[#D34E17] mt-0.5 block">
            {summary.cm_events_count}
          </span>
          <span className="text-[10px] font-medium text-amber-700">
            CM अध्यक्षता में
          </span>
        </div>

        <div className="bg-white p-3 rounded-xl border border-amber-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 block uppercase">
            पुष्टि कार्यक्रम
          </span>
          <span className="text-xl font-black text-blue-700 mt-0.5 block">
            {summary.confirmed_events_count}
          </span>
          <span className="text-[10px] font-medium text-blue-600">
            Confirmed Dates
          </span>
        </div>

        <div className="bg-white p-3 rounded-xl border border-amber-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 block uppercase">
            इस सप्ताह (7 Days)
          </span>
          <span className="text-xl font-black text-rose-700 mt-0.5 block">
            {summary.this_week_events_count}
          </span>
          <span className="text-[10px] font-medium text-rose-600">
            त्वरित तैयारी आवश्यक
          </span>
        </div>

        <div className="bg-white p-3 rounded-xl border border-amber-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 block uppercase">
            इस माह (30 Days)
          </span>
          <span className="text-xl font-black text-purple-700 mt-0.5 block">
            {summary.this_month_events_count}
          </span>
          <span className="text-[10px] font-medium text-purple-600">
            दिसंबर 2026 निर्धारित
          </span>
        </div>

        <div className="bg-white p-3 rounded-xl border border-amber-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 block uppercase">
            संबद्ध विभाग
          </span>
          <span className="text-xl font-black text-emerald-700 mt-0.5 block">
            {summary.participating_departments_count}
          </span>
          <span className="text-[10px] font-medium text-emerald-600">
            विभागीय नोडल सक्रिय
          </span>
        </div>
      </div>

      {/* 4. Search and Filter Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          {/* Search box */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="कार्यक्रम शीर्षक, स्थान, एजेंडा या विभाग खोजें..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#D34E17] bg-slate-50/60"
            />
          </div>

          {/* Category filter */}
          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full py-2 px-3 text-xs border border-slate-300 rounded-lg bg-slate-50/60 text-slate-800 font-medium focus:outline-hidden focus:border-[#D34E17]"
            >
              {categories.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* District filter */}
          <div className="md:col-span-2">
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="w-full py-2 px-3 text-xs border border-slate-300 rounded-lg bg-slate-50/60 text-slate-800 font-medium focus:outline-hidden focus:border-[#D34E17]"
            >
              <option value="ALL">समस्त जिले (All)</option>
              {districts
                .filter((d) => d !== "ALL")
                .map((d) => (
                  <option key={d} value={d}>
                    {d} जिला
                  </option>
                ))}
            </select>
          </div>

          {/* Timeframe pill tabs */}
          <div className="md:col-span-2 flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setTimeframe("ALL")}
              className={`flex-1 py-1 text-center text-xs font-bold rounded ${
                timeframe === "ALL"
                  ? "bg-white text-[#D34E17] shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              सभी
            </button>
            <button
              onClick={() => setTimeframe("WEEK")}
              className={`flex-1 py-1 text-center text-xs font-bold rounded ${
                timeframe === "WEEK"
                  ? "bg-white text-[#D34E17] shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              7 दिन
            </button>
            <button
              onClick={() => setTimeframe("MONTH")}
              className={`flex-1 py-1 text-center text-xs font-bold rounded ${
                timeframe === "MONTH"
                  ? "bg-white text-[#D34E17] shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              30 दिन
            </button>
          </div>
        </div>
      </div>

      {/* 5. Comprehensive Events List */}
      <div className="space-y-3">
        {events.length === 0 ? (
          <div className="py-12 text-center bg-white rounded-xl border border-slate-200">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">
              कोई कार्यक्रम नहीं मिला
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              कृपया अपनी खोज अथवा फ़िल्टर की शर्तें बदलकर पुनः प्रयास करें।
            </p>
            <button
              onClick={() => {
                setSearch("");
                setCategoryFilter("ALL");
                setDistrictFilter("ALL");
                setTimeframe("ALL");
              }}
              className="mt-3 px-3 py-1.5 text-xs font-bold text-white bg-[#D34E17] rounded-lg"
            >
              फ़िल्टर रीसेट करें
            </button>
          </div>
        ) : (
          events.map((event) => {
            const isCritical = event.priority_level === "CRITICAL";
            return (
              <div
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                className="bg-white rounded-xl border-2 border-slate-200 hover:border-[#D34E17] shadow-2xs hover:shadow-md transition-all p-4 cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Left: Metadata & Titles */}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                      {event.id}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                      {event.category_label_hi}
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                        isCritical
                          ? "bg-rose-100 text-rose-800 border border-rose-300"
                          : "bg-amber-100 text-amber-800 border border-amber-300"
                      }`}
                    >
                      {event.priority_level} PRIORITY
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {event.status_label_hi}
                    </span>
                  </div>

                  <h2 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-[#D34E17] transition-colors leading-snug">
                    {event.title_hi}
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    {event.title_en}
                  </p>

                  {/* Highlights Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs pt-1">
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <CalendarDays className="w-3.5 h-3.5 text-[#D34E17] shrink-0" />
                      <span className="font-bold">{event.event_date}</span>
                      <span className="text-slate-400">•</span>
                      <span>{event.event_time}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-700">
                      <Building2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{event.lead_department}</span>
                    </div>
                  </div>

                  {/* Agenda snippet */}
                  {event.agenda_points && event.agenda_points.length > 0 && (
                    <p className="text-xs text-slate-600 line-clamp-1 bg-slate-50 p-1.5 rounded border border-slate-200/80">
                      <span className="font-bold text-slate-800">प्रमुख एजेंडा: </span>
                      {event.agenda_points.slice(0, 2).join(" • ")}
                    </p>
                  )}
                </div>

                {/* Right: Countdown & Action */}
                <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full shadow-2xs ${
                      event.days_remaining <= 3
                        ? "bg-rose-100 text-rose-800 border border-rose-300 animate-pulse"
                        : event.days_remaining <= 7
                        ? "bg-amber-100 text-amber-800 border border-amber-300"
                        : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{event.countdown_label}</span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D34E17] group-hover:text-[#B03C0D]">
                    <span>विस्तृत डॉसियर देखें</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Dossier Inspector */}
      <EventDetailModal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
      />
    </div>
  );
}
