"use client";

import React from "react";
import Link from "next/link";
import {
  Layers,
  ArrowRight,
  Database,
  CheckCircle2,
  Cpu,
  Clock,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/shared/SectionCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface SpecItem {
  label: string;
  value: string;
}

interface ModulePlaceholderProps {
  moduleNumber: number;
  moduleCode: string;
  title: string;
  description: string;
  category: string;
  plannedPhase?: number;
  dataSources: string[];
  plannedCapabilities: string[];
  sampleKpis: { label: string; value: string; status?: string }[];
}

export function ModulePlaceholder({
  moduleNumber,
  moduleCode,
  title,
  description,
  category,
  plannedPhase = 2,
  dataSources,
  plannedCapabilities,
  sampleKpis,
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Intelligence Modules" },
          { label: title },
        ]}
        statusLabel={`Phase 1 Foundation • ${moduleCode}`}
        action={
          <Link href="/">
            <Button variant="outline" size="sm">
              ← Return to Dashboard
            </Button>
          </Link>
        }
      />

      {/* Development Status Banner */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-navy-900 uppercase tracking-wider">
              CORE INTELLIGENCE MODULE {moduleNumber}
            </span>
            <Badge variant="warning" className="text-[10px]">
              Foundation Scaffolded • Implementation in Phase {plannedPhase}
            </Badge>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            Category: {category}
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed max-w-4xl">
          The routing, API communication layer, type definitions, and institutional UI shell
          for <strong>{title}</strong> have been established in Phase 1. Real-time data connectors,
          analytical pipelines, and AI scoring algorithms will be activated in upcoming development phases.
        </p>
      </div>

      {/* Planned KPIs Preview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {sampleKpis.map((kpi, idx) => (
          <div
            key={idx}
            className="p-4 rounded-lg bg-white border border-slate-200/90 shadow-2xs space-y-1"
          >
            <span className="text-xs font-medium text-slate-500 block">
              {kpi.label}
            </span>
            <p className="text-xl font-bold text-navy-900">{kpi.value}</p>
            <span className="text-[10px] text-slate-400 font-mono block">
              Simulated Telemetry Target
            </span>
          </div>
        ))}
      </div>

      {/* Two Column Architecture Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Planned Analytical Capabilities */}
        <SectionCard
          title="Planned Analytical Capabilities"
          description="Features scoped for production deployment"
          badge={<Badge variant="default">Specifications</Badge>}
        >
          <ul className="space-y-2.5 text-xs text-slate-700">
            {plannedCapabilities.map((cap, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span className="leading-relaxed">{cap}</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        {/* Integrated Data Sources */}
        <SectionCard
          title="Data Connectors & Pipelines"
          description="Primary departmental and central registry sources"
          badge={<Badge variant="outline">Data Ingestion</Badge>}
        >
          <div className="space-y-2 text-xs">
            {dataSources.map((ds, i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 p-2 rounded bg-slate-50 border border-slate-100"
              >
                <Database className="w-3.5 h-3.5 text-navy-700 shrink-0" />
                <span className="font-medium text-slate-800">{ds}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <span className="text-[11px] text-slate-500">
              Protocol: REST Webhooks, SFTP Batch Ingestion & Apache Kafka Telemetry
            </span>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
