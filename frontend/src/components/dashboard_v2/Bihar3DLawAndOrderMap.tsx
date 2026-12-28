"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ShieldAlert,
  Radio,
  Eye,
  Maximize2,
  X,
  MapPin,
  Car,
  Clock,
  CheckCircle2,
  Activity,
  Layers,
  PhoneCall,
  UserCheck,
  Globe,
  Compass,
  Satellite,
  ZoomIn,
  ZoomOut,
  Sliders,
  Sparkles,
  Search,
  Filter,
} from "lucide-react";
import { BiharPoliceLogo } from "../common/BiharPoliceLogo";
import { BiharAiThemeZoomModal } from "./BiharAiThemeZoomModal";

export interface PoliceCorridor {
  id: string;
  name: string;
  nameHi: string;
  path: string;
  strokeWidth: number;
  patrolVehicles: number;
  status: "ACTIVE_PATROL" | "HIGH_DENSITY" | "STANDARD";
  color: string;
  speedAvg: string;
  range: "CENTRAL" | "TIRHUT" | "MAGADH" | "EASTERN" | "NORTH";
}

export interface DistrictPoliceNode {
  id: string;
  name: string;
  nameHi: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
  elevation: string;
  status: "CRITICAL" | "WATCH" | "NORMAL";
  range: string;
  rangeHi: string;
  spName: string;
  responseTimeMin: number;
  activeVehicles: number;
  criticalAlerts: number;
  resolvedRate: string;
}

export const POLICE_CORRIDORS: PoliceCorridor[] = [
  {
    id: "nh31",
    name: "Ganga Trunk Highway (NH-31)",
    nameHi: "गंगा ट्रंक गश्ती कॉरिडोर (NH-31)",
    path: "M 60,345 C 160,340 230,355 330,350 C 430,345 520,360 620,365 C 720,370 820,380 960,395",
    strokeWidth: 4,
    patrolVehicles: 84,
    status: "HIGH_DENSITY",
    color: "#38BDF8", // Cyan neon
    speedAvg: "58 km/h",
    range: "CENTRAL",
  },
  {
    id: "nh28",
    name: "North-West Expressway (NH-28)",
    nameHi: "उत्तर-पश्चिम एक्सप्रेस कॉरिडोर (NH-28)",
    path: "M 150,50 C 180,120 220,200 270,270 C 300,310 390,230 490,290 C 570,350 640,330 730,215",
    strokeWidth: 3.5,
    patrolVehicles: 62,
    status: "ACTIVE_PATROL",
    color: "#F59E0B", // Amber neon
    speedAvg: "52 km/h",
    range: "TIRHUT",
  },
  {
    id: "nh19",
    name: "Grand Trunk Corridor (NH-19)",
    nameHi: "ग्रैंड ट्रंक सुरक्षा कॉरिडोर (NH-19)",
    path: "M 90,450 C 160,480 230,520 270,440 C 340,440 360,490 480,490 C 620,490 740,480 880,450",
    strokeWidth: 3.8,
    patrolVehicles: 76,
    status: "HIGH_DENSITY",
    color: "#EC4899", // Magenta/Rose neon
    speedAvg: "62 km/h",
    range: "MAGADH",
  },
  {
    id: "patna_muz",
    name: "Patna - Muzaffarpur Super Corridor",
    nameHi: "पटना - मुजफ्फरपुर त्वरित सुरक्षा लिंक",
    path: "M 380,375 C 385,320 388,270 390,230",
    strokeWidth: 4.5,
    patrolVehicles: 48,
    status: "HIGH_DENSITY",
    color: "#EF4444", // Red neon
    speedAvg: "55 km/h",
    range: "CENTRAL",
  },
  {
    id: "kosi_link",
    name: "Kosi - Seemanchal Patrol Route",
    nameHi: "कोसी - सीमांचल सुरक्षा मार्ग",
    path: "M 670,140 C 675,220 730,215 820,260 C 890,350 910,200 790,145",
    strokeWidth: 3,
    patrolVehicles: 54,
    status: "ACTIVE_PATROL",
    color: "#10B981", // Emerald neon
    speedAvg: "48 km/h",
    range: "NORTH",
  },
];

// COMPLETE ALL 38 DISTRICTS OF BIHAR WITH FULL TELEMETRY
export const DISTRICT_POLICE_NODES: DistrictPoliceNode[] = [
  // 1. Critical Districts
  { id: "patna", name: "Patna", nameHi: "पटना", x: 380, y: 375, lat: 25.5941, lng: 85.1376, elevation: "53 m", status: "CRITICAL", range: "CENTRAL", rangeHi: "केंद्रीय प्रक्षेत्र", spName: "राजीव मिश्रा, भा.पु.से.", responseTimeMin: 7.4, activeVehicles: 114, criticalAlerts: 2, resolvedRate: "97.2%" },
  { id: "muzaffarpur", name: "Muzaffarpur", nameHi: "मुजफ्फरपुर", x: 390, y: 230, lat: 26.1209, lng: 85.3647, elevation: "60 m", status: "CRITICAL", range: "TIRHUT", rangeHi: "तिरहुत प्रक्षेत्र", spName: "राकेश कुमार, भा.पु.से.", responseTimeMin: 8.8, activeVehicles: 78, criticalAlerts: 1, resolvedRate: "94.6%" },
  { id: "gaya", name: "Gaya", nameHi: "गया", x: 360, y: 490, lat: 24.7955, lng: 85.0002, elevation: "111 m", status: "CRITICAL", range: "MAGADH", rangeHi: "मगध प्रक्षेत्र", spName: "आशीष भारती, भा.पु.से.", responseTimeMin: 9.2, activeVehicles: 64, criticalAlerts: 1, resolvedRate: "93.8%" },

  // 2. Watch Districts (10 Districts)
  { id: "darbhanga", name: "Darbhanga", nameHi: "दरभंगा", x: 520, y: 210, lat: 26.1542, lng: 85.8918, elevation: "52 m", status: "WATCH", range: "NORTH", rangeHi: "दरभंगा प्रक्षेत्र", spName: "जगुनाथ रेड्डी, भा.पु.से.", responseTimeMin: 11.0, activeVehicles: 48, criticalAlerts: 0, resolvedRate: "95.0%" },
  { id: "bhagalpur", name: "Bhagalpur", nameHi: "भागलपुर", x: 780, y: 400, lat: 25.2425, lng: 86.9842, elevation: "52 m", status: "WATCH", range: "EASTERN", rangeHi: "पूर्वी प्रक्षेत्र", spName: "आनंद कुमार, भा.पु.से.", responseTimeMin: 10.4, activeVehicles: 52, criticalAlerts: 0, resolvedRate: "94.8%" },
  { id: "begusarai", name: "Begusarai", nameHi: "बेगूसराय", x: 570, y: 350, lat: 25.4182, lng: 86.1272, elevation: "41 m", status: "WATCH", range: "CENTRAL", rangeHi: "केंद्रीय प्रक्षेत्र", spName: "मनीष, भा.पु.से.", responseTimeMin: 10.5, activeVehicles: 42, criticalAlerts: 0, resolvedRate: "95.5%" },
  { id: "bhojpur", name: "Bhojpur", nameHi: "भोजपुर", x: 270, y: 380, lat: 25.4674, lng: 84.4534, elevation: "58 m", status: "WATCH", range: "CENTRAL", rangeHi: "शाहाबाद प्रक्षेत्र", spName: "प्रमोद कुमार यादव, भा.पु.से.", responseTimeMin: 11.2, activeVehicles: 38, criticalAlerts: 0, resolvedRate: "94.2%" },
  { id: "purnea", name: "Purnea", nameHi: "पूर्णिया", x: 820, y: 260, lat: 25.7771, lng: 87.4753, elevation: "36 m", status: "WATCH", range: "EASTERN", rangeHi: "पूर्णिया प्रक्षेत्र", spName: "उपेंद्र नाथ वर्मा, भा.पु.से.", responseTimeMin: 11.6, activeVehicles: 44, criticalAlerts: 0, resolvedRate: "93.9%" },
  { id: "saran", name: "Saran", nameHi: "सारण", x: 260, y: 290, lat: 25.7796, lng: 84.7499, elevation: "50 m", status: "WATCH", range: "TIRHUT", rangeHi: "सारण प्रक्षेत्र", spName: "डॉ. गौरव मंगला, भा.पु.से.", responseTimeMin: 11.4, activeVehicles: 40, criticalAlerts: 0, resolvedRate: "95.1%" },
  { id: "sitamarhi", name: "Sitamarhi", nameHi: "सीतामढ़ी", x: 420, y: 130, lat: 26.5937, lng: 85.4894, elevation: "56 m", status: "WATCH", range: "TIRHUT", rangeHi: "तिरहुत प्रक्षेत्र", spName: "मनोज कुमार तिवारी, भा.पु.से.", responseTimeMin: 12.0, activeVehicles: 36, criticalAlerts: 0, resolvedRate: "94.0%" },
  { id: "kishanganj", name: "Kishanganj", nameHi: "किशनगंज", x: 910, y: 200, lat: 26.0967, lng: 87.9431, elevation: "53 m", status: "WATCH", range: "EASTERN", rangeHi: "पूर्णिया प्रक्षेत्र", spName: "सागर कुमार, भा.पु.से.", responseTimeMin: 12.4, activeVehicles: 32, criticalAlerts: 0, resolvedRate: "94.5%" },
  { id: "aurangabad", name: "Aurangabad", nameHi: "औरंगाबाद", x: 230, y: 520, lat: 24.7539, lng: 84.3742, elevation: "108 m", status: "WATCH", range: "MAGADH", rangeHi: "मगध प्रक्षेत्र", spName: "स्वप्ना जी. मेश्राम, भा.पु.से.", responseTimeMin: 12.8, activeVehicles: 34, criticalAlerts: 0, resolvedRate: "95.2%" },
  { id: "munger", name: "Munger", nameHi: "मुंगेर", x: 670, y: 410, lat: 25.3757, lng: 86.4744, elevation: "43 m", status: "WATCH", range: "EASTERN", rangeHi: "मुंगेर प्रक्षेत्र", spName: "सैयद इमरान मसूद, भा.पु.से.", responseTimeMin: 11.5, activeVehicles: 36, criticalAlerts: 0, resolvedRate: "95.0%" },

  // 3. Normal / Controlled Districts (Remaining 25 Districts -> Total 38)
  { id: "nalanda", name: "Nalanda", nameHi: "नालंदा", x: 440, y: 430, lat: 25.1357, lng: 85.4616, elevation: "67 m", status: "NORMAL", range: "CENTRAL", rangeHi: "केंद्रीय प्रक्षेत्र", spName: "भारत सोनी, भा.पु.से.", responseTimeMin: 8.9, activeVehicles: 45, criticalAlerts: 0, resolvedRate: "98.1%" },
  { id: "vaishali", name: "Vaishali", nameHi: "वैशाली", x: 370, y: 310, lat: 25.9904, lng: 85.1264, elevation: "52 m", status: "NORMAL", range: "TIRHUT", rangeHi: "तिरहुत प्रक्षेत्र", spName: "रवि रंजन कुमार, भा.पु.से.", responseTimeMin: 9.8, activeVehicles: 41, criticalAlerts: 0, resolvedRate: "96.4%" },
  { id: "samastipur", name: "Samastipur", nameHi: "समस्तीपुर", x: 490, y: 290, lat: 25.8560, lng: 85.7868, elevation: "52 m", status: "NORMAL", range: "NORTH", rangeHi: "दरभंगा प्रक्षेत्र", spName: "विनय तिवारी, भा.पु.से.", responseTimeMin: 10.2, activeVehicles: 44, criticalAlerts: 0, resolvedRate: "96.0%" },
  { id: "rohtas", name: "Rohtas", nameHi: "रोहतास", x: 160, y: 480, lat: 24.9535, lng: 84.0163, elevation: "107 m", status: "NORMAL", range: "MAGADH", rangeHi: "शाहाबाद प्रक्षेत्र", spName: "विनीत कुमार, भा.पु.से.", responseTimeMin: 9.9, activeVehicles: 38, criticalAlerts: 0, resolvedRate: "97.0%" },
  { id: "buxar", name: "Buxar", nameHi: "बक्सर", x: 140, y: 370, lat: 25.5647, lng: 83.9777, elevation: "65 m", status: "NORMAL", range: "CENTRAL", rangeHi: "शाहाबाद प्रक्षेत्र", spName: "मनीष कुमार, भा.पु.से.", responseTimeMin: 9.5, activeVehicles: 30, criticalAlerts: 0, resolvedRate: "97.5%" },
  { id: "siwan", name: "Siwan", nameHi: "सीवान", x: 180, y: 270, lat: 26.2196, lng: 84.3567, elevation: "64 m", status: "NORMAL", range: "TIRHUT", rangeHi: "सारण प्रक्षेत्र", spName: "अमितेश कुमार, भा.पु.से.", responseTimeMin: 10.1, activeVehicles: 35, criticalAlerts: 0, resolvedRate: "96.8%" },
  { id: "gopalganj", name: "Gopalganj", nameHi: "गोपालगंज", x: 200, y: 210, lat: 26.4673, lng: 84.4457, elevation: "66 m", status: "NORMAL", range: "TIRHUT", rangeHi: "सारण प्रक्षेत्र", spName: "स्वर्ण प्रभात, भा.पु.से.", responseTimeMin: 10.4, activeVehicles: 33, criticalAlerts: 0, resolvedRate: "96.2%" },
  { id: "w_champaran", name: "W. Champaran", nameHi: "प. चंपारण", x: 170, y: 90, lat: 27.1643, lng: 84.3541, elevation: "125 m", status: "NORMAL", range: "TIRHUT", rangeHi: "बेतिया प्रक्षेत्र", spName: "डॉ. शौर्य सुमन, भा.पु.से.", responseTimeMin: 11.8, activeVehicles: 36, criticalAlerts: 0, resolvedRate: "95.8%" },
  { id: "e_champaran", name: "E. Champaran", nameHi: "पू. चंपारण", x: 290, y: 140, lat: 26.6469, lng: 84.9089, elevation: "62 m", status: "NORMAL", range: "TIRHUT", rangeHi: "मोतिहारी प्रक्षेत्र", spName: "कांतेश कुमार मिश्र, भा.पु.से.", responseTimeMin: 11.2, activeVehicles: 42, criticalAlerts: 0, resolvedRate: "96.1%" },
  { id: "madhubani", name: "Madhubani", nameHi: "मधुबनी", x: 560, y: 135, lat: 26.3548, lng: 86.0717, elevation: "56 m", status: "NORMAL", range: "NORTH", rangeHi: "दरभंगा प्रक्षेत्र", spName: "सुशील कुमार, भा.पु.से.", responseTimeMin: 11.0, activeVehicles: 39, criticalAlerts: 0, resolvedRate: "96.3%" },
  { id: "supaul", name: "Supaul", nameHi: "सुपौल", x: 670, y: 140, lat: 26.1260, lng: 86.6053, elevation: "45 m", status: "NORMAL", range: "NORTH", rangeHi: "कोसी प्रक्षेत्र", spName: "शैशव यादव, भा.पु.से.", responseTimeMin: 11.5, activeVehicles: 31, criticalAlerts: 0, resolvedRate: "96.7%" },
  { id: "saharsa", name: "Saharsa", nameHi: "सहर्सा", x: 675, y: 220, lat: 25.8835, lng: 86.5953, elevation: "44 m", status: "NORMAL", range: "NORTH", rangeHi: "कोसी प्रक्षेत्र", spName: "हिमांशु, भा.पु.से.", responseTimeMin: 11.1, activeVehicles: 32, criticalAlerts: 0, resolvedRate: "96.9%" },
  { id: "madhepura", name: "Madhepura", nameHi: "मधेपुरा", x: 730, y: 215, lat: 25.9262, lng: 86.7906, elevation: "42 m", status: "NORMAL", range: "NORTH", rangeHi: "कोसी प्रक्षेत्र", spName: "राजेश कुमार, भा.पु.से.", responseTimeMin: 11.7, activeVehicles: 28, criticalAlerts: 0, resolvedRate: "96.4%" },
  { id: "araria", name: "Araria", nameHi: "अररिया", x: 790, y: 145, lat: 26.1504, lng: 87.4930, elevation: "47 m", status: "NORMAL", range: "EASTERN", rangeHi: "पूर्णिया प्रक्षेत्र", spName: "अमित रंजन, भा.पु.से.", responseTimeMin: 11.3, activeVehicles: 29, criticalAlerts: 0, resolvedRate: "96.5%" },
  { id: "katihar", name: "Katihar", nameHi: "कटिहार", x: 890, y: 350, lat: 25.5398, lng: 87.5714, elevation: "31 m", status: "NORMAL", range: "EASTERN", rangeHi: "पूर्णिया प्रक्षेत्र", spName: "जितेन्द्र कुमार, भा.पु.से.", responseTimeMin: 11.8, activeVehicles: 34, criticalAlerts: 0, resolvedRate: "95.9%" },
  { id: "khagaria", name: "Khagaria", nameHi: "खगड़िया", x: 640, y: 330, lat: 25.5019, lng: 86.4831, elevation: "36 m", status: "NORMAL", range: "CENTRAL", rangeHi: "मुंगेर प्रक्षेत्र", spName: "चंदन कुमार कुशवाहा, भा.पु.से.", responseTimeMin: 10.8, activeVehicles: 27, criticalAlerts: 0, resolvedRate: "97.1%" },
  { id: "jamui", name: "Jamui", nameHi: "जमुई", x: 620, y: 490, lat: 24.9213, lng: 86.2232, elevation: "78 m", status: "NORMAL", range: "EASTERN", rangeHi: "मुंगेर प्रक्षेत्र", spName: "शौर्य सुमन, भा.पु.से.", responseTimeMin: 12.2, activeVehicles: 26, criticalAlerts: 0, resolvedRate: "96.2%" },
  { id: "nawada", name: "Nawada", nameHi: "नवादा", x: 480, y: 490, lat: 24.8872, lng: 85.5434, elevation: "80 m", status: "NORMAL", range: "MAGADH", rangeHi: "मगध प्रक्षेत्र", spName: "अंबरीष राहुल, भा.पु.से.", responseTimeMin: 10.6, activeVehicles: 28, criticalAlerts: 0, resolvedRate: "97.0%" },
  { id: "jehanabad", name: "Jehanabad", nameHi: "जहानाबाद", x: 340, y: 440, lat: 25.2136, lng: 84.9859, elevation: "54 m", status: "NORMAL", range: "MAGADH", rangeHi: "मगध प्रक्षेत्र", spName: "दीपक रंजन, भा.पु.से.", responseTimeMin: 9.7, activeVehicles: 22, criticalAlerts: 0, resolvedRate: "97.8%" },
  { id: "arwal", name: "Arwal", nameHi: "अरवल", x: 270, y: 440, lat: 25.2443, lng: 84.6738, elevation: "67 m", status: "NORMAL", range: "MAGADH", rangeHi: "मगध प्रक्षेत्र", spName: "विद्या सागर, भा.पु.से.", responseTimeMin: 9.3, activeVehicles: 18, criticalAlerts: 0, resolvedRate: "98.2%" },
  { id: "banka", name: "Banka", nameHi: "बांका", x: 740, y: 480, lat: 24.8858, lng: 86.9205, elevation: "79 m", status: "NORMAL", range: "EASTERN", rangeHi: "भागलपुर प्रक्षेत्र", spName: "सत्यप्रकाश, भा.पु.से.", responseTimeMin: 11.4, activeVehicles: 25, criticalAlerts: 0, resolvedRate: "96.6%" },
  { id: "kaimur", name: "Kaimur", nameHi: "कैमूर", x: 90, y: 450, lat: 25.0450, lng: 83.5855, elevation: "76 m", status: "NORMAL", range: "MAGADH", rangeHi: "शाहाबाद प्रक्षेत्र", spName: "ललित मोहन शर्मा, भा.पु.से.", responseTimeMin: 11.0, activeVehicles: 24, criticalAlerts: 0, resolvedRate: "97.3%" },
  { id: "sheikhpura", name: "Sheikhpura", nameHi: "शेखपुरा", x: 510, y: 440, lat: 25.1415, lng: 85.8647, elevation: "44 m", status: "NORMAL", range: "CENTRAL", rangeHi: "मुंगेर प्रक्षेत्र", spName: "कार्तिकेय के. शर्मा, भा.पु.से.", responseTimeMin: 9.9, activeVehicles: 16, criticalAlerts: 0, resolvedRate: "98.0%" },
  { id: "sheohar", name: "Sheohar", nameHi: "शिवहर", x: 380, y: 155, lat: 26.5173, lng: 85.2951, elevation: "63 m", status: "NORMAL", range: "TIRHUT", rangeHi: "तिरहुत प्रक्षेत्र", spName: "अनंत कुमार राय, भा.पु.से.", responseTimeMin: 10.5, activeVehicles: 15, criticalAlerts: 0, resolvedRate: "97.4%" },
  { id: "lakhisarai", name: "Lakhisarai", nameHi: "लखीसराय", x: 570, y: 430, lat: 25.1764, lng: 86.0945, elevation: "45 m", status: "NORMAL", range: "CENTRAL", rangeHi: "मुंगेर प्रक्षेत्र", spName: "पंकज कुमार, भा.पु.से.", responseTimeMin: 10.4, activeVehicles: 22, criticalAlerts: 0, resolvedRate: "97.2%" },
];

export function Bihar3DLawAndOrderMap({
  isModal = false,
  onClose,
}: {
  isModal?: boolean;
  onClose?: () => void;
}) {
  // View mode: "aiGif" (Default Auto-Loop), "satellite", "tactical", or "2d"
  const [viewMode, setViewMode] = useState<"aiGif" | "satellite" | "tactical" | "2d">("aiGif");
  const [tiltAngle, setTiltAngle] = useState<number>(24);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [selectedCorridor, setSelectedCorridor] = useState<PoliceCorridor | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictPoliceNode | null>(null);
  const [rangeFilter, setRangeFilter] = useState<string>("ALL");
  const [fullModalOpen, setFullModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [showHighways, setShowHighways] = useState(true);
  const [showVehicles, setShowVehicles] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter districts by range and search query
  const filteredDistricts = DISTRICT_POLICE_NODES.filter((d) => {
    const matchesRange = rangeFilter === "ALL" ? true : d.range === rangeFilter;
    const matchesSearch =
      searchQuery.trim() === "" ||
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.nameHi.includes(searchQuery);
    return matchesRange && matchesSearch;
  });

  const filteredCorridors = POLICE_CORRIDORS.filter((c) =>
    rangeFilter === "ALL" ? true : c.range === rangeFilter
  );

  return (
    <div
      className={`relative w-full ${
        isModal ? "h-[88vh]" : "h-full min-h-[290px]"
      } flex flex-col justify-between overflow-hidden select-none bg-slate-950 rounded-lg border border-slate-800`}
    >
      {/* 1. SATELLITE & AI TELEMETRY CONTROL BAR */}
      <div className="flex flex-wrap items-center justify-between px-2 py-1 bg-slate-900/95 text-white rounded-t-md text-[8.5px] border-b border-cyan-500/30 shrink-0 gap-1 z-30">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="w-4 h-4 rounded bg-slate-900 border border-amber-400/80 flex items-center justify-center shrink-0 p-0.5">
            <BiharPoliceLogo size={14} />
          </div>
          <span className="font-black text-amber-200 truncate flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-cyan-400 animate-spin" />
            {viewMode === "aiGif"
              ? "🤖 AI थीम ऑटो-लूप • लाइव 38-जिला टेलीमेट्री"
              : viewMode === "satellite"
              ? "🛰️ 3D सैटेलाइट व्यू • बिहार पुलिस डायल-112"
              : viewMode === "tactical"
              ? "🌐 3D टैक्टिकल कमांड ग्रिड"
              : "🗺️ 2D ऑर्थोग्राफिक मैप"}
          </span>
          <span className="hidden sm:inline text-slate-500">|</span>
          <span className="hidden sm:inline font-mono text-cyan-300 text-[8px]">
            1,486+ गश्ती वाहन • 38 जिले
          </span>
        </div>

        {/* View Controls & District Navigation */}
        <div className="flex items-center gap-1 shrink-0 flex-wrap">
          {/* Quick 38-District Selector Dropdown */}
          <select
            value={selectedDistrict?.id || ""}
            onChange={(e) => {
              const d = DISTRICT_POLICE_NODES.find((item) => item.id === e.target.value);
              setSelectedDistrict(d || null);
              if (d) {
                setSelectedCorridor(null);
                if (zoomLevel < 1.2) setZoomLevel(1.3);
              }
            }}
            className="bg-slate-800 text-cyan-200 text-[7.5px] font-bold px-1.5 py-0.5 rounded border border-cyan-500/40 focus:outline-hidden cursor-pointer"
            title="38 जिलों में से किसी भी जिले का लाइव पुलिस डेटा देखें"
          >
            <option value="">🎯 38 जिले चुनें ({DISTRICT_POLICE_NODES.length})</option>
            {DISTRICT_POLICE_NODES.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nameHi} ({d.name}) — {d.status === "CRITICAL" ? "🔴" : d.status === "WATCH" ? "🟡" : "🟢"}
              </option>
            ))}
          </select>

          {/* Mode Switcher: AI GIF Auto-Loop vs Satellite vs Tactical vs 2D */}
          <div className="flex items-center bg-black/60 rounded p-0.5 border border-cyan-500/40 text-[7px] font-bold">
            <button
              type="button"
              onClick={() => {
                setViewMode("aiGif");
                if (tiltAngle === 0) setTiltAngle(24);
              }}
              className={`px-1.5 py-0.5 rounded transition-all cursor-pointer flex items-center gap-0.5 ${
                viewMode === "aiGif"
                  ? "bg-gradient-to-r from-cyan-500 via-blue-600 to-amber-500 text-slate-950 font-black shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
              title="AI एनिमेटेड GIF ऑटो-लूप लाइव मैप"
            >
              <Sparkles className="w-2 h-2 text-amber-200" />
              <span>🤖 AI ऑटो-लूप</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("satellite");
                if (tiltAngle === 0) setTiltAngle(24);
              }}
              className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                viewMode === "satellite"
                  ? "bg-cyan-500 text-slate-950 font-black shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
              title="3D सैटेलाइट अर्थ ऑब्जर्वेशन दृश्य"
            >
              🛰️ सैटेलाइट
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("tactical");
                if (tiltAngle === 0) setTiltAngle(24);
              }}
              className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                viewMode === "tactical"
                  ? "bg-orange-500 text-white font-black shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
              title="3D टैक्टिकल ग्रिड"
            >
              🌐 टैक्टिकल
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("2d");
                setTiltAngle(0);
              }}
              className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                viewMode === "2d"
                  ? "bg-amber-400 text-slate-950 font-black shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
              title="2D फ्लैट मैप"
            >
              🗺️ 2D
            </button>
          </div>

          {/* Dedicated Full 38-District Interactive Map Modal Button */}
          {!isModal && (
            <button
              type="button"
              onClick={() => setFullModalOpen(true)}
              className="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-black text-[7.5px] border border-emerald-400/50 shadow-xs cursor-pointer flex items-center gap-1"
              title="संपूर्ण 38 जिलों का विस्तृत इंटरएक्टिव नक्शा खोलें"
            >
              <Maximize2 className="w-2.5 h-2.5 text-amber-300" />
              <span>🗺️ संपूर्ण 38-जिला मैप</span>
            </button>
          )}

          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded bg-rose-900/60 hover:bg-rose-800 text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. MAIN 3D CANVAS CONTAINER WITH AI GIF AUTO-LOOP BACKGROUND */}
      <div
        className={`relative flex-1 w-full overflow-hidden transition-all duration-700 bg-gradient-to-b from-[#030914] via-[#071326] to-[#040C1A] flex items-center justify-center ${
          tiltAngle > 0 ? "[perspective:950px] [transform-style:preserve-3d]" : ""
        }`}
      >
        {/* Continuous AI GIF Animation Loop in Background */}
        {viewMode === "aiGif" && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-90 rounded-lg z-0">
            <img
              src="/images/bihar_ai_globe_zoom.gif"
              alt="Bihar AI Globe to State Zoom Loop"
              className="w-full h-full object-cover filter contrast-125 saturate-125 brightness-105"
            />
            {/* Holographic Cyan-Dark Grid Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950/60" />
          </div>
        )}

        {/* 3D Tilted Viewport */}
        <div
          className="relative w-full h-full flex items-center justify-center transition-transform duration-700 z-10"
          style={{
            transform:
              tiltAngle > 0
                ? `rotateX(${tiltAngle}deg) scale(${0.96 * zoomLevel})`
                : `scale(${1.0 * zoomLevel})`,
          }}
        >
          {/* SVG OVERLAY FOR HIGHWAY PATROL CORRIDORS & 38 DISTRICT NODES */}
          <svg
            viewBox="0 0 1000 620"
            className="w-full h-full object-contain filter drop-shadow-2xl z-10"
            style={{ maxHeight: isModal ? "75vh" : "100%" }}
          >
            <defs>
              {/* Bihar State Exact Geographic Clip Path */}
              <clipPath id="biharLawOrderClip">
                <path d="M 120,80 L 220,50 L 320,60 L 450,55 L 600,60 L 720,60 L 850,90 L 950,130 L 960,250 L 920,380 L 880,450 L 780,510 L 680,530 L 520,550 L 380,580 L 220,590 L 100,560 L 70,450 L 80,350 L 100,250 L 110,150 Z" />
              </clipPath>

              {/* Tactical Terrain Gradient */}
              <linearGradient id="tacticalTerrainGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0B1E38" stopOpacity="0.92" />
                <stop offset="50%" stopColor="#102A4E" stopOpacity="0.94" />
                <stop offset="100%" stopColor="#071529" stopOpacity="0.96" />
              </linearGradient>

              {/* Cyan Patrol Glow */}
              <filter id="patrolCyanGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="glow" />
                <feMerge>
                  <feMergeNode in="glow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Red Alert Glow */}
              <filter id="alertRedGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4.5" result="redGlow" />
                <feMerge>
                  <feMergeNode in="redGlow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* SATELLITE TERRAIN RENDERED IN SVG CLIPPED TO BIHAR BOUNDARY */}
            {viewMode === "satellite" && (
              <g clipPath="url(#biharLawOrderClip)">
                <image
                  href="/images/bihar_satellite_map.png"
                  x="65"
                  y="30"
                  width="905"
                  height="570"
                  preserveAspectRatio="none"
                  className="filter contrast-115 saturate-120 brightness-105"
                />
                <rect x="0" y="0" width="1000" height="620" fill="#047857" opacity="0.04" />
              </g>
            )}

            {/* BIHAR STATE BOUNDARY GEOMETRIC SHAPE */}
            <path
              d="M 120,80 L 220,50 L 320,60 L 450,55 L 600,60 L 720,60 L 850,90 L 950,130 L 960,250 L 920,380 L 880,450 L 780,510 L 680,530 L 520,550 L 380,580 L 220,590 L 100,560 L 70,450 L 80,350 L 100,250 L 110,150 Z"
              fill={viewMode === "aiGif" ? "rgba(14,165,233,0.06)" : viewMode === "satellite" ? "transparent" : "url(#tacticalTerrainGradient)"}
              stroke={viewMode === "aiGif" ? "#38BDF8" : viewMode === "satellite" ? "#F59E0B" : "#F59E0B"}
              strokeWidth="2.5"
              strokeDasharray={viewMode === "tactical" ? "4 2" : "none"}
              className="transition-colors duration-300 drop-shadow-[0_0_10px_rgba(56,189,248,0.7)]"
            />

            {/* Geographic Reference Rivers */}
            <g opacity={viewMode === "aiGif" ? 0.8 : 0.6} pointerEvents="none">
              <path
                d="M 110,365 C 220,360 300,380 380,375 C 500,370 650,385 780,400 C 860,410 930,420 960,410"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M 660,60 C 670,110 665,160 675,220 C 685,280 730,340 780,400"
                fill="none"
                stroke="#0EA5E9"
                strokeWidth="2.4"
              />
            </g>

            {/* HIGH-SPEED GLOWING POLICE HIGHWAY CORRIDORS */}
            {showHighways && (
              <g id="policeCorridors">
                {filteredCorridors.map((c) => {
                  const isSel = selectedCorridor?.id === c.id;
                  return (
                    <g
                      key={c.id}
                      className="cursor-pointer transition-all duration-300"
                      onClick={() => {
                        setSelectedCorridor(c);
                        setSelectedDistrict(null);
                      }}
                    >
                      <path
                        d={c.path}
                        fill="none"
                        stroke={c.color}
                        strokeWidth={isSel ? c.strokeWidth + 3 : c.strokeWidth}
                        strokeLinecap="round"
                        filter="url(#patrolCyanGlow)"
                        opacity={isSel ? 1 : 0.85}
                      />
                      <path
                        d={c.path}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="1.2"
                        strokeDasharray="6 12"
                        className="animate-pulse"
                      />
                    </g>
                  );
                })}
              </g>
            )}

            {/* ALL 38 DISTRICT POLICE NODES WITH INTERACTIVE SELECTION */}
            <g id="districtNodes">
              {filteredDistricts.map((d) => {
                const isSel = selectedDistrict?.id === d.id;
                const isCrit = d.status === "CRITICAL";
                const isWatch = d.status === "WATCH";
                const nodeColor = isCrit ? "#EF4444" : isWatch ? "#F59E0B" : "#10B981";

                return (
                  <g
                    key={d.id}
                    className="cursor-pointer group"
                    onClick={() => {
                      setSelectedDistrict(d);
                      setSelectedCorridor(null);
                    }}
                  >
                    {/* Pulsing Alert Ring for Critical Districts */}
                    {isCrit && (
                      <circle
                        cx={d.x}
                        cy={d.y}
                        r="18"
                        fill="none"
                        stroke="#EF4444"
                        strokeWidth="1.5"
                        opacity="0.8"
                        className="animate-ping"
                      />
                    )}

                    {/* Outer Target Ring on Hover/Select */}
                    <circle
                      cx={d.x}
                      cy={d.y}
                      r={isSel ? "14" : "9"}
                      fill="rgba(15, 23, 42, 0.85)"
                      stroke={nodeColor}
                      strokeWidth={isSel ? "2.5" : "1.8"}
                      filter={isCrit ? "url(#alertRedGlow)" : "url(#patrolCyanGlow)"}
                    />

                    {/* Core Status Dot */}
                    <circle cx={d.x} cy={d.y} r={isSel ? "6" : "4.5"} fill={nodeColor} />

                    {/* District Hindi Label with Badge */}
                    <g transform={`translate(${d.x}, ${d.y + 16})`}>
                      <rect
                        x="-26"
                        y="-8"
                        width="52"
                        height="12"
                        rx="3"
                        fill={isSel ? "rgba(234, 88, 12, 0.95)" : "rgba(3, 10, 24, 0.85)"}
                        stroke={isSel ? "#F97316" : nodeColor}
                        strokeWidth="0.8"
                      />
                      <text
                        x="0"
                        y="1"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="7.5"
                        fontWeight="bold"
                        fontFamily="sans-serif"
                      >
                        {d.nameHi}
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* OVERLAID LIVE DATA CAPTURE HUD CARDS */}
        {/* Top-Right HUD: Real-time Dial-112 Status */}
        <div className="absolute top-2 right-2 bg-slate-900/90 backdrop-blur-md rounded-lg border border-cyan-500/40 p-2 text-white shadow-xl z-20 max-w-[210px] hidden sm:block">
          <div className="flex items-center justify-between text-[8px] font-bold text-cyan-300 pb-1 border-b border-slate-700">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              लाइव डायल-112 गश्ती
            </span>
            <span className="font-mono text-amber-300">38 जिले सक्रिय</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 mt-1.5 text-center">
            <div className="bg-slate-800/80 rounded p-1 border border-slate-700">
              <span className="text-[7px] text-slate-400 block">सक्रिय गश्ती वाहन</span>
              <span className="text-xs font-black font-mono text-cyan-400">1,486+</span>
            </div>
            <div className="bg-slate-800/80 rounded p-1 border border-slate-700">
              <span className="text-[7px] text-slate-400 block">औसत रिस्पॉन्स</span>
              <span className="text-xs font-black font-mono text-emerald-400">11.18m</span>
            </div>
          </div>
          <div className="text-[7px] text-slate-400 mt-1 flex items-center justify-between">
            <span>24h निस्तारण दर:</span>
            <span className="text-amber-400 font-bold font-mono">95.42%</span>
          </div>
        </div>

        {/* Bottom-Left Live Telemetry Banner */}
        <div className="absolute bottom-2 left-2 bg-black/80 backdrop-blur-md rounded-lg border border-amber-400/40 px-2 py-1 text-white shadow-xl z-20 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping shrink-0" />
          <span className="text-[8px] font-bold text-amber-200">
            AI ऑटो-लूप • 1 मिनट सिंक चक्र सक्रिय
          </span>
          <span className="text-[7.5px] text-slate-400 hidden md:inline">
            | ISRO / Sentinel-2 एवं CCTNS लाइव फ़ीड
          </span>
        </div>

        {/* Selected District Telemetry Flyout Card */}
        {selectedDistrict && (
          <div className="absolute top-12 left-2 sm:left-4 bg-slate-900/95 backdrop-blur-md rounded-lg border border-cyan-400 p-2.5 text-white shadow-2xl z-30 w-[240px] animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-1 border-b border-cyan-500/40">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                <h4 className="text-xs font-bold text-amber-200">
                  {selectedDistrict.nameHi} ({selectedDistrict.name})
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDistrict(null)}
                className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-1 mt-1.5 text-[8.5px]">
              <div className="flex justify-between">
                <span className="text-slate-400">स्थिति:</span>
                <span
                  className={`font-black px-1 rounded ${
                    selectedDistrict.status === "CRITICAL"
                      ? "bg-rose-900/70 text-rose-200"
                      : selectedDistrict.status === "WATCH"
                      ? "bg-amber-900/70 text-amber-200"
                      : "bg-emerald-900/70 text-emerald-200"
                  }`}
                >
                  {selectedDistrict.status === "CRITICAL"
                    ? "🔴 संवेदनशील"
                    : selectedDistrict.status === "WATCH"
                    ? "🟡 निगरानी"
                    : "🟢 सामान्य"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">एसपी:</span>
                <span className="font-bold text-slate-200 truncate max-w-[130px]">
                  {selectedDistrict.spName}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">प्रक्षेत्र:</span>
                <span className="text-cyan-300 font-bold">{selectedDistrict.rangeHi}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">डायल-112 वाहन:</span>
                <span className="font-mono font-black text-cyan-400">
                  {selectedDistrict.activeVehicles} गश्ती वाहन
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">त्वरित रिस्पॉन्स:</span>
                <span className="font-mono font-black text-emerald-400">
                  {selectedDistrict.responseTimeMin} मिनट
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">निस्तारण दर:</span>
                <span className="font-mono text-amber-300 font-bold">
                  {selectedDistrict.resolvedRate}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. DEDICATED FULL-SCREEN INTERACTIVE MODAL FOR ALL 38 DISTRICTS */}
      {fullModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
          <div className="bg-slate-900 border-2 border-cyan-400 rounded-xl w-full max-w-6xl max-h-[95vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#07152B] via-[#0E2445] to-[#18396D] p-3 text-white flex items-center justify-between border-b border-amber-500">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-slate-950 border border-amber-400 p-0.5">
                  <BiharPoliceLogo size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-amber-200">
                    बिहार संपूर्ण 38-जिला पुलिस कमान व डायल-112 टेलीमेट्री
                  </h3>
                  <p className="text-[10px] text-cyan-300">
                    All 38 Districts Operational Readiness & Live Police Command Watchtower
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="जिला खोजें (Search district)..."
                    className="bg-slate-800 text-white text-xs pl-7 pr-2 py-1 rounded border border-slate-700 focus:outline-hidden focus:border-cyan-400 w-36 sm:w-48"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setFullModalOpen(false)}
                  className="p-1 rounded bg-rose-900/60 hover:bg-rose-800 text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body: Complete 38-District Grid & Map */}
            <div className="flex-1 overflow-y-auto p-3 grid grid-cols-1 lg:grid-cols-12 gap-3">
              {/* Left Column: 3D Interactive Map Canvas */}
              <div className="lg:col-span-7 h-[360px] lg:h-full bg-slate-950 rounded-lg border border-slate-800 overflow-hidden relative">
                <Bihar3DLawAndOrderMap isModal={true} onClose={() => setFullModalOpen(false)} />
              </div>

              {/* Right Column: All 38 Districts Telemetry Roster */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300 border-b border-slate-700 pb-1">
                  <span>सभी 38 जिले ({filteredDistricts.length})</span>
                  <div className="flex items-center gap-1 text-[9px]">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    <span>3 संवेदनशील</span>
                    <span className="w-2 h-2 rounded-full bg-amber-500 ml-1" />
                    <span>10 निगरानी</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 ml-1" />
                    <span>25 सामान्य</span>
                  </div>
                </div>

                <div className="overflow-y-auto max-h-[480px] space-y-1.5 pr-1">
                  {filteredDistricts.map((d) => (
                    <div
                      key={d.id}
                      onClick={() => setSelectedDistrict(d)}
                      className={`p-2 rounded-lg border cursor-pointer transition-all flex items-center justify-between text-xs ${
                        selectedDistrict?.id === d.id
                          ? "bg-slate-800 border-amber-400 shadow-md"
                          : "bg-slate-900/90 border-slate-800 hover:border-cyan-500/50 hover:bg-slate-800/60"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            d.status === "CRITICAL"
                              ? "bg-rose-500 animate-ping"
                              : d.status === "WATCH"
                              ? "bg-orange-500"
                              : "bg-emerald-500"
                          }`}
                        />
                        <div className="min-w-0">
                          <span className="font-bold text-white block leading-tight">
                            {d.nameHi} ({d.name})
                          </span>
                          <span className="text-[9.5px] text-slate-400 block truncate">
                            {d.spName} • {d.rangeHi}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono text-cyan-300 font-black block">
                          {d.activeVehicles} वाहन
                        </span>
                        <span className="font-mono text-[9px] text-emerald-400 block">
                          ⚡ {d.responseTimeMin} min
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Animated Zoom Modal */}
      <BiharAiThemeZoomModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} />
    </div>
  );
}
