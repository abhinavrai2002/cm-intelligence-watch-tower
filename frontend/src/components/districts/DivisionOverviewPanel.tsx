"use client";

import React from "react";
import { DivisionDetail } from "@/types/districtIntelligence";
import { Layers, MapPin, HardHat, AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";

interface DivisionOverviewPanelProps {
  divisions: DivisionDetail[];
  onSelectDivision?: (divisionName: string) => void;
}

export const DivisionOverviewPanel: React.FC<DivisionOverviewPanelProps> = ({
  divisions,
  onSelectDivision,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden mb-8">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-navy" />
            <h3 className="font-bold text-slate-900 text-sm">
              Divisional Governance Command Matrix (9 Administrative Divisions)
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Aggregated executive view of administrative divisions, active public works, delayed schemes, and citizen grievance volumes.
          </p>
        </div>
      </div>

      {/* Grid of 9 Division Cards */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {divisions.map((div) => (
          <div
            key={div.division_code}
            onClick={() => onSelectDivision && onSelectDivision(div.division_name)}
            className="p-4 rounded-xl border border-slate-200 hover:border-navy hover:shadow-xs transition-all cursor-pointer bg-white group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 text-sm group-hover:text-navy transition-colors">
                      {div.division_name} Division
                    </h4>
                    <span className="font-mono text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                      {div.division_code}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Headquarters: <span className="font-semibold text-slate-700">{div.headquarters}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-black text-navy">
                    {div.average_kpi_score}{" "}
                    <span className="text-[10px] text-slate-400 font-normal">avg</span>
                  </div>
                  <div className="text-[10px] text-slate-400">Score</div>
                </div>
              </div>

              {/* Districts Badge List */}
              <div className="mt-3 flex flex-wrap gap-1">
                {div.districts.map((dst) => (
                  <span
                    key={dst}
                    className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-medium"
                  >
                    {dst}
                  </span>
                ))}
              </div>
            </div>

            {/* Metrics Footer */}
            <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-slate-50 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Projects</div>
                <div className="font-black text-slate-900 mt-0.5">{div.active_projects}</div>
              </div>

              <div className="bg-slate-50 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Grievances</div>
                <div className="font-black text-slate-900 mt-0.5">{div.active_grievances}</div>
              </div>

              <div className="bg-slate-50 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Alerts</div>
                <div className={`font-black mt-0.5 ${div.critical_alerts > 0 ? "text-rose-600" : "text-slate-500"}`}>
                  {div.critical_alerts}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
