"use client";

import React from "react";
import { DistrictAlertItem, DistrictInsightItem } from "@/types/districtIntelligence";
import { AlertOctagon, ShieldAlert, AlertTriangle, ArrowRight, Lightbulb } from "lucide-react";

interface DistrictAlertsAndInsightsPanelProps {
  alerts: DistrictAlertItem[];
  insights: DistrictInsightItem[];
  onSelectDistrict?: (districtCode: string) => void;
}

export const DistrictAlertsAndInsightsPanel: React.FC<DistrictAlertsAndInsightsPanelProps> = ({
  alerts,
  insights,
  onSelectDistrict,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-600" />
          <h3 className="font-bold text-slate-900 text-sm">
            District Operational Delay Alerts & Rules-Based Governance Insights
          </h3>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Proactive telemetry detecting critical path project delays, CM commitment past deadlines, and service delivery bottlenecks.
        </p>
      </div>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Column: Operational Alerts */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Operational Delay & Escalation Alerts ({alerts.length})
            </span>
            <span className="text-[10px] text-slate-400 font-mono">DISTRICT TELEMETRY</span>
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
                  className={`p-3.5 rounded-xl border text-xs flex flex-col justify-between ${
                    al.severity === "CRITICAL"
                      ? "bg-rose-50/70 border-rose-200 text-rose-950"
                      : "bg-amber-50/70 border-amber-200 text-amber-950"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                            al.severity === "CRITICAL"
                              ? "bg-rose-600 text-white"
                              : "bg-amber-600 text-white"
                          }`}
                        >
                          {al.severity}
                        </span>
                        <span className="font-bold text-slate-900">{al.title}</span>
                      </div>
                      <p className="text-slate-700 text-[11px] mt-1.5 leading-relaxed">
                        {al.description}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      {al.detected_date}
                    </span>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
                    <div className="text-slate-600">
                      District: <b className="text-slate-900">{al.district_name}</b> ({al.division})
                    </div>
                    {onSelectDistrict && (
                      <button
                        onClick={() => onSelectDistrict(al.district_code)}
                        className="font-bold text-navy hover:underline flex items-center gap-1"
                      >
                        <span>Inspect District</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Rules-Based Governance Insights */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Rules-Based Intelligence Insights ({insights.length})
            </span>
            <span className="text-[10px] text-slate-400 font-mono">POLICY RULES ENGINE</span>
          </div>

          {insights.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
              No rule-based anomalies detected.
            </div>
          ) : (
            <div className="space-y-3">
              {insights.map((ins) => (
                <div
                  key={ins.insight_id}
                  className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-navy bg-blue-50 px-1.5 py-0.5 rounded">
                        {ins.intelligence_type}
                      </span>
                      <span className="font-bold text-slate-900">{ins.district_name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      Rule: {ins.triggered_rule}
                    </span>
                  </div>

                  <p className="text-slate-700 text-[11px] leading-relaxed">
                    {ins.reason}
                  </p>

                  <div className="p-2 bg-slate-50 rounded-lg text-[10px] text-slate-600 border border-slate-100">
                    <span className="font-bold text-slate-800">Intervention:</span>{" "}
                    {ins.recommended_action}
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
