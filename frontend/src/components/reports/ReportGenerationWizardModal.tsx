"use client";

import React, { useState } from "react";
import {
  X,
  FileText,
  Calendar,
  Layers,
  Sparkles,
  Check,
  ChevronRight,
  ChevronLeft,
  Settings,
  Shield,
  Download,
  AlertCircle,
  Building2,
  MapPin,
} from "lucide-react";
import {
  ReportGenerateRequest,
  ReportTemplateItem,
} from "@/types/reports";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface ReportGenerationWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: ReportTemplateItem[];
  preselectedTemplateId?: string | null;
  onGenerate: (payload: ReportGenerateRequest) => Promise<void>;
}

export const ReportGenerationWizardModal: React.FC<ReportGenerationWizardModalProps> = ({
  isOpen,
  onClose,
  templates,
  preselectedTemplateId,
  onGenerate,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form State
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    preselectedTemplateId || (templates[0]?.template_id ?? "TMPL-A01")
  );
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Executive");
  const [classification, setClassification] = useState("RESTRICTED");
  const [description, setDescription] = useState("");
  const [reportingPeriod, setReportingPeriod] = useState("WEEKLY");
  const [startDate, setStartDate] = useState("2026-12-01");
  const [endDate, setEndDate] = useState("2026-12-11");
  const [financialYear, setFinancialYear] = useState("2026-27");

  // Modules selector (All 14 phases)
  const availableModules = [
    { id: "EXECUTIVE_OVERVIEW", name: "Executive Dashboard", desc: "Core statewide composite metrics" },
    { id: "NATIONAL_RANKING", name: "National Rankings", desc: "NITI Aayog & Good Governance Index" },
    { id: "CM_ANNOUNCEMENTS", name: "CM Announcements", desc: "Track commitments & milestone velocity" },
    { id: "DISTRICT_INTELLIGENCE", name: "District & Divisional", desc: "38 districts & 9 divisions analytics" },
    { id: "DEPARTMENT_INTELLIGENCE", name: "Department Intelligence", desc: "44 line departments review" },
    { id: "ECONOMIC_INTELLIGENCE", name: "Economic & Investment", desc: "GSDP, Capex, GVA, and SIPB projects" },
    { id: "PUBLIC_GRIEVANCE", name: "Public Grievance Redressal", desc: "BPGRA, SLA pendency & citizen satisfaction" },
    { id: "MEDIA_INTELLIGENCE", name: "Media & Narrative Monitoring", desc: "Print, digital, TV and public sentiment" },
    { id: "EMERGENCY_DISASTER", name: "Emergency & Disaster", desc: "Flood barrages, lightning, SDRF telemetry" },
    { id: "FINANCIAL_INTELLIGENCE", name: "Financial Intelligence", desc: "CFMS budget burn, SNA balances & audit" },
    { id: "OTHER_STATES_INNOVATION", name: "Other States Innovation", desc: "Best practices, replication readiness" },
    { id: "AI_INTELLIGENCE", name: "AI Analytical Synthesis", desc: "Anomaly detection & cross-module synthesis" },
    { id: "CM_DIRECTIVES", name: "CM Directives & Mandates", desc: "Actionable directives, reviews & compliance" },
  ];

  const [selectedModules, setSelectedModules] = useState<string[]>([
    "EXECUTIVE_OVERVIEW",
    "CM_DIRECTIVES",
    "FINANCIAL_INTELLIGENCE",
    "PUBLIC_GRIEVANCE",
    "EMERGENCY_DISASTER",
  ]);

  // Inclusions
  const [includeExecutiveSummary, setIncludeExecutiveSummary] = useState(true);
  const [includeAiSummary, setIncludeAiSummary] = useState(true);
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeTables, setIncludeTables] = useState(true);
  const [exportFormat, setExportFormat] = useState("PDF");

  if (!isOpen) return null;

  const handleTemplateChange = (tmplId: string) => {
    setSelectedTemplateId(tmplId);
    const tmpl = templates.find((t) => t.template_id === tmplId);
    if (tmpl) {
      setTitle(tmpl.template_name);
      setCategory(tmpl.category);
      setDescription(tmpl.description);
      if (tmpl.required_modules && tmpl.required_modules.length > 0) {
        setSelectedModules(tmpl.required_modules);
      }
    }
  };

  const toggleModule = (modId: string) => {
    if (selectedModules.includes(modId)) {
      if (selectedModules.length > 1) {
        setSelectedModules(selectedModules.filter((m) => m !== modId));
      }
    } else {
      setSelectedModules([...selectedModules, modId]);
    }
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!title.trim()) {
        const tmpl = templates.find((t) => t.template_id === selectedTemplateId);
        setTitle(tmpl?.template_name || "Chief Minister Executive Governance Dossier");
      }
    }
    setErrorMsg(null);
    setCurrentStep((prev) => Math.min(prev + 1, 4));
  };

  const handleBack = () => {
    setErrorMsg(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);

    const payload: ReportGenerateRequest = {
      title: title || "Executive Governance Report",
      template_id: selectedTemplateId,
      report_type: "EXECUTIVE_DOSSIER",
      category,
      reporting_period: reportingPeriod,
      start_date: startDate,
      end_date: endDate,
      financial_year: financialYear,
      classification,
      description,
      modules: selectedModules,
      include_executive_summary: includeExecutiveSummary,
      include_ai_summary: includeAiSummary,
      include_charts: includeCharts,
      include_tables: includeTables,
      export_format: exportFormat,
      generated_by: "Chief Minister's Secretariat",
    };

    try {
      await onGenerate(payload);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to generate report. Please check required fields.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Generate Governance Intelligence Report
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Multi-Module Executive Synthesis & Official Briefing Dossier
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Wizard Stepper Bar */}
        <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900 flex items-center justify-between text-xs">
          {[
            { num: 1, label: "Template & Metadata" },
            { num: 2, label: "Scope & Timeline" },
            { num: 3, label: "Modules & Content" },
            { num: 4, label: "Review & Generate" },
          ].map((s) => (
            <div
              key={s.num}
              className={`flex items-center gap-2 ${
                currentStep === s.num
                  ? "text-primary font-bold"
                  : currentStep > s.num
                  ? "text-emerald-600 font-medium"
                  : "text-slate-400"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  currentStep === s.num
                    ? "bg-primary text-white"
                    : currentStep > s.num
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                }`}
              >
                {currentStep > s.num ? <Check className="h-3 w-3" /> : s.num}
              </div>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Wizard Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Template & Metadata */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Report Template
                </label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => handleTemplateChange(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary/40"
                >
                  {templates.map((t) => (
                    <option key={t.template_id} value={t.template_id}>
                      [{t.category}] {t.template_name} ({t.frequency})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400">
                  Choose from 51 official templates covering all governance domains.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Report Title
                </label>
                <input
                  type="text"
                  value={title}
                  placeholder="e.g. Chief Minister Weekly Executive Governance Dossier"
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Executive">Executive Governance</option>
                    <option value="Directives">CM Directives</option>
                    <option value="Financial">Financial Intelligence</option>
                    <option value="Emergency">Disaster & Relief</option>
                    <option value="Grievances">Public Grievances</option>
                    <option value="Department">Departmental Review</option>
                    <option value="District">District Administration</option>
                    <option value="Innovation">Policy & Best Practices</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Security Classification
                  </label>
                  <select
                    value={classification}
                    onChange={(e) => setClassification(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="RESTRICTED">RESTRICTED (Departmental)</option>
                    <option value="CONFIDENTIAL">CONFIDENTIAL (Cabinet / CS)</option>
                    <option value="SECRET">SECRET (CM Office Only)</option>
                    <option value="UNCLASSIFIED">UNCLASSIFIED (Public Release)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Dossier Description & Objectives
                </label>
                <textarea
                  rows={3}
                  value={description}
                  placeholder="Summarize the analytical intent, review purpose, or Cabinet meeting agenda..."
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden"
                />
              </div>
            </div>
          )}

          {/* STEP 2: Scope & Timeline */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Reporting Frequency / Granularity
                  </label>
                  <select
                    value={reportingPeriod}
                    onChange={(e) => setReportingPeriod(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="DAILY">Daily Flash Brief</option>
                    <option value="WEEKLY">Weekly Performance Dossier</option>
                    <option value="FORTNIGHTLY">Fortnightly Review</option>
                    <option value="MONTHLY">Monthly Audit & Spend</option>
                    <option value="QUARTERLY">Quarterly Strategic Review</option>
                    <option value="ANNUAL">Annual State Governance Compendium</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Financial Year
                  </label>
                  <select
                    value={financialYear}
                    onChange={(e) => setFinancialYear(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="2026-27">FY 2026-27 (Current)</option>
                    <option value="2025-26">FY 2025-26</option>
                    <option value="2024-25">FY 2024-25</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-primary" />
                    Period Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-primary" />
                    Period End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                  Territorial & Administrative Scope
                </span>
                <p className="text-[11px] text-slate-500">
                  Aggregating all 38 districts across 9 administrative divisions (Patna, Tirhut, Saran, Darbhanga, Kosi, Purnia, Bhagalpur, Munger, Magadh) and 44 Secretariat Departments.
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: Modules & Content */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-in fade-in">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Modules to Synthesize ({selectedModules.length} selected)
                </label>
                <p className="text-[11px] text-slate-400 mb-2">
                  Select one or more intelligence streams to compile into the report.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1">
                  {availableModules.map((mod) => {
                    const isChecked = selectedModules.includes(mod.id);
                    return (
                      <div
                        key={mod.id}
                        onClick={() => toggleModule(mod.id)}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-start gap-2.5 ${
                          isChecked
                            ? "bg-primary/5 border-primary/40 text-slate-900 dark:text-slate-100"
                            : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 opacity-80"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          readOnly
                          className="mt-0.5 rounded border-slate-300 text-primary focus:ring-primary h-3.5 w-3.5"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-xs leading-none">
                            {mod.name}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                            {mod.desc}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Toggles */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
                <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <input
                    type="checkbox"
                    checked={includeAiSummary}
                    onChange={(e) => setIncludeAiSummary(e.target.checked)}
                    className="rounded text-primary h-4 w-4"
                  />
                  <div className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                    <Sparkles className="h-3.5 w-3.5 text-saffron-500" />
                    AI Executive Insights
                  </div>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <input
                    type="checkbox"
                    checked={includeExecutiveSummary}
                    onChange={(e) => setIncludeExecutiveSummary(e.target.checked)}
                    className="rounded text-primary h-4 w-4"
                  />
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Executive Summary Block
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <input
                    type="checkbox"
                    checked={includeCharts}
                    onChange={(e) => setIncludeCharts(e.target.checked)}
                    className="rounded text-primary h-4 w-4"
                  />
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Trend & Velocity Charts
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <input
                    type="checkbox"
                    checked={includeTables}
                    onChange={(e) => setIncludeTables(e.target.checked)}
                    className="rounded text-primary h-4 w-4"
                  />
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Tabular Breakdown Tables
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* STEP 4: Review & Generate */}
          {currentStep === 4 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {title || "Chief Minister Executive Governance Dossier"}
                  </h4>
                  <Badge variant="navy" className="text-[10px] uppercase">
                    {classification}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500">
                  {description || "Multi-module executive synthesis for high-level governance monitoring."}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Category</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{category}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Timeline</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{reportingPeriod}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Date Span</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{startDate} to {endDate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Active Streams</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedModules.length} Modules</span>
                  </div>
                </div>
              </div>

              {/* Primary Format Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Primary Delivery Format
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {["PDF", "HTML", "CSV", "JSON"].map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setExportFormat(fmt)}
                      className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                        exportFormat === fmt
                          ? "bg-primary text-white border-primary shadow-xs"
                          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notice */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-800 dark:text-amber-300">
                <span className="font-semibold">Executive Audit Trail:</span> Generation initiates an immutable version snapshot (v1.0) and places the dossier in the Executive Sign-Off queue.
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <div>
            {currentStep > 1 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleBack}
                disabled={isSubmitting}
                className="text-xs gap-1"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
              className="text-xs"
            >
              Cancel
            </Button>

            {currentStep < 4 ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleNext}
                className="text-xs gap-1"
              >
                Next Step
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="text-xs gap-1.5 font-bold shadow-xs bg-emerald-600 hover:bg-emerald-700 border-emerald-600"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {isSubmitting ? "Generating Dossier..." : "Generate Official Report"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
