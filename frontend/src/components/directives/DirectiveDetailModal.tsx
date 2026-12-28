"use client";

import React, { useState } from "react";
import {
  X,
  FileText,
  Users,
  CheckSquare,
  Activity,
  ShieldCheck,
  History,
  AlertTriangle,
  Upload,
  Plus,
  Send,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  CMDirectiveDetailItem,
  DirectiveTransitionRequest,
  DirectiveAssignmentCreateRequest,
  DirectiveTaskCreateRequest,
  DirectiveProgressUpdateRequest,
  DirectiveEvidenceCreateRequest,
  DirectiveVerificationCreateRequest,
} from "@/types/cmDirectives";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface DirectiveDetailModalProps {
  directive: CMDirectiveDetailItem;
  isOpen: boolean;
  onClose: () => void;
  onTransitionStatus: (directiveId: string, payload: DirectiveTransitionRequest) => Promise<void>;
  onAssignDepartment: (directiveId: string, payload: DirectiveAssignmentCreateRequest) => Promise<void>;
  onCreateTask: (directiveId: string, payload: DirectiveTaskCreateRequest) => Promise<void>;
  onAddProgressUpdate: (directiveId: string, payload: DirectiveProgressUpdateRequest) => Promise<void>;
  onSubmitEvidence: (directiveId: string, payload: DirectiveEvidenceCreateRequest) => Promise<void>;
  onVerifyDirective: (directiveId: string, payload: DirectiveVerificationCreateRequest) => Promise<void>;
}

export const DirectiveDetailModal: React.FC<DirectiveDetailModalProps> = ({
  directive,
  isOpen,
  onClose,
  onTransitionStatus,
  onAssignDepartment,
  onCreateTask,
  onAddProgressUpdate,
  onSubmitEvidence,
  onVerifyDirective,
}) => {
  const [activeTab, setActiveTab] = useState<
    "overview" | "assignments" | "tasks" | "progress" | "evidence" | "verification" | "history"
  >("overview");

  // Form states
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [targetStatus, setTargetStatus] = useState("IN_PROGRESS");
  const [transitionNotes, setTransitionNotes] = useState("");

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskDept, setNewTaskDept] = useState(directive.primary_department_name);
  const [newTaskUser, setNewTaskUser] = useState("");
  const [newTaskDeadline, setNewTaskDeadline] = useState(directive.deadline);

  const [showProgressForm, setShowProgressForm] = useState(false);
  const [progressPct, setProgressPct] = useState(directive.progress_pct);
  const [workCompleted, setWorkCompleted] = useState("");
  const [workPending, setWorkPending] = useState("");
  const [bottlenecks, setBottlenecks] = useState("");
  const [supportRequired, setSupportRequired] = useState("");

  const [showEvidenceForm, setShowEvidenceForm] = useState(false);
  const [evidenceTitle, setEvidenceTitle] = useState("");
  const [evidenceType, setEvidenceType] = useState<any>("COMPLETION_REPORT");
  const [evidenceDesc, setEvidenceDesc] = useState("");
  const [evidenceSubmitter, setEvidenceSubmitter] = useState(directive.primary_officer_name || "Nodal Engineer");

  const [verificationDecision, setVerificationDecision] = useState<any>("VERIFIED_COMPLETE");
  const [complianceScore, setComplianceScore] = useState(100);
  const [verificationNotes, setVerificationNotes] = useState("");

  if (!isOpen) return null;

  const handleStatusTransition = async () => {
    setIsTransitioning(true);
    try {
      await onTransitionStatus(directive.directive_id, {
        new_status: targetStatus,
        actor_name: "Executive Desk Officer",
        actor_role: "CM Secretariat",
        transition_notes: transitionNotes || `Administrative status change to ${targetStatus}`,
      });
      setTransitionNotes("");
    } finally {
      setIsTransitioning(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    await onCreateTask(directive.directive_id, {
      task_title: newTaskTitle,
      task_description: newTaskDesc || newTaskTitle,
      department_code: directive.primary_department_code,
      department_name: newTaskDept,
      assigned_user: newTaskUser,
      start_date: new Date().toISOString().slice(0, 10),
      deadline: newTaskDeadline,
      priority: directive.priority,
    });
    setNewTaskTitle("");
    setNewTaskDesc("");
    setShowTaskForm(false);
  };

  const handleAddProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workCompleted) return;
    await onAddProgressUpdate(directive.directive_id, {
      reporting_date: new Date().toISOString().slice(0, 10),
      progress_pct: Number(progressPct),
      work_completed: workCompleted,
      work_pending: workPending,
      bottlenecks: bottlenecks || undefined,
      support_required: supportRequired || undefined,
      author_name: "Executive Field Officer",
      author_designation: "Nodal Authority",
    });
    setWorkCompleted("");
    setWorkPending("");
    setBottlenecks("");
    setShowProgressForm(false);
  };

  const handleSubmitEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidenceTitle) return;
    await onSubmitEvidence(directive.directive_id, {
      title: evidenceTitle,
      evidence_type: evidenceType,
      description: evidenceDesc || evidenceTitle,
      submitted_by: evidenceSubmitter,
    });
    setEvidenceTitle("");
    setEvidenceDesc("");
    setShowEvidenceForm(false);
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationNotes) return;
    await onVerifyDirective(directive.directive_id, {
      reviewer_name: "Joint Secretary to CM",
      reviewer_designation: "Executive Verification Authority",
      verification_decision: verificationDecision,
      compliance_score: Number(complianceScore),
      verification_notes: verificationNotes,
      evidence_reviewed: directive.evidence_items.map((ev) => ev.evidence_id),
    });
    setVerificationNotes("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-start justify-between">
          <div className="space-y-1 pr-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                {directive.directive_id}
              </span>
              <Badge variant={directive.priority === "CRITICAL" ? "danger" : "default"}>
                {directive.priority}
              </Badge>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                {directive.status.replace(/_/g, " ")}
              </span>
              {directive.is_escalated && (
                <Badge variant="danger" className="flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Escalation Level {directive.escalation_level}
                </Badge>
              )}
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {directive.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs overflow-x-auto">
          {[
            { id: "overview", label: "Executive Overview", icon: FileText },
            { id: "assignments", label: `Departments (${directive.assignments?.length || 0})`, icon: Building2 },
            { id: "tasks", label: `Tasks (${directive.tasks?.length || 0})`, icon: CheckSquare },
            { id: "progress", label: `Progress Logs (${directive.progress_updates?.length || 0})`, icon: Activity },
            { id: "evidence", label: `Evidence (${directive.evidence_items?.length || 0})`, icon: Upload },
            { id: "verification", label: "Executive Sign-Off", icon: ShieldCheck },
            { id: "history", label: `Audit Trail (${directive.status_history?.length || 0})`, icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 py-3 px-3 font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Description */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Official Directive Mandate
                </h4>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {directive.description}
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-muted-foreground block mb-1">Category</span>
                  <span className="font-semibold">{directive.directive_category}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-muted-foreground block mb-1">Issuing Authority</span>
                  <span className="font-semibold">{directive.issuing_authority}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-muted-foreground block mb-1">Issue Date</span>
                  <span className="font-semibold font-mono">{directive.issue_date}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-muted-foreground block mb-1">Target Deadline</span>
                  <span className={`font-semibold font-mono ${directive.is_overdue ? "text-rose-600" : ""}`}>
                    {directive.deadline}
                  </span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-muted-foreground block mb-1">Primary Responsible Dept</span>
                  <span className="font-semibold">{directive.primary_department_name}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-muted-foreground block mb-1">Lead Officer</span>
                  <span className="font-semibold">{directive.primary_officer_name || "Unassigned"}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-muted-foreground block mb-1">Jurisdiction / District</span>
                  <span className="font-semibold">{directive.district_name || "Statewide"}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-muted-foreground block mb-1">Source Reference</span>
                  <span className="font-semibold">{directive.source_reference || directive.source_type}</span>
                </div>
              </div>

              {/* Velocity & Status Transition Section */}
              <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                    Execution Velocity & State Machine Control
                  </h4>
                  <span className="text-xs font-bold font-mono text-primary">
                    {directive.progress_pct.toFixed(0)}% Completed
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      directive.progress_pct === 100 ? "bg-emerald-500" : "bg-primary"
                    }`}
                    style={{ width: `${directive.progress_pct}%` }}
                  />
                </div>

                {/* Transition Bar */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Advance State:
                  </span>
                  <select
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    className="text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 font-medium"
                  >
                    <option value="ASSIGNED">ASSIGNED</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="SUBMITTED_FOR_REVIEW">SUBMITTED_FOR_REVIEW</option>
                    <option value="VERIFIED">VERIFIED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="ON_HOLD">ON_HOLD</option>
                    <option value="REJECTED_FOR_REWORK">REJECTED_FOR_REWORK</option>
                    <option value="ESCALATED">ESCALATED</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Transition order / reason..."
                    value={transitionNotes}
                    onChange={(e) => setTransitionNotes(e.target.value)}
                    className="text-xs flex-1 min-w-[200px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1"
                  />
                  <Button
                    size="sm"
                    onClick={handleStatusTransition}
                    disabled={isTransitioning}
                    className="text-xs h-7"
                  >
                    {isTransitioning ? "Advancing..." : "Apply State"}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ASSIGNMENTS */}
          {activeTab === "assignments" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Department & Officer Responsibility Matrix
                </h4>
              </div>
              <div className="space-y-3">
                {directive.assignments?.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">
                    No departments formally assigned yet.
                  </p>
                ) : (
                  directive.assignments?.map((asg) => (
                    <div
                      key={asg.assignment_id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {asg.department_name}
                          </span>
                          <Badge variant={asg.responsibility_type === "PRIMARY" ? "default" : "secondary"} className="text-[10px]">
                            {asg.responsibility_type}
                          </Badge>
                          {asg.acknowledged ? (
                            <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-300">
                              Acknowledged
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-300">
                              Pending Acknowledgment
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Lead: {asg.officer_name || "Department Head"} ({asg.officer_designation || "Nodal Authority"})
                        </div>
                        {asg.department_notes && (
                          <div className="text-xs text-slate-700 dark:text-slate-300 italic pt-1">
                            &quot;{asg.department_notes}&quot;
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-right">
                        <div>
                          <span className="text-xs text-muted-foreground block">Dept Progress</span>
                          <span className="text-sm font-bold font-mono">{asg.department_progress_pct}%</span>
                        </div>
                        <div className="w-20 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-primary h-full rounded-full"
                            style={{ width: `${asg.department_progress_pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: TASKS */}
          {activeTab === "tasks" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Action Plan & Task Breakdown
                </h4>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowTaskForm(!showTaskForm)}
                  className="text-xs h-7 flex items-center gap-1"
                >
                  <Plus className="h-3 w-3" />
                  {showTaskForm ? "Cancel" : "Add Task"}
                </Button>
              </div>

              {/* Task Creation Form */}
              {showTaskForm && (
                <form
                  onSubmit={handleCreateTask}
                  className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold block mb-1">Task Title *</label>
                      <input
                        type="text"
                        required
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="e.g. Conduct Joint Demarcation Survey"
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Assigned Department</label>
                      <input
                        type="text"
                        value={newTaskDept}
                        onChange={(e) => setNewTaskDept(e.target.value)}
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Assigned User / Officer</label>
                      <input
                        type="text"
                        value={newTaskUser}
                        onChange={(e) => setNewTaskUser(e.target.value)}
                        placeholder="e.g. Executive Engineer"
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Deadline *</label>
                      <input
                        type="date"
                        required
                        value={newTaskDeadline}
                        onChange={(e) => setNewTaskDeadline(e.target.value)}
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                  </div>
                  <Button type="submit" size="sm" className="text-xs h-7">
                    Save Task
                  </Button>
                </form>
              )}

              {/* Task List */}
              <div className="space-y-3">
                {directive.tasks?.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">
                    No individual tasks broken down yet. Add the first task above.
                  </p>
                ) : (
                  directive.tasks?.map((tsk) => (
                    <div
                      key={tsk.task_id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-muted-foreground">{tsk.task_id}</span>
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                              {tsk.task_title}
                            </span>
                            <Badge variant={tsk.status === "COMPLETED" ? "outline" : "default"} className="text-[9px]">
                              {tsk.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {tsk.task_description}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-mono font-bold block">{tsk.progress_pct}%</span>
                          <span className="text-[10px] text-muted-foreground">Due: {tsk.deadline}</span>
                        </div>
                      </div>
                      {tsk.notes && (
                        <div className="text-[11px] text-slate-500 bg-slate-50 dark:bg-slate-800/50 p-2 rounded border border-slate-100 dark:border-slate-800">
                          {tsk.notes}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: PROGRESS LOGS */}
          {activeTab === "progress" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Fortnightly Progress Telemetry & Bottlenecks
                </h4>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowProgressForm(!showProgressForm)}
                  className="text-xs h-7 flex items-center gap-1"
                >
                  <Plus className="h-3 w-3" />
                  {showProgressForm ? "Cancel" : "Post Update"}
                </Button>
              </div>

              {/* Progress Update Form */}
              {showProgressForm && (
                <form
                  onSubmit={handleAddProgress}
                  className="p-4 rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/50 dark:bg-sky-950/20 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold block mb-1">New Progress Percentage (%) *</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        required
                        value={progressPct}
                        onChange={(e) => setProgressPct(Number(e.target.value))}
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Work Completed *</label>
                      <input
                        type="text"
                        required
                        value={workCompleted}
                        onChange={(e) => setWorkCompleted(e.target.value)}
                        placeholder="Key milestones achieved this cycle"
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Work Pending</label>
                      <input
                        type="text"
                        value={workPending}
                        onChange={(e) => setWorkPending(e.target.value)}
                        placeholder="Remaining stretch or components"
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Bottlenecks Encountered</label>
                      <input
                        type="text"
                        value={bottlenecks}
                        onChange={(e) => setBottlenecks(e.target.value)}
                        placeholder="Inter-departmental blocks, land disputes..."
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                  </div>
                  <Button type="submit" size="sm" className="text-xs h-7">
                    Submit Progress Report
                  </Button>
                </form>
              )}

              {/* Progress Updates Timeline */}
              <div className="space-y-3">
                {directive.progress_updates?.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">
                    No progress updates reported yet.
                  </p>
                ) : (
                  directive.progress_updates?.map((upd) => (
                    <div
                      key={upd.update_id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {upd.author_name} ({upd.author_designation || "Nodal Lead"})
                        </span>
                        <span className="font-mono text-muted-foreground">{upd.reporting_date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-primary font-mono">{upd.progress_pct}%</span>
                        <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-primary h-full" style={{ width: `${upd.progress_pct}%` }} />
                        </div>
                      </div>
                      <div className="text-xs space-y-1 pt-1">
                        <div>
                          <strong className="text-emerald-600">Completed:</strong> {upd.work_completed}
                        </div>
                        {upd.work_pending && (
                          <div>
                            <strong className="text-slate-600">Pending:</strong> {upd.work_pending}
                          </div>
                        )}
                        {upd.bottlenecks && (
                          <div className="text-rose-600 bg-rose-50 dark:bg-rose-950/30 p-2 rounded border border-rose-200 dark:border-rose-900">
                            <strong>Bottleneck:</strong> {upd.bottlenecks}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 5: EVIDENCE */}
          {activeTab === "evidence" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Verification Evidence & Ground Inspection Proofs
                </h4>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowEvidenceForm(!showEvidenceForm)}
                  className="text-xs h-7 flex items-center gap-1"
                >
                  <Plus className="h-3 w-3" />
                  {showEvidenceForm ? "Cancel" : "Upload Evidence"}
                </Button>
              </div>

              {/* Submit Evidence Form */}
              {showEvidenceForm && (
                <form
                  onSubmit={handleSubmitEvidence}
                  className="p-4 rounded-xl border border-purple-300 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/20 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold block mb-1">Evidence Title *</label>
                      <input
                        type="text"
                        required
                        value={evidenceTitle}
                        onChange={(e) => setEvidenceTitle(e.target.value)}
                        placeholder="e.g. Ground Inspection Audit Certificate"
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Evidence Type *</label>
                      <select
                        value={evidenceType}
                        onChange={(e) => setEvidenceType(e.target.value)}
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      >
                        <option value="COMPLETION_REPORT">Completion Report</option>
                        <option value="GEO_TAGGED_PHOTO">Geo-Tagged Photo</option>
                        <option value="INSPECTION_NOTE">Inspection Note</option>
                        <option value="EXECUTIVE_ORDER">Executive Order</option>
                        <option value="MEASUREMENT_BOOK">Measurement Book</option>
                        <option value="THIRD_PARTY_AUDIT">Third-Party Audit</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold block mb-1">Description / Notes</label>
                      <input
                        type="text"
                        value={evidenceDesc}
                        onChange={(e) => setEvidenceDesc(e.target.value)}
                        placeholder="Details of audit or image coordinates..."
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                  </div>
                  <Button type="submit" size="sm" className="text-xs h-7">
                    Save Evidence Record
                  </Button>
                </form>
              )}

              {/* Evidence List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {directive.evidence_items?.length === 0 ? (
                  <div className="sm:col-span-2 text-xs text-muted-foreground py-6 text-center">
                    No evidence submitted yet. Executive verification requires minimum 1 verified document or field photograph.
                  </div>
                ) : (
                  directive.evidence_items?.map((ev) => (
                    <div
                      key={ev.evidence_id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{ev.title}</span>
                        <Badge
                          variant={ev.verification_status === "VERIFIED" ? "outline" : "secondary"}
                          className={`text-[9px] ${
                            ev.verification_status === "VERIFIED"
                              ? "text-emerald-600 border-emerald-300"
                              : "text-amber-600 border-amber-300"
                          }`}
                        >
                          {ev.verification_status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{ev.description}</p>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-slate-100 dark:border-slate-800">
                        <span>Submitted by: {ev.submitted_by}</span>
                        <span>{ev.submission_date}</span>
                      </div>
                      {ev.reviewer_name && (
                        <div className="text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 p-1.5 rounded">
                          Verified by {ev.reviewer_name}: {ev.verification_notes}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 6: EXECUTIVE VERIFICATION */}
          {activeTab === "verification" && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  Executive Sign-off & Closure Decision
                </h4>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  Only authorized CM Secretariat officers may issue formal closure sign-off. Verified completion removes the directive from active monitoring and commits it to the permanent state archives.
                </p>

                <form onSubmit={handleVerificationSubmit} className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold block mb-1">Decision *</label>
                      <select
                        value={verificationDecision}
                        onChange={(e) => setVerificationDecision(e.target.value)}
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      >
                        <option value="VERIFIED_COMPLETE">VERIFIED COMPLETE (Full Closure)</option>
                        <option value="REJECTED_FOR_REWORK">REJECTED FOR REWORK (Deficiencies Found)</option>
                        <option value="PARTIALLY_VERIFIED">PARTIALLY VERIFIED (Conditional)</option>
                        <option value="REQUIRES_FIELD_INSPECTION">REQUIRES FIELD INSPECTION (Physical Audit)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Compliance Score (0-100)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={complianceScore}
                        onChange={(e) => setComplianceScore(Number(e.target.value))}
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold block mb-1">Verification Order & Notes *</label>
                      <textarea
                        required
                        rows={2}
                        value={verificationNotes}
                        onChange={(e) => setVerificationNotes(e.target.value)}
                        placeholder="State reason for sign-off or detailed defect list for rework..."
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border rounded-lg"
                      />
                    </div>
                  </div>
                  <Button type="submit" size="sm" className="text-xs h-8">
                    Execute Formal Sign-Off
                  </Button>
                </form>
              </div>

              {/* Past Verifications List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Verification Records on File
                </h4>
                {directive.verifications?.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-2">No verification records logged yet.</p>
                ) : (
                  directive.verifications?.map((v) => (
                    <div
                      key={v.verification_id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {v.verification_decision.replace(/_/g, " ")}
                        </span>
                        <span className="font-mono text-muted-foreground">{new Date(v.verification_timestamp).toLocaleString()}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Reviewer: {v.reviewer_name} ({v.reviewer_designation}) | Score: {v.compliance_score}%
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 italic pt-1">
                        &quot;{v.verification_notes}&quot;
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 7: AUDIT TRAIL */}
          {activeTab === "history" && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Lifecycle State Transition Audit Ledger
              </h4>
              <div className="space-y-2">
                {directive.status_history?.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">No lifecycle changes recorded.</p>
                ) : (
                  directive.status_history?.map((hist, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-muted-foreground">{hist.previous_status}</span>
                          <span className="text-muted-foreground">&rarr;</span>
                          <span className="font-bold text-primary">{hist.new_status}</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          Actor: {hist.actor_name} {hist.actor_role && `(${hist.actor_role})`}
                        </div>
                        {hist.transition_notes && (
                          <div className="text-[11px] text-slate-700 dark:text-slate-300 mt-0.5">
                            {hist.transition_notes}
                          </div>
                        )}
                      </div>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {new Date(hist.changed_at).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground font-mono">
            Directive UID: {directive.directive_id} | Created: {new Date(directive.created_at).toLocaleDateString()}
          </span>
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs h-7">
            Close Dossier
          </Button>
        </div>
      </div>
    </div>
  );
};
