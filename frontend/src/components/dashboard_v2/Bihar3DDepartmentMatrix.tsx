"use client";

import React, { useState } from "react";
import {
  GraduationCap,
  Heart,
  Milestone,
  Trees,
  Zap,
  Building2,
  TrendingUp,
  Cpu,
  Droplets,
  Sprout,
  Maximize2,
  X,
  Layers,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
} from "lucide-react";

export interface DepartmentNode {
  id: string;
  name: string;
  englishName: string;
  progress: number;
  target: number;
  budget: string;
  spent: string;
  projects: number;
  delayedProjects: number;
  grievanceRedressal: string;
  aiCompliance: string;
  flagshipScheme: string;
  sector: "SOCIAL" | "INFRA" | "ECONOMIC" | "ADMIN";
  color: string;
  accentColor: string;
  status: "EXCELLENT" | "GOOD" | "MODERATE" | "NEEDS_ATTENTION";
}

export const BIHAR_DEPARTMENTS: DepartmentNode[] = [
  {
    id: "edu",
    name: "शिक्षा विभाग",
    englishName: "Education",
    progress: 92,
    target: 95,
    budget: "₹52,480 Cr",
    spent: "₹46,700 Cr (89%)",
    projects: 142,
    delayedProjects: 6,
    grievanceRedressal: "94.2%",
    aiCompliance: "96%",
    flagshipScheme: "मुख्यमंत्री बालक/बालिका साइकिल व छात्रवृत्ति योजना",
    sector: "SOCIAL",
    color: "#16A34A",
    accentColor: "#4ADE80",
    status: "EXCELLENT",
  },
  {
    id: "energy",
    name: "ऊर्जा विभाग",
    englishName: "Energy & Power",
    progress: 90,
    target: 92,
    budget: "₹14,200 Cr",
    spent: "₹13,060 Cr (92%)",
    projects: 45,
    delayedProjects: 2,
    grievanceRedressal: "96.1%",
    aiCompliance: "98%",
    flagshipScheme: "हर घर बिजली एवं कृषि फीडर सौर विद्युतीकरण",
    sector: "INFRA",
    color: "#0284C7",
    accentColor: "#38BDF8",
    status: "EXCELLENT",
  },
  {
    id: "health",
    name: "स्वास्थ्य विभाग",
    englishName: "Health & Family",
    progress: 88,
    target: 90,
    budget: "₹18,920 Cr",
    spent: "₹15,890 Cr (84%)",
    projects: 86,
    delayedProjects: 7,
    grievanceRedressal: "91.5%",
    aiCompliance: "93%",
    flagshipScheme: "बाल हृदय योजना व मिशन 60 डेज अस्पताल उन्नयन",
    sector: "SOCIAL",
    color: "#16A34A",
    accentColor: "#4ADE80",
    status: "GOOD",
  },
  {
    id: "water",
    name: "जल संसाधन",
    englishName: "Water Resources",
    progress: 85,
    target: 90,
    budget: "₹8,920 Cr",
    spent: "₹7,220 Cr (81%)",
    projects: 54,
    delayedProjects: 5,
    grievanceRedressal: "89.0%",
    aiCompliance: "91%",
    flagshipScheme: "गंगा जल आपूर्ति योजना व बाढ़ सुरक्षा तटबंध",
    sector: "INFRA",
    color: "#0D9488",
    accentColor: "#2DD4BF",
    status: "GOOD",
  },
  {
    id: "agri",
    name: "कृषि विभाग",
    englishName: "Agriculture",
    progress: 83,
    target: 88,
    budget: "₹5,600 Cr",
    spent: "₹4,480 Cr (80%)",
    projects: 41,
    delayedProjects: 4,
    grievanceRedressal: "90.2%",
    aiCompliance: "92%",
    flagshipScheme: "चौथा कृषि रोडमैप एवं जैविक कॉरिडोर प्रोत्साहन",
    sector: "ECONOMIC",
    color: "#15803D",
    accentColor: "#86EFAC",
    status: "GOOD",
  },
  {
    id: "roads",
    name: "पथ निर्माण",
    englishName: "Road Construction",
    progress: 81,
    target: 85,
    budget: "₹12,650 Cr",
    spent: "₹9,990 Cr (79%)",
    projects: 78,
    delayedProjects: 11,
    grievanceRedressal: "88.4%",
    aiCompliance: "89%",
    flagshipScheme: "सुलभ संपर्कता एवं राज्य उच्च पथ फोर-लेनिंग",
    sector: "INFRA",
    color: "#2563EB",
    accentColor: "#60A5FA",
    status: "GOOD",
  },
  {
    id: "it",
    name: "सूचना प्रावैधिकी",
    englishName: "IT & Digital",
    progress: 79,
    target: 85,
    budget: "₹1,850 Cr",
    spent: "₹1,400 Cr (76%)",
    projects: 32,
    delayedProjects: 3,
    grievanceRedressal: "93.8%",
    aiCompliance: "95%",
    flagshipScheme: "बिहार ई-गवर्नेंस वॉचटावर व डेटा सेंटर क्लाउड",
    sector: "ADMIN",
    color: "#7C3AED",
    accentColor: "#A78BFA",
    status: "GOOD",
  },
  {
    id: "rural",
    name: "ग्रामीण विकास",
    englishName: "Rural Development",
    progress: 76,
    target: 82,
    budget: "₹16,840 Cr",
    spent: "₹12,290 Cr (73%)",
    projects: 62,
    delayedProjects: 9,
    grievanceRedressal: "85.6%",
    aiCompliance: "87%",
    flagshipScheme: "मुख्यमंत्री ग्रामीण आवास एवं लोहिया स्वच्छ बिहार",
    sector: "SOCIAL",
    color: "#EAB308",
    accentColor: "#FDE047",
    status: "MODERATE",
  },
  {
    id: "ind",
    name: "उद्योग विभाग",
    englishName: "Industries",
    progress: 68,
    target: 75,
    budget: "₹4,890 Cr",
    spent: "₹3,180 Cr (65%)",
    projects: 38,
    delayedProjects: 8,
    grievanceRedressal: "82.1%",
    aiCompliance: "85%",
    flagshipScheme: "मुख्यमंत्री उद्यमी योजना एवं प्लग-एंड-प्ले शेड",
    sector: "ECONOMIC",
    color: "#F97316",
    accentColor: "#FDBA74",
    status: "MODERATE",
  },
  {
    id: "tourism",
    name: "पर्यटन विभाग",
    englishName: "Tourism",
    progress: 45,
    target: 65,
    budget: "₹2,400 Cr",
    spent: "₹980 Cr (41%)",
    projects: 24,
    delayedProjects: 12,
    grievanceRedressal: "74.3%",
    aiCompliance: "78%",
    flagshipScheme: "महाबोधि सर्किट एवं पुनौरा धाम (सीतामढ़ी) विकास",
    sector: "ECONOMIC",
    color: "#DC2626",
    accentColor: "#F87171",
    status: "NEEDS_ATTENTION",
  },
];

export function Bihar3DDepartmentMatrix({
  isModal = false,
  onClose,
}: {
  isModal?: boolean;
  onClose?: () => void;
}) {
  const [is3DMode, setIs3DMode] = useState(true);
  const [selectedDept, setSelectedDept] = useState<DepartmentNode | null>(null);
  const [sectorFilter, setSectorFilter] = useState<"ALL" | "SOCIAL" | "INFRA" | "ECONOMIC" | "ADMIN">("ALL");
  const [fullModalOpen, setFullModalOpen] = useState(false);

  const filteredDepts = BIHAR_DEPARTMENTS.filter((d) =>
    sectorFilter === "ALL" ? true : d.sector === sectorFilter
  );

  return (
    <div
      className={`relative w-full ${
        isModal ? "h-[85vh]" : "h-full min-h-[145px]"
      } flex flex-col justify-between overflow-hidden select-none`}
    >
      {/* 1. TOP 3D TELEMETRY CONTROL BAR */}
      <div className="flex items-center justify-between px-1.5 py-0.5 bg-slate-900/90 text-white rounded-t-md text-[8.5px] border-b border-amber-400/40 shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-bold text-amber-300">
            {is3DMode ? "3D विभागीय प्रदर्शन मैट्रिक्स" : "2D विभागीय स्कोरकार्ड"}
          </span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden sm:inline font-mono text-emerald-400">44 Depts Active</span>
        </div>

        <div className="flex items-center gap-1">
          {/* 3D vs 2D Toggle */}
          <button
            type="button"
            onClick={() => setIs3DMode((v) => !v)}
            className={`px-1.5 py-0.2 rounded font-bold text-[7.5px] transition-all cursor-pointer ${
              is3DMode
                ? "bg-amber-400 text-slate-950 font-black shadow-xs"
                : "bg-slate-800 text-slate-300 hover:text-white"
            }`}
            title="3D पर्सपेक्टिव व 2D व्यू के बीच बदलें"
          >
            {is3DMode ? "3D मोड ON" : "2D व्यू"}
          </button>

          {/* Sector Filter */}
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value as any)}
            className="bg-slate-800 text-amber-200 text-[7.5px] px-1 py-0.2 rounded border border-slate-700 focus:outline-hidden cursor-pointer"
          >
            <option value="ALL">सभी 44 विभाग</option>
            <option value="SOCIAL">सामाजिक क्षेत्र</option>
            <option value="INFRA">अवसंरचना</option>
            <option value="ECONOMIC">आर्थिक/उद्योग</option>
            <option value="ADMIN">प्रशासन/IT</option>
          </select>

          {/* Full Modal Expand */}
          {!isModal && (
            <button
              type="button"
              onClick={() => setFullModalOpen(true)}
              className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="पूर्ण स्क्रीन 3D विभागीय प्रदर्शन खोलें"
            >
              <Maximize2 className="w-2.5 h-2.5" />
            </button>
          )}

          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded hover:bg-rose-900/60 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. MAIN 3D ISOMETRIC DEPARTMENT PERFORMANCE CANVAS */}
      <div
        className={`relative flex-1 w-full overflow-hidden transition-all duration-500 bg-gradient-to-b from-[#0A1424] via-[#0D1F38] to-[#071120] flex items-center justify-center ${
          is3DMode ? "[perspective:850px] [transform-style:preserve-3d]" : ""
        }`}
      >
        <div
          className={`relative w-full h-full flex items-center justify-center transition-transform duration-700 ${
            is3DMode ? "[transform:rotateX(20deg)_scale(0.96)] shadow-2xl" : ""
          }`}
        >
          <svg
            viewBox="0 0 950 480"
            className="w-full h-full object-contain filter drop-shadow-md"
            style={{ maxHeight: isModal ? "75vh" : "100%" }}
          >
            <defs>
              {/* Floor Cyber Grid Gradient */}
              <linearGradient id="cyberFloor" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0B1A2E" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#102542" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#081424" stopOpacity="1" />
              </linearGradient>

              {/* Glowing Aura Filter */}
              <filter id="deptGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="glow" />
                <feMerge>
                  <feMergeNode in="glow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* A. 3D ISOMETRIC FLOOR PLATFORM */}
            <polygon
              points="60,410 475,450 890,410 840,180 475,210 110,180"
              fill="url(#cyberFloor)"
              stroke="#E2A855"
              strokeWidth="1.8"
              strokeDasharray="4 2"
              opacity="0.8"
            />

            {/* Floor Grid Lines for 3D depth */}
            <line x1="110" y1="180" x2="475" y2="450" stroke="#38BDF8" strokeWidth="0.6" strokeDasharray="2 3" opacity="0.3" />
            <line x1="840" y1="180" x2="475" y2="450" stroke="#38BDF8" strokeWidth="0.6" strokeDasharray="2 3" opacity="0.3" />
            <line x1="200" y1="240" x2="750" y2="240" stroke="#94A3B8" strokeWidth="0.5" opacity="0.2" />
            <line x1="150" y1="320" x2="800" y2="320" stroke="#94A3B8" strokeWidth="0.5" opacity="0.2" />

            {/* B. 3D ISOMETRIC DEPARTMENT PILLARS */}
            {filteredDepts.map((dept, idx) => {
              const totalItems = filteredDepts.length;
              // Distribute pillars across floor
              const colWidth = 780 / (totalItems + 1);
              const baseX = 85 + (idx + 1) * colWidth;
              const baseY = 380 - (idx % 2 === 0 ? 10 : 25);
              const maxPillarHeight = isModal ? 260 : 190;
              const pillarHeight = (dept.progress / 100) * maxPillarHeight;
              const topY = baseY - pillarHeight;
              const pillarWidth = totalItems > 6 ? 48 : 58;
              const isSelected = selectedDept?.id === dept.id;

              return (
                <g
                  key={dept.id}
                  className="cursor-pointer group"
                  onClick={() => setSelectedDept(dept)}
                  onMouseEnter={() => setSelectedDept(dept)}
                >
                  {/* Base Shadow */}
                  <ellipse
                    cx={baseX}
                    cy={baseY + 5}
                    rx={pillarWidth / 2}
                    ry="8"
                    fill="#000000"
                    opacity="0.6"
                  />

                  {/* 3D Pillar Front Body */}
                  <rect
                    x={baseX - pillarWidth / 2}
                    y={topY}
                    width={pillarWidth}
                    height={pillarHeight}
                    rx="3"
                    fill={dept.color}
                    opacity={isSelected ? "1" : "0.85"}
                    stroke={isSelected ? "#FCD34D" : dept.accentColor}
                    strokeWidth={isSelected ? "2.5" : "1"}
                    filter="url(#deptGlow)"
                    className="transition-all duration-300 group-hover:opacity-100"
                  />

                  {/* 3D Pillar Light Sheen Reflection */}
                  <rect
                    x={baseX - pillarWidth / 2 + 4}
                    y={topY}
                    width="6"
                    height={pillarHeight}
                    fill="#FFFFFF"
                    opacity="0.25"
                  />

                  {/* 3D Pillar Top Glowing Cap */}
                  <ellipse
                    cx={baseX}
                    cy={topY}
                    rx={pillarWidth / 2}
                    ry="6"
                    fill={dept.accentColor}
                    stroke="#FFFFFF"
                    strokeWidth={isSelected ? "2" : "1"}
                  />

                  {/* Target Achievement Pulse Node on Cap */}
                  <circle
                    cx={baseX}
                    cy={topY}
                    r={dept.progress >= 90 ? "4" : "3"}
                    fill={dept.progress >= 90 ? "#22C55E" : "#F59E0B"}
                    className={dept.progress >= 90 ? "animate-ping" : ""}
                  />

                  {/* Progress % Tag directly above Cap */}
                  <text
                    x={baseX}
                    y={topY - 10}
                    textAnchor="middle"
                    fontSize={isModal ? "12" : "9.5"}
                    fontWeight="900"
                    fill={isSelected ? "#FCD34D" : "#FFFFFF"}
                    stroke="#000000"
                    strokeWidth="2"
                    paintOrder="stroke"
                    className="select-none pointer-events-none drop-shadow-md"
                  >
                    {dept.progress}%
                  </text>

                  {/* Department Name Label below base */}
                  <text
                    x={baseX}
                    y={baseY + 22}
                    textAnchor="middle"
                    fontSize={isModal ? "10" : "8"}
                    fontWeight="800"
                    fill={isSelected ? "#FCD34D" : "#E2E8F0"}
                    stroke="#000000"
                    strokeWidth="2"
                    paintOrder="stroke"
                    className="select-none pointer-events-none drop-shadow-md"
                  >
                    {dept.name}
                  </text>

                  {/* Status Indicator Dot */}
                  <circle
                    cx={baseX}
                    cy={baseY + 32}
                    r="3.5"
                    fill={
                      dept.status === "EXCELLENT"
                        ? "#22C55E"
                        : dept.status === "GOOD"
                        ? "#38BDF8"
                        : dept.status === "MODERATE"
                        ? "#F59E0B"
                        : "#EF4444"
                    }
                  />
                </g>
              );
            })}

            {/* Target 100% Reference Ceiling Line */}
            <line
              x1="60"
              y1={isModal ? 120 : 180}
              x2="890"
              y2={isModal ? 120 : 180}
              stroke="#F59E0B"
              strokeWidth="1"
              strokeDasharray="3 3"
              opacity="0.5"
            />
            <text
              x="895"
              y={isModal ? 124 : 184}
              fontSize="8"
              fontWeight="bold"
              fill="#F59E0B"
            >
              100% लक्ष्य
            </text>
          </svg>
        </div>

        {/* Live Floating Info Card for Selected Department */}
        {selectedDept && (
          <div className="absolute bottom-2 left-2 right-2 bg-slate-900/95 border border-amber-400/90 rounded-lg p-1.5 text-white shadow-2xl flex items-center justify-between gap-2 z-30 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-3 h-3 rounded-full shrink-0 ${
                  selectedDept.progress >= 90
                    ? "bg-emerald-500 animate-pulse"
                    : selectedDept.progress >= 75
                    ? "bg-blue-500"
                    : "bg-rose-500"
                }`}
              />
              <div className="flex flex-col truncate">
                <div className="flex items-center gap-1.5 leading-tight">
                  <span className="font-black text-amber-300 text-[10.5px]">
                    {selectedDept.name} ({selectedDept.englishName})
                  </span>
                  <span
                    className={`text-[7.5px] px-1 py-0.2 rounded font-black ${
                      selectedDept.progress >= 90
                        ? "bg-emerald-600 text-white"
                        : selectedDept.progress >= 75
                        ? "bg-blue-600 text-white"
                        : "bg-rose-600 text-white"
                    }`}
                  >
                    प्रगति: {selectedDept.progress}%
                  </span>
                  <span className="text-[7.5px] bg-slate-800 text-amber-200 px-1 py-0.2 rounded font-mono">
                    बजट: {selectedDept.budget}
                  </span>
                  <span className="text-[7.5px] bg-slate-800 text-emerald-300 px-1 py-0.2 rounded font-mono">
                    व्यय: {selectedDept.spent}
                  </span>
                  <span className="text-[7.5px] bg-[#D34E17] text-white px-1 py-0.2 rounded font-bold">
                    परियोजनाएं: {selectedDept.projects} (विलंबित: {selectedDept.delayedProjects})
                  </span>
                </div>
                <span className="text-[8.5px] text-slate-200 truncate">
                  फ्लैगशिप योजना: <strong>{selectedDept.flagshipScheme}</strong> • AI अनुपालन: {selectedDept.aiCompliance} • शिकायत निवारण: {selectedDept.grievanceRedressal}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedDept(null)}
              className="text-slate-400 hover:text-white p-1 shrink-0 cursor-pointer"
              title="बंद करें"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 3. 3D MOVING LIVE DEPARTMENTAL REPORT TICKER STRIP */}
      <div className="bg-[#450F00] text-white px-2 py-0.5 flex items-center gap-1.5 text-[8px] font-bold border-t border-amber-500/50 shrink-0 overflow-hidden">
        <span className="bg-[#D34E17] text-white px-1.5 py-0.2 rounded text-[7px] font-black shrink-0 animate-pulse flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
          <span>🔴 LIVE 3D विभागीय रिपोर्ट</span>
        </span>
        <div className="overflow-hidden whitespace-nowrap flex-1 relative">
          <div className="animate-ticker-marquee text-amber-200">
            <span className="pr-12">
              शिक्षा विभाग (92% लक्ष्य पूर्ण - 42,000 शिक्षक नियुक्ति) • ऊर्जा विभाग (90% - 24x7 विद्युत आपूर्ति) • स्वास्थ्य विभाग (88% - 1,200 उपकेंद्र क्रियाशील) • जल संसाधन (85% - तटबंध सुदृढ़ीकरण) • कृषि विभाग (83% - चौथा कृषि रोडमैप) • पथ निर्माण (81% - 3,400 किमी सड़क पूर्ण) • IT विभाग (79% - ई-गवर्नेंस वॉचटावर) • ग्रामीण विकास (76% - आवास योजना) • कुल 44 विभाग सक्रिय
            </span>
            <span className="pr-12">
              शिक्षा विभाग (92% लक्ष्य पूर्ण - 42,000 शिक्षक नियुक्ति) • ऊर्जा विभाग (90% - 24x7 विद्युत आपूर्ति) • स्वास्थ्य विभाग (88% - 1,200 उपकेंद्र क्रियाशील) • जल संसाधन (85% - तटबंध सुदृढ़ीकरण) • कृषि विभाग (83% - चौथा कृषि रोडमैप) • पथ निर्माण (81% - 3,400 किमी सड़क पूर्ण) • IT विभाग (79% - ई-गवर्नेंस वॉचटावर) • ग्रामीण विकास (76% - आवास योजना) • कुल 44 विभाग सक्रिय
            </span>
          </div>
        </div>
      </div>

      {/* 4. EXPANDED FULL-SCREEN 3D COMMAND MODAL */}
      {fullModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-[#0A172D] border-2 border-amber-400 rounded-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#D94E1B] to-[#BE3B08] p-3 text-white flex items-center justify-between border-b border-amber-300">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-200 animate-pulse" />
                <div>
                  <h2 className="text-sm sm:text-base font-black">
                    बिहार सरकार 44 विभाग : 3D लाइव प्रदर्शन एवं जवाबदेही मैट्रिक्स
                  </h2>
                  <p className="text-[10px] text-amber-100">
                    Bihar Government 44 Departments 3D Live Performance, Budget & Accountability Control Room
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFullModalOpen(false)}
                className="p-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 min-h-0 relative">
              <Bihar3DDepartmentMatrix isModal={true} onClose={() => setFullModalOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
