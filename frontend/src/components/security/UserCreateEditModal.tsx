"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  User,
  Mail,
  Phone,
  Shield,
  Building2,
  MapPin,
  Lock,
  Save,
  AlertCircle,
} from "lucide-react";
import { UserItem, RoleItem, UserCreateRequest, UserUpdateRequest } from "@/types/securityAdmin";
import { Button } from "@/components/ui/Button";

interface UserCreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserItem | null; // null if creating, existing user if editing
  roles: RoleItem[];
  onSave: (payload: any, isEdit: boolean) => Promise<void>;
}

export const UserCreateEditModal: React.FC<UserCreateEditModalProps> = ({
  isOpen,
  onClose,
  user,
  roles,
  onSave,
}) => {
  const isEdit = !!user;

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("Executive Officer");
  const [departmentName, setDepartmentName] = useState("Cabinet Secretariat Department");
  const [accessScope, setAccessScope] = useState("STATEWIDE");
  const [assignedDistrictName, setAssignedDistrictName] = useState("Patna");
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>(["ROLE-010"]);
  const [isSuperadmin, setIsSuperadmin] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const biharDistricts = [
    "Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Purnia", 
    "Saran", "Munger", "Rohtas", "Nalanda", "Samastipur", "Begusarai", 
    "East Champaran", "West Champaran", "Katihar", "Saharsa", "Sitamarhi"
  ];

  const biharDepartments = [
    "Cabinet Secretariat Department",
    "Information Technology Department",
    "Finance Department",
    "Health Department",
    "Education Department",
    "Revenue and Land Reforms Department",
    "Disaster Management Department",
    "Public Grievance Redressal Department",
    "Planning and Development Department",
    "Water Resources Department",
    "Road Construction Department",
    "Energy Department"
  ];

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setEmail(user.email);
      setFullName(user.full_name);
      setPhone(user.phone || "");
      setDesignation(user.designation);
      setDepartmentName(user.department_name || "Cabinet Secretariat Department");
      setAccessScope(user.access_scope);
      setAssignedDistrictName(user.assigned_district_name || "Patna");
      setSelectedRoleIds(user.roles?.map((r) => r.role_id) || ["ROLE-010"]);
      setIsSuperadmin(user.is_superadmin);
    } else {
      setUsername("");
      setEmail("");
      setFullName("");
      setPhone("");
      setDesignation("Executive Officer");
      setDepartmentName("Cabinet Secretariat Department");
      setAccessScope("STATEWIDE");
      setAssignedDistrictName("Patna");
      setSelectedRoleIds(["ROLE-010"]);
      setIsSuperadmin(false);
    }
    setErrorMsg(null);
  }, [user, isOpen]);

  if (!isOpen) return null;

  const toggleRole = (rid: string) => {
    if (selectedRoleIds.includes(rid)) {
      if (selectedRoleIds.length > 1) {
        setSelectedRoleIds(selectedRoleIds.filter((id) => id !== rid));
      }
    } else {
      setSelectedRoleIds([...selectedRoleIds, rid]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    const payload = isEdit
      ? {
          full_name: fullName,
          phone: phone || undefined,
          designation,
          department_name: departmentName,
          access_scope: accessScope,
          assigned_district_name: accessScope === "DISTRICT" ? assignedDistrictName : undefined,
          role_ids: selectedRoleIds,
        }
      : {
          username,
          email,
          full_name: fullName,
          phone: phone || undefined,
          designation,
          department_name: departmentName,
          access_scope: accessScope,
          assigned_district_name: accessScope === "DISTRICT" ? assignedDistrictName : undefined,
          role_ids: selectedRoleIds,
          is_superadmin: isSuperadmin,
        };

    try {
      await onSave(payload, isEdit);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to save user. Please verify input fields.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {isEdit ? `Edit User Profile: ${user?.username}` : "Onboard Governance User"}
              </h3>
              <p className="text-xs text-slate-500">
                Configure administrative credentials, departmental jurisdiction, and assigned roles.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Identity Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Username {!isEdit && "*"}
              </label>
              <input
                type="text"
                required
                disabled={isEdit}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. s.sharma.ias"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-60 font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Official Email {!isEdit && "*"}
              </label>
              <input
                type="email"
                required
                disabled={isEdit}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="officer@bihar.gov.in"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Dr. Sunil Sharma, IAS"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Official Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 94311 00000"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          {/* Department & Designation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Official Designation *
              </label>
              <input
                type="text"
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. District Magistrate, Patna"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Department
              </label>
              <select
                value={departmentName}
                onChange={(e) => setDepartmentName(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {biharDepartments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Territorial Access Scope */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-3">
            <span className="font-semibold text-slate-800 dark:text-slate-200 block">
              Territorial & Jurisdiction Scope
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Scope Tier</label>
                <select
                  value={accessScope}
                  onChange={(e) => setAccessScope(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                >
                  <option value="STATEWIDE">STATEWIDE (All 38 Districts)</option>
                  <option value="DISTRICT">DISTRICT (Single District Bound)</option>
                  <option value="DIVISION">DIVISION (Regional Commission)</option>
                  <option value="DEPARTMENT">DEPARTMENT (Single Department Only)</option>
                </select>
              </div>

              {accessScope === "DISTRICT" && (
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Assigned District</label>
                  <select
                    value={assignedDistrictName}
                    onChange={(e) => setAssignedDistrictName(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    {biharDistricts.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Role Assignments */}
          <div className="space-y-1.5">
            <label className="block font-semibold text-slate-700 dark:text-slate-300">
              Assigned Governance Roles ({selectedRoleIds.length} selected)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-1 border border-slate-200 dark:border-slate-700 rounded-lg">
              {roles.map((r) => {
                const isChecked = selectedRoleIds.includes(r.role_id);
                return (
                  <div
                    key={r.role_id}
                    onClick={() => toggleRole(r.role_id)}
                    className={`p-2 rounded cursor-pointer border text-xs transition-colors flex items-center gap-2 ${
                      isChecked
                        ? "bg-primary/10 border-primary text-slate-900 dark:text-slate-100 font-semibold"
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      readOnly
                      className="rounded text-primary h-3.5 w-3.5"
                    />
                    <span className="truncate">{r.role_name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Submit */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button variant="outline" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              disabled={isSubmitting}
              className="gap-1.5 font-bold"
            >
              <Save className="h-3.5 w-3.5" />
              {isSubmitting ? "Saving..." : isEdit ? "Update User" : "Create User"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
