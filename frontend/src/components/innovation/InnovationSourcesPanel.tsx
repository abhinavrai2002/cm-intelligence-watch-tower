"use client";

import React, { useState } from "react";
import {
  Globe,
  ExternalLink,
  ShieldCheck,
  Plus,
  Filter,
  Search,
  BookOpen,
  Calendar,
  Building,
} from "lucide-react";
import {
  InnovationSourceItem,
  InnovationSourceCreateRequest,
} from "@/types/otherStatesIntelligence";

interface InnovationSourcesPanelProps {
  sources: InnovationSourceItem[];
  onCreateSource: (data: InnovationSourceCreateRequest) => Promise<boolean>;
  isLoading?: boolean;
}

export function InnovationSourcesPanel({
  sources,
  onCreateSource,
  isLoading,
}: InnovationSourcesPanelProps) {
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState<InnovationSourceCreateRequest>({
    source_title: "",
    publisher: "NITI Aayog",
    state_code: "IN",
    source_type: "NITI_AAYOG",
    source_url: "https://niti.gov.in",
    publication_date: new Date().toISOString().split("T")[0],
    verification_status: "VERIFIED_OFFICIAL",
    source_notes: "Official compendium entry verified by research cell.",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredSources = sources.filter((item) => {
    if (selectedType !== "ALL" && item.source_type !== selectedType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        item.source_title.toLowerCase().includes(q) ||
        item.publisher.toLowerCase().includes(q) ||
        item.source_type.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.source_title.trim() || !formData.source_url.trim()) {
      alert("Please provide the source title and URL.");
      return;
    }
    setIsSubmitting(true);
    try {
      const ok = await onCreateSource(formData);
      if (ok) {
        setIsModalOpen(false);
        setFormData({
          source_title: "",
          publisher: "NITI Aayog",
          state_code: "IN",
          source_type: "NITI_AAYOG",
          source_url: "https://niti.gov.in",
          publication_date: new Date().toISOString().split("T")[0],
          verification_status: "VERIFIED_OFFICIAL",
          source_notes: "",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="h-4 w-4 text-blue-500" /> Primary Source Portals & Compendiums
            </h3>
            <p className="text-xs text-slate-500">
              Institutional catalog of verified source registries, state government portals, NITI Aayog compendiums, and statutory repositories documenting governance practices.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-sm transition-colors"
          >
            <Plus className="h-3.5 w-3.5" /> Register Source / Portal
          </button>
        </div>
      </div>

      {/* Control bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search sources by title or publisher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-8 pr-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="ALL">All Source Types</option>
            <option value="NITI_AAYOG">NITI Aayog Compendiums</option>
            <option value="STATE_GOVT_PORTAL">State Government Official Portals</option>
            <option value="MINISTRY_PORTAL">Central Ministry Repositories</option>
            <option value="ACADEMIC_STUDY">Academic / Research Institutions</option>
          </select>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing {filteredSources.length} of {sources.length} sources
        </div>
      </div>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSources.length === 0 ? (
          <div className="col-span-3 text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            <p className="text-sm text-slate-500">No sources found matching your search.</p>
          </div>
        ) : (
          filteredSources.map((item) => (
            <div
              key={item.source_id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm hover:border-indigo-300 transition-colors flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
                    {item.source_type.replace(/_/g, " ")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="h-3 w-3" /> {item.verification_status}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug mb-1">
                  {item.source_title}
                </h4>

                <div className="text-xs text-slate-500 space-y-1 mt-2">
                  <div className="flex items-center gap-1.5">
                    <Building className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                      {item.publisher}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>Pub Date: {item.publication_date}</span>
                  </div>
                </div>

                {item.source_notes && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2 bg-slate-50 dark:bg-slate-800/40 p-2 rounded">
                    {item.source_notes}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">
                  Retrieved: {item.retrieval_date || "2026-12-11"}
                </span>
                <a
                  href={item.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Visit Portal <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Register Source Portal / Compendium
                </h2>
                <p className="text-xs text-slate-500">
                  Catalog an official publication, state government repository, or ministry compendium.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-base font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Source Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NITI Aayog Innovations in Public Administration 2024"
                  value={formData.source_title}
                  onChange={(e) => setFormData({ ...formData, source_title: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Publisher / Issuing Body
                  </label>
                  <input
                    type="text"
                    value={formData.publisher}
                    onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Source Type
                  </label>
                  <select
                    value={formData.source_type}
                    onChange={(e) => setFormData({ ...formData, source_type: e.target.value })}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="NITI_AAYOG">NITI Aayog</option>
                    <option value="STATE_GOVT_PORTAL">State Government Official Portal</option>
                    <option value="MINISTRY_PORTAL">Central Ministry Repository</option>
                    <option value="ACADEMIC_STUDY">Academic / Research Publication</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Source URL / Web Address *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={formData.source_url}
                  onChange={(e) => setFormData({ ...formData, source_url: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Notes / Annotations
                </label>
                <textarea
                  rows={2}
                  placeholder="Context regarding validity or methodology..."
                  value={formData.source_notes || ""}
                  onChange={(e) => setFormData({ ...formData, source_notes: e.target.value })}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded hover:bg-slate-100 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold shadow disabled:opacity-50"
                >
                  {isSubmitting ? "Registering..." : "Save Source"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
