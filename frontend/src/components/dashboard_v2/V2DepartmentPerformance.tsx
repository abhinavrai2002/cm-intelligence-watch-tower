"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Heart,
  Milestone,
  Trees,
  Zap,
  CheckCircle2,
  ChevronRight,
  Building2,
  X,
} from "lucide-react";
import { Bihar3DDepartmentMatrix } from "./Bihar3DDepartmentMatrix";

export function V2DepartmentPerformance() {
  const [viewMode, setViewMode] = useState<"split" | "wide3D">("split");
  const [selectedQuickDept, setSelectedQuickDept] = useState<{
    name: string;
    english: string;
    progress: number;
    budget: string;
    spent: string;
    projects: number;
    scheme: string;
  } | null>(null);

  const departments = [
    {
      id: "edu",
      name: "शिक्षा (Education)",
      english: "Education",
      progress: 92,
      budget: "₹52,480 Cr",
      spent: "₹46,700 Cr (89%)",
      projects: 142,
      scheme: "मुख्यमंत्री बालक/बालिका साइकिल व छात्रवृत्ति योजना",
      color: "bg-[#16A34A]",
      icon: GraduationCap,
      iconColor: "text-blue-600",
    },
    {
      id: "health",
      name: "स्वास्थ्य (Health)",
      english: "Health",
      progress: 88,
      budget: "₹18,920 Cr",
      spent: "₹15,890 Cr (84%)",
      projects: 86,
      scheme: "बाल हृदय योजना व मिशन 60 डेज अस्पताल उन्नयन",
      color: "bg-[#16A34A]",
      icon: Heart,
      iconColor: "text-rose-600",
    },
    {
      id: "roads",
      name: "पथ निर्माण (Roads)",
      english: "Roads",
      progress: 81,
      budget: "₹12,650 Cr",
      spent: "₹9,990 Cr (79%)",
      projects: 78,
      scheme: "सुलभ संपर्कता एवं राज्य उच्च पथ फोर-लेनिंग",
      color: "bg-[#16A34A]",
      icon: Milestone,
      iconColor: "text-indigo-600",
    },
    {
      id: "rural",
      name: "ग्रामीण विकास (Rural)",
      english: "Rural Dev",
      progress: 76,
      budget: "₹16,840 Cr",
      spent: "₹12,290 Cr (73%)",
      projects: 62,
      scheme: "मुख्यमंत्री ग्रामीण आवास एवं लोहिया स्वच्छ बिहार",
      color: "bg-[#EAB308]",
      icon: Trees,
      iconColor: "text-amber-600",
    },
    {
      id: "energy",
      name: "ऊर्जा विभाग (Energy)",
      english: "Energy",
      progress: 90,
      budget: "₹14,200 Cr",
      spent: "₹13,060 Cr (92%)",
      projects: 45,
      scheme: "हर घर बिजली एवं कृषि फीडर सौर विद्युतीकरण",
      color: "bg-[#16A34A]",
      icon: Zap,
      iconColor: "text-blue-500",
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between h-full">
      {/* Orange Header with 3D Department Telemetry Indicator & View Toggle */}
      <div className="bg-gradient-to-r from-[#D94E1B] via-[#C84210] to-[#BE3B08] text-white px-2.5 py-1 flex items-center justify-between gap-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <Building2 className="w-3.5 h-3.5 text-amber-200 shrink-0" />
          <h3 className="text-[10.5px] sm:text-[11px] font-bold tracking-tight whitespace-nowrap">
            विभागीय प्रदर्शन
          </h3>
          <span className="hidden sm:inline-flex items-center gap-1 bg-black/25 text-amber-300 text-[8px] font-bold px-1.5 py-0.2 rounded-full border border-amber-300/30 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            3D लाइव मैट्रिक्स
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* View Toggle: Split View (Poster 2) vs Wide 3D Matrix */}
          <div className="flex items-center bg-black/30 rounded p-0.5 border border-amber-300/30 text-[7.5px] font-bold">
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={`px-1.5 py-0.2 rounded transition-all cursor-pointer ${
                viewMode === "split"
                  ? "bg-amber-400 text-slate-950 font-black shadow-2xs"
                  : "text-slate-200 hover:text-white"
              }`}
              title="सूची व 5 विभाग (पोस्टर लेआउट)"
            >
              स्प्लिट
            </button>
            <button
              type="button"
              onClick={() => setViewMode("wide3D")}
              className={`px-1.5 py-0.2 rounded transition-all cursor-pointer ${
                viewMode === "wide3D"
                  ? "bg-amber-400 text-slate-950 font-black shadow-2xs"
                  : "text-slate-200 hover:text-white"
              }`}
              title="विस्तृत 3D विभागीय मैट्रिक्स"
            >
              विस्तृत 3D
            </button>
          </div>

          <Link
            href="/departments"
            className="text-[9px] text-orange-200 hover:text-white flex items-center gap-0.5 font-semibold"
          >
            <span>सभी विभाग</span>
            <ChevronRight className="w-2.5 h-2.5" />
          </Link>
        </div>
      </div>

      {/* Main Content: Split Mode vs Wide 3D Matrix */}
      {viewMode === "split" ? (
        <div className="flex-1 flex flex-col justify-between min-h-[175px]">
          {/* Table Headers */}
          <div className="grid grid-cols-12 text-[9px] font-bold text-slate-500 bg-slate-50 border-b border-slate-200 px-2 py-0.5">
            <span className="col-span-6">विभाग (Department)</span>
            <span className="col-span-4 text-center">प्रगति (Progress)</span>
            <span className="col-span-2 text-right">स्थिति (Status)</span>
          </div>

          {/* 5 Rows matching Reference Image with Interactive Click Details */}
          <div className="p-1.5 space-y-1 flex-1 flex flex-col justify-around">
            {departments.map((dept) => {
              const Icon = dept.icon;
              return (
                <div
                  key={dept.id}
                  onClick={() =>
                    setSelectedQuickDept({
                      name: dept.name,
                      english: dept.english,
                      progress: dept.progress,
                      budget: dept.budget,
                      spent: dept.spent,
                      projects: dept.projects,
                      scheme: dept.scheme,
                    })
                  }
                  className="grid grid-cols-12 items-center gap-1 text-xs hover:bg-orange-50/80 p-0.5 rounded cursor-pointer transition-colors"
                  title="विस्तृत विभागीय टेलीमेट्री देखने के लिए क्लिक करें"
                >
                  {/* Department Name */}
                  <div className="col-span-6 flex items-center gap-1.5 min-w-0">
                    <Icon className={`w-3.5 h-3.5 ${dept.iconColor} shrink-0`} />
                    <span className="text-[10px] font-bold text-slate-800 whitespace-nowrap">
                      {dept.name}
                    </span>
                  </div>

                  {/* Progress Bar & % */}
                  <div className="col-span-4 flex items-center gap-1.5">
                    <div className="flex-1 h-2 bg-slate-100 rounded-xs overflow-hidden border border-slate-200">
                      <div
                        className={`h-full ${dept.color} rounded-xs`}
                        style={{ width: `${dept.progress}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-900 w-7 text-right shrink-0">
                      {dept.progress}%
                    </span>
                  </div>

                  {/* Status */}
                  <div className="col-span-2 flex justify-end">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Floating Telemetry Card if clicked */}
          {selectedQuickDept && (
            <div className="mx-1 mb-1 bg-slate-900 text-white rounded-lg p-1.5 border border-amber-400 text-[8px] flex items-center justify-between gap-1 shadow-lg animate-in fade-in duration-150">
              <div className="min-w-0 truncate">
                <div className="flex items-center gap-1 text-amber-300 font-bold text-[9px]">
                  <span>{selectedQuickDept.name}</span>
                  <span className="bg-emerald-600 text-white px-1 rounded text-[7.5px]">
                    {selectedQuickDept.progress}% प्रगति
                  </span>
                </div>
                <div className="text-slate-300 text-[7.5px] truncate mt-0.5">
                  बजट: {selectedQuickDept.budget} • व्यय: {selectedQuickDept.spent} • परियोजनाएं: {selectedQuickDept.projects}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedQuickDept(null)}
                className="text-slate-400 hover:text-white p-0.5 cursor-pointer shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Live Department Telemetry Summary Capsule */}
          <div className="mx-1.5 mb-1 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-lg border border-emerald-200 p-1 text-[8px] text-emerald-950 leading-tight">
            <div className="flex items-center justify-between font-bold text-[#15803D]">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                44 विभाग सक्रिय मॉनिटरिंग
              </span>
              <span className="font-mono text-[7px] text-slate-600">428 कुल परियोजनाएं</span>
            </div>
            <p className="text-[7.5px] text-slate-600 mt-0.5">
              शिक्षा, ऊर्जा, स्वास्थ्य, पथ निर्माण सहित प्रमुख विभागों का ₹2.34L Cr व्यय (84.9%) ट्रैक।
            </p>
          </div>

          {/* 3D Moving Live Departmental Report Ticker */}
          <div className="bg-[#450F00] text-white px-2 py-0.5 flex items-center gap-1.5 text-[8px] font-bold border-t border-amber-500/50 shrink-0 overflow-hidden">
            <span className="bg-[#D34E17] text-white px-1.5 py-0.2 rounded text-[7px] font-black shrink-0 animate-pulse flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
              <span>🔴 LIVE 3D विभागीय रिपोर्ट</span>
            </span>
            <div className="overflow-hidden whitespace-nowrap flex-1 relative">
              <div className="animate-ticker-marquee text-amber-200">
                <span className="pr-12">
                  शिक्षा विभाग (92% लक्ष्य पूर्ण - 42,000 शिक्षक नियुक्ति) • ऊर्जा विभाग (90% - 24x7 विद्युत आपूर्ति) • स्वास्थ्य विभाग (88% - 1,200 उपकेंद्र) • जल संसाधन (85%) • कृषि (83%) • पथ निर्माण (81% - 3,400 किमी सड़क) • IT (79%) • ग्रामीण विकास (76% - आवास योजना) • कुल 44 विभाग सक्रिय
                </span>
                <span className="pr-12">
                  शिक्षा विभाग (92% लक्ष्य पूर्ण - 42,000 शिक्षक नियुक्ति) • ऊर्जा विभाग (90% - 24x7 विद्युत आपूर्ति) • स्वास्थ्य विभाग (88% - 1,200 उपकेंद्र) • जल संसाधन (85%) • कृषि (83%) • पथ निर्माण (81% - 3,400 किमी सड़क) • IT (79%) • ग्रामीण विकास (76% - आवास योजना) • कुल 44 विभाग सक्रिय
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Wide 3D Matrix Mode */
        <div className="p-1 flex-1 min-h-[195px] flex flex-col justify-between rounded-lg overflow-hidden bg-slate-950">
          <Bihar3DDepartmentMatrix />
        </div>
      )}
    </div>
  );
}
