"use client";

import React, { useState } from "react";
import { EmergencyAlertItem } from "@/types/emergencyIntelligence";
import {
  Bell,
  Zap,
  Waves,
  Sun,
  CloudRain,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Radio,
} from "lucide-react";

interface EmergencyAlertsPanelProps {
  alerts: EmergencyAlertItem[];
  onUpdateAlertStatus: (alertId: string, status: string, actionTaken?: string) => Promise<void>;
}

export const EmergencyAlertsPanel: React.FC<EmergencyAlertsPanelProps> = ({
  alerts,
  onUpdateAlertStatus,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<string>("ALL");

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "INDRAVAJRA_LIGHTNING":
        return <Zap className="w-4 h-4 text-amber-400" />;
      case "CWC_BARRAGE_DISCHARGE":
        return <Waves className="w-4 h-4 text-cyan-400" />;
      case "IMD_HEATWAVE_RED":
        return <Sun className="w-4 h-4 text-rose-400" />;
      case "IMD_HEAVY_PRECIPITATION":
        return <CloudRain className="w-4 h-4 text-blue-400" />;
      default:
        return <ShieldAlert className="w-4 h-4 text-purple-400" />;
    }
  };

  const filtered = alerts.filter(
    (a) => filterSeverity === "ALL" || a.severity === filterSeverity
  );

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Radio className="w-4 h-4 text-rose-400 animate-pulse" />
              Early Warning Disaster Radar & Alert Stream
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono font-bold">
              {alerts.filter((a) => a.status === "ACTIVE").length} ACTIVE NOW
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time feed from Indravajra lightning sensors, Central Water Commission (CWC), and IMD bulletins
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical Alerts</option>
            <option value="HIGH">High Severity</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((alert) => (
          <div
            key={alert.alert_id}
            className={`border rounded-xl p-4 flex flex-col justify-between transition ${
              alert.status === "ACTIVE"
                ? "bg-slate-950/80 border-rose-500/40 shadow-lg shadow-rose-500/5 ring-1 ring-rose-500/20"
                : "bg-slate-950/40 border-slate-800 opacity-80"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                    {getAlertIcon(alert.alert_type)}
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-blue-400 font-bold block">{alert.alert_id}</span>
                    <span className="text-[10px] text-slate-400">{alert.source}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      alert.severity === "CRITICAL"
                        ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                        : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                    }`}
                  >
                    {alert.severity}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      alert.status === "ACTIVE"
                        ? "bg-rose-600 text-white animate-pulse"
                        : "bg-slate-800 text-slate-300 border-slate-700"
                    }`}
                  >
                    {alert.status}
                  </span>
                </div>
              </div>

              <h4 className="text-xs font-bold text-white mb-1.5">{alert.title}</h4>
              <p className="text-xs text-slate-300 mb-3">{alert.description}</p>

              <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-[11px] mb-3">
                <span className="font-semibold text-amber-400 block mb-0.5">Mandatory Action Required:</span>
                <span className="text-slate-300">{alert.action_required}</span>
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="text-[10px]">
                Valid: {alert.valid_until ? new Date(alert.valid_until).toLocaleTimeString("en-IN") : "Indefinite"}
              </span>

              {alert.status === "ACTIVE" ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      onUpdateAlertStatus(alert.alert_id, "ACKNOWLEDGED", "Notified field officers via radio")
                    }
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium border border-slate-700 transition"
                  >
                    Acknowledge
                  </button>
                  <button
                    onClick={() =>
                      onUpdateAlertStatus(alert.alert_id, "RESOLVED", "Threat receded")
                    }
                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition"
                  >
                    Mark Resolved
                  </button>
                </div>
              ) : (
                <span className="text-emerald-400 text-[11px] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Acknowledged & Dispatched
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
