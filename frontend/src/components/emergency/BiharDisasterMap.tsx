"use client";

import React, { useState } from "react";
import {
  EmergencyIncidentItem,
  EmergencyReliefCampItem,
  DistrictEmergencyItem,
} from "@/types/emergencyIntelligence";
import {
  MapPin,
  Waves,
  Flame,
  Tent,
  AlertTriangle,
  Info,
  Layers,
  ShieldCheck,
} from "lucide-react";

interface BiharDisasterMapProps {
  incidents: EmergencyIncidentItem[];
  camps: EmergencyReliefCampItem[];
  districts: DistrictEmergencyItem[];
  onSelectIncident: (id: string) => void;
}

export const BiharDisasterMap: React.FC<BiharDisasterMapProps> = ({
  incidents,
  camps,
  districts,
  onSelectIncident,
}) => {
  const [selectedDivision, setSelectedDivision] = useState<string>("ALL");
  const [mapLayer, setMapLayer] = useState<"ALL" | "INCIDENTS" | "CAMPS" | "RIVERS">("ALL");

  const divisions = [
    { name: "Kosi", x: 68, y: 35, districts: ["Supaul", "Saharsa", "Madhepura"], hazard: "Kosi Barrage Flood & Diara Inundation" },
    { name: "Tirhut", x: 38, y: 28, districts: ["West Champaran", "East Champaran", "Muzaffarpur", "Sitamarhi", "Sheohar", "Vaishali"], hazard: "Gandak & Bagmati Flood Surge" },
    { name: "Darbhanga", x: 54, y: 32, districts: ["Darbhanga", "Madhubani", "Samastipur"], hazard: "Kamala-Balan Floods & Lightning" },
    { name: "Purnia", x: 84, y: 38, districts: ["Purnia", "Katihar", "Kishanganj", "Araria"], hazard: "Mahananda Basin & Flash Floods" },
    { name: "Bhagalpur", x: 74, y: 62, districts: ["Bhagalpur", "Banka"], hazard: "Ganga Embankment Scour & Kataan" },
    { name: "Munger", x: 62, y: 58, districts: ["Munger", "Begusarai", "Khagaria", "Jamui", "Lakhisarai", "Sheikhpura"], hazard: "Industrial & Ganga High Discharge" },
    { name: "Patna", x: 36, y: 56, districts: ["Patna", "Nalanda", "Bhojpur", "Buxar", "Rohtas", "Kaimur"], hazard: "Sone Backwater & River Safety" },
    { name: "Magadh", x: 42, y: 72, districts: ["Gaya", "Nawada", "Aurangabad", "Jehanabad", "Arwal"], hazard: "Severe Heatwave & Drought" },
    { name: "Saran", x: 25, y: 44, districts: ["Saran", "Siwan", "Gopalganj"], hazard: "Ghaghra & Gandak Confluence" },
  ];

  const activeIncidents = incidents.filter((i) => i.status !== "Resolved" && i.status !== "Closed");

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 mb-6">
      {/* Header controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Waves className="w-4 h-4 text-cyan-400" />
              Bihar Geospatial Disaster Command Map
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
              38 Districts • 9 Divisions
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Spatial monitoring of river discharge basins, active emergency clusters, and staging shelters
          </p>
        </div>

        {/* Layer Selector */}
        <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-lg border border-slate-700 text-xs">
          {(["ALL", "INCIDENTS", "CAMPS", "RIVERS"] as const).map((layer) => (
            <button
              key={layer}
              onClick={() => setMapLayer(layer)}
              className={`px-2.5 py-1 rounded font-medium transition ${
                mapLayer === layer
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {layer}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Canvas Map Representation */}
      <div className="relative w-full h-96 bg-slate-950/80 rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center">
        {/* SVG schematic representation of Bihar with River corridors */}
        <svg
          viewBox="0 0 1000 600"
          className="w-full h-full select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle grid background */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" />
            </pattern>
            <clipPath id="biharEmergencyClip">
              <path d="M 120 220 Q 200 130 350 140 T 520 160 T 700 170 T 880 200 Q 940 280 890 380 T 780 480 T 640 520 T 450 530 T 260 520 T 150 440 Z" />
            </clipPath>
          </defs>
          <rect width="1000" height="600" fill="url(#grid)" />

          {/* Authentic Satellite Terrain Clipped to State Outline */}
          <g clipPath="url(#biharEmergencyClip)">
            <image
              href="/images/bihar_satellite_map.png"
              x="100"
              y="110"
              width="840"
              height="440"
              preserveAspectRatio="none"
              className="filter contrast-115 saturate-115 brightness-95"
            />
          </g>

          {/* Outline representing Bihar state border */}
          <path
            d="M 120 220 Q 200 130 350 140 T 520 160 T 700 170 T 880 200 Q 940 280 890 380 T 780 480 T 640 520 T 450 530 T 260 520 T 150 440 Z"
            fill="transparent"
            stroke="#38BDF8"
            strokeWidth="2.5"
            strokeDasharray="4 2"
          />

          {/* Rivers Layer */}
          {(mapLayer === "ALL" || mapLayer === "RIVERS") && (
            <g id="rivers">
              {/* Ganga River: East to West */}
              <path
                d="M 160 330 C 280 340, 400 350, 480 330 S 660 340, 800 370 T 920 400"
                fill="none"
                stroke="#0284c7"
                strokeWidth="5"
                opacity="0.8"
              />
              <text x="500" y="320" fill="#38bdf8" fontSize="12" fontWeight="bold">
                गंगा नदी (Ganga River Corridor)
              </text>

              {/* Kosi River: North into Ganga */}
              <path
                d="M 680 160 Q 690 230 670 280 T 680 340"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="4"
                opacity="0.85"
              />
              <text x="690" y="210" fill="#22d3ee" fontSize="11" fontWeight="bold">
                कोसी (Kosi River)
              </text>

              {/* Gandak River: NW into Ganga */}
              <path
                d="M 330 140 Q 360 210 390 270 T 450 330"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="3.5"
                opacity="0.8"
              />
              <text x="340" y="190" fill="#22d3ee" fontSize="11" fontWeight="bold">
                गंडक (Gandak)
              </text>

              {/* Sone River: South into Ganga */}
              <path
                d="M 370 510 Q 380 440 400 390 T 430 340"
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="3"
                opacity="0.75"
              />
              <text x="350" y="460" fill="#38bdf8" fontSize="11" fontWeight="bold">
                सोन (Sone River)
              </text>

              {/* Mahananda: East border */}
              <path
                d="M 850 190 Q 860 260 840 310 T 870 380"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2.5"
                opacity="0.75"
              />
              <text x="860" y="250" fill="#22d3ee" fontSize="11" fontWeight="bold">
                महानंदा (Mahananda)
              </text>
            </g>
          )}

          {/* Division Labels & Zones */}
          {divisions.map((div) => {
            const cx = div.x * 10;
            const cy = div.y * 6;
            const isSelected = selectedDivision === div.name;

            return (
              <g
                key={div.name}
                onClick={() => setSelectedDivision(isSelected ? "ALL" : div.name)}
                className="cursor-pointer transition hover:opacity-100"
                opacity={selectedDivision === "ALL" || isSelected ? 1 : 0.4}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 42 : 36}
                  fill="#1e293b"
                  fillOpacity="0.5"
                  stroke={isSelected ? "#3b82f6" : "#475569"}
                  strokeWidth={isSelected ? 2 : 1}
                />
                <text
                  x={cx}
                  y={cy - 8}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="12"
                  fontWeight="bold"
                >
                  {div.name}
                </text>
                <text
                  x={cx}
                  y={cy + 8}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9"
                >
                  {div.districts.length} Districts
                </text>
              </g>
            );
          })}

          {/* Relief Camps Markers */}
          {(mapLayer === "ALL" || mapLayer === "CAMPS") &&
            camps.map((camp) => {
              // Map lat/lon approximately to canvas coordinates
              const cx = camp.longitude ? (camp.longitude - 83.5) * 160 + 100 : 500;
              const cy = camp.latitude ? (27.5 - camp.latitude) * 160 + 100 : 300;

              return (
                <g key={camp.camp_id} className="cursor-pointer">
                  <circle cx={cx} cy={cy} r="6" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" />
                  <title>{`${camp.camp_name} (${camp.current_occupancy}/${camp.capacity} Occupants)`}</title>
                </g>
              );
            })}

          {/* Incident Hotspots */}
          {(mapLayer === "ALL" || mapLayer === "INCIDENTS") &&
            activeIncidents.map((inc) => {
              const cx = inc.longitude ? (inc.longitude - 83.5) * 160 + 100 : 500;
              const cy = inc.latitude ? (27.5 - inc.latitude) * 160 + 100 : 300;
              const isCrit = inc.severity === "CRITICAL";

              return (
                <g
                  key={inc.incident_id}
                  onClick={() => onSelectIncident(inc.incident_id)}
                  className="cursor-pointer group"
                >
                  {/* Pulsing ring for critical */}
                  {isCrit && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r="16"
                      fill="none"
                      stroke="#f43f5e"
                      strokeWidth="2"
                      opacity="0.6"
                      className="animate-ping"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isCrit ? 9 : 7}
                    fill={isCrit ? "#f43f5e" : "#f97316"}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <text
                    x={cx + 12}
                    y={cy + 4}
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight="bold"
                    className="drop-shadow-md"
                  >
                    {inc.district_name}
                  </text>
                  <title>{`${inc.incident_id}: ${inc.title} [${inc.severity}]`}</title>
                </g>
              );
            })}
        </svg>

        {/* Legend Overlay */}
        <div className="absolute bottom-3 left-3 bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-[11px] backdrop-blur space-y-1.5 shadow-lg">
          <div className="font-bold text-slate-200">Map Legend</div>
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block ring-2 ring-rose-500/30" />
            <span>Critical Emergency (Pulsing)</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />
            <span>High Severity Incident</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block ring-1 ring-white" />
            <span>Active Relief Camp</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-4 h-1 bg-cyan-500 inline-block rounded" />
            <span>Major River Discharge Basin</span>
          </div>
        </div>

        {/* Selected Division Info Overlay */}
        {selectedDivision !== "ALL" && (
          <div className="absolute top-3 right-3 bg-slate-900/95 border border-blue-500/40 rounded-xl p-3 text-xs max-w-xs shadow-xl backdrop-blur">
            <div className="flex items-center justify-between font-bold text-white mb-1">
              <span>{selectedDivision} Division</span>
              <button
                onClick={() => setSelectedDivision("ALL")}
                className="text-[10px] text-blue-400 hover:underline"
              >
                Reset
              </button>
            </div>
            <p className="text-[11px] text-slate-300 mb-1.5">
              Primary Hazard:{" "}
              <span className="text-amber-400 font-medium">
                {divisions.find((d) => d.name === selectedDivision)?.hazard}
              </span>
            </p>
            <div className="text-[10px] text-slate-400">
              Districts: {divisions.find((d) => d.name === selectedDivision)?.districts.join(", ")}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
