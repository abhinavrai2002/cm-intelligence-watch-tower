"use client";

import React, { useState } from "react";
import {
  Lock,
  EyeOff,
  Shield,
  Download,
  CheckCircle,
  Save,
  RefreshCw,
} from "lucide-react";
import {
  DataClassificationItem,
  DataClassificationUpdateRequest,
} from "@/types/securityAdmin";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface DataClassificationPanelProps {
  classifications: DataClassificationItem[];
  isLoading?: boolean;
  onUpdateClassification: (id: string, payload: DataClassificationUpdateRequest) => Promise<void>;
  onRefresh?: () => void;
}

export const DataClassificationPanel: React.FC<DataClassificationPanelProps> = ({
  classifications,
  isLoading = false,
  onUpdateClassification,
  onRefresh,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [level, setLevel] = useState("CONFIDENTIAL");
  const [masking, setMasking] = useState("MASK_PARTIAL");
  const [restrictedExport, setRestrictedExport] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const startEdit = (item: DataClassificationItem) => {
    setEditingId(item.classification_id);
    setLevel(item.classification_level);
    setMasking(item.masking_rule);
    setRestrictedExport(item.export_restricted);
  };

  const handleSave = async (id: string) => {
    setIsSubmitting(true);
    try {
      await onUpdateClassification(id, {
        classification_level: level,
        masking_rule: masking,
        export_restricted: restrictedExport,
      });
      setEditingId(null);
      if (onRefresh) onRefresh();
    } catch {
      // Handled
    } finally {
      setIsSubmitting(false);
    }
  };

  const getLevelBadge = (lvl: string) => {
    switch (lvl) {
      case "RESTRICTED":
        return <Badge variant="danger">RESTRICTED</Badge>;
      case "CONFIDENTIAL":
        return <Badge variant="warning">CONFIDENTIAL</Badge>;
      case "INTERNAL":
        return <Badge variant="navy">INTERNAL</Badge>;
      default:
        return <Badge variant="success">PUBLIC</Badge>;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Lock className="h-4 w-4 text-primary" />
            Data Classification & Citizen Privacy Controls (DPDP Compliant)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Define classification tiers, PII field masking policies (Aadhaar, phone, bank accounts), and data export locks.
          </p>
        </div>

        {onRefresh && (
          <Button variant="outline" size="sm" onClick={onRefresh} className="h-8 px-2">
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Grid */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Loading data classification registry...
          </div>
        ) : (
          classifications.map((item) => {
            const isEditing = editingId === item.classification_id;
            return (
              <div
                key={item.classification_id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {item.module}
                      </span>
                      {getLevelBadge(item.classification_level)}
                      <Badge variant="outline" className="text-[10px]">
                        {item.masking_rule}
                      </Badge>
                      {item.export_restricted && (
                        <span className="text-[9px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/20 px-1.5 py-0.5 rounded border border-rose-200">
                          Export Restricted
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono">
                      {item.entity_type} • {item.field_or_record_identifier}
                    </div>

                    <p className="text-[11px] text-slate-500">
                      {item.description || "Field-level governance masking constraint."}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!isEditing ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(item)}
                        className="text-xs h-7"
                      >
                        Configure Policy
                      </Button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingId(null)}
                          className="text-xs h-7"
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={isSubmitting}
                          onClick={() => handleSave(item.classification_id)}
                          className="text-xs h-7 font-bold gap-1"
                        >
                          <Save className="h-3 w-3" />
                          Save
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline Edit Controls */}
                {isEditing && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-white dark:bg-slate-900 p-3 rounded-lg">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Classification Level
                      </label>
                      <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      >
                        <option value="PUBLIC">PUBLIC</option>
                        <option value="INTERNAL">INTERNAL</option>
                        <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                        <option value="RESTRICTED">RESTRICTED</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        PII Masking Method
                      </label>
                      <select
                        value={masking}
                        onChange={(e) => setMasking(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      >
                        <option value="NONE">None (Cleartext to authorized)</option>
                        <option value="MASK_PARTIAL">Partial Mask (e.g. XXXXXX1234)</option>
                        <option value="MASK_FULL">Full Redaction (****)</option>
                        <option value="HASH">Cryptographic Hash</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Export Restrictions
                      </label>
                      <label className="flex items-center gap-2 mt-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={restrictedExport}
                          onChange={(e) => setRestrictedExport(e.target.checked)}
                          className="rounded text-primary h-4 w-4"
                        />
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Lock Dataset Export
                        </span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
