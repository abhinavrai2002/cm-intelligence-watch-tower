"use client";

import React, { useState, useEffect } from "react";
import {
  Waves,
  AlertTriangle,
  Radio,
  Eye,
  Maximize2,
  Minimize2,
  Filter,
  ShieldAlert,
  Info,
  Droplets,
  Activity,
  Layers,
  X,
  Satellite,
} from "lucide-react";

// River definitions with SVG path coordinates scaled to 1000x620 Bihar map
export interface RiverData {
  id: string;
  name: string;
  hindiName: string;
  path: string;
  strokeWidth: number;
  discharge: string;
  waterLevel: string;
  status: "CRITICAL" | "HIGH" | "MODERATE" | "NORMAL";
  color: string;
  alert: string;
  barrage?: string;
  basin: "GANGA" | "KOSI_BAGMATI" | "GANDAK" | "SOUTH";
}

// 38 Districts of Bihar with real geographical coordinates & disaster telemetry
export interface DistrictNode {
  id: string;
  name: string;
  hindiName: string;
  x: number;
  y: number;
  severity: "CRITICAL" | "HIGH" | "MODERATE" | "INFORMED" | "NORMAL";
  river: string;
  waterLevelDelta: string;
  camps: number;
  families: string;
  ndrfTeams: number;
}

export const BIHAR_RIVERS: RiverData[] = [
  {
    id: "ganga",
    name: "Ganga River",
    hindiName: "गंगा नदी",
    path: "M 60,345 C 160,340 230,355 330,350 C 430,345 520,360 620,365 C 720,370 820,380 960,395",
    strokeWidth: 4.5,
    discharge: "4,28,000 cusecs",
    waterLevel: "49.85m (+0.42m above danger)",
    status: "CRITICAL",
    color: "#2563EB",
    alert: "दीघा घाट व गांधी घाट पर खतरे के निशान से ऊपर",
    barrage: "फरक्का बैराज लिंक",
    basin: "GANGA",
  },
  {
    id: "kosi",
    name: "Kosi River",
    hindiName: "कोसी नदी (शोक)",
    path: "M 660,60 C 665,130 670,180 680,240 C 690,300 700,340 710,370",
    strokeWidth: 4,
    discharge: "2,85,400 cusecs",
    waterLevel: "खतरे से +1.15m ऊपर",
    status: "CRITICAL",
    color: "#DC2626",
    alert: "बीरपुर बैराज के 24 फाटक खुले, भारी जलप्रवाह",
    barrage: "बीरपुर बैराज (Birpur Barrage)",
    basin: "KOSI_BAGMATI",
  },
  {
    id: "gandak",
    name: "Gandak River",
    hindiName: "गंडक नदी",
    path: "M 150,50 C 180,120 220,200 270,270 C 300,310 330,335 360,350",
    strokeWidth: 3.5,
    discharge: "1,94,200 cusecs",
    waterLevel: "54.20m (चेतावनी स्तर)",
    status: "HIGH",
    color: "#0284C7",
    alert: "वाल्मीकिनगर बैराज से नियंत्रित डिस्चार्ज",
    barrage: "वाल्मीकिनगर बैराज",
    basin: "GANDAK",
  },
  {
    id: "burhi_gandak",
    name: "Burhi Gandak",
    hindiName: "बूढ़ी गंडक",
    path: "M 230,80 C 270,150 340,220 420,270 C 490,315 560,345 630,368",
    strokeWidth: 3,
    discharge: "88,500 cusecs",
    waterLevel: "45.72m (चेतावनी स्तर)",
    status: "HIGH",
    color: "#0284C7",
    alert: "समस्तीपुर व खगड़िया में जलस्तर में वृद्धि",
    basin: "GANDAK",
  },
  {
    id: "bagmati",
    name: "Bagmati River",
    hindiName: "बागमती नदी",
    path: "M 420,65 C 430,130 450,190 480,250 C 510,290 540,330 570,360",
    strokeWidth: 3.5,
    discharge: "1,32,000 cusecs",
    waterLevel: "+0.85m खतरे से ऊपर",
    status: "CRITICAL",
    color: "#DC2626",
    alert: "रुन्नीसैदपुर एवं कटौझा में तटबंध पर भारी दबाव",
    barrage: "बेलवा बांध (Belwa Dam)",
    basin: "KOSI_BAGMATI",
  },
  {
    id: "kamla",
    name: "Kamla Balan",
    hindiName: "कमला बलान",
    path: "M 540,65 C 550,130 560,190 580,250 C 600,295 620,330 635,365",
    strokeWidth: 2.8,
    discharge: "46,000 cusecs",
    waterLevel: "51.10m (खतरे के निकट)",
    status: "HIGH",
    color: "#EA580C",
    alert: "झंझारपुर रेल सह सड़क पुल पर पानी",
    basin: "KOSI_BAGMATI",
  },
  {
    id: "mahananda",
    name: "Mahananda River",
    hindiName: "महानंदा नदी",
    path: "M 880,100 C 890,160 900,230 910,300 C 920,350 930,380 940,400",
    strokeWidth: 3,
    discharge: "74,000 cusecs",
    waterLevel: "तैयबपुर +0.22m",
    status: "HIGH",
    color: "#0284C7",
    alert: "किशनगंज व कटिहार सीमांत क्षेत्र प्रभावित",
    basin: "GANGA",
  },
  {
    id: "sone",
    name: "Sone River",
    hindiName: "सोन नदी",
    path: "M 130,580 C 170,520 220,450 280,390 C 310,365 330,355 350,352",
    strokeWidth: 3.2,
    discharge: "1,12,000 cusecs",
    waterLevel: "इंद्रपुरी: स्थिर",
    status: "MODERATE",
    color: "#14B8A6",
    alert: "इंद्रपुरी बैराज डिस्चार्ज सामान्य",
    barrage: "इंद्रपुरी बैराज (Indrapuri)",
    basin: "SOUTH",
  },
  {
    id: "punpun",
    name: "Punpun River",
    hindiName: "पुनपुन नदी",
    path: "M 250,570 C 270,510 300,450 340,400 C 365,375 385,360 405,355",
    strokeWidth: 2.5,
    discharge: "28,000 cusecs",
    waterLevel: "श्रीपालपुर: सामान्य",
    status: "NORMAL",
    color: "#10B981",
    alert: "पटना फतुहा संगम पर जलस्तर स्थिर",
    basin: "SOUTH",
  },
  {
    id: "falgu",
    name: "Falgu River",
    hindiName: "फल्गु नदी",
    path: "M 360,580 C 380,520 400,470 425,430 C 445,400 460,380 475,370",
    strokeWidth: 2.2,
    discharge: "14,500 cusecs",
    waterLevel: "गयाजी डैम: नियंत्रित",
    status: "NORMAL",
    color: "#10B981",
    alert: "गयाजी रबर डैम में जल स्तर अनुकूल",
    barrage: "गयाजी डैम (Gayaji Dam)",
    basin: "SOUTH",
  },
];

export const BIHAR_DISTRICTS: DistrictNode[] = [
  // North Bihar (High Flood Zones)
  { id: "supaul", name: "Supaul", hindiName: "सुपौल", x: 670, y: 140, severity: "CRITICAL", river: "कोसी (Kosi)", waterLevelDelta: "+1.25m", camps: 42, families: "34,200", ndrfTeams: 4 },
  { id: "saharsa", name: "Saharsa", hindiName: "सहरसा", x: 675, y: 220, severity: "CRITICAL", river: "कोसी", waterLevelDelta: "+0.95m", camps: 36, families: "28,500", ndrfTeams: 3 },
  { id: "madhepura", name: "Madhepura", hindiName: "मधेपुरा", x: 730, y: 215, severity: "CRITICAL", river: "कोसी/अलमनगर", waterLevelDelta: "+0.88m", camps: 29, families: "22,100", ndrfTeams: 2 },
  { id: "khagaria", name: "Khagaria", hindiName: "खगड़िया", x: 640, y: 330, severity: "CRITICAL", river: "गंगा-कोसी-बूढ़ी गंडक संगम", waterLevelDelta: "+1.12m", camps: 48, families: "41,000", ndrfTeams: 4 },
  { id: "sitamarhi", name: "Sitamarhi", hindiName: "सीतामढ़ी", x: 420, y: 130, severity: "CRITICAL", river: "बागमती/अधवारा", waterLevelDelta: "+0.85m", camps: 38, families: "32,400", ndrfTeams: 3 },
  { id: "sheohar", name: "Sheohar", hindiName: "शिवहर", x: 380, y: 155, severity: "CRITICAL", river: "बागमती (बेलवा)", waterLevelDelta: "+1.05m", camps: 18, families: "14,800", ndrfTeams: 2 },
  { id: "darbhanga", name: "Darbhanga", hindiName: "दरभंगा", x: 520, y: 210, severity: "CRITICAL", river: "कमला/बागमती", waterLevelDelta: "+0.78m", camps: 44, families: "36,900", ndrfTeams: 3 },
  { id: "katihar", name: "Katihar", hindiName: "कटिहार", x: 890, y: 350, severity: "CRITICAL", river: "महानंदा व गंगा", waterLevelDelta: "+0.90m", camps: 39, families: "31,200", ndrfTeams: 3 },
  { id: "bhagalpur", name: "Bhagalpur", hindiName: "भागलपुर", x: 780, y: 400, severity: "HIGH", river: "गंगा नदी", waterLevelDelta: "+0.65m", camps: 28, families: "24,000", ndrfTeams: 2 },
  { id: "patna", name: "Patna", hindiName: "पटना (दियारा)", x: 380, y: 375, severity: "HIGH", river: "गंगा/सोन/पुनपुन", waterLevelDelta: "+0.42m", camps: 32, families: "26,500", ndrfTeams: 4 },
  { id: "muzaffarpur", name: "Muzaffarpur", hindiName: "मुजफ्फरपुर", x: 390, y: 230, severity: "HIGH", river: "बूढ़ी गंडक व बागमती", waterLevelDelta: "+0.58m", camps: 26, families: "21,400", ndrfTeams: 2 },
  { id: "madhubani", name: "Madhubani", hindiName: "मधुबनी", x: 560, y: 135, severity: "HIGH", river: "कमला बलान", waterLevelDelta: "+0.62m", camps: 25, families: "19,800", ndrfTeams: 2 },
  { id: "samastipur", name: "Samastipur", hindiName: "समस्तीपुर", x: 490, y: 290, severity: "HIGH", river: "बूढ़ी गंडक", waterLevelDelta: "+0.55m", camps: 24, families: "18,200", ndrfTeams: 2 },
  { id: "begusarai", name: "Begusarai", hindiName: "बेगूसराय", x: 570, y: 350, severity: "HIGH", river: "गंगा नदी", waterLevelDelta: "+0.48m", camps: 21, families: "16,400", ndrfTeams: 2 },
  { id: "purnia", name: "Purnia", hindiName: "पूर्णिया", x: 820, y: 260, severity: "MODERATE", river: "सौड़ा व कोसी", waterLevelDelta: "+0.35m", camps: 16, families: "12,200", ndrfTeams: 1 },
  { id: "kishanganj", name: "Kishanganj", hindiName: "किशनगंज", x: 910, y: 200, severity: "MODERATE", river: "महानंदा", waterLevelDelta: "+0.40m", camps: 14, families: "9,800", ndrfTeams: 1 },
  { id: "araria", name: "Araria", hindiName: "अररिया", x: 790, y: 145, severity: "MODERATE", river: "परमान व बकरा", waterLevelDelta: "+0.38m", camps: 15, families: "11,500", ndrfTeams: 1 },
  { id: "w_champaran", name: "W. Champaran", hindiName: "प. चंपारण", x: 170, y: 90, severity: "MODERATE", river: "गंडक", waterLevelDelta: "+0.30m", camps: 12, families: "8,900", ndrfTeams: 1 },
  { id: "e_champaran", name: "E. Champaran", hindiName: "पू. चंपारण", x: 290, y: 140, severity: "MODERATE", river: "बूढ़ी गंडक", waterLevelDelta: "+0.32m", camps: 14, families: "9,600", ndrfTeams: 1 },
  { id: "gopalganj", name: "Gopalganj", hindiName: "गोपालगंज", x: 200, y: 210, severity: "MODERATE", river: "गंडक", waterLevelDelta: "+0.28m", camps: 11, families: "7,800", ndrfTeams: 1 },
  { id: "saran", name: "Saran", hindiName: "सारण", x: 260, y: 290, severity: "MODERATE", river: "गंगा-गंडक संगम", waterLevelDelta: "+0.34m", camps: 13, families: "8,500", ndrfTeams: 1 },
  { id: "vaishali", name: "Vaishali", hindiName: "वैशाली", x: 370, y: 310, severity: "INFORMED", river: "गंडक", waterLevelDelta: "+0.20m", camps: 8, families: "5,400", ndrfTeams: 1 },
  { id: "siwan", name: "Siwan", hindiName: "सीवान", x: 180, y: 270, severity: "INFORMED", river: "दाहा नदी", waterLevelDelta: "स्थिर", camps: 4, families: "2,100", ndrfTeams: 0 },
  { id: "bhojpur", name: "Bhojpur", hindiName: "भोजपुर", x: 270, y: 380, severity: "INFORMED", river: "गंगा व सोन", waterLevelDelta: "+0.22m", camps: 6, families: "3,800", ndrfTeams: 1 },
  { id: "buxar", name: "Buxar", hindiName: "बक्सर", x: 140, y: 370, severity: "INFORMED", river: "गंगा प्रवेश", waterLevelDelta: "+0.25m", camps: 5, families: "3,200", ndrfTeams: 0 },
  { id: "munger", name: "Munger", hindiName: "मुंगेर", x: 670, y: 410, severity: "INFORMED", river: "गंगा", waterLevelDelta: "+0.30m", camps: 7, families: "4,600", ndrfTeams: 1 },
  { id: "lakhisarai", name: "Lakhisarai", hindiName: "लखीसराय", x: 570, y: 430, severity: "INFORMED", river: "किऊल व हरोहर", waterLevelDelta: "+0.18m", camps: 4, families: "2,500", ndrfTeams: 0 },
  { id: "nalanda", name: "Nalanda", hindiName: "नालंदा", x: 440, y: 430, severity: "NORMAL", river: "पंचाने व सकरी", waterLevelDelta: "सामान्य", camps: 2, families: "1,100", ndrfTeams: 0 },
  { id: "gaya", name: "Gaya", hindiName: "गया", x: 360, y: 490, severity: "NORMAL", river: "फल्गु (रबर डैम)", waterLevelDelta: "अनुकूल", camps: 0, families: "0", ndrfTeams: 0 },
  { id: "rohtas", name: "Rohtas", hindiName: "रोहतास", x: 160, y: 480, severity: "NORMAL", river: "सोन (इंद्रपुरी)", waterLevelDelta: "सामान्य", camps: 0, families: "0", ndrfTeams: 0 },
  { id: "kaimur", name: "Kaimur", hindiName: "कैमूर", x: 90, y: 450, severity: "NORMAL", river: "दुर्गावती", waterLevelDelta: "सामान्य", camps: 0, families: "0", ndrfTeams: 0 },
  { id: "aurangabad", name: "Aurangabad", hindiName: "औरंगाबाद", x: 230, y: 520, severity: "NORMAL", river: "पुनपुन", waterLevelDelta: "सामान्य", camps: 0, families: "0", ndrfTeams: 0 },
  { id: "jehanabad", name: "Jehanabad", hindiName: "जहानाबाद", x: 340, y: 440, severity: "NORMAL", river: "दर्धा", waterLevelDelta: "सामान्य", camps: 0, families: "0", ndrfTeams: 0 },
  { id: "arwal", name: "Arwal", hindiName: "अरवल", x: 270, y: 440, severity: "NORMAL", river: "सोन", waterLevelDelta: "सामान्य", camps: 0, families: "0", ndrfTeams: 0 },
  { id: "nawada", name: "Nawada", hindiName: "नवादा", x: 480, y: 490, severity: "NORMAL", river: "सकरी", waterLevelDelta: "सामान्य", camps: 0, families: "0", ndrfTeams: 0 },
  { id: "jamui", name: "Jamui", hindiName: "जमुई", x: 620, y: 490, severity: "NORMAL", river: "किऊल व बरनार", waterLevelDelta: "सामान्य", camps: 0, families: "0", ndrfTeams: 0 },
  { id: "banka", name: "Banka", hindiName: "बांका", x: 740, y: 480, severity: "NORMAL", river: "चांदन नदी", waterLevelDelta: "सामान्य", camps: 0, families: "0", ndrfTeams: 0 },
  { id: "sheikhpura", name: "Sheikhpura", hindiName: "शेखपुरा", x: 510, y: 440, severity: "NORMAL", river: "हरोहर", waterLevelDelta: "सामान्य", camps: 0, families: "0", ndrfTeams: 0 },
];

export function Bihar3DRiversDisasterMap({
  isModal = false,
  onClose,
}: {
  isModal?: boolean;
  onClose?: () => void;
}) {
  const [is3DMode, setIs3DMode] = useState(true);
  const [useSatellite, setUseSatellite] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedRiver, setSelectedRiver] = useState<RiverData | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictNode | null>(null);
  const [basinFilter, setBasinFilter] = useState<"ALL" | "GANGA" | "KOSI_BAGMATI" | "GANDAK" | "SOUTH">("ALL");
  const [fullModalOpen, setFullModalOpen] = useState(false);

  // Filter rivers based on basin
  const filteredRivers = BIHAR_RIVERS.filter((r) =>
    basinFilter === "ALL" ? true : r.basin === basinFilter
  );

  return (
    <div className={`relative w-full ${isModal ? "h-[85vh]" : "h-full min-h-[290px]"} flex flex-col justify-between overflow-hidden select-none bg-slate-950 rounded-lg border border-slate-800`}>
      {/* 1. TOP 3D TELEMETRY CONTROL BAR */}
      <div className="flex flex-wrap items-center justify-between px-2 py-1 bg-slate-900/95 text-white rounded-t-md text-[8.5px] border-b border-amber-400/40 shrink-0 gap-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" />
          <span className="font-bold text-amber-300 truncate">
            {useSatellite ? "🛰️ उपग्रह सैटेलाइट व्यू • बिहार नदियां" : is3DMode ? "3D मूविंग लाइव टेलीमेट्री" : "2D बिहार नदियां एवं 38 जिले"}
          </span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden sm:inline font-mono text-emerald-400">38 Districts Live</span>
        </div>

        <div className="flex items-center gap-1 shrink-0 flex-wrap">
          {/* District Quick Select */}
          <select
            value={selectedDistrict?.id || ""}
            onChange={(e) => {
              const found = BIHAR_DISTRICTS.find((d) => d.id === e.target.value);
              setSelectedDistrict(found || null);
              if (found) {
                setSelectedRiver(null);
                if (zoomLevel < 1.2) setZoomLevel(1.3);
              }
            }}
            className="bg-slate-800 text-amber-200 text-[7.5px] font-bold px-1.5 py-0.5 rounded border border-amber-400/40 focus:outline-hidden cursor-pointer"
            title="जिले के अनुसार लाइव बाढ़ स्थिति देखें"
          >
            <option value="">🎯 जिला चुनें ({BIHAR_DISTRICTS.length})</option>
            {BIHAR_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.hindiName} ({d.name})
              </option>
            ))}
          </select>

          {/* Zoom In / Out / Reset */}
          <div className="flex items-center bg-black/60 rounded p-0.5 border border-amber-400/30 text-[7.5px]">
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(Number((z + 0.25).toFixed(2)), 2.2))}
              className="px-1 py-0.2 hover:bg-slate-800 text-amber-300 font-black cursor-pointer"
              title="ज़ूम इन (+)"
            >
              +
            </button>
            <span className="px-1 text-[7px] font-mono text-slate-200">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(Number((z - 0.25).toFixed(2)), 0.8))}
              className="px-1 py-0.2 hover:bg-slate-800 text-amber-300 font-black cursor-pointer"
              title="ज़ूम आउट (-)"
            >
              -
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomLevel(1);
                setSelectedDistrict(null);
              }}
              className="px-1 py-0.2 hover:bg-slate-800 text-cyan-300 font-bold cursor-pointer"
              title="रीसेट दृश्य (100%)"
            >
              ↺
            </button>
          </div>

          {/* Satellite vs Hydro Vector Toggle */}
          <button
            type="button"
            onClick={() => setUseSatellite((v) => !v)}
            className={`px-1.5 py-0.5 rounded font-bold text-[7.5px] transition-all cursor-pointer ${
              useSatellite
                ? "bg-cyan-500 text-slate-950 font-black shadow-xs"
                : "bg-slate-800 text-slate-300 hover:text-white"
            }`}
            title="सैटेलाइट उपग्रह दृश्य चालू / बंद करें"
          >
            {useSatellite ? "🛰️ सैटेलाइट ON" : "🗺️ वेक्टर"}
          </button>

          {/* 3D vs 2D Toggle */}
          <button
            type="button"
            onClick={() => setIs3DMode((v) => !v)}
            className={`px-1.5 py-0.5 rounded font-bold text-[7.5px] transition-all cursor-pointer ${
              is3DMode
                ? "bg-amber-400 text-slate-950 font-black shadow-xs"
                : "bg-slate-800 text-slate-300 hover:text-white"
            }`}
            title="3D पर्सपेक्टिव व 2D नक्शे के बीच बदलें"
          >
            {is3DMode ? "3D मोड" : "2D"}
          </button>

          {/* Basin Filter */}
          <select
            value={basinFilter}
            onChange={(e) => setBasinFilter(e.target.value as any)}
            className="bg-slate-800 text-amber-200 text-[7.5px] px-1 py-0.5 rounded border border-slate-700 focus:outline-hidden cursor-pointer"
          >
            <option value="ALL">सभी 10 नदियां</option>
            <option value="GANGA">गंगा बेसिन</option>
            <option value="KOSI_BAGMATI">कोसी-बागमती</option>
            <option value="GANDAK">गंडक बेसिन</option>
            <option value="SOUTH">दक्षिण नदियां</option>
          </select>

          {/* Full Modal Expand */}
          {!isModal && (
            <button
              type="button"
              onClick={() => setFullModalOpen(true)}
              className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="पूर्ण स्क्रीन 3D मानचित्र खोलें"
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

      {/* 2. MAIN INTERACTIVE MAP CONTAINER WITH 3D PERSPECTIVE */}
      <div
        className={`relative flex-1 w-full overflow-hidden transition-all duration-500 bg-gradient-to-b from-[#0B1528] via-[#102340] to-[#0A172D] flex items-center justify-center ${
          is3DMode
            ? "[perspective:850px] [transform-style:preserve-3d]"
            : ""
        }`}
      >
        {/* Animated Cyber/Hydro Grid Overlay */}
        <div
          className="relative w-full h-full flex items-center justify-center transition-transform duration-700"
          style={{
            transform: is3DMode
              ? `rotateX(18deg) scale(${0.96 * zoomLevel})`
              : `scale(${1.0 * zoomLevel})`,
          }}
        >
          <svg
            viewBox="0 0 1000 620"
            className="w-full h-full object-contain filter drop-shadow-md"
            style={{ maxHeight: isModal ? "75vh" : "100%" }}
          >
            <defs>
              {/* Bihar State Exact Geographic Clip Path */}
              <clipPath id="biharDisasterClip">
                <path d="M 120,80 L 220,50 L 320,60 L 450,55 L 600,60 L 720,60 L 850,90 L 950,130 L 960,250 L 920,380 L 880,450 L 780,510 L 680,530 L 520,550 L 380,580 L 220,590 L 100,560 L 70,450 L 80,350 L 100,250 L 110,150 Z" />
              </clipPath>

              {/* Bihar Terrain Gradient */}
              <linearGradient id="biharTerrain" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1E3A5F" stopOpacity="0.85" />
                <stop offset="40%" stopColor="#132F4C" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#0B1E36" stopOpacity="0.95" />
              </linearGradient>

              {/* Water Wave Pattern Glow */}
              <filter id="waterGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="glow" />
                <feMerge>
                  <feMergeNode in="glow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Danger Red Glow */}
              <filter id="dangerGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="redGlow" />
                <feMerge>
                  <feMergeNode in="redGlow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* SATELLITE TERRAIN RENDERED DIRECTLY IN SVG CLIPPED TO BIHAR BOUNDARY */}
            {useSatellite && (
              <g clipPath="url(#biharDisasterClip)">
                <image
                  href="/images/bihar_satellite_map.png"
                  x="65"
                  y="30"
                  width="905"
                  height="570"
                  preserveAspectRatio="none"
                  className="filter contrast-115 saturate-120 brightness-105"
                />
                {/* River Basin Tint */}
                <rect x="0" y="0" width="1000" height="620" fill="#0284C7" opacity="0.04" />
              </g>
            )}

            {/* A. BIHAR STATE BOUNDARY - CRISP MODERN GIS CARTOGRAPHY */}
            <path
              d="M 120,80 L 220,50 L 320,60 L 450,55 L 600,60 L 720,60 L 850,90 L 950,130 L 960,250 L 920,380 L 880,450 L 780,510 L 680,530 L 520,550 L 380,580 L 220,590 L 100,560 L 70,450 L 80,350 L 100,250 L 110,150 Z"
              fill={useSatellite ? "transparent" : "url(#biharTerrain)"}
              stroke="#38BDF8"
              strokeWidth={useSatellite ? "2.5" : "3"}
              strokeDasharray="none"
              className="transition-colors duration-300 drop-shadow-[0_0_10px_rgba(56,189,248,0.7)]"
            />

            {/* Clean Subtle GIS Grid Divisions */}
            <line x1="100" y1="355" x2="940" y2="395" stroke="#38BDF8" strokeWidth="0.8" opacity="0.15" />
            <line x1="480" y1="60" x2="480" y2="560" stroke="#CBD5E1" strokeWidth="0.5" opacity="0.1" />

            {/* B. ALL 10 MAJOR RIVERS OF BIHAR - CRISP MODERN HYDRAULIC VECTORS (NO MOVING LINES) */}
            {filteredRivers.map((river) => (
              <g
                key={river.id}
                className="cursor-pointer group"
                onClick={() => setSelectedRiver(river)}
                onMouseEnter={() => setSelectedRiver(river)}
              >
                {/* Background Shadow River Channel */}
                <path
                  d={river.path}
                  fill="none"
                  stroke="#082F49"
                  strokeWidth={river.strokeWidth + 3.5}
                  strokeLinecap="round"
                  opacity="0.7"
                />

                {/* Main Glowing River Body */}
                <path
                  d={river.path}
                  fill="none"
                  stroke={river.color}
                  strokeWidth={river.strokeWidth}
                  strokeLinecap="round"
                  filter={river.status === "CRITICAL" ? "url(#dangerGlow)" : "url(#waterGlow)"}
                  opacity="0.95"
                />

                {/* Modern Solid High-Contrast Water Highlight (Clean, Non-Moving) */}
                <path
                  d={river.path}
                  fill="none"
                  stroke={river.status === "CRITICAL" ? "#FEE2E2" : "#E0F2FE"}
                  strokeWidth={Math.max(river.strokeWidth * 0.45, 1.2)}
                  strokeLinecap="round"
                  opacity="0.9"
                />

                {/* Barrage Indicator Node if present */}
                {river.barrage && (
                  <circle
                    cx={river.id === "kosi" ? 662 : river.id === "gandak" ? 155 : 135}
                    cy={river.id === "kosi" ? 65 : river.id === "gandak" ? 55 : 575}
                    r="4.5"
                    fill={river.status === "CRITICAL" ? "#EF4444" : "#38BDF8"}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                )}
              </g>
            ))}

            {/* Clean River Name Labels Directly on Map */}
            <text x="440" y="340" fontSize="9" fontWeight="900" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.5" paintOrder="stroke" className="select-none pointer-events-none">
              गंगा नदी (Ganga)
            </text>
            <text x="690" y="210" fontSize="8.5" fontWeight="900" fill="#FEE2E2" stroke="#991B1B" strokeWidth="2.5" paintOrder="stroke" className="select-none pointer-events-none">
              कोसी नदी (Kosi)
            </text>
            <text x="240" y="210" fontSize="8.5" fontWeight="900" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" paintOrder="stroke" className="select-none pointer-events-none">
              गंडक नदी (Gandak)
            </text>
            <text x="210" y="440" fontSize="8.5" fontWeight="900" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" paintOrder="stroke" className="select-none pointer-events-none">
              सोन नदी (Sone)
            </text>

            {/* C. ALL 38 DISTRICTS OF BIHAR (SEVERITY MAPPED TELEMETRY NODES) */}
            {BIHAR_DISTRICTS.map((d) => {
              const nodeColor =
                d.severity === "CRITICAL"
                  ? "#EF4444"
                  : d.severity === "HIGH"
                  ? "#F97316"
                  : d.severity === "MODERATE"
                  ? "#F59E0B"
                  : d.severity === "INFORMED"
                  ? "#EAB308"
                  : "#10B981";

              const isSelected = selectedDistrict?.id === d.id;

              return (
                <g
                  key={d.id}
                  className="cursor-pointer group"
                  onClick={() => setSelectedDistrict(d)}
                  onMouseEnter={() => setSelectedDistrict(d)}
                >
                  {/* Radar pulse for Critical & High flood districts */}
                  {(d.severity === "CRITICAL" || d.severity === "HIGH") && (
                    <circle
                      cx={d.x}
                      cy={d.y}
                      r={d.severity === "CRITICAL" ? 14 : 9}
                      fill={nodeColor}
                      opacity="0.3"
                      className="animate-ping"
                    />
                  )}

                  {/* District Solid Core Point */}
                  <circle
                    cx={d.x}
                    cy={d.y}
                    r={isSelected ? 6 : 4}
                    fill={nodeColor}
                    stroke="#FFFFFF"
                    strokeWidth={isSelected ? 2 : 1}
                    className="transition-all duration-200 group-hover:scale-125"
                  />

                  {/* District Name Label */}
                  <text
                    x={d.x}
                    y={d.y - 6}
                    textAnchor="middle"
                    fontSize={isModal ? "10" : "8"}
                    fontWeight="800"
                    fill={isSelected ? "#FCD34D" : "#FFFFFF"}
                    stroke="#000000"
                    strokeWidth="2"
                    paintOrder="stroke"
                    className="select-none pointer-events-none drop-shadow-md"
                  >
                    {d.hindiName}
                  </text>
                </g>
              );
            })}

            {/* D. WATER WAYPOINT ARROWS & LABELS */}
            <text x="50" y="338" fontSize="8" fontWeight="bold" fill="#93C5FD">
              गंगा प्रवेश (बक्सर) ➔
            </text>
            <text x="890" y="420" fontSize="8" fontWeight="bold" fill="#93C5FD">
              ➔ बंगाल की ओर निकास (कटिहार)
            </text>
            <text x="680" y="50" fontSize="8" fontWeight="bold" fill="#FCA5A5">
              बीरपुर बैराज (कोसी) ⚠️
            </text>
            <text x="140" y="40" fontSize="8" fontWeight="bold" fill="#93C5FD">
              वाल्मीकिनगर (गंडक)
            </text>
          </svg>
        </div>

        {/* Live Floating Info Card for Selected River / District */}
        {(selectedRiver || selectedDistrict) && (
          <div className="absolute bottom-2 left-2 right-2 bg-slate-900/95 border border-amber-400/90 rounded-lg p-1.5 text-white shadow-2xl flex items-center justify-between gap-2 z-30 animate-in fade-in slide-in-from-bottom-2 duration-150">
            {selectedRiver ? (
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shrink-0" />
                <div className="flex flex-col truncate">
                  <div className="flex items-center gap-1.5 leading-tight">
                    <span className="font-black text-amber-300 text-[10px]">
                      {selectedRiver.hindiName} ({selectedRiver.name})
                    </span>
                    <span
                      className={`text-[7.5px] px-1 py-0.2 rounded font-black ${
                        selectedRiver.status === "CRITICAL"
                          ? "bg-rose-600 text-white"
                          : selectedRiver.status === "HIGH"
                          ? "bg-orange-600 text-white"
                          : "bg-emerald-600 text-white"
                      }`}
                    >
                      {selectedRiver.status}
                    </span>
                  </div>
                  <span className="text-[8.5px] text-slate-200 truncate">
                    डिस्चार्ज: <strong>{selectedRiver.discharge}</strong> • जलस्तर: {selectedRiver.waterLevel} • {selectedRiver.alert}
                  </span>
                </div>
              </div>
            ) : selectedDistrict ? (
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    selectedDistrict.severity === "CRITICAL"
                      ? "bg-rose-600 animate-ping"
                      : selectedDistrict.severity === "HIGH"
                      ? "bg-orange-500"
                      : "bg-emerald-500"
                  }`}
                />
                <div className="flex flex-col truncate">
                  <div className="flex items-center gap-1.5 leading-tight">
                    <span className="font-black text-amber-300 text-[10px]">
                      जिला {selectedDistrict.hindiName} ({selectedDistrict.name})
                    </span>
                    <span className="text-[7.5px] bg-slate-800 text-amber-200 px-1 py-0.2 rounded font-mono">
                      राहत शिविर: {selectedDistrict.camps}
                    </span>
                    <span className="text-[7.5px] bg-slate-800 text-emerald-300 px-1 py-0.2 rounded font-mono">
                      प्रभावित परिवार: {selectedDistrict.families}
                    </span>
                    <span className="text-[7.5px] bg-[#D34E17] text-white px-1 py-0.2 rounded font-bold">
                      NDRF/SDRF: {selectedDistrict.ndrfTeams} टीमें
                    </span>
                  </div>
                  <span className="text-[8.5px] text-slate-200 truncate">
                    संबद्ध नदी: {selectedDistrict.river} • स्थिति: {selectedDistrict.waterLevelDelta}
                  </span>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setSelectedRiver(null);
                setSelectedDistrict(null);
              }}
              className="text-slate-400 hover:text-white p-1 shrink-0"
              title="बंद करें"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 3. 3D MOVING LIVE DISASTER REPORT TICKER STRIP */}
      <div className="bg-[#450F00] text-white px-2 py-0.5 flex items-center gap-1.5 text-[8px] font-bold border-t border-amber-500/50 shrink-0 overflow-hidden">
        <span className="bg-[#D34E17] text-white px-1.5 py-0.2 rounded text-[7px] font-black shrink-0 animate-pulse flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
          <span>🔴 LIVE 3D रिपोर्ट</span>
        </span>
        <div className="overflow-hidden whitespace-nowrap flex-1 relative">
          <div className="animate-ticker-marquee text-amber-200">
            <span className="pr-12">
              कोसी नदी (बीरपुर बैराज: 2,85,400 क्यूसेक - लाल अलर्ट) • बागमती (रुन्नीसैदपुर: +0.85m खतरे के निशान से ऊपर) • गंगा नदी (दीघा घाट: 49.85m) • 12 जिले अतिसंवेदनशील • NDRF की 28 टीमें तैनात • 486 राहत शिविर सक्रिय • 3.42 लाख परिवार सुरक्षित • गंडक नदी (वाल्मीकिनगर: 1.94 लाख क्यूसेक) • सोन नदी (इंद्रपुरी बैराज) • पुनपुन (फतुहा संगम)
            </span>
            <span className="pr-12">
              कोसी नदी (बीरपुर बैराज: 2,85,400 क्यूसेक - लाल अलर्ट) • बागमती (रुन्नीसैदपुर: +0.85m खतरे के निशान से ऊपर) • गंगा नदी (दीघा घाट: 49.85m) • 12 जिले अतिसंवेदनशील • NDRF की 28 टीमें तैनात • 486 राहत शिविर सक्रिय • 3.42 लाख परिवार सुरक्षित • गंडक नदी (वाल्मीकिनगर: 1.94 लाख क्यूसेक) • सोन नदी (इंद्रपुरी बैराज) • पुनपुन (फतुहा संगम)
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
                <Waves className="w-5 h-5 text-amber-200 animate-pulse" />
                <div>
                  <h2 className="text-sm sm:text-base font-black">
                    बिहार संपूर्ण नदी तंत्र एवं 38 जिले : 3D लाइव आपदा टेलीमेट्री
                  </h2>
                  <p className="text-[10px] text-amber-100">
                    Bihar Comprehensive River Network & 38 Districts Live Telemetry Control Room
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

            {/* Modal Map Content */}
            <div className="flex-1 min-h-0 relative">
              <Bihar3DRiversDisasterMap isModal={true} onClose={() => setFullModalOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
