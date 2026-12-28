"use client";

import React from "react";
import Link from "next/link";
import {
  Languages,
  ChevronRight,
  Shield,
  Sparkles,
  Zap,
  BookOpen,
  CheckCircle,
  FileText,
  Lock,
} from "lucide-react";
import { LanguageConverterCard } from "@/components/translation/LanguageConverterCard";

export default function LanguageConverterPage() {
  return (
    <div className="space-y-6 pb-12 relative overflow-hidden">
      {/* Official Watermark: Hon'ble CM Shri Samrat Choudhary */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-2 bottom-0 w-80 sm:w-[420px] h-[480px] sm:h-[600px] z-0 overflow-hidden select-none opacity-20"
      >
        <div
          className="w-full h-full bg-no-repeat transition-all"
          style={{
            backgroundImage: `url('/images/cm_samrat_watermark.jpg')`,
            backgroundPosition: "right bottom",
            backgroundSize: "contain",
            mixBlendMode: "multiply",
            filter: "contrast(115%) brightness(105%)",
            maskImage:
              "radial-gradient(ellipse 90% 90% at 75% 75%, black 40%, rgba(0,0,0,0.3) 70%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 90% 90% at 75% 75%, black 40%, rgba(0,0,0,0.3) 70%, transparent 100%)",
          }}
        />
      </div>

      {/* Top Header Strip with Leader Identity */}
      <div className="bg-white border-b border-slate-200 relative z-10 -mx-4 -mt-6 sm:-mx-6 sm:-mt-6 lg:-mx-8 p-4 sm:p-6 lg:px-8 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 font-medium">
              <Link href="/" className="hover:text-navy transition-colors">
                Watchtower Overview
              </Link>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="text-slate-600">Executive Tools</span>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="text-slate-900 font-semibold">
                Language Converter
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-950 border border-orange-300 shadow-2xs">
                English ⇄ हिन्दी
              </span>
            </div>

            {/* Title & Badge */}
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                <div className="p-1.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xs">
                  <Languages className="w-6 h-6" />
                </div>
                <span>Language Converter</span>
                <span className="text-sm font-black text-[#D34E17] px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300">
                  भाषा परिवर्तक
                </span>
              </h1>

              {/* Official Leader Badge */}
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-amber-50 border border-amber-300/80 rounded-lg shadow-2xs">
                <div className="w-7 h-7 rounded-full border border-[#D34E17] overflow-hidden bg-amber-100 shrink-0">
                  <img
                    src="/images/cm_samrat_portrait.jpg"
                    alt="श्री सम्राट चौधरी"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10.5px] font-black text-slate-900 leading-none">
                    श्री सम्राट चौधरी
                  </span>
                  <span className="text-[8.5px] font-bold text-[#D34E17] leading-none mt-0.5">
                    माननीय मुख्यमंत्री, बिहार
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
              Real-time bilingual translation engine designed for Bihar administration, cabinet secretariat directives, press releases, departmental circulars, and public communication.
            </p>
          </div>

          {/* Quick Status Pill */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>न्यूरल ट्रांसलेशन इंजन: सक्रिय (Online)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Language Converter Card */}
      <div className="relative z-10">
        <LanguageConverterCard />
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 relative z-10 pt-2">
        <div className="p-3.5 bg-white rounded-xl border border-orange-200/80 shadow-2xs flex items-start gap-3">
          <div className="p-2 rounded-lg bg-orange-100 text-orange-800 shrink-0">
            <Sparkles className="w-4 h-4 text-orange-600" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">द्विभाषी अनुवाद (Bidirectional)</h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
              अंग्रेज़ी से हिन्दी तथा हिन्दी से अंग्रेज़ी में त्वरित और सहज अनुवाद।
            </p>
          </div>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-orange-200/80 shadow-2xs flex items-start gap-3">
          <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0">
            <BookOpen className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">शासकीय शब्दावली (Governance Lexicon)</h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
              सात निश्चय, नल-जल, जल-जीवन-हरियाली एवं विभागीय पदों की उच्च-सटीक भाषा।
            </p>
          </div>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-orange-200/80 shadow-2xs flex items-start gap-3">
          <div className="p-2 rounded-lg bg-sky-100 text-sky-800 shrink-0">
            <Zap className="w-4 h-4 text-sky-600" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">5000 वर्ण सीमा (Paragraph Support)</h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
              लंबे प्रशासनिक पैराग्राफ और अधिसूचनाओं का चंकिंग के साथ अनुवाद।
            </p>
          </div>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-orange-200/80 shadow-2xs flex items-start gap-3">
          <div className="p-2 rounded-lg bg-purple-100 text-purple-800 shrink-0">
            <Lock className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">सुरक्षित बैकएंड एपीआई (Secure Routing)</h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
              सभी अनुवाद बैकएंड एपीआई के माध्यम से सुरक्षित; कोई एपीआई की उजागर नहीं।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
