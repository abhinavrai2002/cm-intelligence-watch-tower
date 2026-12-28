"use client";

import React, { useState } from "react";
import Image from "next/image";

interface BiharPoliceLogoProps {
  className?: string;
  size?: number; // size in px (default 40)
  showText?: boolean;
}

export const BiharPoliceLogo: React.FC<BiharPoliceLogoProps> = ({
  className = "",
  size = 40,
  showText = false,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <div
        className="relative flex items-center justify-center shrink-0 drop-shadow-md"
        style={{ width: size, height: size }}
      >
        {!imgError ? (
          <Image
            src="/images/bihar_police_logo.png"
            alt="Bihar Police Official Logo"
            width={size}
            height={size}
            className="w-full h-full object-contain filter drop-shadow-sm"
            onError={() => setImgError(true)}
            priority
          />
        ) : (
          /* High-Fidelity Official Bihar Police Vector Crest SVG */
          <svg
            viewBox="0 0 100 115"
            className="w-full h-full object-contain filter drop-shadow-md"
          >
            <defs>
              <linearGradient id="bpShieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0B1F3D" />
                <stop offset="50%" stopColor="#0D2C59" />
                <stop offset="100%" stopColor="#081528" />
              </linearGradient>
              <linearGradient id="bpGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="40%" stopColor="#EAB308" />
                <stop offset="100%" stopColor="#CA8A04" />
              </linearGradient>
              <linearGradient id="bpRedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#991B1B" />
              </linearGradient>
            </defs>

            {/* Outer Shield Border */}
            <path
              d="M 50 3 Q 85 3 92 20 Q 95 65 50 110 Q 5 65 8 20 Q 15 3 50 3 Z"
              fill="url(#bpShieldGrad)"
              stroke="url(#bpGoldGrad)"
              strokeWidth="3.5"
            />

            {/* Inner Shield Gold Trim */}
            <path
              d="M 50 8 Q 80 8 86 23 Q 89 62 50 103 Q 11 62 14 23 Q 20 8 50 8 Z"
              fill="none"
              stroke="url(#bpGoldGrad)"
              strokeWidth="1.2"
              strokeDasharray="2 1"
            />

            {/* Ashoka Lion Capital Emblem Top Silhouette */}
            <g transform="translate(36, 12) scale(0.28)">
              {/* Lion Center */}
              <circle cx="50" cy="30" r="14" fill="#FDE047" />
              <path d="M 40 44 L 60 44 L 56 60 L 44 60 Z" fill="#FDE047" />
              {/* Ashoka Chakra */}
              <circle cx="50" cy="72" r="9" fill="none" stroke="#FDE047" strokeWidth="2.5" />
              <circle cx="50" cy="72" r="2.5" fill="#FDE047" />
            </g>

            {/* Bodhi Tree Bihar Emblem Center */}
            <g transform="translate(28, 38) scale(0.44)">
              {/* Trunk */}
              <path d="M 47 45 L 53 45 L 51 68 L 49 68 Z" fill="#EAB308" />
              {/* Foliage Layers */}
              <path
                d="M 50 12 C 40 20 30 30 34 45 C 40 47 60 47 66 45 C 70 30 60 20 50 12 Z"
                fill="#15803D"
                stroke="#EAB308"
                strokeWidth="2"
              />
              {/* Swastika Left */}
              <g transform="translate(18, 50) scale(0.6)" stroke="#EAB308" strokeWidth="2.5" fill="none">
                <path d="M 10 2 L 10 18 M 2 10 L 18 10 M 10 2 L 18 2 M 18 10 L 18 18 M 10 18 L 2 18 M 2 10 L 2 2" />
              </g>
              {/* Swastika Right */}
              <g transform="translate(68, 50) scale(0.6)" stroke="#EAB308" strokeWidth="2.5" fill="none">
                <path d="M 10 2 L 10 18 M 2 10 L 18 10 M 10 2 L 18 2 M 18 10 L 18 18 M 10 18 L 2 18 M 2 10 L 2 2" />
              </g>
            </g>

            {/* Bottom Ribbon Banner with "बिहार पुलिस" */}
            <g>
              {/* Ribbon Background */}
              <path
                d="M 18 80 Q 50 75 82 80 L 85 92 Q 50 86 15 92 Z"
                fill="url(#bpRedGrad)"
                stroke="url(#bpGoldGrad)"
                strokeWidth="1.5"
              />
              {/* Text: बिहार पुलिस */}
              <text
                x="50"
                y="88.5"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="7.5"
                fontWeight="900"
                fontFamily="system-ui, sans-serif"
                letterSpacing="0.2"
              >
                बिहार पुलिस
              </text>
            </g>

            {/* English Subtitle: BIHAR POLICE */}
            <text
              x="50"
              y="100"
              textAnchor="middle"
              fill="#FDE047"
              fontSize="5.2"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
              letterSpacing="0.6"
            >
              BIHAR POLICE
            </text>
          </svg>
        )}
      </div>

      {showText && (
        <div className="leading-tight">
          <span className="text-xs font-black text-slate-900 block tracking-wide">
            बिहार पुलिस
          </span>
          <span className="text-[9.5px] font-bold text-orange-600 block tracking-wider uppercase">
            BIHAR POLICE • LAW & ORDER
          </span>
        </div>
      )}
    </div>
  );
};
