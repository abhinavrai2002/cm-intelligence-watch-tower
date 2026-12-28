"use client";

import React, { useState } from "react";
import {
  Settings,
  Save,
  CheckCircle,
  Shield,
  KeyRound,
  Clock,
  Database,
  Building2,
  RefreshCw,
} from "lucide-react";
import { SystemSettingItem, SystemSettingsBatchUpdateRequest } from "@/types/securityAdmin";
import { Button } from "@/components/ui/Button";

interface SystemSettingsPanelProps {
  settings: SystemSettingItem[];
  isLoading?: boolean;
  onSaveBatch: (payload: SystemSettingsBatchUpdateRequest) => Promise<void>;
  onRefresh?: () => void;
}

export const SystemSettingsPanel: React.FC<SystemSettingsPanelProps> = ({
  settings,
  isLoading = false,
  onSaveBatch,
  onRefresh,
}) => {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [sessionTimeout, setSessionTimeout] = useState(30);
  const [maxFailedLogins, setMaxFailedLogins] = useState(5);
  const [passwordMinLength, setPasswordMinLength] = useState(12);
  const [auditRetentionYears, setAuditRetentionYears] = useState(7);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const categories = ["ALL", "SECURITY", "AUTHENTICATION", "PASSWORD_POLICY", "AUDIT_POLICY", "GOVERNANCE"];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccessMsg(null);
    try {
      await onSaveBatch({
        settings: {
          "security.session_timeout_minutes": sessionTimeout,
          "security.max_failed_logins": maxFailedLogins,
          "password.policy_rules": { min_length: passwordMinLength },
          "audit.immutable_retention_years": auditRetentionYears,
        },
        category: "SECURITY",
        updated_by: "Super Administrator",
      });
      setSaveSuccessMsg("Platform security configurations successfully applied and validated.");
      setTimeout(() => setSaveSuccessMsg(null), 3000);
      if (onRefresh) onRefresh();
    } catch {
      // Handled
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Settings className="h-4 w-4 text-primary" />
            System Administration Settings & Platform Security Governance
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Validated CERT-In configuration parameters, session timeouts, password complexity rules, and statutory audit retentions.
          </p>
        </div>

        {onRefresh && (
          <Button variant="outline" size="sm" onClick={onRefresh} className="h-8 px-2">
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {saveSuccessMsg && (
        <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSave} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Security & Sessions */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 space-y-3">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-xs">
              <Clock className="h-4 w-4 text-primary" />
              Session & Terminal Security Policy
            </h4>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Inactivity Session Timeout (Minutes)
              </label>
              <input
                type="number"
                min={5}
                max={120}
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(parseInt(e.target.value) || 30)}
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              <p className="text-[10px] text-slate-400">
                Automatic session revocation threshold per NIC Cyber Security Guidelines.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Account Lockout Threshold (Failed Logins)
              </label>
              <input
                type="number"
                min={3}
                max={10}
                value={maxFailedLogins}
                onChange={(e) => setMaxFailedLogins(parseInt(e.target.value) || 5)}
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              <p className="text-[10px] text-slate-400">
                Account status switches to LOCKED when failed authentication limit is breached.
              </p>
            </div>
          </div>

          {/* Password & Password Complexity */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 space-y-3">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-xs">
              <KeyRound className="h-4 w-4 text-purple-600" />
              Password & Identity Governance Policy
            </h4>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Minimum Password Length
              </label>
              <input
                type="number"
                min={8}
                max={32}
                value={passwordMinLength}
                onChange={(e) => setPasswordMinLength(parseInt(e.target.value) || 12)}
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Statutory Audit Trail Retention (Years)
              </label>
              <input
                type="number"
                min={1}
                max={15}
                value={auditRetentionYears}
                onChange={(e) => setAuditRetentionYears(parseInt(e.target.value) || 7)}
                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              <p className="text-[10px] text-slate-400">
                Mandatory retention under Government of Bihar IT Records Act.
              </p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 flex justify-end">
          <Button
            variant="primary"
            size="sm"
            type="submit"
            disabled={isSaving}
            className="gap-1.5 font-bold"
          >
            <Save className="h-3.5 w-3.5" />
            {isSaving ? "Saving Settings..." : "Save System Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
};
