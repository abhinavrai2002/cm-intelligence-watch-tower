"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Settings,
  ShieldCheck,
  Server,
  Database,
  ExternalLink,
  CheckCircle2,
  RefreshCw,
  Lock,
  ArrowRight,
  ShieldAlert,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/shared/SectionCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SystemService } from "@/services/systemService";
import { SystemInfoResponse, HealthResponse } from "@/types";
import { API_CONFIG } from "@/config/api.config";
import { SystemHealthPanel } from "@/components/system/SystemHealthPanel";

export default function SettingsPage() {
  const [systemInfo, setSystemInfo] = useState<SystemInfoResponse | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSystemData = async () => {
    setLoading(true);
    try {
      const [info, h] = await Promise.all([
        SystemService.getSystemInfo(),
        SystemService.getHealth(),
      ]);
      setSystemInfo(info);
      setHealth(h);
    } catch {
      // Graceful fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSystemData();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administration & Platform Configuration"
        description="Core infrastructure configuration, API communication endpoints, database adapters, and role-based access control."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "System Administration" },
        ]}
        statusLabel="Platform Ops"
        action={
          <Button variant="outline" size="sm" onClick={fetchSystemData}>
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Check Connection
          </Button>
        }
      />

      {/* Phase 17: Production System Health & Diagnostics Telemetry */}
      <SystemHealthPanel />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* API & Backend Status Card */}
        <SectionCard
          title="Backend Service Status"
          description="Operational parameters of the FastAPI backend service"
          badge={
            health?.status === "healthy" ? (
              <Badge variant="success">Online • Healthy</Badge>
            ) : (
              <Badge variant="warning">Disconnected / Offline</Badge>
            )
          }
        >
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded bg-slate-50 border border-slate-100">
              <span className="text-slate-500">API Base URL</span>
              <code className="font-mono text-navy-900 font-bold">
                {API_CONFIG.baseUrl}
              </code>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Service Name</span>
              <span className="font-semibold text-slate-800">
                {systemInfo?.platform_name || "CM Intelligence Watchtower API"}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Environment</span>
              <span className="font-mono font-medium text-slate-700 uppercase">
                {systemInfo?.environment || "Development"}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Data Source Mode</span>
              <Badge variant="warning">
                {systemInfo?.demo_mode ? "DEMO REPOSITORY MODE" : "LIVE DB"}
              </Badge>
            </div>
            <div className="pt-2">
              <a
                href="http://localhost:8000/docs"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-navy-900 font-semibold hover:underline"
              >
                <span>Open FastAPI Interactive Swagger Documentation</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </SectionCard>

        {/* Security & Access Architecture */}
        <SectionCard
          title="Security & RBAC Architecture"
          description="Role-based authorization and modular authentication scaffold"
          badge={<Badge variant="navy">Enterprise Security</Badge>}
        >
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg border border-slate-200 bg-white space-y-1.5">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-navy-700" />
                <span className="font-bold text-slate-900">Supported Roles</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Super Admin, CM Office Executive, Chief Secretary, Department Secretary,
                District Magistrate (DM), and Lead Analyst.
              </p>
            </div>

            <div className="p-3 rounded-lg border border-slate-200 bg-white space-y-1.5">
              <div className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-navy-700" />
                <span className="font-bold text-slate-900">Database Adapter</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                PostgreSQL with SQLAlchemy 2.0 Async Session + Alembic schema migrations.
                Phase 1 is configured with repository demonstration stubs.
              </p>
            </div>

            <div className="p-3 rounded-lg border border-slate-200 bg-white space-y-1.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span className="font-bold text-slate-900">Audit & Compliance</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Immutable audit logging on all query access and executive directive modifications.
              </p>
            </div>

            <div className="pt-2">
              <Link
                href="/security-admin"
                className="inline-flex items-center justify-between w-full p-2.5 rounded-lg bg-navy-900 text-white hover:bg-navy-800 transition-colors font-semibold text-xs shadow-sm"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Launch Phase 16: Security & Administration Portal</span>
                </span>
                <ArrowRight className="w-4 h-4 text-slate-300" />
              </Link>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
