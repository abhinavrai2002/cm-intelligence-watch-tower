"use client";

import React from "react";
import { MessageSquareQuote, ShieldAlert, TrendingUp } from "lucide-react";
import { NarrativeThemeItem } from "@/types/mediaIntelligence";

interface NarrativeSentimentPanelProps {
  narratives: NarrativeThemeItem[];
  sentimentData?: any;
}

export const NarrativeSentimentPanel: React.FC<NarrativeSentimentPanelProps> = ({
  narratives,
  sentimentData,
}) => {
  const sentDist = sentimentData?.sentiment_percentages || {
    Positive: 20.0,
    Neutral: 20.0,
    Negative: 60.0,
  };

  return (
    <div className="space-y-4">
      {/* 1. Methodology Guardrails Header */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-1">
          <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <MessageSquareQuote className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">
            Public Narrative & Transparent Sentiment Intelligence
          </h3>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Aggregates recurring journalistic themes across print and digital media. Sentiment is categorized through transparent editorial and keyword tagging rules.
        </p>

        {/* Methodological Disclaimer */}
        <div className="mt-3 p-3 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-400">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Governance Methodology Principle:</strong> Media sentiment tracks published news coverage and journalistic framing. It is not an unmediated public opinion poll, nor is it used to profile individual citizens or evaluate electoral behavior.
          </div>
        </div>
      </div>

      {/* 2. Overall Sentiment Distribution Bar */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Statewide Media Sentiment Distribution
        </h4>
        <div className="flex h-4 w-full rounded-full overflow-hidden bg-muted">
          <div
            className="bg-emerald-500 transition-all"
            style={{ width: `${sentDist.Positive}%` }}
            title={`Positive: ${sentDist.Positive}%`}
          />
          <div
            className="bg-slate-400 transition-all"
            style={{ width: `${sentDist.Neutral}%` }}
            title={`Neutral: ${sentDist.Neutral}%`}
          />
          <div
            className="bg-rose-500 transition-all"
            style={{ width: `${sentDist.Negative}%` }}
            title={`Negative: ${sentDist.Negative}%`}
          />
        </div>
        <div className="flex items-center justify-between text-xs mt-2 text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Positive ({sentDist.Positive}%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
            Neutral ({sentDist.Neutral}%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            Negative / Grievance Focus ({sentDist.Negative}%)
          </span>
        </div>
      </div>

      {/* 3. Narrative Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {narratives.map((n) => (
          <div
            key={n.narrative_id}
            className="rounded-xl border border-border bg-card p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                {n.narrative_id}
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-muted text-foreground">
                {n.category}
              </span>
            </div>

            <h4 className="text-sm font-bold text-foreground">
              {n.theme_title}
            </h4>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>Articles: <strong>{n.articles_count}</strong></span>
              <span>•</span>
              <span>Districts: <strong>{n.districts_count}</strong></span>
              <span>•</span>
              <span className="flex items-center gap-1 text-primary">
                <TrendingUp className="w-3 h-3" />
                {n.trend}
              </span>
            </div>

            {/* Sentiment mini-bar */}
            <div>
              <div className="text-[10px] text-muted-foreground mb-1">
                Sentiment Balance:
              </div>
              <div className="flex h-2 rounded-full overflow-hidden bg-muted">
                <div
                  className="bg-emerald-500"
                  style={{
                    width: `${
                      (n.sentiment_breakdown.Positive /
                        (n.sentiment_breakdown.Positive +
                          n.sentiment_breakdown.Neutral +
                          n.sentiment_breakdown.Negative)) *
                      100
                    }%`,
                  }}
                />
                <div
                  className="bg-slate-400"
                  style={{
                    width: `${
                      (n.sentiment_breakdown.Neutral /
                        (n.sentiment_breakdown.Positive +
                          n.sentiment_breakdown.Neutral +
                          n.sentiment_breakdown.Negative)) *
                      100
                    }%`,
                  }}
                />
                <div
                  className="bg-rose-500"
                  style={{
                    width: `${
                      (n.sentiment_breakdown.Negative /
                        (n.sentiment_breakdown.Positive +
                          n.sentiment_breakdown.Neutral +
                          n.sentiment_breakdown.Negative)) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Sample Headlines */}
            <div>
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                Representative Headlines
              </div>
              <ul className="space-y-1 text-xs text-foreground/90">
                {n.sample_headlines.map((hl, i) => (
                  <li key={i} className="line-clamp-1 italic text-muted-foreground">
                    &bull; &ldquo;{hl}&rdquo;
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
