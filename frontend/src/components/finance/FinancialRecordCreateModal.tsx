"use client";

import React, { useState } from "react";
import { X, Plus, IndianRupee, Building2, CheckCircle2, AlertCircle } from "lucide-react";
import { FinancialRecordCreateRequest, FinancialRecordItem } from "@/types/financialIntelligence";
import { financialIntelligenceService } from "@/services/financialIntelligenceService";

interface FinancialRecordCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRecordCreated: (record: FinancialRecordItem) => void;
}

const DEPARTMENTS = [
  { code: "EDU", name: "Education Department" },
  { code: "HLT", name: "Health Department" },
  { code: "RWD", name: "Rural Works Department" },
  { code: "ENG", name: "Energy Department" },
  { code: "RCD", name: "Road Construction Department" },
  { code: "SWD", name: "Social Welfare Department" },
  { code: "WRD", name: "Water Resources Department" },
  { code: "IND", name: "Industries Department" },
  { code: "DIS", name: "Disaster Management Department" },
  { code: "UDH", name: "Urban Development & Housing Department" },
  { code: "AGR", name: "Agriculture Department" },
];

export const FinancialRecordCreateModal: React.FC<FinancialRecordCreateModalProps> = ({
  isOpen,
  onClose,
  onRecordCreated,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FinancialRecordCreateRequest>({
    financial_year: "2025-26",
    department_code: "EDU",
    department_name: "Education Department",
    scheme_id: "",
    scheme_name: "",
    budget_head: "2202 - General Education",
    budget_allocation_cr: 100,
    funds_released_cr: 75,
    expenditure_cr: 60,
    release_date: new Date().toISOString().split("T")[0],
    reporting_period: "Q3 (Oct-Dec)",
    district_code: "",
    district_name: "Statewide",
    source_of_data: "CFMS",
    verification_status: "Verified",
    remarks: "",
  });

  if (!isOpen) return null;

  const handleDepartmentChange = (deptCode: string) => {
    const found = DEPARTMENTS.find((d) => d.code === deptCode);
    setFormData((prev) => ({
      ...prev,
      department_code: deptCode,
      department_name: found ? found.name : prev.department_name,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.budget_allocation_cr <= 0) {
      setError("Budget Allocation must be greater than 0 Cr");
      return;
    }
    if (formData.funds_released_cr > formData.budget_allocation_cr) {
      setError("Funds released cannot exceed total budget allocation");
      return;
    }
    if (formData.expenditure_cr > formData.funds_released_cr) {
      setError("Expenditure cannot exceed total funds released to date");
      return;
    }

    setLoading(true);
    try {
      const created = await financialIntelligenceService.createRecord(formData);
      onRecordCreated(created);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to record financial entry");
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
              New Financial Allocation / Transaction
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Submit a validated CFMS treasury voucher or department budget sanction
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Financial Year *
              </label>
              <select
                value={formData.financial_year}
                onChange={(e) => setFormData({ ...formData, financial_year: e.target.value })}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              >
                <option value="2025-26">FY 2025-26 (Current)</option>
                <option value="2024-25">FY 2024-25</option>
                <option value="2023-24">FY 2023-24</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Department *
              </label>
              <select
                value={formData.department_code}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Scheme Name (Optional)
              </label>
              <input
                type="text"
                value={formData.scheme_name || ""}
                onChange={(e) => setFormData({ ...formData, scheme_name: e.target.value })}
                placeholder="e.g. Har Ghar Nal Ka Jal"
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Budget Head *
              </label>
              <input
                type="text"
                value={formData.budget_head}
                onChange={(e) => setFormData({ ...formData, budget_head: e.target.value })}
                placeholder="e.g. 2202 - General Education"
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Allocation (₹ Cr) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={formData.budget_allocation_cr}
                onChange={(e) => setFormData({ ...formData, budget_allocation_cr: parseFloat(e.target.value) || 0 })}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Released (₹ Cr) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.funds_released_cr}
                onChange={(e) => setFormData({ ...formData, funds_released_cr: parseFloat(e.target.value) || 0 })}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Expenditure (₹ Cr) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.expenditure_cr}
                onChange={(e) => setFormData({ ...formData, expenditure_cr: parseFloat(e.target.value) || 0 })}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Reporting Period
              </label>
              <select
                value={formData.reporting_period}
                onChange={(e) => setFormData({ ...formData, reporting_period: e.target.value })}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="Q1 (Apr-Jun)">Q1 (Apr-Jun)</option>
                <option value="Q2 (Jul-Sep)">Q2 (Jul-Sep)</option>
                <option value="Q3 (Oct-Dec)">Q3 (Oct-Dec)</option>
                <option value="Q4 (Jan-Mar)">Q4 (Jan-Mar)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1.5">
                Source of Data
              </label>
              <select
                value={formData.source_of_data}
                onChange={(e) => setFormData({ ...formData, source_of_data: e.target.value })}
                className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="CFMS">CFMS (Bihar Treasury)</option>
                <option value="RBI e-Kuber">RBI e-Kuber Gateway</option>
                <option value="PFMS">PFMS (Central Devolution)</option>
                <option value="AG Bihar">AG Bihar Ledger</option>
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
                <option value="Verified">Verified</option>
                <option value="Provisional">Provisional</option>
                <option value="Under Audit">Under Audit</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-foreground block mb-1.5">
              Remarks & Accounting Justification
            </label>
            <textarea
              rows={2}
              value={formData.remarks || ""}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              placeholder="e.g. Tranche 2 release sanctioned following submission of verified Utilization Certificate (UC)."
              className="w-full rounded-lg border border-border/80 bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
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
                <>Recording Voucher...</>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Save Voucher
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
