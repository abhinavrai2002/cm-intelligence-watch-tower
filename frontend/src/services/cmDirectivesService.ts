import { API_CONFIG } from "@/config/api.config";
import {
  DirectiveOverviewKpis,
  CMDirectiveItem,
  CMDirectiveDetailItem,
  CMDirectiveCreateRequest,
  CMDirectiveUpdateRequest,
  CMDirectiveListResponse,
  DirectiveTransitionRequest,
  DirectiveAssignmentItem,
  DirectiveAssignmentCreateRequest,
  DirectiveTaskItem,
  DirectiveTaskCreateRequest,
  DirectiveTaskUpdateRequest,
  DirectiveProgressUpdateItem,
  DirectiveProgressUpdateRequest,
  DirectiveEvidenceItem,
  DirectiveEvidenceCreateRequest,
  DirectiveEvidenceReviewRequest,
  DirectiveVerificationItem,
  DirectiveVerificationCreateRequest,
  DirectiveEscalationItem,
  DirectiveEscalationResolveRequest,
  DirectiveReviewMeetingItem,
  DirectiveReviewMeetingCreateRequest,
  DirectiveMeetingActionItem,
  DirectiveAnalyticsResponse,
  DirectiveReportItem,
} from "@/types/cmDirectives";
import {
  FALLBACK_DIRECTIVE_KPIS,
  FALLBACK_CM_DIRECTIVES,
  FALLBACK_REVIEW_MEETINGS,
  FALLBACK_DIRECTIVE_REPORTS,
  FALLBACK_DIRECTIVE_ANALYTICS,
} from "@/config/fallbackCmDirectivesData";

class CMDirectivesService {
  private baseUrl = API_CONFIG.baseUrl;

  async getDashboard(): Promise<{
    kpis: DirectiveOverviewKpis;
    recent_directives: CMDirectiveItem[];
    critical_overdue: CMDirectiveItem[];
    upcoming_deadlines: CMDirectiveItem[];
    review_meetings: DirectiveReviewMeetingItem[];
    is_demo_data: boolean;
  }> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesDashboard}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch CM directives dashboard");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        kpis: FALLBACK_DIRECTIVE_KPIS,
        recent_directives: FALLBACK_CM_DIRECTIVES,
        critical_overdue: FALLBACK_CM_DIRECTIVES.filter((d) => d.is_overdue || d.priority === "CRITICAL"),
        upcoming_deadlines: FALLBACK_CM_DIRECTIVES.filter((d) => d.status === "IN_PROGRESS"),
        review_meetings: FALLBACK_REVIEW_MEETINGS,
        is_demo_data: true,
      };
    }
  }

  async getKpis(): Promise<DirectiveOverviewKpis> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesKpis}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch CM directives KPIs");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_DIRECTIVE_KPIS;
    }
  }

  async getDirectives(params?: {
    search?: string;
    category?: string;
    department?: string;
    priority?: string;
    status?: string;
    is_overdue?: boolean;
    is_escalated?: boolean;
    page?: number;
    page_size?: number;
  }): Promise<CMDirectiveListResponse> {
    try {
      const query = new URLSearchParams();
      if (params?.search) query.append("search", params.search);
      if (params?.category) query.append("category", params.category);
      if (params?.department) query.append("department", params.department);
      if (params?.priority) query.append("priority", params.priority);
      if (params?.status) query.append("status", params.status);
      if (params?.is_overdue !== undefined) query.append("is_overdue", String(params.is_overdue));
      if (params?.is_escalated !== undefined) query.append("is_escalated", String(params.is_escalated));
      if (params?.page) query.append("page", String(params.page));
      if (params?.page_size) query.append("page_size", String(params.page_size));

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch directives");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_CM_DIRECTIVES];
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            d.directive_id.toLowerCase().includes(q) ||
            d.primary_department_name.toLowerCase().includes(q)
        );
      }
      if (params?.status && params.status !== "ALL") {
        filtered = filtered.filter((d) => d.status === params.status);
      }
      if (params?.priority && params.priority !== "ALL") {
        filtered = filtered.filter((d) => d.priority === params.priority);
      }
      if (params?.category && params.category !== "ALL") {
        filtered = filtered.filter((d) => d.directive_category === params.category);
      }
      return {
        items: filtered,
        total: filtered.length,
        page: 1,
        page_size: 20,
        total_pages: 1,
      };
    }
  }

  async getDirectiveDetail(directiveId: string): Promise<CMDirectiveDetailItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/${directiveId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch directive detail");
      const json = await res.json();
      return json.data;
    } catch {
      const found = FALLBACK_CM_DIRECTIVES.find((d) => d.directive_id === directiveId);
      if (found) return found;
      return FALLBACK_CM_DIRECTIVES[0];
    }
  }

  async createDirective(payload: CMDirectiveCreateRequest): Promise<CMDirectiveItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create directive");
      const json = await res.json();
      return json.data;
    } catch {
      const newItem: CMDirectiveItem = {
        directive_id: `DIR-CM-${Date.now().toString().slice(-4)}`,
        title: payload.title,
        description: payload.description,
        directive_category: payload.directive_category || "INFRASTRUCTURE",
        issuing_authority: payload.issuing_authority || "Hon'ble Chief Minister, Bihar",
        issue_date: payload.issue_date,
        source_type: payload.source_type || "OFFICIAL_ORDER",
        source_reference: payload.source_reference,
        priority: payload.priority || "HIGH",
        status: "REGISTERED",
        progress_pct: 0.0,
        verification_status: "NOT_SUBMITTED",
        primary_department_code: payload.primary_department_code,
        primary_department_name: payload.primary_department_name,
        primary_officer_name: payload.primary_officer_name,
        primary_officer_designation: payload.primary_officer_designation,
        district_code: payload.district_code,
        district_name: payload.district_name,
        deadline: payload.deadline,
        completion_date: null,
        is_overdue: false,
        is_escalated: false,
        escalation_level: 0,
        risk_level: "MEDIUM",
        created_by: "CM Secretariat Nodal Cell",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      FALLBACK_CM_DIRECTIVES.unshift({
        ...newItem,
        assignments: [],
        tasks: [],
        progress_updates: [],
        evidence_items: [],
        verifications: [],
        status_history: [],
        escalations: [],
      });
      return newItem;
    }
  }

  async updateDirective(directiveId: string, payload: CMDirectiveUpdateRequest): Promise<CMDirectiveItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/${directiveId}`, {
        method: "PUT",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update directive");
      const json = await res.json();
      return json.data;
    } catch {
      const idx = FALLBACK_CM_DIRECTIVES.findIndex((d) => d.directive_id === directiveId);
      if (idx >= 0) {
        FALLBACK_CM_DIRECTIVES[idx] = { ...FALLBACK_CM_DIRECTIVES[idx], ...payload, updated_at: new Date().toISOString() };
        return FALLBACK_CM_DIRECTIVES[idx];
      }
      throw new Error("Directive not found");
    }
  }

  async transitionStatus(directiveId: string, payload: DirectiveTransitionRequest): Promise<CMDirectiveDetailItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/${directiveId}/transition`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to transition status");
      const json = await res.json();
      return json.data;
    } catch {
      const d = FALLBACK_CM_DIRECTIVES.find((x) => x.directive_id === directiveId);
      if (d) {
        d.status_history.unshift({
          directive_id: directiveId,
          previous_status: d.status,
          new_status: payload.new_status,
          actor_name: payload.actor_name || "Executive Officer",
          actor_role: payload.actor_role,
          transition_notes: payload.transition_notes,
          changed_at: new Date().toISOString(),
        });
        d.status = payload.new_status as any;
        return d;
      }
      throw new Error("Directive not found");
    }
  }

  async assignDepartment(directiveId: string, payload: DirectiveAssignmentCreateRequest): Promise<DirectiveAssignmentItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/${directiveId}/assignments`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to assign department");
      const json = await res.json();
      return json.data;
    } catch {
      const assignment: DirectiveAssignmentItem = {
        assignment_id: `ASG-${Date.now().toString().slice(-4)}`,
        directive_id: directiveId,
        department_code: payload.department_code,
        department_name: payload.department_name,
        responsibility_type: payload.responsibility_type || "PRIMARY",
        officer_name: payload.officer_name,
        officer_designation: payload.officer_designation,
        assignment_date: new Date().toISOString().slice(0, 10),
        acknowledged: false,
        department_progress_pct: 0,
        department_status: "ASSIGNED",
        created_at: new Date().toISOString(),
      };
      const d = FALLBACK_CM_DIRECTIVES.find((x) => x.directive_id === directiveId);
      if (d) d.assignments.push(assignment);
      return assignment;
    }
  }

  async createTask(directiveId: string, payload: DirectiveTaskCreateRequest): Promise<DirectiveTaskItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/${directiveId}/tasks`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create task");
      const json = await res.json();
      return json.data;
    } catch {
      const task: DirectiveTaskItem = {
        task_id: `TSK-${Date.now().toString().slice(-4)}`,
        directive_id: directiveId,
        task_title: payload.task_title,
        task_description: payload.task_description,
        department_code: payload.department_code,
        department_name: payload.department_name,
        assigned_user: payload.assigned_user,
        assigned_designation: payload.assigned_designation,
        district_code: payload.district_code,
        district_name: payload.district_name,
        start_date: payload.start_date,
        deadline: payload.deadline,
        priority: payload.priority || "HIGH",
        status: "NOT_STARTED",
        progress_pct: 0,
        dependencies: payload.dependencies || [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const d = FALLBACK_CM_DIRECTIVES.find((x) => x.directive_id === directiveId);
      if (d) d.tasks.push(task);
      return task;
    }
  }

  async updateTask(taskId: string, payload: DirectiveTaskUpdateRequest): Promise<DirectiveTaskItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/tasks/${taskId}`, {
        method: "PUT",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update task");
      const json = await res.json();
      return json.data;
    } catch {
      for (const d of FALLBACK_CM_DIRECTIVES) {
        const t = d.tasks.find((x) => x.task_id === taskId);
        if (t) {
          Object.assign(t, payload, { updated_at: new Date().toISOString() });
          return t;
        }
      }
      throw new Error("Task not found");
    }
  }

  async addProgressUpdate(directiveId: string, payload: DirectiveProgressUpdateRequest): Promise<DirectiveProgressUpdateItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/${directiveId}/progress`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to post progress update");
      const json = await res.json();
      return json.data;
    } catch {
      const upd: DirectiveProgressUpdateItem = {
        update_id: `UPD-${Date.now().toString().slice(-4)}`,
        directive_id: directiveId,
        task_id: payload.task_id,
        reporting_date: payload.reporting_date,
        progress_pct: payload.progress_pct,
        status_at_update: payload.status_at_update || "IN_PROGRESS",
        work_completed: payload.work_completed,
        work_pending: payload.work_pending,
        bottlenecks: payload.bottlenecks,
        support_required: payload.support_required,
        next_steps: payload.next_steps,
        estimated_completion_date: payload.estimated_completion_date,
        author_name: payload.author_name || "Nodal Officer",
        author_designation: payload.author_designation,
        created_at: new Date().toISOString(),
      };
      const d = FALLBACK_CM_DIRECTIVES.find((x) => x.directive_id === directiveId);
      if (d) {
        d.progress_updates.unshift(upd);
        d.progress_pct = payload.progress_pct;
      }
      return upd;
    }
  }

  async submitEvidence(directiveId: string, payload: DirectiveEvidenceCreateRequest): Promise<DirectiveEvidenceItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/${directiveId}/evidence`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to submit evidence");
      const json = await res.json();
      return json.data;
    } catch {
      const ev: DirectiveEvidenceItem = {
        evidence_id: `EVD-${Date.now().toString().slice(-4)}`,
        directive_id: directiveId,
        task_id: payload.task_id,
        evidence_type: payload.evidence_type || "COMPLETION_REPORT",
        title: payload.title,
        file_url: payload.file_url,
        description: payload.description,
        submitted_by: payload.submitted_by,
        submission_date: new Date().toISOString().slice(0, 10),
        verification_status: "SUBMITTED",
        created_at: new Date().toISOString(),
      };
      const d = FALLBACK_CM_DIRECTIVES.find((x) => x.directive_id === directiveId);
      if (d) d.evidence_items.unshift(ev);
      return ev;
    }
  }

  async reviewEvidence(evidenceId: string, payload: DirectiveEvidenceReviewRequest): Promise<DirectiveEvidenceItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/evidence/${evidenceId}/review`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to review evidence");
      const json = await res.json();
      return json.data;
    } catch {
      for (const d of FALLBACK_CM_DIRECTIVES) {
        const ev = d.evidence_items.find((x) => x.evidence_id === evidenceId);
        if (ev) {
          ev.verification_status = payload.verification_status;
          ev.reviewer_name = payload.reviewer_name || "Director, CM Monitoring Cell";
          ev.verification_notes = payload.verification_notes;
          ev.verified_at = new Date().toISOString();
          return ev;
        }
      }
      throw new Error("Evidence not found");
    }
  }

  async getVerificationQueue(): Promise<CMDirectiveItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesVerificationQueue}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch verification queue");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_CM_DIRECTIVES.filter(
        (d) => d.status === "SUBMITTED_FOR_REVIEW" || d.verification_status === "UNDER_VERIFICATION"
      );
    }
  }

  async verifyDirective(directiveId: string, payload: DirectiveVerificationCreateRequest): Promise<DirectiveVerificationItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/${directiveId}/verify`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to verify directive");
      const json = await res.json();
      return json.data;
    } catch {
      const ver: DirectiveVerificationItem = {
        verification_id: `VER-${Date.now().toString().slice(-4)}`,
        directive_id: directiveId,
        reviewer_name: payload.reviewer_name || "Joint Secretary to CM",
        reviewer_designation: payload.reviewer_designation || "Executive Verification Authority",
        verification_decision: payload.verification_decision,
        evidence_reviewed: payload.evidence_reviewed || [],
        compliance_score: payload.compliance_score || 100.0,
        verification_notes: payload.verification_notes,
        verification_timestamp: new Date().toISOString(),
      };
      const d = FALLBACK_CM_DIRECTIVES.find((x) => x.directive_id === directiveId);
      if (d) {
        d.verifications.unshift(ver);
        if (payload.verification_decision === "VERIFIED_COMPLETE") {
          d.status = "COMPLETED";
          d.verification_status = "VERIFIED";
          d.completion_date = new Date().toISOString().slice(0, 10);
        } else if (payload.verification_decision === "REJECTED_FOR_REWORK") {
          d.status = "REJECTED_FOR_REWORK";
          d.verification_status = "REJECTED_FOR_REWORK";
        }
      }
      return ver;
    }
  }

  async getEscalations(status?: string): Promise<DirectiveEscalationItem[]> {
    try {
      const url = status
        ? `${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesEscalations}?status=${status}`
        : `${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesEscalations}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch escalations");
      const json = await res.json();
      return json.data;
    } catch {
      const escalations: DirectiveEscalationItem[] = [];
      FALLBACK_CM_DIRECTIVES.forEach((d) => escalations.push(...d.escalations));
      return status ? escalations.filter((e) => e.escalation_status === status) : escalations;
    }
  }

  async resolveEscalation(escalationId: string, payload: DirectiveEscalationResolveRequest): Promise<DirectiveEscalationItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectives}/escalations/${escalationId}/resolve`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to resolve escalation");
      const json = await res.json();
      return json.data;
    } catch {
      for (const d of FALLBACK_CM_DIRECTIVES) {
        const esc = d.escalations.find((x) => x.escalation_id === escalationId);
        if (esc) {
          esc.escalation_status = "RESOLVED";
          esc.resolution_notes = payload.resolution_notes;
          esc.resolved_at = new Date().toISOString();
          return esc;
        }
      }
      throw new Error("Escalation not found");
    }
  }

  async getReviewMeetings(): Promise<DirectiveReviewMeetingItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesReviewMeetings}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch review meetings");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_REVIEW_MEETINGS;
    }
  }

  async createReviewMeeting(payload: DirectiveReviewMeetingCreateRequest): Promise<DirectiveReviewMeetingItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesReviewMeetings}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create review meeting");
      const json = await res.json();
      return json.data;
    } catch {
      const mtg: DirectiveReviewMeetingItem = {
        meeting_id: `MTG-DIR-${Date.now().toString().slice(-4)}`,
        meeting_title: payload.meeting_title,
        meeting_date: payload.meeting_date,
        meeting_type: payload.meeting_type || "CHIEF_MINISTER_EXECUTIVE_REVIEW",
        chaired_by: payload.chaired_by || "Hon'ble Chief Minister, Bihar",
        selected_directive_ids: payload.selected_directive_ids || [],
        departments_involved: payload.departments_involved || [],
        districts_involved: payload.districts_involved || [],
        meeting_agenda: payload.meeting_agenda,
        review_summary: payload.review_summary,
        status: "COMPLETED",
        actions: [],
        created_at: new Date().toISOString(),
      };
      FALLBACK_REVIEW_MEETINGS.unshift(mtg);
      return mtg;
    }
  }

  async addMeetingAction(
    meetingId: string,
    payload: {
      directive_id?: string;
      decision: string;
      action_item: string;
      responsible_department_code: string;
      responsible_department_name: string;
      responsible_user?: string;
      deadline: string;
    }
  ): Promise<DirectiveMeetingActionItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesReviewMeetings}/${meetingId}/actions`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to add meeting action");
      const json = await res.json();
      return json.data;
    } catch {
      const act: DirectiveMeetingActionItem = {
        action_id: `ACT-${Date.now().toString().slice(-4)}`,
        meeting_id: meetingId,
        directive_id: payload.directive_id,
        decision: payload.decision,
        action_item: payload.action_item,
        responsible_department_code: payload.responsible_department_code,
        responsible_department_name: payload.responsible_department_name,
        responsible_user: payload.responsible_user,
        deadline: payload.deadline,
        follow_up_status: "PENDING",
        created_at: new Date().toISOString(),
      };
      const mtg = FALLBACK_REVIEW_MEETINGS.find((m) => m.meeting_id === meetingId);
      if (mtg) mtg.actions.push(act);
      return act;
    }
  }

  async getAnalytics(): Promise<DirectiveAnalyticsResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesAnalytics}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch directive analytics");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_DIRECTIVE_ANALYTICS;
    }
  }

  async getReports(): Promise<DirectiveReportItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesReports}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch directive reports");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_DIRECTIVE_REPORTS;
    }
  }

  async exportCsv(params?: { category?: string; status?: string; department?: string }): Promise<string> {
    try {
      const query = new URLSearchParams();
      if (params?.category) query.append("category", params.category);
      if (params?.status) query.append("status", params.status);
      if (params?.department) query.append("department", params.department);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.cmDirectivesExportCsv}?${query.toString()}`);
      if (!res.ok) throw new Error("Failed to export CSV");
      return await res.text();
    } catch {
      const headers = [
        "Directive ID",
        "Title",
        "Category",
        "Priority",
        "Status",
        "Progress %",
        "Primary Department",
        "Deadline",
        "Is Overdue",
        "Is Escalated",
      ];
      const rows = FALLBACK_CM_DIRECTIVES.map((d) => [
        d.directive_id,
        `"${d.title.replace(/"/g, '""')}"`,
        d.directive_category,
        d.priority,
        d.status,
        d.progress_pct,
        `"${d.primary_department_name}"`,
        d.deadline,
        d.is_overdue ? "YES" : "NO",
        d.is_escalated ? "YES" : "NO",
      ]);
      return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    }
  }
}

export const cmDirectivesService = new CMDirectivesService();
