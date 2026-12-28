"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Flame,
  ArrowUpRight,
  Plus,
  Edit,
} from "lucide-react";
import {
  InvestmentBottleneckItem,
  InvestmentBottleneckCreateRequest,
  InvestmentBottleneckUpdateRequest,
} from "@/types/economicIntelligence";

interface InvestmentBottleneckPanelProps {
  bottlenecks: InvestmentBottleneckItem[];
  onCreateBottleneck?: (payload: InvestmentBottleneckCreateRequest) => Promise<void>;
  onUpdateBottleneck?: (bottleneckId: string, payload: InvestmentBottleneckUpdateRequest) => Promise<void>;
  loading?: boolean;
}

export function InvestmentBottleneckPanel({
  bottlenecks,
  onCreateBottleneck,
  onUpdateBottleneck,
  loading = false,
}: InvestmentBottleneckPanelProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [editingBottleneck, setEditingBottleneck] = useState<InvestmentBottleneckItem | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [newStatus, setNewStatus] = useState<"OPEN" | "IN_PROGRESS" | "ESCALATED" | "RESOLVED">("IN_PROGRESS");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filtered = bottlenecks.filter((b) => {
    const matchesSearch =
      b.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.triggering_rule.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = selectedSeverity === "ALL" || b.severity === selectedSeverity;
    const matchesStatus = selectedStatus === "ALL" || b.status === selectedStatus;
    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const criticalCount = bottlenecks.filter((b) => b.severity === "CRITICAL" && b.status !== "RESOLVED").length;
  const highCount = bottlenecks.filter((b) => b.severity === "HIGH" && b.status !== "RESOLVED").length;
  const openCount = bottlenecks.filter((b) => b.status === "OPEN").length;
  const resolvedCount = bottlenecks.filter((b) => b.status === "RESOLVED").length;

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBottleneck || !onUpdateBottleneck) return;
    try {
      setIsSubmitting(true);
      await onUpdateBottleneck(editingBottleneck.bottleneck_id, {
        status: newStatus,
        resolution_notes: resolutionNotes,
        resolved_date: newStatus === "RESOLVED" ? new Date().toISOString().split("T")[0] : undefined,
      });
      setEditingBottleneck(null);
    } catch (err) {
      console.error("Failed to update bottleneck:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Badges */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            Industrial Project Bottlenecks & Escalation Radar
          </h3>
          <p className="text-xs text-muted-foreground">
            Rule-based detection of statutory, environmental, railway, power, and land-handover delays
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs flex-wrap">
          <span className="px-2.5 py-1 rounded-md bg-rose-500/10 text-rose-600 font-semibold border border-rose-500/20">
            {criticalCount} Critical Active
          </span>
          <span className="px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-600 font-semibold border border-amber-500/20">
            {highCount} High Priority
          </span>
          <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-600 font-semibold border border-emerald-500/20">
            {resolvedCount} Resolved
          </span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-muted/30 p-2.5 rounded-lg border border-border/50">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search project, issue category, or rule..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
          />
        </div>

        <select
          value={selectedSeverity}
          onChange={(e) => setSelectedSeverity(e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Severities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="text-xs rounded-md bg-background border border-border px-2.5 py-1.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="ESCALATED">Escalated to CS / CM</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      {/* Bottlenecks List */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 bg-card border border-border/60 rounded-lg animate-pulse" />
          ))
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted-foreground bg-card border border-border/60 rounded-lg">
            No active project bottlenecks matching filter criteria.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.bottleneck_id}
              className={`p-4 rounded-lg border transition-all ${
                item.severity === "CRITICAL"
                  ? "bg-rose-500/5 border-rose-500/30"
                  : item.severity === "HIGH"
                  ? "bg-amber-500/5 border-amber-500/30"
                  : "bg-card border-border/70"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      item.severity === "CRITICAL"
                        ? "bg-rose-500/20 text-rose-600"
                        : item.severity === "HIGH"
                        ? "bg-amber-500/20 text-amber-600"
                        : "bg-blue-500/20 text-blue-600"
                    }`}
                  >
                    {item.severity}
                  </span>
                  <span className="text-xs font-bold text-foreground">
                    {item.project_name}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    ({item.investment_id})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                      item.status === "RESOLVED"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        : item.status === "ESCALATED"
                        ? "bg-purple-500/10 text-purple-600 border-purple-500/20"
                        : item.status === "IN_PROGRESS"
                        ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                        : "bg-rose-500/10 text-rose-600 border-rose-500/20"
                    }`}
                  >
                    {item.status.replace(/_/g, " ")}
                  </span>

                  {onUpdateBottleneck && (
                    <button
                      onClick={() => {
                        setEditingBottleneck(item);
                        setResolutionNotes(item.resolution_notes || "");
                        setNewStatus(item.status);
                      }}
                      className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted"
                      title="Update bottleneck"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="text-muted-foreground font-medium">
                  Category: <span className="text-foreground">{item.category.replace(/_/g, " ")}</span>
                </div>
                <p className="text-foreground/90 leading-relaxed">{item.description}</p>

                <div className="p-2.5 rounded bg-background/80 border border-border/50 text-[11px] space-y-1 mt-2">
                  <div className="text-muted-foreground">
                    Triggering Engine Rule:{" "}
                    <span className="font-mono text-primary font-medium">{item.triggering_rule}</span>
                  </div>
                  {item.resolution_notes && (
                    <div className="text-foreground">
                      <span className="text-muted-foreground">Governance Action Taken: </span>
                      {item.resolution_notes}
                    </div>
                  )}
                  <div className="flex justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/30">
                    <span>Identified: {item.identified_date}</span>
                    <span>Target Resolution: {item.expected_resolution_date || "Open"}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Modal / Dialog */}
      {editingBottleneck && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-xl p-5 w-full max-w-lg space-y-4 shadow-xl">
            <h4 className="text-sm font-bold text-foreground">
              Update Bottleneck Resolution: {editingBottleneck.bottleneck_id}
            </h4>
            <div className="text-xs text-muted-foreground">
              {editingBottleneck.project_name} ({editingBottleneck.category})
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-foreground block mb-1">
                  Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="ESCALATED">ESCALATED TO CS / CM</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-foreground block mb-1">
                  Resolution Notes & Administrative Interventions
                </label>
                <textarea
                  rows={3}
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Record coordination meeting with railway/pollution board/BIADA..."
                  className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBottleneck(null)}
                  className="px-3 py-1.5 text-xs rounded border border-border text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-3 py-1.5 text-xs rounded bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Save Resolution"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
