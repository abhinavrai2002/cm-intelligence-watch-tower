"use client";

import React, { useState, useEffect } from "react";
import {
  GitCompare,
  Building,
  Users,
  Award,
  Layers,
  ArrowRight,
  CheckCircle,
  ExternalLink,
  Info,
} from "lucide-react";
import {
  IndianStateItem,
  StateComparisonResponse,
} from "@/types/otherStatesIntelligence";
import { otherStatesIntelligenceService } from "@/services/otherStatesIntelligenceService";

interface StateComparisonPanelProps {
  states: IndianStateItem[];
}

export function StateComparisonPanel({ states }: StateComparisonPanelProps) {
  const [selectedStates, setSelectedStates] = useState<string[]>(["KL", "OD", "AP", "MH"]);
  const [comparisonData, setComparisonData] = useState<StateComparisonResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function fetchComparison() {
      if (selectedStates.length < 2) return;
      setIsLoading(true);
      try {
        const res = await otherStatesIntelligenceService.compareStates(selectedStates);
        if (isMounted && res.data) {
          setComparisonData(res.data);
        }
      } catch (e) {
        console.error("Error fetching state comparison:", e);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchComparison();
    return () => {
      isMounted = false;
    };
  }, [selectedStates]);

  const toggleState = (code: string) => {
    if (selectedStates.includes(code)) {
      if (selectedStates.length <= 2) {
        alert("Please select at least 2 states for comparative analysis.");
        return;
      }
      setSelectedStates(selectedStates.filter((s) => s !== code));
    } else {
      if (selectedStates.length >= 5) {
        alert("You can compare up to 5 states at a time.");
        return;
      }
      setSelectedStates([...selectedStates, code]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Selector Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GitCompare className="h-4 w-4 text-indigo-500" /> Cross-State Governance Benchmarking
            </h3>
            <p className="text-xs text-slate-500">
              Select 2 to 5 Indian States to cross-evaluate governance performance, innovation maturity, and transferable practices for Bihar.
            </p>
          </div>
          <div className="text-xs font-semibold px-2.5 py-1 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
            {selectedStates.length} States Selected
          </div>
        </div>

        {/* State Pills */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          {states.map((st) => {
            const isSelected = selectedStates.includes(st.state_code);
            return (
              <button
                key={st.state_code}
                onClick={() => toggleState(st.state_code)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all ${
                  isSelected
                    ? "bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-300 dark:ring-indigo-700"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {st.state_name} ({st.state_code})
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Cards Grid */}
      {isLoading ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          <p className="text-sm text-slate-500 animate-pulse">Synthesizing cross-state comparative indices...</p>
        </div>
      ) : comparisonData ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {comparisonData.metrics.map((m) => (
              <div
                key={m.state_code}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm hover:border-indigo-300 transition-colors flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-mono font-semibold text-slate-400 block">
                        {m.region}
                      </span>
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                        {m.state_name}
                      </h4>
                    </div>
                    <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {m.state_code}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Governance Index</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        {m.governance_score}/100
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Population</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {m.population_cr} Cr
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Flagship Innovations</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {m.innovations_count} Registered
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Active Bihar Pilots</span>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {m.active_pilots} Ongoing
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                  <span className="text-slate-400 block mb-1 font-semibold uppercase tracking-wider">
                    Lead Innovation Sectors
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 font-medium truncate">
                    {m.lead_sectors}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Key Initiatives Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Flagship Transferable Models in Selected States
              </h4>
              <span className="text-xs text-slate-400">Ranked by Bihar Relevance Index</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Origin State</th>
                    <th className="py-2.5 px-3">Initiative / Model</th>
                    <th className="py-2.5 px-3">Sector</th>
                    <th className="py-2.5 px-3">Bihar Relevance</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {comparisonData.key_initiatives.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                        {item.state_name} ({item.state_code})
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200">
                        {item.title}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {item.sector}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-indigo-600 h-1.5 rounded-full"
                              style={{ width: `${Math.min(100, item.relevance_to_bihar)}%` }}
                            />
                          </div>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">
                            {item.relevance_to_bihar}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Comparative Notes / Insights */}
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 rounded-lg p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
            <Info className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div>
              <strong className="font-semibold block mb-0.5">Executive Comparative Takeaway:</strong>
              <p className="leading-relaxed">
                {comparisonData.notes ||
                  "Comparative indices indicate strong synergy between Kerala's community-driven micro-enterprise frameworks and Odisha's citizen feedback architecture for Bihar's current administrative priorities."}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
