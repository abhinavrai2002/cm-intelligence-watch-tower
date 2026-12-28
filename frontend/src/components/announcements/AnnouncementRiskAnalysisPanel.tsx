"use client";

import React from "react";
import { AnnouncementRiskItem, AnnouncementAlertItem } from "@/types/announcement";
import { ShieldAlert, AlertTriangle, AlertOctagon, Lightbulb, ArrowRight, Clock } from "lucide-react";

interface AnnouncementRiskAnalysisPanelProps {
  risks: AnnouncementRiskItem[];
  alerts: AnnouncementAlertItem[];
  onSelectAnnouncementId?: (id: string) => void;
}

export const AnnouncementRiskAnalysisPanel: React.FC<AnnouncementRiskAnalysisPanelProps> = ({
  risks,
  alerts,
  onSelectAnnouncementId,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-600" />
          <h3 className="font-bold text-slate-900 text-sm">
            Rules-Based Early Warning & Delay Bottleneck Engine
          </h3>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Proactive risk triggers assessing statutory deadlines, land acquisition delays, utility shifting blockages, and trajectory shortfalls.
        </p>
      </div>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Column: Active Rules-Based Risk Triggers */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Active Risk Escalations ({risks.length})
            </span>
            <span className="text-[10px] text-slate-400 font-mono">RULE-BASED</span>
          </div>

          {risks.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
              No active risks flagged by the rule engine.
            </div>
          ) : (
            <div className="space-y-3">
              {risks.map((r) => (
                <div
                  key={r.risk_id}
                  className={`p-3.5 rounded-xl border text-xs transition-all ${
                    r.risk_level === "CRITICAL"
                      ? "bg-rose-50/60 border-rose-200 text-rose-950"
                      : "bg-amber-50/60 border-amber-200 text-amber-950"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                          r.risk_level === "CRITICAL"
                            ? "bg-rose-600 text-white"
                            : "bg-amber-600 text-white"
                        }`}
                      >
                        {r.risk_level}
                      </span>
                      <button
                        onClick={() =>
                          onSelectAnnouncementId && onSelectAnnouncementId(r.announcement_id)
                        }
                        className="font-mono font-bold text-slate-900 hover:text-navy hover:underline"
                      >
                        {r.announcement_id}
                      </button>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Progress: {r.current_progress}%
                    </span>
                  </div>

                  <div className="font-semibold text-slate-900 mt-1 leading-snug">
                    {r.risk_reason}
                  </div>

                  <div className="mt-2 text-[11px] text-slate-600 bg-white/90 p-2 rounded-lg border border-slate-200/80">
                    <span className="font-bold text-slate-800">Action:</span>{" "}
                    {r.recommended_action}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Operational Delay Alerts */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Departmental Operational Alerts ({alerts.length})
            </span>
            <span className="text-[10px] text-slate-400 font-mono">TIMELINE TELEMETRY</span>
          </div>

          {alerts.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
              No operational alerts currently pending.
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((al) => (
                <div
                  key={al.alert_id}
                  className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs text-xs flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          al.severity === "CRITICAL"
                            ? "bg-rose-500"
                            : al.severity === "WARNING"
                            ? "bg-amber-500"
                            : "bg-blue-500"
                        }`}
                      />
                      <span className="font-bold text-slate-900">{al.title}</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      {al.timestamp}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                    {al.message}
                  </p>

                  <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                    <button
                      onClick={() =>
                        onSelectAnnouncementId && onSelectAnnouncementId(al.announcement_id)
                      }
                      className="font-mono text-navy font-semibold hover:underline flex items-center gap-1"
                    >
                      <span>Inspect {al.announcement_id}</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </button>
                    <span className="uppercase text-[9px] font-bold text-slate-400">
                      {al.alert_type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
