"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Navigation, Info, ExternalLink } from "lucide-react";

export function BiharDistrictMapWidget() {
  const [hoveredDistrict, setHoveredDistrict] = useState<any | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("Patna");

  // Representative districts with coordinates and composite governance score
  const districts = [
    { name: "Patna", hindi: "पटना", div: "Patna", score: 88.4, rank: 1, x: 48, y: 56, status: "green" },
    { name: "Nalanda", hindi: "नालंदा", div: "Patna", score: 86.2, rank: 2, x: 54, y: 64, status: "green" },
    { name: "Gaya", hindi: "गया", div: "Magadh", score: 82.1, rank: 4, x: 44, y: 76, status: "green" },
    { name: "Muzaffarpur", hindi: "मुजफ्फरपुर", div: "Tirhut", score: 81.5, rank: 5, x: 46, y: 38, status: "green" },
    { name: "Vaishali", hindi: "वैशाली", div: "Tirhut", score: 83.7, rank: 3, x: 46, y: 48, status: "green" },
    { name: "Darbhanga", hindi: "दरभंगा", div: "Darbhanga", score: 78.4, rank: 9, x: 58, y: 36, status: "yellow" },
    { name: "Bhagalpur", hindi: "भागलपुर", div: "Bhagalpur", score: 79.1, rank: 8, x: 78, y: 62, status: "yellow" },
    { name: "Purnia", hindi: "पूर्णिया", div: "Purnia", score: 77.2, rank: 12, x: 86, y: 40, status: "yellow" },
    { name: "Saran", hindi: "सारण", div: "Saran", score: 79.8, rank: 7, x: 34, y: 46, status: "yellow" },
    { name: "East Champaran", hindi: "पूर्वी चंपारण", div: "Tirhut", score: 76.5, rank: 14, x: 36, y: 28, status: "yellow" },
    { name: "West Champaran", hindi: "पश्चिम चंपारण", div: "Tirhut", score: 75.8, rank: 16, x: 22, y: 22, status: "yellow" },
    { name: "Rohtas", hindi: "रोहतास", div: "Patna", score: 80.2, rank: 6, x: 24, y: 68, status: "green" },
    { name: "Begusarai", hindi: "बेगूसराय", div: "Munger", score: 78.9, rank: 10, x: 64, y: 52, status: "yellow" },
    { name: "Kishanganj", hindi: "किशनगंज", div: "Purnia", score: 68.4, rank: 34, x: 94, y: 34, status: "red" },
    { name: "Kaimur", hindi: "कैमूर", div: "Patna", score: 74.6, rank: 21, x: 16, y: 64, status: "yellow" },
    { name: "Supaul", hindi: "सुपौल", div: "Kosi", score: 69.2, rank: 32, x: 72, y: 30, status: "red" },
    { name: "Katihar", hindi: "कटिहार", div: "Purnia", score: 71.3, rank: 27, x: 90, y: 52, status: "yellow" },
    { name: "Bhojpur", hindi: "भोजपुर", div: "Patna", score: 78.5, rank: 11, x: 36, y: 56, status: "yellow" },
    { name: "Munger", hindi: "मुंगेर", div: "Munger", score: 77.0, rank: 13, x: 70, y: 58, status: "yellow" },
    { name: "Madhubani", hindi: "मधुबनी", div: "Darbhanga", score: 75.1, rank: 18, x: 62, y: 26, status: "yellow" },
  ];

  const current = hoveredDistrict || districts.find((d) => d.name === selectedDistrict) || districts[0];

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-3.5 shadow-2xs space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-3.5 bg-[#102B55] rounded-xs" />
          <h3 className="text-xs font-black text-slate-900 tracking-wide flex items-center gap-1.5">
            <Navigation className="w-3.5 h-3.5 text-[#102B55]" />
            <span>बिहार जिला मानचित्र</span> <span className="text-slate-400 font-normal">|</span>{" "}
            <span className="text-slate-500 font-medium text-[11px]">Bihar District Spatial Radar</span>
          </h3>
        </div>
        <div className="flex items-center gap-2 text-[10px]">
          <span className="flex items-center gap-1 text-slate-600">
            <span className="w-2 h-2 rounded-full bg-[#32944B]" />
            <span>≥80</span>
          </span>
          <span className="flex items-center gap-1 text-slate-600">
            <span className="w-2 h-2 rounded-full bg-[#E6A23C]" />
            <span>70-79</span>
          </span>
          <span className="flex items-center gap-1 text-slate-600">
            <span className="w-2 h-2 rounded-full bg-[#C83D3D]" />
            <span>&lt;70</span>
          </span>
        </div>
      </div>

      {/* SVG Canvas Map Area */}
      <div className="relative w-full h-56 bg-slate-900 rounded-lg border border-slate-800 overflow-hidden flex items-center justify-center">
        <svg
          viewBox="0 0 1000 600"
          className="w-full h-full select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Bihar State Outline Boundary Schematic */}
          <path
            d="M 120 180 Q 220 120, 360 160 Q 480 140, 620 150 Q 750 130, 880 180 Q 960 220, 940 320 Q 900 420, 840 480 Q 750 560, 620 540 Q 480 570, 320 540 Q 200 560, 140 480 Q 90 380, 100 280 Z"
            fill="#0F172A"
            stroke="#1E3A8A"
            strokeWidth="3"
            strokeDasharray="6 3"
          />

          {/* River Ganga flowing East through Bihar */}
          <path
            d="M 120 340 C 260 330, 420 350, 520 340 C 640 330, 780 370, 920 360"
            fill="none"
            stroke="#0284C7"
            strokeWidth="4"
            opacity="0.8"
          />
          <text x="320" y="325" fill="#38BDF8" fontSize="14" fontWeight="bold" opacity="0.6">
            गंगा नदी (Ganga River)
          </text>

          {/* District Interactive Nodes */}
          {districts.map((d) => {
            const isHovered = hoveredDistrict?.name === d.name;
            const isSelected = selectedDistrict === d.name;
            const fillColor =
              d.status === "green" ? "#32944B" : d.status === "yellow" ? "#E6A23C" : "#C83D3D";

            return (
              <g
                key={d.name}
                className="cursor-pointer transition-transform"
                onMouseEnter={() => setHoveredDistrict(d)}
                onMouseLeave={() => setHoveredDistrict(null)}
                onClick={() => setSelectedDistrict(d.name)}
              >
                {/* Glow ring when selected */}
                {(isHovered || isSelected) && (
                  <circle
                    cx={d.x * 10}
                    cy={d.y * 6}
                    r="20"
                    fill={fillColor}
                    opacity="0.3"
                    className="animate-pulse"
                  />
                )}
                <circle
                  cx={d.x * 10}
                  cy={d.y * 6}
                  r={isHovered || isSelected ? "12" : "8"}
                  fill={fillColor}
                  stroke="#FFFFFF"
                  strokeWidth={isHovered || isSelected ? "3" : "1.5"}
                />
                <text
                  x={d.x * 10}
                  y={d.y * 6 + 20}
                  fill="#E2E8F0"
                  fontSize="11"
                  fontWeight="bold"
                  textAnchor="middle"
                  className="pointer-events-none drop-shadow-sm"
                >
                  {d.hindi}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Telemetry Tooltip for Current District */}
        <div className="absolute bottom-2 left-2 right-2 bg-[#0B172E]/95 backdrop-blur-xs p-2 rounded border border-slate-700/80 flex items-center justify-between text-xs text-white">
          <div className="flex items-center gap-2">
            <span className="font-bold text-amber-400 text-[11px]">
              {current.hindi} ({current.name})
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {current.div} Division • Rank #{current.rank}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400">समग्र स्कोर:</span>
            <span className="font-mono font-bold text-white bg-[#102B55] px-1.5 py-0.2 rounded border border-slate-600 text-[11px]">
              {current.score} / 100
            </span>
            <Link
              href="/districts"
              className="text-[#E87924] hover:underline text-[10px] font-bold flex items-center gap-0.5"
            >
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
