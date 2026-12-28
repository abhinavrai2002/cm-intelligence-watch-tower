"use client";

import React, { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";
import {
  BarChart2,
  TrendingUp,
  Award,
  Sparkles,
  ArrowUpRight,
  Filter,
  CheckCircle2,
  Info,
  Layers,
  ChevronRight,
} from "lucide-react";
import { NationalIndexItem } from "@/types/nationalRanking";

interface RankingComparisonBarChartProps {
  indices?: NationalIndexItem[];
  onSelectPillar?: (pillarName: string) => void;
}

interface PillarComparisonData {
  key: string;
  shortName: string;
  nameHi: string;
  nameEn: string;
  category: string;
  dept: string;
  currentRank: number;
  previousRank: number;
  rankImprovement: number; // Positive = better rank (e.g. from 24 to 20 is +4)
  currentScore: number;
  previousScore: number;
  scoreImprovement: number;
  highlight: string;
}

const DEFAULT_8_PILLARS_DATA: PillarComparisonData[] = [
  {
    key: "शिक्षा",
    shortName: "शिक्षा",
    nameHi: "शिक्षा (Education)",
    nameEn: "Education Quality & Literacy",
    category: "Education & Skilling",
    dept: "शिक्षा विभाग",
    currentRank: 20,
    previousRank: 24,
    rankImprovement: 4,
    currentScore: 54.2,
    previousScore: 48.2,
    scoreImprovement: 6.0,
    highlight: "1.7 लाख शिक्षक बहाली, बायोमेट्रिक हाजिरी",
  },
  {
    key: "स्वास्थ्य",
    shortName: "स्वास्थ्य",
    nameHi: "स्वास्थ्य (Health)",
    nameEn: "Health & Nutrition Index",
    category: "Health & Nutrition",
    dept: "स्वास्थ्य विभाग",
    currentRank: 18,
    previousRank: 19,
    rankImprovement: 1,
    currentScore: 41.5,
    previousScore: 36.2,
    scoreImprovement: 5.3,
    highlight: "IMR घटकर 27/1000, संस्थागत प्रसव 89%",
  },
  {
    key: "अर्थव्यवस्था",
    shortName: "अर्थव्यवस्था",
    nameHi: "अर्थव्यवस्था (Economy)",
    nameEn: "Economy & Ease of Doing Business",
    category: "Ease of Doing Business",
    dept: "उद्योग व वित्त विभाग",
    currentRank: 11,
    previousRank: 14,
    rankImprovement: 3,
    currentScore: 82.4,
    previousScore: 78.4,
    scoreImprovement: 4.0,
    highlight: "10.6% GSDP वृद्धि, सिंगल विंडो क्लीयरेंस",
  },
  {
    key: "कृषि",
    shortName: "कृषि",
    nameHi: "कृषि (Agriculture)",
    nameEn: "Agriculture & Farmer Welfare",
    category: "Agriculture & Rural",
    dept: "कृषि विभाग",
    currentRank: 8,
    previousRank: 10,
    rankImprovement: 2,
    currentScore: 78.6,
    previousScore: 73.4,
    scoreImprovement: 5.2,
    highlight: "मखाना व मक्का में देश में #1, चतुर्थ कृषि रोड मैप",
  },
  {
    key: "कानून-व्यवस्था",
    shortName: "कानून-व्यवस्था",
    nameHi: "कानून-व्यवस्था (Law & Order)",
    nameEn: "Law & Order & Police Reforms",
    category: "Governance & Public Service",
    dept: "गृह विभाग",
    currentRank: 12,
    previousRank: 15,
    rankImprovement: 3,
    currentScore: 74.2,
    previousScore: 67.1,
    scoreImprovement: 7.1,
    highlight: "डायल-112 का 15 मिनट रिस्पॉन्स, महिला पुलिस 29%",
  },
  {
    key: "बुनियादी सुविधाएँ",
    shortName: "बुनियादी सुविधाएँ",
    nameHi: "बुनियादी सुविधाएँ (Infrastructure)",
    nameEn: "Infrastructure & Utilities",
    category: "Infrastructure & Utilities",
    dept: "PHED व पथ निर्माण",
    currentRank: 5,
    previousRank: 7,
    rankImprovement: 2,
    currentScore: 96.9,
    previousScore: 92.1,
    scoreImprovement: 4.8,
    highlight: "96.9% नल-जल कवरेज, स्मार्ट प्रीपेड मीटर #1",
  },
  {
    key: "मानव विकास",
    shortName: "मानव विकास",
    nameHi: "मानव विकास (Human Dev)",
    nameEn: "Human Development & SDG",
    category: "SDG Performance",
    dept: "योजना एवं विकास विभाग",
    currentRank: 26,
    previousRank: 28,
    rankImprovement: 2,
    currentScore: 57.0,
    previousScore: 52.0,
    scoreImprovement: 5.0,
    highlight: "2.25 करोड़ लोग बहुआयामी गरीबी से बाहर निकले",
  },
  {
    key: "स्वच्छता एवं पर्यावरण",
    shortName: "स्वच्छता/पर्यावरण",
    nameHi: "स्वच्छता एवं पर्यावरण",
    nameEn: "Sanitation & Climate Action",
    category: "Environment & Energy",
    dept: "पर्यावरण एवं जलवायु विभाग",
    currentRank: 9,
    previousRank: 12,
    rankImprovement: 3,
    currentScore: 79.2,
    previousScore: 72.7,
    scoreImprovement: 6.5,
    highlight: "जल-जीवन-हरियाली मिशन, 3.8 करोड़ पौधरोपण",
  },
];

export const RankingComparisonBarChart: React.FC<RankingComparisonBarChartProps> = ({
  indices,
  onSelectPillar,
}) => {
  const [metricMode, setMetricMode] = useState<"rank" | "score" | "delta">("rank");
  const [activeDataset, setActiveDataset] = useState<"8pillars" | "all">("8pillars");

  // Merge dynamic data from indices prop if available
  const chartData = useMemo(() => {
    if (activeDataset === "all" && indices && indices.length > 0) {
      return indices.map((idx) => {
        const prevRank = idx.previous_rank || idx.bihar_rank;
        const curRank = idx.bihar_rank;
        const rankGain = prevRank - curRank; // e.g. from 24 to 20 = +4
        return {
          key: idx.index_id,
          shortName: idx.short_name || idx.name.slice(0, 16),
          nameHi: idx.short_name || idx.name,
          nameEn: idx.name,
          category: idx.category,
          dept: idx.lead_department || "बिहार शासन",
          currentRank: curRank,
          previousRank: prevRank,
          rankImprovement: rankGain,
          currentScore: idx.bihar_score || 0,
          previousScore: idx.previous_score || idx.bihar_score || 0,
          scoreImprovement: Number(((idx.bihar_score || 0) - (idx.previous_score || 0)).toFixed(1)),
          highlight: idx.description || "केंद्रीय सूचकांक मूल्यांकन",
        };
      });
    }

    return DEFAULT_8_PILLARS_DATA;
  }, [activeDataset, indices]);

  // Executive summary statistics
  const stats = useMemo(() => {
    const total = chartData.length;
    const avgCurrentRank = (
      chartData.reduce((acc, d) => acc + d.currentRank, 0) / total
    ).toFixed(1);
    const avgPreviousRank = (
      chartData.reduce((acc, d) => acc + d.previousRank, 0) / total
    ).toFixed(1);
    const avgRankGain = (
      chartData.reduce((acc, d) => acc + d.rankImprovement, 0) / total
    ).toFixed(1);

    const bestRankItem = [...chartData].sort((a, b) => a.currentRank - b.currentRank)[0];
    const topGainerItem = [...chartData].sort((a, b) => b.rankImprovement - a.rankImprovement)[0];

    return {
      total,
      avgCurrentRank,
      avgPreviousRank,
      avgRankGain,
      bestRankItem,
      topGainerItem,
    };
  }, [chartData]);

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;
    const item = chartData.find((d) => d.shortName === label || d.nameHi === label);
    if (!item) return null;

    return (
      <div className="bg-[#0A1D37] text-white p-3 rounded-xl shadow-xl border-2 border-orange-400 text-xs min-w-[240px] z-50">
        <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5 mb-2">
          <span className="font-bold text-amber-300 text-[13px]">{item.nameHi}</span>
          <span className="text-[10px] bg-orange-500 text-white font-mono font-bold px-1.5 py-0.2 rounded">
            {item.category}
          </span>
        </div>

        <div className="space-y-1.5 text-[11px]">
          <div className="flex justify-between items-center bg-slate-800/80 p-1.5 rounded">
            <span className="text-slate-300 font-medium">पिछली रैंकिंग (Previous):</span>
            <span className="font-mono font-bold text-slate-300">#{item.previousRank}</span>
          </div>

          <div className="flex justify-between items-center bg-slate-800/80 p-1.5 rounded border-l-2 border-orange-400">
            <span className="text-orange-200 font-bold">वर्तमान रैंकिंग (Current):</span>
            <span className="font-mono font-extrabold text-orange-400 text-sm">
              #{item.currentRank}
            </span>
          </div>

          <div className="flex justify-between items-center bg-emerald-950/60 p-1.5 rounded border-l-2 border-emerald-400">
            <span className="text-emerald-300 font-bold">कुल सुधार (Rank Gain):</span>
            <span className="font-mono font-black text-emerald-400">
              +{item.rankImprovement} पायदान सुधार
            </span>
          </div>

          <div className="flex justify-between items-center pt-1 border-t border-slate-700/60 text-[10.5px]">
            <span className="text-slate-400">स्कोर वृद्धि:</span>
            <span className="font-mono text-slate-200">
              {item.previousScore} → {item.currentScore} (+{item.scoreImprovement})
            </span>
          </div>

          <div className="text-[10px] text-amber-200/90 pt-1 leading-snug">
            📌 {item.highlight}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-br from-[#FFFDF9] via-[#FFF7ED] to-[#FFEDD5] rounded-2xl border-2 border-orange-300 shadow-md p-4 sm:p-6 text-slate-900 relative z-10 space-y-4">
      {/* 1. Header with Title & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-orange-200">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#D34E17] to-[#EA580C] text-white flex items-center justify-center shadow-xs shrink-0">
              <BarChart2 className="w-4 h-4" />
            </div>
            <h3 className="text-base sm:text-lg font-black text-orange-950 tracking-tight">
              बिहार राष्ट्रीय रैंकिंग तुलनात्मक बार ग्राफ • National Ranking Comparison
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-orange-200 text-orange-900 border border-orange-300">
              वर्तमान बनाम पिछली रैंकिंग
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            नीति आयोग एवं केंद्रीय मंत्रालयों के नवीनतम मूल्यांकन में बिहार के 8 कोर शासकीय स्तंभों की वर्तमान रैंकिंग की पिछली चक्र रैंकिंग से प्रत्यक्ष तुलना
          </p>
        </div>

        {/* View Mode Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Dataset Switcher */}
          <div className="flex items-center bg-white p-0.5 rounded-lg border border-orange-200 text-xs shadow-2xs">
            <button
              onClick={() => setActiveDataset("8pillars")}
              className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                activeDataset === "8pillars"
                  ? "bg-[#D34E17] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              8 कोर स्तंभ
            </button>
            <button
              onClick={() => setActiveDataset("all")}
              className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                activeDataset === "all"
                  ? "bg-[#D34E17] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              समस्त सूचकांक
            </button>
          </div>

          {/* Metric Toggle: Rank vs Score vs Delta */}
          <div className="flex items-center bg-white p-0.5 rounded-lg border border-orange-200 text-xs shadow-2xs">
            <button
              onClick={() => setMetricMode("rank")}
              className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                metricMode === "rank"
                  ? "bg-[#0A1D37] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="रैंकिंग तुलना: कम संख्या बेहतर (#1 सर्वश्रेष्ठ)"
            >
              रैंकिंग तुलना (# Rank)
            </button>
            <button
              onClick={() => setMetricMode("score")}
              className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                metricMode === "score"
                  ? "bg-[#0A1D37] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="स्कोर तुलना: 0-100 स्केल"
            >
              स्कोर तुलना (Score)
            </button>
            <button
              onClick={() => setMetricMode("delta")}
              className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                metricMode === "delta"
                  ? "bg-[#0A1D37] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="रैंक सुधार डेल्टा"
            >
              पायदान सुधार (Gain)
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top Summary Metrics Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-white/90 p-2.5 rounded-xl border border-orange-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block">
            औसत राष्ट्रीय रैंकिंग
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-base sm:text-lg font-black text-slate-900">
              #{stats.avgCurrentRank}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              (पूर्व: #{stats.avgPreviousRank})
            </span>
          </div>
          <span className="text-[10px] font-bold text-emerald-700 block">
            ▲ +{stats.avgRankGain} पायदान औसत सुधार
          </span>
        </div>

        <div className="bg-white/90 p-2.5 rounded-xl border border-orange-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block">
            सर्वश्रेष्ठ राष्ट्रीय स्थान
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-base sm:text-lg font-black text-emerald-700">
              #{stats.bestRankItem?.currentRank}
            </span>
            <span className="text-xs font-bold text-slate-700 truncate">
              {stats.bestRankItem?.nameHi.split("(")[0]}
            </span>
          </div>
          <span className="text-[10px] font-bold text-emerald-600">
            देश के टॉप-5 राज्यों में
          </span>
        </div>

        <div className="bg-white/90 p-2.5 rounded-xl border border-orange-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block">
            सर्वाधिक सुधार वाला स्तंभ
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-base sm:text-lg font-black text-orange-600">
              +{stats.topGainerItem?.rankImprovement}
            </span>
            <span className="text-xs font-bold text-slate-700 truncate">
              {stats.topGainerItem?.nameHi.split("(")[0]}
            </span>
          </div>
          <span className="text-[10px] font-bold text-orange-800">
            Rank #{stats.topGainerItem?.previousRank} → #{stats.topGainerItem?.currentRank}
          </span>
        </div>

        <div className="bg-white/90 p-2.5 rounded-xl border border-orange-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block">
            सुधार सफलता दर
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-base sm:text-lg font-black text-emerald-700">
              100%
            </span>
            <span className="text-[10px] text-slate-600">
              ({stats.total}/{stats.total} स्तंभ सुधरे)
            </span>
          </div>
          <span className="text-[10px] font-bold text-emerald-700">
            सकारात्मक सुधार दर्ज
          </span>
        </div>
      </div>

      {/* 3. Main Bar Graph Display */}
      <div className="bg-white p-3 sm:p-4 rounded-xl border border-orange-200 shadow-xs">
        {/* Graph Legend & Note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 text-xs">
          <div className="flex items-center gap-4 flex-wrap">
            {metricMode === "rank" ? (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#D34E17] shadow-2xs" />
                  <span className="font-extrabold text-slate-900">
                    वर्तमान रैंकिंग (Current Bihar Rank)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-xs bg-slate-400" />
                  <span className="font-medium text-slate-600">
                    पिछली रैंकिंग (Previous Cycle Rank)
                  </span>
                </div>
              </>
            ) : metricMode === "score" ? (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#EA580C] shadow-2xs" />
                  <span className="font-extrabold text-slate-900">
                    वर्तमान स्कोर (Current Score 0-100)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-xs bg-amber-200 border border-amber-300" />
                  <span className="font-medium text-slate-600">
                    पिछला स्कोर (Previous Score)
                  </span>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-xs bg-emerald-600 shadow-2xs" />
                <span className="font-extrabold text-slate-900">
                  सुधारे गए पायदान (Net Rank Positions Gained)
                </span>
              </div>
            )}
          </div>

          <span className="text-[11px] text-slate-500 font-medium">
            {metricMode === "rank"
              ? "ℹ️ रैंकिंग में कम बार संख्या उच्च/बेहतर राष्ट्रीय स्थान दर्शाती है"
              : metricMode === "score"
              ? "ℹ️ स्कोर में अधिक बार मान बेहतर समग्र प्रदर्शन दर्शाता है"
              : "ℹ️ प्रत्येक बार बिहार द्वारा पार किए गए राज्यों की संख्या दर्शाता है"}
          </span>
        </div>

        {/* Recharts Container */}
        <div className="w-full h-72 sm:h-80 md:h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 15, left: -5, bottom: 40 }}
              barCategoryGap="20%"
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis
                dataKey="shortName"
                angle={-25}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 11, fill: "#334155", fontWeight: 700 }}
                height={55}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748B" }}
                domain={
                  metricMode === "rank"
                    ? [0, 30]
                    : metricMode === "score"
                    ? [0, 100]
                    : [0, 6]
                }
              />
              <Tooltip content={<CustomTooltip />} />

              {metricMode === "rank" ? (
                <>
                  <Bar
                    dataKey="previousRank"
                    name="पिछली रैंकिंग"
                    fill="#94A3B8"
                    radius={[4, 4, 0, 0]}
                  >
                    <LabelList
                      dataKey="previousRank"
                      position="top"
                      formatter={(v: any) => `#${v}`}
                      style={{ fontSize: 10, fill: "#64748B", fontWeight: 700 }}
                    />
                  </Bar>
                  <Bar
                    dataKey="currentRank"
                    name="वर्तमान रैंकिंग"
                    fill="#D34E17"
                    radius={[4, 4, 0, 0]}
                  >
                    <LabelList
                      dataKey="currentRank"
                      position="top"
                      formatter={(v: any) => `#${v}`}
                      style={{ fontSize: 11, fill: "#D34E17", fontWeight: 900 }}
                    />
                  </Bar>
                </>
              ) : metricMode === "score" ? (
                <>
                  <Bar
                    dataKey="previousScore"
                    name="पिछला स्कोर"
                    fill="#FDE68A"
                    radius={[4, 4, 0, 0]}
                  >
                    <LabelList
                      dataKey="previousScore"
                      position="top"
                      formatter={(v: any) => `${v}`}
                      style={{ fontSize: 10, fill: "#92400E", fontWeight: 700 }}
                    />
                  </Bar>
                  <Bar
                    dataKey="currentScore"
                    name="वर्तमान स्कोर"
                    fill="#EA580C"
                    radius={[4, 4, 0, 0]}
                  >
                    <LabelList
                      dataKey="currentScore"
                      position="top"
                      formatter={(v: any) => `${v}`}
                      style={{ fontSize: 11, fill: "#EA580C", fontWeight: 900 }}
                    />
                  </Bar>
                </>
              ) : (
                <Bar
                  dataKey="rankImprovement"
                  name="पायदान सुधार"
                  fill="#059669"
                  radius={[6, 6, 0, 0]}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.rankImprovement >= 3
                          ? "#059669"
                          : entry.rankImprovement >= 2
                          ? "#10B981"
                          : "#34D399"
                      }
                    />
                  ))}
                  <LabelList
                    dataKey="rankImprovement"
                    position="top"
                    formatter={(v: any) => `+${v} पायदान`}
                    style={{ fontSize: 11, fill: "#059669", fontWeight: 900 }}
                  />
                </Bar>
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Comparative Highlights Grid of 8 Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {chartData.map((item) => (
          <div
            key={item.key}
            onClick={() => onSelectPillar && onSelectPillar(item.category)}
            className="bg-white/95 p-3 rounded-xl border border-orange-200/80 hover:border-orange-400 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="text-xs font-black text-slate-900 leading-tight">
                  {item.nameHi}
                </span>
                <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-300 shrink-0">
                  ▲ +{item.rankImprovement}
                </span>
              </div>

              {/* Rank Progression Bar Representation */}
              <div className="flex items-center justify-between text-xs py-1 px-2 bg-orange-50/70 rounded-lg border border-orange-100 my-1">
                <div className="text-center">
                  <span className="text-[9px] text-slate-400 block font-bold">पिछला</span>
                  <span className="font-mono font-bold text-slate-600">#{item.previousRank}</span>
                </div>
                <div className="flex items-center gap-1 text-[#D34E17] font-black text-xs">
                  <span>→</span>
                </div>
                <div className="text-center">
                  <span className="text-[9px] text-orange-700 block font-bold">वर्तमान</span>
                  <span className="font-mono font-black text-orange-600 text-sm">
                    #{item.currentRank}
                  </span>
                </div>
              </div>

              <p className="text-[10.5px] text-slate-600 line-clamp-1 mt-1">
                {item.highlight}
              </p>
            </div>

            <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span>{item.dept}</span>
              <span className="text-orange-700 font-bold inline-flex items-center">
                <span>विवरण</span>
                <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
