"use client";

import React, { useState } from "react";
import { SourceVerificationItem } from "@/types/nationalRanking";
import {
  ShieldCheck,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  Clock,
  FileText,
} from "lucide-react";

interface SourceVerificationPanelProps {
  sources: SourceVerificationItem[];
}

export const SourceVerificationPanel: React.FC<SourceVerificationPanelProps> = ({
  sources,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Data Source Provenance & Verification Audit
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded border border-slate-200">
              Audit Transparency
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Institutional verification of official Union Government publications, portal APIs, and audit trails
          </p>
        </div>

        <span className="text-xs text-slate-400 font-mono">
          ISO / NIC Data Standard
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {sources.map((src) => {
          const isVerified = src.verification_status === "VERIFIED";

          return (
            <div
              key={src.source_id}
              className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all space-y-2.5 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] text-slate-400">
                    {src.source_id}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-0.5">
                    {src.title}
                  </h4>
                  <div className="text-slate-500 font-semibold mt-0.5">
                    {src.organization}
                  </div>
                </div>

                {isVerified ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    <CheckCircle className="w-3 h-3" />
                    Verified Release
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                    <Clock className="w-3 h-3" />
                    Pending Audit
                  </span>
                )}
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <div>
                  <span className="text-slate-500">Collection Period:</span>{" "}
                  <span className="font-medium text-slate-800">
                    {src.data_collection_period}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Published Date:</span>{" "}
                  <span className="font-mono text-slate-800 font-medium">
                    {src.publication_date}
                  </span>
                </div>
                {src.verified_by && (
                  <div>
                    <span className="text-slate-500">Verified By:</span>{" "}
                    <span className="font-semibold text-navy">
                      {src.verified_by}
                    </span>
                  </div>
                )}
              </div>

              {src.notes && (
                <div className="text-slate-600 bg-white p-2 rounded border border-slate-100">
                  {src.notes}
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">
                  Covers: {src.indices_covered.join(", ")}
                </span>
                {src.source_url && (
                  <a
                    href={src.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-navy hover:text-navy-light font-semibold inline-flex items-center gap-1"
                  >
                    Open Source
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
