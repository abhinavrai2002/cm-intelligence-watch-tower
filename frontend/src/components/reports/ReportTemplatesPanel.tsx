"use client";

import React, { useState } from "react";
import {
  Layers,
  Search,
  FileText,
  Calendar,
  Sparkles,
  ArrowRight,
  Filter,
  CheckCircle2,
} from "lucide-react";
import { ReportTemplateItem } from "@/types/reports";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface ReportTemplatesPanelProps {
  templates: ReportTemplateItem[];
  isLoading?: boolean;
  onUseTemplate: (templateId: string) => void;
}

export const ReportTemplatesPanel: React.FC<ReportTemplatesPanelProps> = ({
  templates,
  isLoading = false,
  onUseTemplate,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const categories = [
    "ALL",
    "Executive",
    "Directives",
    "Financial",
    "Emergency",
    "Grievance",
    "Department",
    "District",
    "National Ranking",
    "Announcements",
    "Economic",
    "Media",
    "Innovation",
    "AI Layer",
    "Custom",
  ];

  const filteredTemplates = templates.filter((tmpl) => {
    const matchesSearch =
      tmpl.template_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tmpl.template_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tmpl.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "ALL" ||
      tmpl.category.toLowerCase().includes(selectedCategory.toLowerCase());

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" />
            Standardized Executive Report Templates Catalog
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            51 official governance templates pre-configured with official layouts, required modules, and statutory cadences.
          </p>
        </div>

        <Badge variant="navy" className="text-xs font-bold px-2.5 py-1">
          {filteredTemplates.length} of {templates.length} Templates
        </Badge>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search templates by code, title, or governance keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-primary/40"
          />
        </div>

        {/* Categories scrollable pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {categories.slice(0, 8).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs px-2.5 py-1 rounded-lg border transition-colors whitespace-nowrap font-medium ${
                selectedCategory === cat
                  ? "bg-primary text-white border-primary"
                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-400">
            Loading standardized template library...
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-500">
            No templates match your search query.
          </div>
        ) : (
          filteredTemplates.map((tmpl) => (
            <div
              key={tmpl.template_id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 hover:border-primary/40 dark:hover:border-primary/40 hover:shadow-xs transition-all flex flex-col justify-between space-y-3 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-primary">
                    {tmpl.template_id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="navy" className="text-[10px]">
                      {tmpl.category}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {tmpl.frequency}
                    </Badge>
                  </div>
                </div>

                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-primary transition-colors line-clamp-1">
                  {tmpl.template_name}
                </h4>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {tmpl.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 space-y-2 text-[10px]">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Required Modules:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {tmpl.required_modules?.length || 1} streams
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-400">
                  <span>Default Period:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {tmpl.default_period_days} Days
                  </span>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onUseTemplate(tmpl.template_id)}
                  className="w-full h-7 text-xs font-semibold gap-1.5 text-primary hover:bg-primary hover:text-white transition-colors"
                >
                  <FileText className="h-3 w-3" />
                  Use This Template
                  <ArrowRight className="h-3 w-3 ml-auto" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
