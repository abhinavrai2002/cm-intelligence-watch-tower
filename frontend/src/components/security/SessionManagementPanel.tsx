"use client";

import React from "react";
import {
  Radio,
  PowerOff,
  Laptop,
  Clock,
  Shield,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { UserSessionItem } from "@/types/securityAdmin";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface SessionManagementPanelProps {
  sessions: UserSessionItem[];
  isLoading?: boolean;
  onRevokeSession: (sessionId: string) => Promise<void>;
  onRefresh?: () => void;
}

export const SessionManagementPanel: React.FC<SessionManagementPanelProps> = ({
  sessions,
  isLoading = false,
  onRevokeSession,
  onRefresh,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Radio className="h-4 w-4 text-emerald-600" />
            Active Session Telemetry & Terminal Security
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time tracking of authenticated user tokens, terminal IP addresses, and instantaneous token revocation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh} className="h-8 px-2">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          )}
          <Badge variant="success" className="text-xs font-bold px-2 py-0.5">
            {sessions.filter((s) => s.session_status === "ACTIVE").length} Active Sessions
          </Badge>
        </div>
      </div>

      {/* Grid of Sessions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {isLoading ? (
          <div className="col-span-full py-8 text-center text-xs text-slate-400">
            Loading active sessions...
          </div>
        ) : sessions.length === 0 ? (
          <div className="col-span-full py-8 text-center text-xs text-slate-400">
            No active sessions registered.
          </div>
        ) : (
          sessions.map((sess) => (
            <div
              key={sess.session_id}
              className={`p-4 rounded-xl border transition-all space-y-2.5 ${
                sess.session_status === "ACTIVE"
                  ? "bg-slate-50/70 dark:bg-slate-850 border-slate-200 dark:border-slate-800"
                  : "bg-slate-100 dark:bg-slate-900 border-slate-200 opacity-60"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                      {sess.full_name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      @{sess.username}
                    </span>
                    {sess.is_current && (
                      <Badge variant="navy" className="text-[9px]">
                        Current Device
                      </Badge>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono mt-0.5 flex items-center gap-1.5">
                    <Laptop className="h-3 w-3 text-slate-400" />
                    <span>{sess.device_info || "NIC Workstation"}</span>
                  </div>
                </div>

                <Badge
                  variant={sess.session_status === "ACTIVE" ? "success" : "secondary"}
                  className="text-[10px]"
                >
                  {sess.session_status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 border-t border-slate-200 dark:border-slate-800/80 pt-2">
                <div>
                  <span className="text-slate-400 block">IP Address:</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                    {sess.ip_address || "10.15.1.10"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Last Active:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {new Date(sess.last_active_at).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {sess.session_status === "ACTIVE" && (
                <div className="pt-1 flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onRevokeSession(sess.session_id)}
                    className="h-7 text-xs font-semibold gap-1 text-rose-600 hover:bg-rose-50 border-rose-200"
                  >
                    <PowerOff className="h-3 w-3" />
                    Revoke Session
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
