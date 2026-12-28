"use client";

import React from "react";
import {
  Database,
  CheckCircle2,
  Clock,
  ShieldCheck,
  RefreshCw,
  Layers,
  Server,
  Building2,
} from "lucide-react";
import { FinancialDataSourceItem } from "@/types/financialIntelligence";

interface FinancialDataSourcesPanelProps {
  sources: FinancialDataSourceItem[];
  onRefresh?: () => void;
}

export const FinancialDataSourcesPanel: React.FC<FinancialDataSourcesPanelProps> = ({
  sources,
  onRefresh,
}) => {
  return (
    <div className="rounded-xl border border-border/60 bg-card/70 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Authoritative Financial Data Sources & Audit Registry
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Inter-system telemetry integration with State Treasury, Reserve Bank of India, PFMS, and Comptroller & Auditor General
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-secondary/40 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Sync All Gateways</span>
            </button>
          )}
        </div>
      </div>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sources.map((src) => (
          <div
            key={src.source_id}
            className="rounded-xl border border-border/60 bg-secondary/20 p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="rounded-lg p-2 bg-primary/10 border border-primary/20 text-primary">
                  <Server className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground text-sm">
                    {src.source_name}
                  </h4>
                  <p className="text-[11px] text-muted-foreground font-mono">
                    {src.source_type} • Ref: {src.source_reference}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="h-3 w-3" />
                {src.verification_status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-border/40">
              <div>
                <span className="text-[10px] text-muted-foreground block">Ledger Records Synced</span>
                <span className="font-mono font-bold text-foreground">
                  {src.record_count.toLocaleString()} Transactions
                </span>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground block">Data Quality Status</span>
                <span className="font-medium text-emerald-400">
                  {src.data_quality_status}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
              <span>Last Gateway Poll: <strong className="text-foreground font-mono">{src.last_imported_date}</strong></span>
              {src.reviewer_name && <span>Auditor: {src.reviewer_name}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
