"use client";

import React, { useState } from "react";
import {
  Radio,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Globe,
  ExternalLink,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import { MediaSourceItem, MediaSourceCreateRequest } from "@/types/mediaIntelligence";

interface MediaSourceManagementPanelProps {
  sources: MediaSourceItem[];
  onAddSourceSubmit: (data: MediaSourceCreateRequest) => Promise<void>;
  onProbeSource: (sourceId: string) => Promise<void>;
}

export const MediaSourceManagementPanel: React.FC<MediaSourceManagementPanelProps> = ({
  sources,
  onAddSourceSubmit,
  onProbeSource,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [sourceName, setSourceName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceType, setSourceType] = useState("Digital News");
  const [language, setLanguage] = useState("Hindi");
  const [probingId, setProbingId] = useState<string | null>(null);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceName) return;
    await onAddSourceSubmit({
      source_name: sourceName,
      source_url: sourceUrl || undefined,
      source_type: sourceType,
      language,
      coverage_region: "Bihar Statewide",
      collection_method: "RSS",
    });
    setShowAddModal(false);
    setSourceName("");
    setSourceUrl("");
  };

  const handleProbe = async (id: string) => {
    setProbingId(id);
    try {
      await onProbeSource(id);
    } finally {
      setProbingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Toolbar */}
      <div className="rounded-xl border border-border bg-card p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <Radio className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              Configured Media Ingestion & Source Directory
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Monitors official APIs, permitted RSS feeds, and DPRO daily newspaper clippings. Strictly observes legal, technical, and privacy boundaries.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Monitored Source
        </button>
      </div>

      {/* 2. Sources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {sources.map((src) => (
          <div
            key={src.source_id}
            className="rounded-xl border border-border bg-card p-4 flex flex-col justify-between hover:border-border/80 transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[10px] font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                  {src.source_id}
                </span>
                <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-900">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  {src.collection_status}
                </span>
              </div>

              <h4 className="text-xs font-bold text-foreground mb-0.5">
                {src.source_name}
              </h4>
              <p className="text-[11px] text-muted-foreground mb-3">
                {src.source_type} • {src.language} • {src.collection_method}
              </p>

              <div className="p-2.5 rounded-lg bg-muted/30 text-xs mb-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Coverage:</span>
                  <span className="font-medium text-foreground text-[11px]">
                    {src.coverage_region}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Articles Ingested:</span>
                  <span className="font-bold text-foreground text-[11px]">
                    {src.articles_collected_count.toLocaleString()}
                  </span>
                </div>
              </div>

              {src.notes && (
                <p className="text-[11px] text-muted-foreground/80 line-clamp-2 italic mb-2">
                  &ldquo;{src.notes}&rdquo;
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-border/50 text-[11px] text-muted-foreground mt-2">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {src.last_successful_collection
                  ? src.last_successful_collection.substring(0, 10)
                  : "Active"}
              </span>
              <button
                onClick={() => handleProbe(src.source_id)}
                disabled={probingId === src.source_id}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3 h-3 ${
                    probingId === src.source_id ? "animate-spin" : ""
                  }`}
                />
                Test Probe
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Source Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="text-base font-bold text-foreground mb-1">
              Add Monitored Media Source
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              Configure a permitted RSS feed, public wire endpoint, or official government portal.
            </p>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Source Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DD News Bihar"
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                />
              </div>
              <div>
                <label className="block font-semibold text-foreground mb-1">
                  Feed / Portal URL
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Source Type
                  </label>
                  <select
                    value={sourceType}
                    onChange={(e) => setSourceType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                  >
                    <option value="Newspaper">Newspaper</option>
                    <option value="Digital News">Digital News</option>
                    <option value="News Agency">News Agency</option>
                    <option value="TV News">TV News</option>
                    <option value="Government Media">Government Media</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Language
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                  >
                    <option value="Hindi">Hindi</option>
                    <option value="English">English</option>
                    <option value="Urdu">Urdu</option>
                    <option value="Bhojpuri">Bhojpuri</option>
                    <option value="Maithili">Maithili</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90"
                >
                  Save Source
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
