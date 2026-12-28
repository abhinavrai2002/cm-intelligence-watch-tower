"use client";

import React, { useState } from "react";
import {
  Wand2,
  Sparkles,
  Layers,
  Save,
  Play,
  FileText,
  Calendar,
  CheckCircle,
  AlertCircle,
  Eye,
  RefreshCw,
} from "lucide-react";
import {
  ReportBuilderPreviewRequest,
  ReportBuilderPreviewResponse,
  ReportConfigurationCreateRequest,
} from "@/types/reports";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface ReportBuilderCustomPanelProps {
  onPreview: (payload: ReportBuilderPreviewRequest) => Promise<ReportBuilderPreviewResponse>;
  onSaveConfig: (payload: ReportConfigurationCreateRequest) => Promise<void>;
  onTriggerGenerateFromBuilder: (builderState: any) => void;
}

export const ReportBuilderCustomPanel: React.FC<ReportBuilderCustomPanelProps> = ({
  onPreview,
  onSaveConfig,
  onTriggerGenerateFromBuilder,
}) => {
  const [title, setTitle] = useState("Ad-Hoc Cross-Module Executive Intelligence Dossier");
  const [category, setCategory] = useState("Cross-Module");
  const [reportingPeriod, setReportingPeriod] = useState("MONTHLY");
  const [startDate, setStartDate] = useState("2026-12-01");
  const [endDate, setEndDate] = useState("2026-12-11");

  const allModules = [
    { id: "EXECUTIVE_OVERVIEW", name: "Executive Dashboard", desc: "State composite indicators" },
    { id: "NATIONAL_RANKING", name: "National Rankings", desc: "NITI Aayog & GGI standings" },
    { id: "CM_ANNOUNCEMENTS", name: "CM Announcements", desc: "Project milestones velocity" },
    { id: "DISTRICT_INTELLIGENCE", name: "District & Divisional", desc: "38 districts performance" },
    { id: "DEPARTMENT_INTELLIGENCE", name: "Department Intelligence", desc: "44 line departments spend" },
    { id: "ECONOMIC_INTELLIGENCE", name: "Economic & Investment", desc: "SIPB capex & GSDP growth" },
    { id: "PUBLIC_GRIEVANCE", name: "Public Grievances", desc: "BPGRA SLA compliance" },
    { id: "MEDIA_INTELLIGENCE", name: "Media & Issues", desc: "Narrative sentiment tracking" },
    { id: "EMERGENCY_DISASTER", name: "Emergency & Disaster", desc: "Barrages & flood risk telemetry" },
    { id: "FINANCIAL_INTELLIGENCE", name: "Financial Intelligence", desc: "CFMS budget burn & SNA balances" },
    { id: "OTHER_STATES_INNOVATION", name: "Other States Innovation", desc: "Policy benchmarking" },
    { id: "AI_INTELLIGENCE", name: "AI Analytical Layer", desc: "Predictive anomaly detection" },
    { id: "CM_DIRECTIVES", name: "CM Directives & Mandates", desc: "Task tracking & sign-offs" },
  ];

  const [selectedModules, setSelectedModules] = useState<string[]>([
    "EXECUTIVE_OVERVIEW",
    "CM_DIRECTIVES",
    "FINANCIAL_INTELLIGENCE",
    "PUBLIC_GRIEVANCE",
  ]);

  const [includeAiSummary, setIncludeAiSummary] = useState(true);
  const [includeExecutiveSummary, setIncludeExecutiveSummary] = useState(true);

  // Preview state
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewResult, setPreviewResult] = useState<ReportBuilderPreviewResponse | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  // Save config state
  const [configName, setConfigName] = useState("");
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const toggleModule = (modId: string) => {
    if (selectedModules.includes(modId)) {
      if (selectedModules.length > 1) {
        setSelectedModules(selectedModules.filter((m) => m !== modId));
      }
    } else {
      setSelectedModules([...selectedModules, modId]);
    }
  };

  const handlePreview = async () => {
    setIsPreviewing(true);
    setPreviewError(null);
    try {
      const res = await onPreview({
        title,
        category,
        reporting_period: reportingPeriod,
        start_date: startDate,
        end_date: endDate,
        modules: selectedModules,
        include_ai_summary: includeAiSummary,
        include_executive_summary: includeExecutiveSummary,
      });
      setPreviewResult(res);
    } catch (err: any) {
      setPreviewError(err?.message || "Failed to generate live preview.");
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleSaveConfiguration = async () => {
    if (!configName.trim()) {
      setConfigName(`${title} Config`);
    }
    setIsSavingConfig(true);
    setSaveSuccessMsg(null);
    try {
      await onSaveConfig({
        config_name: configName || `${title} Config`,
        category,
        modules: selectedModules,
        include_ai_summary: includeAiSummary,
        include_executive_summary: includeExecutiveSummary,
      });
      setSaveSuccessMsg("Custom report configuration saved successfully.");
      setTimeout(() => setSaveSuccessMsg(null), 3000);
    } catch {
      // Handled
    } finally {
      setIsSavingConfig(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Wand2 className="h-4 w-4 text-saffron-500" />
            Ad-Hoc Custom Report Builder & Synthesis Sandbox
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Combine any arbitrary mix of the 14 platform intelligence modules, run real-time multi-source data queries, and preview AI executive synthesis.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveConfiguration}
            disabled={isSavingConfig}
            className="text-xs h-8 px-2.5 gap-1.5"
          >
            <Save className="h-3.5 w-3.5" />
            {isSavingConfig ? "Saving..." : "Save Config"}
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handlePreview}
            disabled={isPreviewing}
            className="text-xs h-8 px-3 gap-1.5 font-bold bg-primary"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isPreviewing ? "Querying..." : "Live Preview Synthesis"}
          </Button>
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Builder Layout: Left Controls, Right Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Custom Report Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Period Start
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Period End
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          {/* Module Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Active Modules ({selectedModules.length} of 14)
              </label>
              <span className="text-[10px] text-primary cursor-pointer hover:underline" onClick={() => setSelectedModules(allModules.map(m => m.id))}>
                Select All
              </span>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1.5 border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-slate-50 dark:bg-slate-850">
              {allModules.map((m) => {
                const isSelected = selectedModules.includes(m.id);
                return (
                  <div
                    key={m.id}
                    onClick={() => toggleModule(m.id)}
                    className={`flex items-start gap-2 p-2 rounded cursor-pointer transition-colors text-xs ${
                      isSelected
                        ? "bg-white dark:bg-slate-800 font-semibold text-slate-900 dark:text-slate-100 shadow-2xs border border-primary/20"
                        : "text-slate-500 hover:bg-slate-200/50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      readOnly
                      className="mt-0.5 rounded text-primary h-3.5 w-3.5"
                    />
                    <div>
                      <div className="text-[11px] leading-tight">{m.name}</div>
                      <div className="text-[9px] text-slate-400 font-normal">{m.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-col gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeAiSummary}
                onChange={(e) => setIncludeAiSummary(e.target.checked)}
                className="rounded text-primary h-4 w-4"
              />
              <span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-saffron-500" />
                Include AI Cross-Module Insights
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeExecutiveSummary}
                onChange={(e) => setIncludeExecutiveSummary(e.target.checked)}
                className="rounded text-primary h-4 w-4"
              />
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Include Executive Summary Block
              </span>
            </label>
          </div>
        </div>

        {/* Right Live Preview Panel (7 cols) */}
        <div className="lg:col-span-7 bg-slate-50/80 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
                <Eye className="h-4 w-4 text-primary" />
                Live Synthesis Preview
              </span>
              {previewResult && (
                <Badge variant="success" className="text-[10px]">
                  {previewResult.preview_status}
                </Badge>
              )}
            </div>

            {isPreviewing ? (
              <div className="py-16 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                <RefreshCw className="h-6 w-6 animate-spin text-primary" />
                <span>Aggregating real-time state streams & generating AI synthesis...</span>
              </div>
            ) : previewResult ? (
              <div className="space-y-4 text-xs animate-in fade-in">
                {/* Highlights */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-400 block">Data Coverage</span>
                    <span className="font-bold text-emerald-600">{previewResult.data_coverage_pct}% Verified</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-400 block">Total Metrics Extracted</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{previewResult.total_metrics_found}</span>
                  </div>
                </div>

                {/* Modules pills */}
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block mb-1">
                    Modules Synthesized:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {previewResult.modules_aggregated?.map((mod) => (
                      <span
                        key={mod}
                        className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-mono"
                      >
                        {mod}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Narrative */}
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-saffron-500" />
                    AI Executive Narrative
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {previewResult.executive_narrative}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-slate-400 space-y-2">
                <FileText className="h-8 w-8 text-slate-300 mx-auto" />
                <div>Click &quot;Live Preview Synthesis&quot; to compile real-time preview data.</div>
              </div>
            )}
          </div>

          {/* Action to compile official report */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              Ready to generate official governance dossier?
            </span>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onTriggerGenerateFromBuilder({
                title,
                category,
                reportingPeriod,
                startDate,
                endDate,
                modules: selectedModules,
                includeAiSummary,
                includeExecutiveSummary,
              })}
              className="text-xs font-bold gap-1 bg-emerald-600 hover:bg-emerald-700 border-emerald-600"
            >
              <FileText className="h-3.5 w-3.5" />
              Generate Full Report
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
