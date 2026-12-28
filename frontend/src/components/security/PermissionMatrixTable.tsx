"use client";

import React, { useState } from "react";
import {
  Layers,
  Save,
  Check,
  X,
  Search,
  Filter,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";
import {
  RoleItem,
  PermissionMatrixResponse,
  RolePermissionUpdateRequest,
} from "@/types/securityAdmin";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface PermissionMatrixTableProps {
  matrixData: PermissionMatrixResponse;
  isLoading?: boolean;
  onUpdateMatrix: (payload: RolePermissionUpdateRequest) => Promise<void>;
  onRefresh?: () => void;
}

export const PermissionMatrixTable: React.FC<PermissionMatrixTableProps> = ({
  matrixData,
  isLoading = false,
  onUpdateMatrix,
  onRefresh,
}) => {
  const [selectedRoleCode, setSelectedRoleCode] = useState<string>("CM_OFFICE");
  const [moduleFilter, setModuleFilter] = useState<string>("ALL");
  const [localMatrix, setLocalMatrix] = useState<Record<string, Record<string, string[]>>>(
    matrixData.matrix
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Sync if matrixData updates
  React.useEffect(() => {
    setLocalMatrix(matrixData.matrix);
  }, [matrixData]);

  const selectedRole = matrixData.roles.find((r) => r.role_code === selectedRoleCode) || matrixData.roles[0];

  const actions = ["VIEW", "CREATE", "EDIT", "DELETE", "APPROVE", "VERIFY", "EXPORT", "ASSIGN", "MANAGE"];
  const modules = [
    "DASHBOARD",
    "NATIONAL_RANKING",
    "ANNOUNCEMENTS",
    "DISTRICTS",
    "DIVISIONS",
    "DEPARTMENTS",
    "ECONOMIC",
    "GRIEVANCES",
    "MEDIA",
    "EMERGENCY",
    "FINANCIAL",
    "INNOVATION",
    "AI_INTELLIGENCE",
    "CM_DIRECTIVES",
    "REPORTS",
    "SECURITY_ADMIN",
  ];

  const filteredModules = modules.filter(
    (m) => moduleFilter === "ALL" || m === moduleFilter
  );

  const isGranted = (mod: string, act: string): boolean => {
    const roleMap = localMatrix[selectedRoleCode];
    if (!roleMap) return false;
    const actionsGranted = roleMap[mod] || [];
    return actionsGranted.includes(act);
  };

  const togglePermission = (mod: string, act: string) => {
    const currentRoleMap = { ...(localMatrix[selectedRoleCode] || {}) };
    const currentActions = [...(currentRoleMap[mod] || [])];

    let newActions: string[];
    if (currentActions.includes(act)) {
      newActions = currentActions.filter((a) => a !== act);
    } else {
      newActions = [...currentActions, act];
    }

    currentRoleMap[mod] = newActions;
    setLocalMatrix({
      ...localMatrix,
      [selectedRoleCode]: currentRoleMap,
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccessMsg(null);

    // compile granted permission codes e.g. "reports:export"
    const roleMap = localMatrix[selectedRoleCode] || {};
    const codes: string[] = [];
    for (const [mod, acts] of Object.entries(roleMap)) {
      for (const act of acts) {
        codes.push(`${mod.toLowerCase()}:${act.toLowerCase()}`);
      }
    }

    try {
      await onUpdateMatrix({
        role_id: selectedRole.role_id,
        granted_permissions: codes,
      });
      setSaveSuccessMsg(`Permissions saved for role ${selectedRole.role_name}.`);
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
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" />
            Visual Permission Matrix (16 Modules × 9 Actions)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enforce role-based access control, export restrictions, and executive sign-off authority.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Role selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Role:
            </span>
            <select
              value={selectedRoleCode}
              onChange={(e) => setSelectedRoleCode(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-slate-900 dark:text-slate-100"
            >
              {matrixData.roles.map((r) => (
                <option key={r.role_code} value={r.role_code}>
                  [{r.role_code}] {r.role_name}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="text-xs h-8 px-3 gap-1.5 font-bold bg-emerald-600 hover:bg-emerald-700 border-emerald-600"
          >
            <Save className="h-3.5 w-3.5" />
            {isSaving ? "Saving..." : "Save Matrix"}
          </Button>
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Module filter tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setModuleFilter("ALL")}
          className={`px-2.5 py-1 rounded-md border font-medium transition-colors ${
            moduleFilter === "ALL"
              ? "bg-primary text-white border-primary"
              : "bg-white dark:bg-slate-800 border-slate-200 text-slate-600"
          }`}
        >
          All 16 Modules
        </button>
        {modules.slice(0, 6).map((m) => (
          <button
            key={m}
            onClick={() => setModuleFilter(m)}
            className={`px-2.5 py-1 rounded-md border font-medium transition-colors whitespace-nowrap ${
              moduleFilter === m
                ? "bg-primary text-white border-primary"
                : "bg-white dark:bg-slate-800 border-slate-200 text-slate-600"
            }`}
          >
            {m.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* The Matrix Table */}
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold">
              <th className="py-2.5 px-3 whitespace-nowrap">Governance Module</th>
              {actions.map((act) => (
                <th key={act} className="py-2.5 px-2 text-center whitespace-nowrap text-[11px]">
                  {act}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredModules.map((mod) => (
              <tr key={mod} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {mod.replace("_", " ")}
                </td>
                {actions.map((act) => {
                  const granted = isGranted(mod, act);
                  return (
                    <td key={act} className="py-2.5 px-2 text-center align-middle">
                      <button
                        type="button"
                        onClick={() => togglePermission(mod, act)}
                        className={`w-6 h-6 rounded flex items-center justify-center mx-auto transition-all ${
                          granted
                            ? "bg-emerald-500 text-white shadow-2xs hover:bg-emerald-600"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                        }`}
                        title={`${granted ? "Revoke" : "Grant"} ${act} on ${mod}`}
                      >
                        {granted ? <Check className="h-3.5 w-3.5" /> : <X className="h-3 w-3" />}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
