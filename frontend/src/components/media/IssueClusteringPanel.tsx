"use client";

import React, { useState } from "react";
import {
  Layers,
  Link as LinkIcon,
  Merge,
  Split,
  Calendar,
  MapPin,
  Newspaper,
  CheckCircle2,
  AlertCircle,
  Tag,
} from "lucide-react";
import { IssueClusterItem } from "@/types/mediaIntelligence";

interface IssueClusteringPanelProps {
  clusters: IssueClusterItem[];
  onAssociateArticle?: (clusterId: string) => void;
  onMergeClusters?: (sourceId: string, targetId: string) => void;
}

export const IssueClusteringPanel: React.FC<IssueClusteringPanelProps> = ({
  clusters,
  onAssociateArticle,
  onMergeClusters,
}) => {
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {/* Overview Banner */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-1">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Layers className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">
            Rule-Based Issue Clustering & Duplicate Detection
          </h3>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Aggregates journalistic reporting across multiple print editions, digital portals, and TV bulletins into common actionable clusters using keyword matching, geographic coincidence, and publication windows.
        </p>
      </div>

      {/* Cluster Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {clusters.map((cl) => (
          <div
            key={cl.cluster_id}
            onClick={() => setSelectedCluster(cl.cluster_id)}
            className={`rounded-xl border p-4 bg-card cursor-pointer transition-all ${
              selectedCluster === cl.cluster_id
                ? "ring-2 ring-primary border-primary"
                : "border-border hover:border-border/80"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-mono text-[10px] font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                {cl.cluster_id}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-foreground">
                {cl.status}
              </span>
            </div>

            <h4 className="text-xs font-bold text-foreground line-clamp-1 mb-1">
              {cl.cluster_title}
            </h4>

            <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-3">
              <span className="flex items-center gap-1 font-medium text-foreground">
                <MapPin className="w-3 h-3 text-muted-foreground" />
                {cl.district_name}
              </span>
              <span>•</span>
              <span>{cl.category}</span>
            </div>

            {/* Telemetry numbers */}
            <div className="grid grid-cols-2 gap-2 p-2 rounded-lg bg-muted/30 text-xs mb-3">
              <div>
                <span className="text-[10px] text-muted-foreground block">
                  Related Articles
                </span>
                <span className="font-bold text-foreground text-sm">
                  {cl.article_count}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground block">
                  Unique Sources
                </span>
                <span className="font-bold text-foreground text-sm">
                  {cl.sources_count}
                </span>
              </div>
            </div>

            {/* Similarity Keywords */}
            {cl.similarity_keywords && (
              <div className="text-[10px] text-muted-foreground mb-3 flex items-start gap-1">
                <Tag className="w-3 h-3 shrink-0 mt-0.5 text-primary" />
                <span className="line-clamp-1">{cl.similarity_keywords}</span>
              </div>
            )}

            {/* Card Footer Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[11px]">
              <span className="text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Latest: {cl.latest_article_date}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAssociateArticle && onAssociateArticle(cl.cluster_id);
                }}
                className="text-xs text-primary font-semibold hover:underline inline-flex items-center gap-1"
              >
                <LinkIcon className="w-3 h-3" />
                Link
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
