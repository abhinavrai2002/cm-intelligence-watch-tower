"use client";

import React from "react";
import { AlertCircle, Flame, ShieldCheck, ArrowRight, BellRing } from "lucide-react";
import { PublicIssueItem } from "@/types/mediaIntelligence";

interface ExecutiveMediaSummaryProps {
  emergingIssues: PublicIssueItem[];
  onSelectIssue?: (issueId: string) => void;
  onNavigateTab?: (tabKey: string) => void;
}

export const ExecutiveMediaSummary: React.FC<ExecutiveMediaSummaryProps> = ({
  emergingIssues,
  onSelectIssue,
  onNavigateTab,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* 1. Emerging Surge Alert */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
              <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
              Emerging Issue Surge
            </span>
            <span className="text-[11px] font-bold text-amber-600 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded-full">
              {emergingIssues.length} Flagged
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Algorithmic detection flagged sudden article velocity and cross-district reporting:
          </p>
          <div className="space-y-2">
            {emergingIssues.slice(0, 2).map((iss) => (
              <div
                key={iss.issue_id}
                onClick={() => onSelectIssue && onSelectIssue(iss.issue_id)}
                className="cursor-pointer p-2 rounded-lg bg-card border border-border/80 hover:border-amber-400 transition-colors"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                  <span className="line-clamp-1">{iss.issue_title}</span>
                  <span className="text-[10px] text-amber-600 font-bold ml-1 shrink-0">
                    {iss.district_name}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                  {iss.emerging_reason || iss.issue_description}
                </p>
              </div>
            ))}
          </div>
        </div>
        <button
          onClick={() => onNavigateTab && onNavigateTab("emerging")}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline"
        >
          View all emerging issues <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2. Critical Healthcare Alert */}
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400 uppercase tracking-wider">
              <AlertCircle className="w-4 h-4 text-red-500" />
              Critical Attention Item
            </span>
            <span className="text-[11px] font-bold text-rose-600 bg-rose-100 dark:bg-rose-950/60 px-2 py-0.5 rounded-full">
              P1 Escalation
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-2">
            Immediate administrative action required to mitigate public hardship:
          </p>
          <div className="p-2.5 rounded-lg bg-card border border-rose-300 dark:border-rose-900/60">
            <h4 className="text-xs font-bold text-foreground">
              मुजफ्फरपुर सदर अस्पताल: आपातकालीन वार्ड आवश्यक दवा संकट
            </h4>
            <p className="text-[11px] text-muted-foreground mt-1">
              एंटी-रेबीज एवं ट्रॉमा दवाओं की कमी पर तीव्र आक्रोश। सिविल सर्जन ने रिपोर्ट तलब की; बीएमएसआईसीएल से आपूर्ति की खेप रवाना।
            </p>
            <div className="flex items-center gap-2 mt-2 text-[10px] text-rose-700 dark:text-rose-400 font-semibold">
              <span>Dept: Health</span>
              <span>•</span>
              <span>District: Muzaffarpur</span>
              <span>•</span>
              <span>CAS-PRIORITY: 88.0</span>
            </div>
          </div>
        </div>
        <button
          onClick={() => onNavigateTab && onNavigateTab("issues")}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-400 hover:underline"
        >
          Inspect issue detail <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3. Rebuttal & Fact-Check Debunk */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Fact-Check & Rebuttal Action
            </span>
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
              Debunked
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-2">
            Proactive counter-misinformation response by State Cyber & Media Cell:
          </p>
          <div className="p-2.5 rounded-lg bg-card border border-emerald-300 dark:border-emerald-900/60">
            <h4 className="text-xs font-bold text-foreground">
              राजगीर रोपवे ब्रेकडाउन वीडियो अफवाह का त्वरित खंडन
            </h4>
            <p className="text-[11px] text-muted-foreground mt-1">
              सोशल मीडिया पर प्रसारित पुराना मॉकड्रिल वीडियो को तकनीकी रूप से सत्यापित कर 45 मिनट के भीतर आधिकारिक प्रेस नोट जारी किया गया।
            </p>
            <div className="flex items-center gap-2 mt-2 text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
              <span>Status: Contradicted by Evidence</span>
              <span>•</span>
              <span>Action: Official Rebuttal</span>
            </div>
          </div>
        </div>
        <button
          onClick={() => onNavigateTab && onNavigateTab("verification")}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          View fact-check desk <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
