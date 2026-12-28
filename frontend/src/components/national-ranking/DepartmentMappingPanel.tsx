"use client";

import React from "react";
import { DepartmentRankingMappingItem } from "@/types/nationalRanking";
import { Building2, Layers, CheckCircle, ExternalLink } from "lucide-react";
import Link from "next/link";

interface DepartmentMappingPanelProps {
  mappings: DepartmentRankingMappingItem[];
}

export const DepartmentMappingPanel: React.FC<DepartmentMappingPanelProps> = ({
  mappings,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Secretariat Department Ownership & Policy Influence Mapping
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded border border-slate-200">
              Provisional Administrative Mapping
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Cross-reference of state secretariats responsible for performance metrics across central assessments
          </p>
        </div>

        <Link
          href="/departments"
          className="text-xs font-semibold text-navy hover:text-navy-light flex items-center gap-1"
        >
          Departmental Intelligence Module
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        {mappings.map((dept) => (
          <div
            key={dept.department_code}
            className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-slate-400 font-bold">
                  {dept.department_code}
                </span>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-mono">
                  {dept.total_indicators_monitored} Indicators
                </span>
              </div>

              <h4 className="text-xs font-bold text-slate-900 mt-1.5 line-clamp-1">
                {dept.department_name}
              </h4>

              {/* Lead Indices */}
              <div className="mt-3">
                <div className="text-[10px] text-navy font-bold uppercase tracking-wider mb-1">
                  Nodal Lead Indices
                </div>
                <div className="space-y-1">
                  {dept.lead_indices.map((idx) => (
                    <div
                      key={idx}
                      className="text-xs text-slate-700 bg-slate-50 px-2 py-1 rounded border border-slate-100 font-medium truncate"
                    >
                      • {idx}
                    </div>
                  ))}
                </div>
              </div>

              {/* Supporting Indices */}
              {dept.supporting_indices.length > 0 && (
                <div className="mt-2.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">
                    Supporting Roles
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {dept.supporting_indices.map((idx) => (
                      <span
                        key={idx}
                        className="text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded truncate max-w-full"
                      >
                        {idx}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
              <span>{dept.total_associated_indices} Tracked Indices</span>
              <span className="font-mono">PROVISIONAL</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
