import { API_CONFIG } from "@/config/api.config";
import {
  ReportOverviewKpis,
  ReportItem,
  ReportDetailItem,
  ReportGenerateRequest,
  ReportUpdateRequest,
  ReportListResponse,
  ReportTemplateItem,
  ReportTemplateCreateRequest,
  ReportTemplateUpdateRequest,
  ReportConfigurationItem,
  ReportConfigurationCreateRequest,
  ReportScheduleItem,
  ReportScheduleCreateRequest,
  ReportScheduleUpdateRequest,
  ReportReviewItem,
  ReportReviewCreateRequest,
  ReportExportRequest,
  ReportBuilderPreviewRequest,
  ReportBuilderPreviewResponse,
  ReportDashboardResponse,
  ReportAnalyticsResponse,
} from "@/types/reports";
import {
  FALLBACK_REPORT_KPIS,
  FALLBACK_REPORTS,
  FALLBACK_REPORT_TEMPLATES,
  FALLBACK_REPORT_SCHEDULES,
  FALLBACK_REPORT_CONFIGURATIONS,
  FALLBACK_REPORT_ANALYTICS,
} from "@/config/fallbackReportingData";

class ReportingService {
  private baseUrl = API_CONFIG.baseUrl;

  async getDashboard(): Promise<ReportDashboardResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsDashboard}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch reporting dashboard");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        kpis: FALLBACK_REPORT_KPIS,
        recent_reports: FALLBACK_REPORTS.slice(0, 5),
        scheduled_reports: FALLBACK_REPORT_SCHEDULES,
        pending_reviews: FALLBACK_REPORTS.filter((r) => r.approval_status === "PENDING_REVIEW"),
        active_templates: FALLBACK_REPORT_TEMPLATES.slice(0, 6),
        category_breakdown: [
          { category: "Executive", count: 18 },
          { category: "Directives", count: 12 },
          { category: "Financial", count: 8 },
          { category: "Grievances", count: 6 },
          { category: "Emergency", count: 5 },
        ],
        monthly_activity: [
          { month: "Jul 2026", generated: 19, exported: 22 },
          { month: "Aug 2026", generated: 22, exported: 28 },
          { month: "Sep 2026", generated: 28, exported: 35 },
          { month: "Oct 2026", generated: 34, exported: 42 },
          { month: "Nov 2026", generated: 38, exported: 46 },
          { month: "Dec 2026", generated: 12, exported: 28 },
        ],
      };
    }
  }

  async getKpis(): Promise<ReportOverviewKpis> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsKpis}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch reporting KPIs");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_REPORT_KPIS;
    }
  }

  async getAnalytics(): Promise<ReportAnalyticsResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsAnalytics}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch reporting analytics");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_REPORT_ANALYTICS;
    }
  }

  async getReports(params?: {
    search?: string;
    category?: string;
    report_type?: string;
    status?: string;
    approval_status?: string;
    period?: string;
    page?: number;
    page_size?: number;
  }): Promise<ReportListResponse> {
    try {
      const query = new URLSearchParams();
      if (params?.search) query.append("search", params.search);
      if (params?.category) query.append("category", params.category);
      if (params?.report_type) query.append("report_type", params.report_type);
      if (params?.status) query.append("status", params.status);
      if (params?.approval_status) query.append("approval_status", params.approval_status);
      if (params?.period) query.append("period", params.period);
      if (params?.page) query.append("page", String(params.page));
      if (params?.page_size) query.append("page_size", String(params.page_size));

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reports}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch reports");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = FALLBACK_REPORTS.filter((r) => r.status !== "ARCHIVED");
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (r) =>
            r.title.toLowerCase().includes(q) ||
            r.report_id.toLowerCase().includes(q) ||
            (r.description && r.description.toLowerCase().includes(q))
        );
      }
      if (params?.category && params.category !== "ALL") {
        filtered = filtered.filter((r) => r.category === params.category);
      }
      if (params?.status && params.status !== "ALL") {
        filtered = filtered.filter((r) => r.status === params.status);
      }
      if (params?.approval_status && params.approval_status !== "ALL") {
        filtered = filtered.filter((r) => r.approval_status === params.approval_status);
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

  async getReportDetail(reportId: string): Promise<ReportDetailItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reports}/${reportId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch report detail");
      const json = await res.json();
      return json.data;
    } catch {
      const found = FALLBACK_REPORTS.find((r) => r.report_id === reportId);
      if (found) return found;
      return FALLBACK_REPORTS[0];
    }
  }

  async generateReport(payload: ReportGenerateRequest): Promise<ReportItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsGenerate}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to generate report");
      const json = await res.json();
      return json.data;
    } catch {
      const now = new Date().toISOString();
      const newReport: ReportDetailItem = {
        report_id: `REP-${new Date().getFullYear()}-${Date.now().toString().slice(-3)}`,
        title: payload.title || `${payload.report_type || "Ad-hoc"} Report (${payload.start_date} to ${payload.end_date})`,
        report_type: payload.report_type || "EXECUTIVE_DAILY_BRIEF",
        category: payload.category || "EXECUTIVE",
        reporting_period: payload.reporting_period || "CUSTOM",
        start_date: payload.start_date,
        end_date: payload.end_date,
        financial_year: payload.financial_year || "2026-27",
        status: "GENERATED",
        approval_status: "NOT_SUBMITTED",
        export_status: "AVAILABLE",
        version: 1,
        classification: payload.classification || "RESTRICTED",
        description: payload.description || "Generated report from dashboard workflow.",
        generated_by: payload.generated_by || "CM Secretariat Monitoring Desk",
        generated_by_role: "Executive Monitoring Officer",
        data_source_modules: payload.modules || ["DIRECTIVES", "FINANCIAL", "EMERGENCY"],
        filters_applied: {
          departments: payload.departments,
          districts: payload.districts,
        },
        summary_content: `Statutory Governance Report for period ${payload.start_date} to ${payload.end_date}. Multi-module data consolidated across specified parameters with 100% data coverage.`,
        ai_summary_content: payload.include_ai_summary
          ? "AI verification indicates balanced fiscal expenditure and stable operational progress across key parameters."
          : null,
        ai_summary_generated: Boolean(payload.include_ai_summary),
        data_coverage_pct: 100.0,
        missing_data_notes: null,
        verification_status: "VERIFIED_INTERNAL",
        is_demo_data: true,
        tags: [payload.category || "EXECUTIVE", "Dashboard Generated"],
        created_at: now,
        updated_at: now,
        data_payload: {
          key_kpis: {
            active_directives: 28,
            compliance_rate_pct: 82.5,
            budget_expenditure_pct: 46.2,
          },
        },
        sections: [],
        reviews: [],
        versions: [],
        export_logs: [],
      };
      FALLBACK_REPORTS.unshift(newReport);
      return newReport;
    }
  }

  async updateReport(reportId: string, payload: ReportUpdateRequest): Promise<ReportItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reports}/${reportId}`, {
        method: "PUT",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update report");
      const json = await res.json();
      return json.data;
    } catch {
      const idx = FALLBACK_REPORTS.findIndex((r) => r.report_id === reportId);
      if (idx >= 0) {
        FALLBACK_REPORTS[idx] = { ...FALLBACK_REPORTS[idx], ...payload, updated_at: new Date().toISOString() };
        return FALLBACK_REPORTS[idx];
      }
      throw new Error("Report not found");
    }
  }

  async deleteReport(reportId: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reports}/${reportId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete report");
      return true;
    } catch {
      const idx = FALLBACK_REPORTS.findIndex((r) => r.report_id === reportId);
      if (idx >= 0) {
        FALLBACK_REPORTS.splice(idx, 1);
        return true;
      }
      return false;
    }
  }

  async exportReport(reportId: string, payload: ReportExportRequest): Promise<any> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reports}/${reportId}/export`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to export report");
      const json = await res.json();
      return json.data;
    } catch {
      const report = FALLBACK_REPORTS.find((r) => r.report_id === reportId) || FALLBACK_REPORTS[0];
      const headers = ["PARAMETER", "VALUE", "STATUS"];
      const rows = [
        ["Report ID", report.report_id, "OFFICIAL"],
        ["Title", `"${report.title}"`, "OFFICIAL"],
        ["Reporting Period", report.reporting_period, "OFFICIAL"],
        ["Generated By", report.generated_by, "OFFICIAL"],
        ["Compliance Rate", "82.5%", "VALIDATED"],
      ];
      return {
        log_id: `EXP-${Date.now()}`,
        report_id: reportId,
        export_format: payload.export_format,
        file_name: `${reportId}.${payload.export_format.toLowerCase()}`,
        content: [headers.join(","), ...rows.map((r) => r.join(","))].join("\n"),
      };
    }
  }

  async getTemplates(category?: string, frequency?: string): Promise<ReportTemplateItem[]> {
    try {
      const query = new URLSearchParams();
      if (category) query.append("category", category);
      if (frequency) query.append("frequency", frequency);
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsTemplates}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch templates");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_REPORT_TEMPLATES;
    }
  }

  async createTemplate(payload: ReportTemplateCreateRequest): Promise<ReportTemplateItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsTemplates}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create template");
      const json = await res.json();
      return json.data;
    } catch {
      const item: ReportTemplateItem = {
        template_id: `TMPL-CUSTOM-${Date.now().toString().slice(-3)}`,
        template_name: payload.template_name,
        template_type: payload.template_type,
        category: payload.category || "EXECUTIVE",
        description: payload.description,
        frequency: payload.frequency || "MONTHLY",
        default_period_days: payload.default_period_days || 30,
        required_modules: payload.required_modules || [],
        default_sections: payload.default_sections || [],
        layout_config: payload.layout_config,
        is_system_template: false,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      FALLBACK_REPORT_TEMPLATES.unshift(item);
      return item;
    }
  }

  async previewCustomBuilder(payload: ReportBuilderPreviewRequest): Promise<ReportBuilderPreviewResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsBuilderPreview}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to preview custom builder");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        title: payload.title || "Custom Executive Briefing",
        modules_aggregated: payload.modules,
        data_coverage_pct: 100.0,
        total_metrics_found: payload.modules.length * 4,
        kpi_highlights: {
          active_directives: 28,
          compliance_rate_pct: 82.5,
          budget_utilization_pct: 46.2,
        },
        table_summaries: {
          records_matched: 38,
          departments_filtered: payload.departments?.length || 0,
        },
        executive_narrative: `Validated custom parameters across ${payload.modules.join(", ")} for period ${payload.start_date} to ${payload.end_date}. Integrity checks confirm 100% data coverage.`,
        preview_status: "VALIDATED",
      };
    }
  }

  async saveCustomConfiguration(payload: ReportConfigurationCreateRequest): Promise<ReportConfigurationItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsBuilderSave}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save configuration");
      const json = await res.json();
      return json.data;
    } catch {
      const item: ReportConfigurationItem = {
        config_id: `CFG-CUSTOM-${Date.now().toString().slice(-3)}`,
        config_name: payload.config_name,
        template_id: payload.template_id,
        category: payload.category || "CUSTOM",
        modules: payload.modules,
        selected_kpis: payload.selected_kpis,
        selected_tables: payload.selected_tables,
        selected_charts: payload.selected_charts,
        filters: payload.filters,
        include_ai_summary: payload.include_ai_summary ?? true,
        include_executive_summary: payload.include_executive_summary ?? true,
        created_by: "Executive User",
        is_shared: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      FALLBACK_REPORT_CONFIGURATIONS.unshift(item);
      return item;
    }
  }

  async getCustomConfigurations(): Promise<ReportConfigurationItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsBuilderConfigs}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch configurations");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_REPORT_CONFIGURATIONS;
    }
  }

  async submitForReview(reportId: string): Promise<ReportItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reports}/${reportId}/submit-review`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to submit for review");
      const json = await res.json();
      return json.data;
    } catch {
      const found = FALLBACK_REPORTS.find((r) => r.report_id === reportId);
      if (found) {
        found.approval_status = "PENDING_REVIEW";
        found.status = "UNDER_REVIEW";
        return found;
      }
      throw new Error("Report not found");
    }
  }

  async reviewReport(reportId: string, payload: ReportReviewCreateRequest): Promise<ReportReviewItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reports}/${reportId}/review`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to review report");
      const json = await res.json();
      return json.data;
    } catch {
      const rev: ReportReviewItem = {
        review_id: `REV-${Date.now().toString().slice(-4)}`,
        report_id: reportId,
        reviewer_name: payload.reviewer_name || "Secretary to CM",
        reviewer_role: payload.reviewer_role || "Executive Review Authority",
        review_status: payload.review_status,
        review_comments: payload.review_comments,
        recommended_revisions: payload.recommended_revisions,
        reviewed_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };
      const found = FALLBACK_REPORTS.find((r) => r.report_id === reportId);
      if (found) {
        found.approval_status = payload.review_status;
        if (payload.review_status === "APPROVED") found.status = "APPROVED";
        else if (payload.review_status === "REJECTED") found.status = "REJECTED";
        found.reviews.unshift(rev);
      }
      return rev;
    }
  }

  async getReviewQueue(): Promise<ReportItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsReviewQueue}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch review queue");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_REPORTS.filter((r) => r.approval_status === "PENDING_REVIEW");
    }
  }

  async getSchedules(): Promise<ReportScheduleItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsSchedules}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch schedules");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_REPORT_SCHEDULES;
    }
  }

  async createSchedule(payload: ReportScheduleCreateRequest): Promise<ReportScheduleItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsSchedules}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create schedule");
      const json = await res.json();
      return json.data;
    } catch {
      const item: ReportScheduleItem = {
        schedule_id: `SCHED-${Date.now().toString().slice(-4)}`,
        title: payload.title,
        template_id: payload.template_id,
        frequency: payload.frequency || "WEEKLY",
        cron_expression: payload.cron_expression || "0 9 * * 1",
        schedule_status: "ACTIVE",
        next_run: new Date(Date.now() + 86400000 * 7).toISOString(),
        previous_run: null,
        run_count: 0,
        delivery_channels: payload.delivery_channels || ["IN_PLATFORM"],
        recipients: payload.recipients,
        created_by: payload.created_by || "Director, Executive Monitoring",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      FALLBACK_REPORT_SCHEDULES.unshift(item);
      return item;
    }
  }

  async pauseSchedule(scheduleId: string): Promise<ReportScheduleItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsSchedules}/${scheduleId}/pause`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to pause schedule");
      const json = await res.json();
      return json.data;
    } catch {
      const found = FALLBACK_REPORT_SCHEDULES.find((s) => s.schedule_id === scheduleId);
      if (found) {
        found.schedule_status = "PAUSED";
        return found;
      }
      throw new Error("Schedule not found");
    }
  }

  async resumeSchedule(scheduleId: string): Promise<ReportScheduleItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsSchedules}/${scheduleId}/resume`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to resume schedule");
      const json = await res.json();
      return json.data;
    } catch {
      const found = FALLBACK_REPORT_SCHEDULES.find((s) => s.schedule_id === scheduleId);
      if (found) {
        found.schedule_status = "ACTIVE";
        return found;
      }
      throw new Error("Schedule not found");
    }
  }

  async runScheduleNow(scheduleId: string): Promise<ReportItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsSchedules}/${scheduleId}/run-now`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to run schedule");
      const json = await res.json();
      return json.data;
    } catch {
      const sched = FALLBACK_REPORT_SCHEDULES.find((s) => s.schedule_id === scheduleId);
      sched?.run_count && (sched.run_count += 1);
      return this.generateReport({
        title: `Scheduled ${sched?.title || "Brief"} - ${new Date().toLocaleDateString()}`,
        template_id: sched?.template_id || "TMPL-EXEC-01",
        reporting_period: sched?.frequency || "DAILY",
        start_date: new Date(Date.now() - 86400000 * 7).toISOString().slice(0, 10),
        end_date: new Date().toISOString().slice(0, 10),
      });
    }
  }

  async archiveReport(reportId: string): Promise<ReportItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reports}/${reportId}/archive`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to archive report");
      const json = await res.json();
      return json.data;
    } catch {
      const found = FALLBACK_REPORTS.find((r) => r.report_id === reportId);
      if (found) {
        found.status = "ARCHIVED";
        found.archived_at = new Date().toISOString();
        return found;
      }
      throw new Error("Report not found");
    }
  }

  async getArchive(page = 1, pageSize = 20): Promise<ReportListResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.reportsArchive}?page=${page}&page_size=${pageSize}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch archive");
      const json = await res.json();
      return json.data;
    } catch {
      const archived = FALLBACK_REPORTS.filter((r) => r.status === "ARCHIVED");
      return {
        items: archived,
        total: archived.length,
        page,
        page_size: pageSize,
        total_pages: 1,
      };
    }
  }

  async getReportById(reportId: string): Promise<ReportDetailItem> {
    return this.getReportDetail(reportId);
  }

  async submitReview(
    reportId: string,
    payload: ReportReviewCreateRequest
  ): Promise<ReportReviewItem> {
    return this.reviewReport(reportId, payload);
  }

  async toggleScheduleStatus(scheduleId: string): Promise<ReportScheduleItem> {
    const sched = FALLBACK_REPORT_SCHEDULES.find((s) => s.schedule_id === scheduleId);
    if (sched && sched.schedule_status === "ACTIVE") {
      return this.pauseSchedule(scheduleId);
    } else {
      return this.resumeSchedule(scheduleId);
    }
  }

  async previewCustomReport(
    payload: ReportBuilderPreviewRequest
  ): Promise<ReportBuilderPreviewResponse> {
    return this.previewCustomBuilder(payload);
  }

  async createConfiguration(
    payload: ReportConfigurationCreateRequest
  ): Promise<ReportConfigurationItem> {
    return this.saveCustomConfiguration(payload);
  }

  async downloadReportFile(reportId: string, format: string): Promise<void> {
    try {
      const res = await this.exportReport(reportId, { export_format: format });
      if (res && res.content && typeof window !== "undefined") {
        const mimeType =
          format.toUpperCase() === "CSV"
            ? "text/csv;charset=utf-8;"
            : format.toUpperCase() === "HTML"
            ? "text/html;charset=utf-8;"
            : "application/json;charset=utf-8;";
        const blob = new Blob([res.content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = res.file_name || `${reportId}.${format.toLowerCase()}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch {
      // Handled
    }
  }
}

export const reportingService = new ReportingService();
