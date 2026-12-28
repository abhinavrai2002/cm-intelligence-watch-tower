"use client";

import React, { useState } from "react";
import {
  Search,
  Filter,
  Users,
  UserPlus,
  KeyRound,
  Shield,
  Lock,
  Unlock,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit2,
  MapPin,
  Building2,
} from "lucide-react";
import { UserItem, AccountStatus } from "@/types/securityAdmin";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface UserManagementTableProps {
  users: UserItem[];
  isLoading?: boolean;
  onViewUser: (userId: string) => void;
  onEditUser: (user: UserItem) => void;
  onToggleStatus: (userId: string, currentStatus: string) => void;
  onResetPassword: (user: UserItem) => void;
  onOpenCreateModal: () => void;
  onRefresh?: () => void;
}

export const UserManagementTable: React.FC<UserManagementTableProps> = ({
  users,
  isLoading = false,
  onViewUser,
  onEditUser,
  onToggleStatus,
  onResetPassword,
  onOpenCreateModal,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [scopeFilter, setScopeFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.designation.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || u.account_status === statusFilter;

    const matchesScope =
      scopeFilter === "ALL" || u.access_scope === scopeFilter;

    return matchesSearch && matchesStatus && matchesScope;
  });

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge variant="success">Active</Badge>;
      case "LOCKED":
        return <Badge variant="danger">Locked</Badge>;
      case "SUSPENDED":
        return <Badge variant="warning">Suspended</Badge>;
      case "INACTIVE":
        return <Badge variant="secondary">Inactive</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getScopeBadge = (scope: string, district?: string | null) => {
    if (scope === "STATEWIDE") {
      return (
        <Badge variant="navy" className="text-[10px]">
          STATEWIDE
        </Badge>
      );
    }
    if (scope === "DISTRICT") {
      return (
        <Badge variant="saffron" className="text-[10px]">
          DISTRICT ({district || "Assigned"})
        </Badge>
      );
    }
    if (scope === "DIVISION") {
      return (
        <Badge variant="default" className="text-[10px]">
          DIVISION
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-[10px]">
        {scope}
      </Badge>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search users by name, username, email, designation..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-hidden"
          >
            <option value="ALL">All Account Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="LOCKED">Locked</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          {/* Scope Filter */}
          <select
            value={scopeFilter}
            onChange={(e) => {
              setScopeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-hidden"
          >
            <option value="ALL">All Scopes</option>
            <option value="STATEWIDE">Statewide</option>
            <option value="DISTRICT">District Level</option>
            <option value="DIVISION">Division Level</option>
            <option value="DEPARTMENT">Department Level</option>
          </select>

          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              className="text-xs h-9 px-2.5"
              title="Refresh directory"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            onClick={onOpenCreateModal}
            className="text-xs h-9 px-3 gap-1.5 font-bold shadow-2xs bg-primary"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add User
          </Button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
              <th className="py-2.5 px-3">User & Officer Details</th>
              <th className="py-2.5 px-3">Assigned Role(s)</th>
              <th className="py-2.5 px-3">Territorial / Dept Scope</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Last Active Login</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  <div className="flex items-center justify-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                    <span>Loading user directory...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500">
                  No users match the search criteria.
                </td>
              </tr>
            ) : (
              paginatedUsers.map((u) => (
                <tr
                  key={u.user_id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                >
                  {/* User info */}
                  <td className="py-3 px-3 align-top max-w-xs">
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-navy-900 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                        {u.full_name.charAt(0)}
                      </div>
                      <div>
                        <div
                          className="font-bold text-slate-900 dark:text-slate-100 hover:text-primary cursor-pointer"
                          onClick={() => onViewUser(u.user_id)}
                        >
                          {u.full_name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          @{u.username} • {u.email}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {u.designation}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Roles */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <div className="flex flex-wrap gap-1">
                      {u.roles?.map((r) => (
                        <Badge
                          key={r.role_code}
                          variant="navy"
                          className="text-[10px]"
                        >
                          {r.role_name}
                        </Badge>
                      ))}
                    </div>
                    {u.is_superadmin && (
                      <span className="block text-[9px] font-bold text-rose-600 mt-1 uppercase">
                        Superadmin Authority
                      </span>
                    )}
                  </td>

                  {/* Scope */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    {getScopeBadge(u.access_scope, u.assigned_district_name)}
                    {u.department_name && (
                      <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-1 truncate max-w-[140px]">
                        <Building2 className="h-3 w-3 text-slate-400 shrink-0" />
                        <span>{u.department_name}</span>
                      </div>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    {getStatusBadge(u.account_status)}
                    {u.failed_login_attempts > 0 && (
                      <span className="block text-[10px] text-rose-500 mt-0.5">
                        {u.failed_login_attempts} failed attempts
                      </span>
                    )}
                  </td>

                  {/* Last Login */}
                  <td className="py-3 px-3 align-top whitespace-nowrap">
                    <div className="text-slate-700 dark:text-slate-300">
                      {u.last_login_at
                        ? new Date(u.last_login_at).toLocaleString()
                        : "Never"}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Joined {new Date(u.created_at).toLocaleDateString()}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-3 align-top text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onViewUser(u.user_id)}
                        className="h-7 px-2 text-[11px] gap-1"
                        title="View Full Profile"
                      >
                        <Eye className="h-3 w-3" />
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEditUser(u)}
                        className="h-7 px-2 text-[11px] gap-1"
                        title="Edit User Profile"
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onToggleStatus(u.user_id, u.account_status)}
                        className={`h-7 px-2 text-[11px] ${
                          u.account_status === "LOCKED"
                            ? "text-emerald-600 hover:text-emerald-700"
                            : "text-amber-600 hover:text-amber-700"
                        }`}
                        title={u.account_status === "LOCKED" ? "Unlock Account" : "Lock Account"}
                      >
                        {u.account_status === "LOCKED" ? (
                          <Unlock className="h-3 w-3" />
                        ) : (
                          <Lock className="h-3 w-3" />
                        )}
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onResetPassword(u)}
                        className="h-7 px-2 text-[11px] text-slate-600 hover:text-primary"
                        title="Reset Password"
                      >
                        <KeyRound className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div>
          Showing{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {filteredUsers.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
          </span>{" "}
          to{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {Math.min(currentPage * itemsPerPage, filteredUsers.length)}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {filteredUsers.length}
          </span>{" "}
          registered users
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="h-7 px-2"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <span className="px-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            className="h-7 px-2"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
