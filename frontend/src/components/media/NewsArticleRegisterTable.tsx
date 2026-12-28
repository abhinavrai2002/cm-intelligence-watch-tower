"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Download,
  Plus,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Calendar,
  Building2,
  MapPin,
} from "lucide-react";
import { MediaArticleItem } from "@/types/mediaIntelligence";

interface NewsArticleRegisterTableProps {
  articles: MediaArticleItem[];
  total: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSelectArticle: (articleId: string) => void;
  onOpenCreateModal: () => void;
  onSearchChange: (search: string) => void;
  onDistrictFilter: (district: string) => void;
  onCategoryFilter: (category: string) => void;
  onSeverityFilter: (severity: string) => void;
  onExportCsv: () => void;
  selectedDistrict?: string;
  selectedCategory?: string;
  selectedSeverity?: string;
}

export const NewsArticleRegisterTable: React.FC<NewsArticleRegisterTableProps> = ({
  articles,
  total,
  currentPage,
  totalPages,
  onPageChange,
  onSelectArticle,
  onOpenCreateModal,
  onSearchChange,
  onDistrictFilter,
  onCategoryFilter,
  onSeverityFilter,
  onExportCsv,
  selectedDistrict = "",
  selectedCategory = "",
  selectedSeverity = "",
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchChange(searchQuery);
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity.toUpperCase()) {
      case "CRITICAL":
        return "bg-red-100 text-red-800 border-red-300 dark:bg-red-950/60 dark:text-red-400 dark:border-red-900";
      case "HIGH":
        return "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/60 dark:text-orange-400 dark:border-orange-900";
      case "MODERATE":
        return "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-900";
      default:
        return "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-900";
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case "positive":
        return "text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400";
      case "negative":
        return "text-rose-700 bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400";
      default:
        return "text-slate-700 bg-slate-50 border-slate-200 dark:bg-slate-900/40 dark:text-slate-400";
    }
  };

  const getVerificationBadge = (status: string) => {
    if (status === "Verified") {
      return "text-emerald-700 bg-emerald-50 border-emerald-200";
    }
    if (status === "Contradicted by Evidence") {
      return "text-rose-700 bg-rose-50 border-rose-200";
    }
    if (status === "Partially Verified") {
      return "text-amber-700 bg-amber-50 border-amber-200";
    }
    return "text-muted-foreground bg-muted/50 border-border";
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-4">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            News Monitoring Register
            <span className="text-xs font-normal text-muted-foreground px-2 py-0.5 rounded-full bg-muted">
              {total} Articles Tracked
            </span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Search, filter, and inspect verified journalistic reports across 38 Bihar districts
          </p>
        </div>
        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-medium text-foreground transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-muted-foreground" />
            Export CSV
          </button>
          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Ingest / Add Article
          </button>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
        <form onSubmit={handleSearch} className="relative md:col-span-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search headline, keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </form>

        <select
          value={selectedDistrict}
          onChange={(e) => onDistrictFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">All Districts (38 Districts)</option>
          <option value="PAT">Patna</option>
          <option value="GAY">Gaya</option>
          <option value="MUZ">Muzaffarpur</option>
          <option value="BHG">Bhagalpur</option>
          <option value="PUR">Purnia</option>
          <option value="DAR">Darbhanga</option>
          <option value="NAL">Nalanda</option>
          <option value="ROH">Rohtas</option>
          <option value="WCH">Pashchim Champaran</option>
          <option value="SAM">Samastipur</option>
        </select>

        <select
          value={selectedCategory}
          onChange={(e) => onCategoryFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">All Categories</option>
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

        <select
          value={selectedSeverity}
          onChange={(e) => onSeverityFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">All Severity Tiers</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MODERATE">Moderate</option>
          <option value="LOW">Low</option>
        </select>
      </div>

      {/* 3. Table */}
      <div className="overflow-x-auto rounded-lg border border-border/80">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/50 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
            <tr>
              <th className="p-3">Article ID & Source</th>
              <th className="p-3">Headline & Summary</th>
              <th className="p-3">Location & Dept</th>
              <th className="p-3">Category</th>
              <th className="p-3">Severity & Sentiment</th>
              <th className="p-3">Verification</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {articles.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-muted-foreground">
                  No articles found matching the current filters.
                </td>
              </tr>
            ) : (
              articles.map((art) => (
                <tr
                  key={art.article_id}
                  onClick={() => onSelectArticle(art.article_id)}
                  className="hover:bg-muted/40 cursor-pointer transition-colors"
                >
                  <td className="p-3 align-top whitespace-nowrap">
                    <span className="font-mono font-bold text-foreground">
                      {art.article_id}
                    </span>
                    <div className="text-[11px] text-muted-foreground font-medium mt-0.5">
                      {art.source_name}
                    </div>
                    <div className="text-[10px] text-muted-foreground/80 mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {art.publication_date}
                    </div>
                  </td>

                  <td className="p-3 align-top max-w-md">
                    <h4 className="font-semibold text-foreground line-clamp-1 hover:text-primary transition-colors">
                      {art.headline}
                    </h4>
                    <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                      {art.summary}
                    </p>
                    {art.related_public_issue_id && (
                      <span className="inline-flex items-center gap-1 mt-1 text-[10px] text-primary font-medium">
                        Linked: {art.related_public_issue_id}
                      </span>
                    )}
                  </td>

                  <td className="p-3 align-top whitespace-nowrap">
                    <div className="flex items-center gap-1 font-medium text-foreground">
                      <MapPin className="w-3 h-3 text-muted-foreground" />
                      {art.district_name}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                      <Building2 className="w-3 h-3" />
                      {art.department_name || "General"}
                    </div>
                  </td>

                  <td className="p-3 align-top whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-muted text-foreground">
                      {art.news_category}
                    </span>
                  </td>

                  <td className="p-3 align-top whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getSeverityBadge(
                          art.severity
                        )}`}
                      >
                        {art.severity}
                      </span>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium border ${getSentimentBadge(
                          art.sentiment
                        )}`}
                      >
                        {art.sentiment}
                      </span>
                    </div>
                  </td>

                  <td className="p-3 align-top whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium border ${getVerificationBadge(
                        art.verification_status
                      )}`}
                    >
                      {art.verification_status}
                    </span>
                  </td>

                  <td className="p-3 align-top text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectArticle(art.article_id);
                      }}
                      className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                      title="Inspect Article Detail"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 4. Pagination */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="p-1.5 rounded border border-border disabled:opacity-40 hover:bg-muted"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="p-1.5 rounded border border-border disabled:opacity-40 hover:bg-muted"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
