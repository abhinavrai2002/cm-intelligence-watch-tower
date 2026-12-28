"use client";

import React, { useState } from "react";
import { GovtEventItem } from "@/types/events";
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Building2,
  UserCheck,
  Radio,
  Share2,
  Download,
  CheckCircle2,
  AlertCircle,
  FileText,
  Tag,
  Users,
  ExternalLink,
  Shield,
  Layers,
} from "lucide-react";

interface EventDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: GovtEventItem | null;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  isOpen,
  onClose,
  event,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !event) return null;

  const handleCopyDossier = () => {
    const text = `[बिहार सरकार आगामी कार्यक्रम डॉसियर]
शीर्षक: ${event.title_hi} (${event.title_en})
श्रेणी: ${event.category_label_hi}
तिथि एवं समय: ${event.event_date} | ${event.event_time} (${event.countdown_label})
स्थान: ${event.venue}, ${event.district}
नोडल विभाग: ${event.lead_department}
अध्यक्षता / मुख्य उपस्थिति: ${event.presided_by}
स्थिति: ${event.status_label_hi}
अपेक्षित उपस्थिति: ${event.expected_attendees}
समन्वयक: ${event.coordinating_officer}
मुख्य कार्यसूची (Agenda):
${event.agenda_points.map((pt, i) => `  ${i + 1}. ${pt}`).join("\n")}
संबद्ध योजनाएं: ${event.key_initiatives.join(", ")}`;

    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadIcs = () => {
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Bihar Govt Watchtower//Upcoming Events//EN",
      "BEGIN:VEVENT",
      `UID:${event.id}@cmwatchtower.bihar.gov.in`,
      `SUMMARY:${event.title_hi} - ${event.title_en}`,
      `DESCRIPTION:${event.agenda_points.join(" \\n ")}`,
      `LOCATION:${event.venue}, ${event.district}, Bihar`,
      `STATUS:${event.status}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.id}_event.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const priorityBadge =
    event.priority_level === "CRITICAL"
      ? "bg-rose-100 text-rose-800 border-rose-300"
      : event.priority_level === "HIGH"
      ? "bg-amber-100 text-amber-800 border-amber-300"
      : "bg-blue-100 text-blue-800 border-blue-300";

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border-2 border-[#D34E17]/40 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Strip */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#0A1D37] via-[#102A4E] to-[#1E3A8A] text-white flex items-start justify-between gap-3 border-b-2 border-[#D34E17]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-black text-amber-300 bg-black/40 px-2 py-0.5 rounded border border-amber-400/40">
                {event.id}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-200 border border-blue-400/30">
                {event.category_label_hi}
              </span>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${priorityBadge}`}
              >
                {event.priority_level} PRIORITY
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                {event.status_label_hi}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-white leading-snug">
              {event.title_hi}
            </h2>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              {event.title_en}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-slate-800">
          {/* Key Quick Fact Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-gradient-to-br from-amber-50/70 via-orange-50/50 to-white p-3 rounded-xl border border-amber-200 shadow-2xs">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#D34E17] shrink-0" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500">
                  दिनांक (Date)
                </span>
                <span className="text-xs font-black text-slate-900">
                  {event.event_date}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D34E17] shrink-0" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500">
                  समय (Time)
                </span>
                <span className="text-xs font-black text-slate-900">
                  {event.event_time}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500">
                  उलटी गिनती (Countdown)
                </span>
                <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded inline-block">
                  {event.countdown_label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#D34E17] shrink-0" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500">
                  जिला (District)
                </span>
                <span className="text-xs font-black text-slate-900">
                  {event.district}
                </span>
              </div>
            </div>
          </div>

          {/* Presiding Leadership Badge */}
          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-[#FFF5E6] to-[#FFE8CC] border-l-4 border-[#D34E17] rounded-r-xl shadow-2xs">
            <div className="w-9 h-9 rounded-full bg-[#D34E17] text-white flex items-center justify-center shrink-0 font-black shadow-xs">
              CM
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] uppercase font-bold text-amber-900 tracking-wider block">
                अध्यक्षता एवं मुख्य उपस्थिति • Presided By
              </span>
              <span className="text-xs sm:text-sm font-black text-[#541400]">
                {event.presided_by}
              </span>
            </div>
            {event.is_cm_event && (
              <span className="text-[10px] font-black bg-[#D34E17] text-white px-2 py-0.5 rounded-full shadow-2xs">
                माननीय मुख्यमंत्री कार्यक्रम
              </span>
            )}
          </div>

          {/* Venue & Logistics Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                <span>स्थान एवं वेन्यू (Venue Location)</span>
              </div>
              <p className="text-slate-700 pl-6 leading-relaxed">
                {event.venue}
              </p>
              <div className="flex items-center gap-2 text-slate-900 font-bold pt-1">
                <Building2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>नोडल विभाग (Nodal Department)</span>
              </div>
              <p className="text-slate-700 pl-6 font-medium">
                {event.lead_department}
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold">
                <Users className="w-4 h-4 text-purple-600 shrink-0" />
                <span>अपेक्षित जनसहभागिता (Attendees)</span>
              </div>
              <p className="text-slate-700 pl-6">
                {event.expected_attendees}
              </p>
              <div className="flex items-center gap-2 text-slate-900 font-bold pt-1">
                <UserCheck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>नोडल समन्वय पदाधिकारी (Coordinating Officer)</span>
              </div>
              <p className="text-slate-700 pl-6 font-medium">
                {event.coordinating_officer}
              </p>
            </div>
          </div>

          {/* Agenda Points */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-black uppercase text-slate-900 flex items-center gap-1.5 tracking-wide">
                <FileText className="w-4 h-4 text-[#D34E17]" />
                <span>मुख्य कार्यसूची एवं एजेंडा बिंदु (Official Agenda)</span>
              </h3>
              <span className="text-[10px] text-slate-500 font-medium">
                {event.agenda_points.length} प्रमुख निर्णय
              </span>
            </div>
            <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              {event.agenda_points.map((pt, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-800">
                  <span className="w-5 h-5 rounded-full bg-[#FFF5E6] border border-[#D34E17] text-[#D34E17] font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed font-medium">{pt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Key Initiatives Associated */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Tag className="w-4 h-4 text-[#D34E17]" />
              <h3 className="text-xs font-black uppercase text-slate-900 tracking-wide">
                संबद्ध विकासात्मक योजनाएं (Linked Flagship Initiatives)
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {event.key_initiatives.map((init, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 text-xs font-bold text-amber-900 bg-amber-50 rounded-lg border border-amber-200 shadow-2xs"
                >
                  ✨ {init}
                </span>
              ))}
              {event.livestream_available && (
                <span className="px-2.5 py-1 text-xs font-bold text-rose-800 bg-rose-50 rounded-lg border border-rose-200 shadow-2xs flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
                  लाइव वेबकास्ट उपलब्ध (Official Stream)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyDossier}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg shadow-2xs transition-colors"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>कॉपी किया गया!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-600" />
                  <span>डॉसियर कॉपी करें</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadIcs}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg shadow-2xs transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>कैलेंडर में जोड़ें (.ics)</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-[#D34E17] to-[#B03C0D] hover:from-[#B03C0D] hover:to-[#8E300A] rounded-lg shadow-xs transition-colors"
          >
            बंद करें (Close)
          </button>
        </div>
      </div>
    </div>
  );
};
