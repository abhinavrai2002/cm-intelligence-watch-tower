"use client";

import React, { useState } from "react";
import { X, Send } from "lucide-react";
import { MediaArticleCreateRequest } from "@/types/mediaIntelligence";

interface NewsArticleCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MediaArticleCreateRequest) => Promise<void>;
}

export const NewsArticleCreateModal: React.FC<NewsArticleCreateModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [headline, setHeadline] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [sourceName, setSourceName] = useState("Dainik Jagran Bihar");
  const [sourceType, setSourceType] = useState("Newspaper");
  const [sourceUrl, setSourceUrl] = useState("");
  const [newsCategory, setNewsCategory] = useState("INFRASTRUCTURE");
  const [districtCode, setDistrictCode] = useState("PAT");
  const [districtName, setDistrictName] = useState("Patna");
  const [departmentCode, setDepartmentCode] = useState("RCD");
  const [departmentName, setDepartmentName] = useState("Road Construction Department");
  const [severity, setSeverity] = useState("MODERATE");
  const [sentiment, setSentiment] = useState("Neutral");
  const [tags, setTags] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const districtMap: Record<string, string> = {
    PAT: "Patna",
    GAY: "Gaya",
    MUZ: "Muzaffarpur",
    BHG: "Bhagalpur",
    PUR: "Purnia",
    DAR: "Darbhanga",
    NAL: "Nalanda",
    ROH: "Rohtas",
    WCH: "Pashchim Champaran",
    SAM: "Samastipur",
  };

  const handleDistrictChange = (code: string) => {
    setDistrictCode(code);
    setDistrictName(districtMap[code] || code);
  };

  const departmentMap: Record<string, string> = {
    RCD: "Road Construction Department",
    HLT: "Health Department",
    REV: "Revenue and Land Reforms",
    ENG: "Energy Department",
    UDD: "Urban Development and Housing",
    AGR: "Agriculture Department",
    EDU: "Education Department",
    WRD: "Water Resources Department",
    IND: "Industries Department",
    TRM: "Tourism Department",
  };

  const handleDepartmentChange = (code: string) => {
    setDepartmentCode(code);
    setDepartmentName(departmentMap[code] || code);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline || !summary) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        headline,
        summary,
        content: content || summary,
        source_name: sourceName,
        source_type: sourceType,
        source_url: sourceUrl || undefined,
        news_category: newsCategory,
        district_code: districtCode,
        district_name: districtName,
        division: "Patna",
        department_code: departmentCode,
        department_name: departmentName,
        severity,
        sentiment,
        tags: tags || undefined,
        ingestion_method: "MANUAL",
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-border/70 mb-4">
          <div>
            <h3 className="text-base font-bold text-foreground">
              Ingest / Register News Article
            </h3>
            <p className="text-xs text-muted-foreground">
              Add news item to the state media surveillance repository
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-foreground mb-1">
              Article Headline *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. भागलपुर विक्रमशिला सेतु पर जलजमाव की समस्या..."
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block font-semibold text-foreground mb-1">
              Article Summary *
            </label>
            <textarea
              required
              rows={2}
              placeholder="Brief summary of the journalistic report..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-foreground mb-1">
                Source Name *
              </label>
              <input
                type="text"
                required
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block font-semibold text-foreground mb-1">
                Source Type
              </label>
              <select
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="Newspaper">Newspaper</option>
                <option value="Digital News">Digital News</option>
                <option value="News Agency">News Agency</option>
                <option value="TV News">TV News</option>
                <option value="Government Media">Government Media</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-foreground mb-1">
                News Category
              </label>
              <select
                value={newsCategory}
                onChange={(e) => setNewsCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="INFRASTRUCTURE">Infrastructure</option>
                <option value="ROADS">Roads & Highways</option>
                <option value="ELECTRICITY">Electricity & Power</option>
                <option value="WATER">Water Resources</option>
                <option value="HEALTH">Healthcare</option>
                <option value="EDUCATION">Education</option>
                <option value="AGRICULTURE">Agriculture</option>
                <option value="URBAN_DEVELOPMENT">Urban Development</option>
                <option value="ECONOMIC_ISSUES">Economic Issues</option>
                <option value="GOVERNANCE">Governance / Fact-Check</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">
                District
              </label>
              <select
                value={districtCode}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {Object.entries(districtMap).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">
                Department
              </label>
              <select
                value={departmentCode}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {Object.entries(departmentMap).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-foreground mb-1">
                Severity Tier
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="LOW">Low</option>
                <option value="MODERATE">Moderate</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">
                Sentiment (Rule/Tag)
              </label>
              <select
                value={sentiment}
                onChange={(e) => setSentiment(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="Positive">Positive</option>
                <option value="Neutral">Neutral</option>
                <option value="Negative">Negative</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">
                Tags (Comma separated)
              </label>
              <input
                type="text"
                placeholder="e.g. Roads, Waterlogging"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? "Ingesting..." : "Register Article"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
