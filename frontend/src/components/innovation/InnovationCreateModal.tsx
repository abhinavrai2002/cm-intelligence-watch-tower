"use client";

import React, { useState } from "react";
import { X, Plus, Lightbulb, Building2, CheckCircle2, AlertCircle } from "lucide-react";
import { InnovationCreateRequest, InnovationItem } from "@/types/otherStatesIntelligence";
import { otherStatesIntelligenceService } from "@/services/otherStatesIntelligenceService";

interface InnovationCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInnovationCreated: (item: InnovationItem) => void;
}

const STATES = [
  { code: "KL", name: "Kerala" },
  { code: "MH", name: "Maharashtra" },
  { code: "TN", name: "Tamil Nadu" },
  { code: "KA", name: "Karnataka" },
  { code: "AP", name: "Andhra Pradesh" },
  { code: "TS", name: "Telangana" },
  { code: "GJ", name: "Gujarat" },
  { code: "OD", name: "Odisha" },
  { code: "RJ", name: "Rajasthan" },
  { code: "MP", name: "Madhya Pradesh" },
  { code: "UP", name: "Uttar Pradesh" },
  { code: "HP", name: "Himachal Pradesh" },
  { code: "DL", name: "Delhi" },
];

const SECTORS = [
  { code: "AGR", name: "Agriculture & Allied" },
  { code: "EDU", name: "Education & Skill" },
  { code: "HLT", name: "Healthcare & Telemedicine" },
  { code: "DIG", name: "Digital Governance & IT" },
  { code: "RUR", name: "Rural Development" },
  { code: "WAT", name: "Water & Sanitation" },
  { code: "SOC", name: "Social Welfare & Protection" },
  { code: "WCD", name: "Women & Child Development" },
  { code: "URB", name: "Urban Governance & Smart Cities" },
  { code: "PUB", name: "Public Administration & Transparency" },
  { code: "DIS", name: "Disaster Management & Resilience" },
  { code: "IND", name: "Industry & Investment Promotion" },
];

export const InnovationCreateModal: React.FC<InnovationCreateModalProps> = ({
  isOpen,
  onClose,
  onInnovationCreated,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<InnovationCreateRequest>({
    title: "",
    origin_state_code: "KL",
    origin_state_name: "Kerala",
    origin_department: "",
    sector_code: "DIG",
    sector_name: "Digital Governance & IT",
    subsector: "",
    description: "",
    problem_addressed: "",
    implementation_model: "",
    target_beneficiaries: "",
    key_outcomes: "",
    evidence_of_results: "",
    cost_information: "",
    implementation_period: "2023 - Present",
    source_references: "",
    verification_status: "Source Verified",
    bihar_relevance_score: 80.0,
    bihar_relevance_level: "HIGH",
    adaptability_status: "ADAPTABLE",
    evaluation_status: "Discovered",
    assigned_department_code: "",
    assigned_department_name: "",
    tags: "",
  });

  if (!isOpen) return null;

  const handleStateChange = (code: string) => {
    const found = STATES.find((s) => s.code === code);
    setFormData((prev) => ({
      ...prev,
      origin_state_code: code,
      origin_state_name: found ? found.name : prev.origin_state_name,
    }));
  };

  const handleSectorChange = (code: string) => {
    const found = SECTORS.find((s) => s.code === code);
    setFormData((prev) => ({
      ...prev,
      sector_code: code,
      sector_name: found ? found.name : prev.sector_name,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim() || !formData.problem_addressed.trim() || !formData.implementation_model.trim()) {
      setError("Please fill in Title, Problem Addressed, and Implementation Model.");
      return;
    }

    setLoading(true);
    try {
      const created = await otherStatesIntelligenceService.createInnovation(formData);
      onInnovationCreated(created);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to register innovation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-border/60 p-5 bg-secondary/30">
          <div>
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Plus className="h-4 w-4 text-primary" />
              Register Best Practice / Innovation
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Document a verified governance practice from another Indian state for Bihar adaptation
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/30 p-3 text-xs text-destructive flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-foreground block mb-1.5">
              Innovation Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Mission Bhagiratha Piped Surface Water Grid"
              className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Origin State *
              </label>
              <select
                value={formData.origin_state_code}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {STATES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Sector *
              </label>
              <select
                value={formData.sector_code}
                onChange={(e) => handleSectorChange(e.target.value)}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {SECTORS.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Origin Department *
              </label>
              <input
                type="text"
                value={formData.origin_department}
                onChange={(e) => setFormData({ ...formData, origin_department: e.target.value })}
                placeholder="e.g. Department of Information Technology"
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Subsector
              </label>
              <input
                type="text"
                value={formData.subsector || ""}
                onChange={(e) => setFormData({ ...formData, subsector: e.target.value })}
                placeholder="e.g. Aadhaar DBT Automation"
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-foreground block mb-1.5">
              Problem Addressed *
            </label>
            <textarea
              rows={2}
              value={formData.problem_addressed}
              onChange={(e) => setFormData({ ...formData, problem_addressed: e.target.value })}
              placeholder="What structural or governance bottleneck did this initiative solve?"
              className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="text-xs font-medium text-foreground block mb-1.5">
              Implementation Model & Solution Architecture *
            </label>
            <textarea
              rows={3}
              value={formData.implementation_model}
              onChange={(e) => setFormData({ ...formData, implementation_model: e.target.value })}
              placeholder="Describe the operational mechanism, technology architecture, and institutional structure."
              className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Target Beneficiaries
              </label>
              <input
                type="text"
                value={formData.target_beneficiaries}
                onChange={(e) => setFormData({ ...formData, target_beneficiaries: e.target.value })}
                placeholder="e.g. 5 million smallholder farmers"
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Key Verified Outcomes
              </label>
              <input
                type="text"
                value={formData.key_outcomes}
                onChange={(e) => setFormData({ ...formData, key_outcomes: e.target.value })}
                placeholder="e.g. 98.5% recovery rate; 35% reduction in fraud"
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Bihar Relevance Score (0-100)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.bihar_relevance_score}
                onChange={(e) => setFormData({ ...formData, bihar_relevance_score: parseFloat(e.target.value) || 0 })}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Adaptability Status
              </label>
              <select
                value={formData.adaptability_status}
                onChange={(e) => setFormData({ ...formData, adaptability_status: e.target.value })}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="ADAPTABLE">Adaptable</option>
                <option value="REQUIRES_CUSTOMIZATION">Requires Customization</option>
                <option value="HIGH_COST_BARRIER">High Cost Barrier</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Verification Status
              </label>
              <select
                value={formData.verification_status}
                onChange={(e) => setFormData({ ...formData, verification_status: e.target.value })}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="Source Verified">Source Verified</option>
                <option value="Evidence Reviewed">Evidence Reviewed</option>
                <option value="Independently Evaluated">Independently Evaluated</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-foreground block mb-1.5">
              Source References & Links
            </label>
            <input
              type="text"
              value={formData.source_references}
              onChange={(e) => setFormData({ ...formData, source_references: e.target.value })}
              placeholder="e.g. NITI Aayog Compendium 2023; State Government Gazette URL"
              className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-border/80 px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50"
            >
              {loading ? (
                <>Submitting...</>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Save Innovation
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
