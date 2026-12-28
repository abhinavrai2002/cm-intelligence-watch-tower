"use client";

import React, { useState } from "react";
import {
  EmergencySituationReportItem,
  EmergencySituationReportCreateRequest,
} from "@/types/emergencyIntelligence";
import {
  FileText,
  PlusCircle,
  Eye,
  CheckCircle,
  Calendar,
  Building,
  User,
  ShieldCheck,
  X,
} from "lucide-react";

interface SituationReportsPanelProps {
  reports: EmergencySituationReportItem[];
  onCreateReport: (payload: EmergencySituationReportCreateRequest) => Promise<void>;
}

export const SituationReportsPanel: React.FC<SituationReportsPanelProps> = ({
  reports,
  onCreateReport,
}) => {
  const [selectedReport, setSelectedReport] = useState<EmergencySituationReportItem | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [reportType, setReportType] = useState("District Situation Report");
  const [distName, setDistName] = useState("Supaul");
  const [sitSummary, setSitSummary] = useState("");
  const [impSummary, setImpSummary] = useState("");
  const [rescueSummary, setRescueSummary] = useState("");
  const [reliefSummary, setReliefSummary] = useState("");
  const [campsSummary, setCampsSummary] = useState("");
  const [recs, setRecs] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !sitSummary || !impSummary) return;
    setSubmitting(true);
    try {
      await onCreateReport({
        report_title: title,
        report_type: reportType,
        district_name: distName,
        situation_summary: sitSummary,
        impact_summary: impSummary,
        rescue_operations_summary: rescueSummary || "Standard surveillance active.",
        relief_distribution_summary: reliefSummary || "No distribution necessary.",
        camps_summary: campsSummary || "Shelters on standby.",
        pending_actions: "Ongoing round-the-clock gauge monitoring.",
        recommendations: recs || "Maintain vigilant field patrolling.",
      });
      setShowCreateModal(false);
      setTitle("");
      setSitSummary("");
      setImpSummary("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" />
            Structured Disaster Situation Reports (SitReps)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Executive briefs dispatched to the Hon'ble Chief Minister and Chief Secretary for strategic governance
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/20 transition self-start md:self-auto"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          Draft New SitRep
        </button>
      </div>

      <div className="space-y-4">
        {reports.map((report) => (
          <div
            key={report.report_id}
            className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-amber-400 font-bold">{report.report_id}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                    {report.report_type}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-semibold">
                    v{report.version}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-100">{report.report_title}</h4>
                <div className="text-xs text-slate-400 mt-0.5">
                  Authority: {report.reporting_authority} • {report.district_name || "Statewide"}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 font-mono">
                  {new Date(report.report_timestamp).toLocaleString("en-IN")}
                </span>
                <button
                  onClick={() => setSelectedReport(report)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 font-medium text-xs flex items-center gap-1 border border-slate-700 transition"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View SitRep
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">
                  Situation Synopsis
                </span>
                <p className="text-slate-200 line-clamp-2">{report.situation_summary}</p>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">
                  Impact Assessment
                </span>
                <p className="text-slate-200 line-clamp-2">{report.impact_summary}</p>
              </div>
            </div>

            <div className="pt-2.5 mt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                {report.status}
              </span>
              <span className="text-[11px] text-amber-400/90 font-medium">
                Recommendation: {report.recommendations.slice(0, 70)}...
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* SitRep Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl max-h-[85vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div>
                <span className="font-mono text-xs text-amber-400 font-bold block">{selectedReport.report_id}</span>
                <h3 className="text-sm font-bold text-white">{selectedReport.report_title}</h3>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-300">
              <div>
                <h4 className="font-bold text-slate-100 uppercase tracking-wide text-[11px] mb-1">
                  1. Current Situation Brief
                </h4>
                <p className="bg-slate-950/50 p-3 rounded-lg border border-slate-800 text-slate-200 leading-relaxed">
                  {selectedReport.situation_summary}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-100 uppercase tracking-wide text-[11px] mb-1">
                  2. Impact & Population Statistics
                </h4>
                <p className="bg-slate-950/50 p-3 rounded-lg border border-slate-800 text-slate-200 leading-relaxed">
                  {selectedReport.impact_summary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <h4 className="font-bold text-slate-100 uppercase tracking-wide text-[11px] mb-1">
                    3. Rescue Sorties
                  </h4>
                  <p className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800 text-slate-300">
                    {selectedReport.rescue_operations_summary}
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-slate-100 uppercase tracking-wide text-[11px] mb-1">
                    4. Relief Distribution
                  </h4>
                  <p className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800 text-slate-300">
                    {selectedReport.relief_distribution_summary}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-100 uppercase tracking-wide text-[11px] mb-1">
                  5. Camps & Medical Support
                </h4>
                <p className="bg-slate-950/50 p-3 rounded-lg border border-slate-800 text-slate-300">
                  {selectedReport.camps_summary}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-100 uppercase tracking-wide text-[11px] mb-1">
                  6. Critical Resource Gaps
                </h4>
                <p className="bg-slate-950/50 p-3 rounded-lg border border-slate-800 text-rose-300 font-mono">
                  {selectedReport.critical_resource_gaps || "No unaddressed deficits reported."}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <h4 className="font-bold text-amber-400 uppercase tracking-wide text-[11px] mb-1">
                  7. Leadership Recommendations to Hon'ble CM
                </h4>
                <p className="text-slate-200 leading-relaxed font-medium">
                  {selectedReport.recommendations}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Draft SitRep Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl max-h-[90vh] rounded-2xl p-5 shadow-2xl flex flex-col">
            <h3 className="text-sm font-bold text-white mb-3">Draft Disaster Situation Report (SitRep)</h3>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs overflow-y-auto flex-1 pr-1">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Report Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SitRep #02 - Supaul Kosi Diara Flood Response"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Report Type</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200"
                  >
                    <option value="District Situation Report">District Situation Report</option>
                    <option value="State Level Daily Situation Report">State Level Daily Situation Report</option>
                    <option value="Special Crisis Brief">Special Crisis Brief</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Reporting District</label>
                  <input
                    type="text"
                    required
                    value={distName}
                    onChange={(e) => setDistName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Current Situation Summary *</label>
                <textarea
                  required
                  rows={2}
                  value={sitSummary}
                  onChange={(e) => setSitSummary(e.target.value)}
                  placeholder="River discharges, weather status, waterlogging developments..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Impact & Damage Summary *</label>
                <textarea
                  required
                  rows={2}
                  value={impSummary}
                  onChange={(e) => setImpSummary(e.target.value)}
                  placeholder="Affected villages, displaced population, infrastructure..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Leadership Recommendations to Hon'ble CM</label>
                <textarea
                  rows={2}
                  value={recs}
                  onChange={(e) => setRecs(e.target.value)}
                  placeholder="Specific executive directives or department mobilizations recommended..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold"
                >
                  {submitting ? "Submitting..." : "Submit to CM Secretariat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
