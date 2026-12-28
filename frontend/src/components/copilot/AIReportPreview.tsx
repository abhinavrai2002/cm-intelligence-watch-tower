"use client";

import React from "react";
import Link from "next/link";
import { FileText, ExternalLink, CheckCircle, AlertTriangle, ArrowRight } from "lucide-react";
import { AIReportDraft } from "@/services/aiIntelligenceService";

export function AIReportPreview({ report }: { report: AIReportDraft }) {
  return (
    <div className="mt-2.5 p-3 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50/80 via-white to-slate-50 shadow-xs space-y-2 text-slate-800">
      <div className="flex items-center justify-between border-b border-blue-100 pb-1.5">
        <div className="flex items-center gap-1.5">
          <span className="p-1 rounded-md bg-[#0A1D37] text-amber-300">
            <FileText className="w-3.5 h-3.5" />
          </span>
          <div>
            <div className="text-[11px] font-black text-slate-900 tracking-wide">
              {report.title}
            </div>
            <div className="text-[9px] text-slate-500 font-mono">
              प्रारूप: {report.report_type} • अवधि: {report.reporting_period || "आज"}
            </div>
          </div>
        </div>

        <Link
          href="/reports"
          className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D34E17] hover:text-[#B23E0E] bg-white border border-amber-300 px-2 py-0.5 rounded shadow-2xs"
        >
          <span>रिपोर्ट इंजन में खोलें</span>
          <ExternalLink className="w-2.5 h-2.5" />
        </Link>
      </div>

      {/* Summary */}
      <p className="text-[10px] text-slate-700 leading-relaxed italic bg-white/70 p-2 rounded border border-slate-200">
        &ldquo;{report.executive_summary}&rdquo;
      </p>

      {/* Key Indicators */}
      {report.key_indicators && report.key_indicators.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center">
          {report.key_indicators.map((ind, i) => (
            <div key={i} className="bg-white p-1.5 rounded-lg border border-slate-200 shadow-2xs">
              <div className="text-[8px] font-bold text-slate-500">{ind.label}</div>
              <div className="text-[11px] font-black text-[#0A1D37]">{ind.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Risks and Recommendations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[9.5px]">
        {report.risks && report.risks.length > 0 && (
          <div className="bg-rose-50/70 p-2 rounded-lg border border-rose-200 space-y-1">
            <div className="text-[9px] font-bold text-rose-800 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-rose-600" />
              <span>चिह्नित जोखिम (Identified Risks):</span>
            </div>
            <ul className="list-disc list-inside space-y-0.5 text-slate-700 text-[8.5px]">
              {report.risks.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {report.recommendations && report.recommendations.length > 0 && (
          <div className="bg-emerald-50/70 p-2 rounded-lg border border-emerald-200 space-y-1">
            <div className="text-[9px] font-bold text-emerald-800 flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-emerald-600" />
              <span>अनुशंसित कार्यवाही (Recommendations):</span>
            </div>
            <ul className="list-disc list-inside space-y-0.5 text-slate-700 text-[8.5px]">
              {report.recommendations.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
