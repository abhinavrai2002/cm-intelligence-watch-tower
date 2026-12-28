"use client";

import React, { useState } from "react";
import {
  KeyRound,
  Shield,
  Plus,
  Users,
  Layers,
  ChevronRight,
  CheckCircle,
  Copy,
  Trash2,
  Edit2,
  Lock,
} from "lucide-react";
import { RoleItem, RoleCreateRequest } from "@/types/securityAdmin";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface RoleManagementPanelProps {
  roles: RoleItem[];
  isLoading?: boolean;
  onSelectRole: (roleId: string) => void;
  onCreateRole: (payload: RoleCreateRequest) => Promise<void>;
  onDeleteRole?: (roleId: string) => Promise<void>;
  onRefresh?: () => void;
}

export const RoleManagementPanel: React.FC<RoleManagementPanelProps> = ({
  roles,
  isLoading = false,
  onSelectRole,
  onCreateRole,
  onDeleteRole,
  onRefresh,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [roleName, setRoleName] = useState("");
  const [roleCode, setRoleCode] = useState("");
  const [description, setDescription] = useState("");
  const [hierarchyLevel, setHierarchyLevel] = useState(9);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onCreateRole({
        role_name: roleName,
        role_code: roleCode.toUpperCase().replace(/\s+/g, "_"),
        description,
        hierarchy_level: hierarchyLevel,
        permission_codes: ["dashboard:view", "reports:view"],
      });
      setIsModalOpen(false);
      setRoleName("");
      setRoleCode("");
      setDescription("");
      if (onRefresh) onRefresh();
    } catch {
      // Handled
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-purple-600" />
            Governance Role Hierarchy & Authorization Architecture
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            12 standardized administrative templates with hierarchical clearance levels and permission bundles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="navy" className="text-xs font-bold px-2 py-0.5">
            {roles.length} Defined Roles
          </Badge>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            className="text-xs h-8 px-3 gap-1 font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            New Custom Role
          </Button>
        </div>
      </div>

      {/* Role Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-400">
            Loading governance roles...
          </div>
        ) : (
          roles.map((r) => (
            <div
              key={r.role_id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 hover:border-purple-300 dark:hover:border-purple-800 hover:shadow-xs transition-all flex flex-col justify-between space-y-3 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-bold text-purple-600">
                      Level {r.hierarchy_level}
                    </span>
                    {r.is_system_role && (
                      <Badge variant="outline" className="text-[9px]">
                        System
                      </Badge>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">
                    {r.role_code}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-purple-600 transition-colors">
                  {r.role_name}
                </h4>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {r.description || "No description provided."}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 space-y-2 text-[10px]">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    Assigned Users:
                  </span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    {r.user_count} officers
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-400">
                  <span className="flex items-center gap-1">
                    <Layers className="h-3 w-3" />
                    Granted Permissions:
                  </span>
                  <span className="font-bold text-emerald-600">
                    {r.permission_count} actions
                  </span>
                </div>

                <div className="pt-1 flex items-center justify-between gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSelectRole(r.role_id)}
                    className="w-full h-7 text-xs font-semibold gap-1 text-purple-600 hover:bg-purple-50"
                  >
                    View Permissions
                    <ChevronRight className="h-3 w-3 ml-auto" />
                  </Button>

                  {!r.is_system_role && onDeleteRole && (
                    <button
                      onClick={() => onDeleteRole(r.role_id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete Custom Role"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Role Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <KeyRound className="h-4 w-4 text-purple-600" />
                Define Custom Governance Role
              </h4>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Role Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. State Relief Auditor"
                  value={roleName}
                  onChange={(e) => {
                    setRoleName(e.target.value);
                    if (!roleCode) {
                      setRoleCode(e.target.value.toUpperCase().replace(/\s+/g, "_"));
                    }
                  }}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Role Code Identifier *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. STATE_RELIEF_AUDITOR"
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value.toUpperCase())}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Hierarchy Clearance Level
                </label>
                <select
                  value={hierarchyLevel}
                  onChange={(e) => setHierarchyLevel(parseInt(e.target.value))}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value={5}>Level 5 - Secretary Grade</option>
                  <option value={7}>Level 7 - Divisional Grade</option>
                  <option value={8}>Level 8 - District Magistrate Grade</option>
                  <option value={9}>Level 9 - Nodal Officer Grade</option>
                  <option value={10}>Level 10 - Analyst Grade</option>
                  <option value={12}>Level 12 - Observer Grade</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Role Purpose & Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  placeholder="State the jurisdiction, responsibilities and audit scope for this role..."
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={isSubmitting} className="font-bold">
                  {isSubmitting ? "Creating..." : "Save Role"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
