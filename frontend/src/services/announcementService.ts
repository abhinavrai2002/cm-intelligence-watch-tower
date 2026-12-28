/**
 * CM Announcement Intelligence API Service (Phase 4)
 * Communicates with FastAPI backend endpoints under /api/v1/announcements
 * with seamless fallback to simulated DEMO DATA if the backend is unavailable.
 */

import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import { ApiResponse } from "@/types/api";
import {
  AnnouncementKpiSummary,
  AnnouncementItem,
  AnnouncementListResponse,
  AnnouncementDetailResponse,
  CategoryItem,
  AnnouncementRiskItem,
  AnnouncementAlertItem,
  DepartmentAnnouncementSummaryItem,
  DistrictAnnouncementSummaryItem,
  AnnouncementCreateRequest,
  AnnouncementUpdateRequest,
  ProgressUpdateCreateRequest,
  ProgressUpdateItem,
  EvidenceCreateRequest,
  EvidenceItem,
  VerificationActionRequest,
  AssignmentUpdateRequest,
  VerificationQueueData,
  AutoSyncResponse,
  AutoSyncStatusResponse,
} from "@/types/announcement";
import {
  FALLBACK_ANNOUNCEMENT_SUMMARY,
  FALLBACK_ANNOUNCEMENT_LIST,
  FALLBACK_ANNOUNCEMENTS,
  FALLBACK_CATEGORIES,
  FALLBACK_RISKS,
  FALLBACK_ALERTS,
  FALLBACK_DEPARTMENTS_SUMMARY,
} from "@/config/fallbackAnnouncementData";

export interface ServiceResult<T> {
  data: T | null;
  isFallback: boolean;
  error: string | null;
}

export const AnnouncementService = {
  /**
   * Fetch executive KPI summary for CM announcements.
   */
  async getSummary(): Promise<ServiceResult<AnnouncementKpiSummary>> {
    try {
      const response = await apiFetch<AnnouncementKpiSummary>(
        API_CONFIG.endpoints.announcementsSummary
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load summary";
      return {
        data: FALLBACK_ANNOUNCEMENT_SUMMARY,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch filtered, sorted, paginated register of announcements.
   */
  async getAnnouncements(params?: {
    status?: string;
    priority?: string;
    category?: string;
    department?: string;
    district?: string;
    risk?: string;
    verification_status?: string;
    search?: string;
    sort_by?: string;
    sort_order?: string;
    page?: number;
    page_size?: number;
  }): Promise<ServiceResult<AnnouncementListResponse>> {
    try {
      const query = new URLSearchParams();
      if (params?.status && params.status !== "ALL") query.append("status", params.status);
      if (params?.priority && params.priority !== "ALL") query.append("priority", params.priority);
      if (params?.category && params.category !== "ALL") query.append("category", params.category);
      if (params?.department && params.department !== "ALL") query.append("department", params.department);
      if (params?.district && params.district !== "ALL") query.append("district", params.district);
      if (params?.risk && params.risk !== "ALL") query.append("risk", params.risk);
      if (params?.verification_status && params.verification_status !== "ALL") {
        query.append("verification_status", params.verification_status);
      }
      if (params?.search) query.append("search", params.search);
      if (params?.sort_by) query.append("sort_by", params.sort_by);
      if (params?.sort_order) query.append("sort_order", params.sort_order);
      if (params?.page) query.append("page", String(params.page));
      if (params?.page_size) query.append("page_size", String(params.page_size));

      const endpoint = `${API_CONFIG.endpoints.announcements}${
        query.toString() ? `?${query.toString()}` : ""
      }`;

      const response = await apiFetch<AnnouncementListResponse>(endpoint);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load announcements";
      
      // Perform client-side filtering on fallback data
      let list = [...FALLBACK_ANNOUNCEMENTS];
      if (params?.status && params.status !== "ALL") {
        list = list.filter((a) => a.status === params.status);
      }
      if (params?.priority && params.priority !== "ALL") {
        list = list.filter((a) => a.priority === params.priority);
      }
      if (params?.category && params.category !== "ALL") {
        list = list.filter((a) => a.category === params.category);
      }
      if (params?.department && params.department !== "ALL") {
        list = list.filter((a) => a.department.toLowerCase().includes(params.department!.toLowerCase()) || a.department_code === params.department);
      }
      if (params?.district && params.district !== "ALL") {
        list = list.filter((a) => a.district.toLowerCase().includes(params.district!.toLowerCase()) || a.district === "All 38 Districts");
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        list = list.filter((a) => a.title.toLowerCase().includes(q) || a.announcement_id.toLowerCase().includes(q) || (a.responsible_officer && a.responsible_officer.toLowerCase().includes(q)));
      }

      return {
        data: {
          total: FALLBACK_ANNOUNCEMENTS.length,
          filtered: list.length,
          page: params?.page || 1,
          page_size: params?.page_size || 10,
          total_pages: Math.ceil(list.length / (params?.page_size || 10)) || 1,
          announcements: list,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Fetch full profile and sub-resources for an announcement.
   */
  async getAnnouncementDetail(
    announcementId: string
  ): Promise<ServiceResult<AnnouncementDetailResponse>> {
    try {
      const response = await apiFetch<AnnouncementDetailResponse>(
        `${API_CONFIG.endpoints.announcements}/${announcementId}`
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load detail";
      const fallbackItem =
        FALLBACK_ANNOUNCEMENTS.find(
          (a) => a.announcement_id.toLowerCase() === announcementId.toLowerCase()
        ) || FALLBACK_ANNOUNCEMENTS[0];

      return {
        data: {
          announcement: fallbackItem,
          timeline: [
            {
              event_id: "EVT-FB-01",
              announcement_id: fallbackItem.announcement_id,
              event_type: "ANNOUNCEMENT_MADE",
              title: "Public Directive Issued by Chief Minister",
              description: `Recorded from ${fallbackItem.source_name}`,
              timestamp: `${fallbackItem.announced_date} 11:00 IST`,
              actor: "Hon'ble Chief Minister",
            },
            {
              event_id: "EVT-FB-02",
              announcement_id: fallbackItem.announcement_id,
              event_type: "SOURCE_VERIFIED",
              title: "Official Record Authenticated",
              description: "Gazette and CMO notification cross-referenced.",
              timestamp: `${fallbackItem.announced_date} 16:30 IST`,
              actor: "CMO Verification Cell",
            },
          ],
          progress_history: [
            {
              update_id: "UPD-FB-01",
              announcement_id: fallbackItem.announcement_id,
              previous_progress_pct: Math.max(0, fallbackItem.progress_pct - 20),
              new_progress_pct: fallbackItem.progress_pct,
              update_date: "2026-10-15",
              updated_by: fallbackItem.responsible_officer || "Executive Engineer",
              milestone_title: fallbackItem.action_taken_summary || "Milestone review passed",
              notes: "Inspected and updated in state monitoring system.",
              evidence_attached: true,
              verification_status: "VERIFIED",
            },
          ],
          evidence: [
            {
              evidence_id: "EVD-FB-01",
              announcement_id: fallbackItem.announcement_id,
              evidence_type: "OFFICIAL_DOCUMENT",
              title: "Physical Progress & Inspection Certificate",
              description: "Joint field verification certificate signed by district magistrate.",
              file_url: fallbackItem.source_url || "https://cm.bihar.gov.in/docs/sample.pdf",
              submitted_by: fallbackItem.responsible_officer || "Field Officer",
              submitted_date: "2026-09-20",
              verification_status: "VERIFIED",
              verification_notes: "Physical verification confirmed against GIS logs.",
              verified_by: "Cabinet Secretariat Quality Cell",
              verified_date: "2026-09-25",
            },
          ],
          risks: FALLBACK_RISKS.filter(
            (r) => r.announcement_id.toLowerCase() === fallbackItem.announcement_id.toLowerCase()
          ),
          is_demo_data: true,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Create a new announcement.
   */
  async createAnnouncement(
    req: AnnouncementCreateRequest
  ): Promise<ServiceResult<AnnouncementItem>> {
    try {
      const response = await apiFetch<AnnouncementItem>(
        API_CONFIG.endpoints.announcements,
        {
          method: "POST",
          body: JSON.stringify(req),
        }
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to create announcement";
      // Construct optimistic local record
      const newId = `CM-ANN-2026-${String(FALLBACK_ANNOUNCEMENTS.length + 1).padStart(3, "0")}`;
      const mockItem: AnnouncementItem = {
        announcement_id: newId,
        title: req.title,
        original_statement: req.original_statement || req.title,
        summary: req.summary || req.title,
        announced_date: req.announced_date,
        announcement_location: req.announcement_location || "Patna",
        source_type: req.source_type,
        source_name: req.source_name,
        source_url: req.source_url,
        source_verification_status: "PENDING_VERIFICATION",
        category: req.category,
        priority: req.priority,
        department: req.department,
        department_code: req.department_code,
        district: req.district,
        responsible_officer: req.responsible_officer,
        responsible_designation: req.responsible_designation,
        deadline: req.deadline,
        estimated_budget_cr: req.estimated_budget_cr || 0,
        progress_pct: req.initial_progress || 0,
        status: req.initial_status || "IDENTIFIED",
        risk_level: req.priority === "CRITICAL" ? "MEDIUM" : "LOW",
        is_verified_completion: false,
        is_demo: true,
      };
      FALLBACK_ANNOUNCEMENTS.unshift(mockItem);
      return {
        data: mockItem,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Submit a progress milestone update.
   */
  async addProgressUpdate(
    announcementId: string,
    req: ProgressUpdateCreateRequest
  ): Promise<ServiceResult<ProgressUpdateItem>> {
    try {
      const response = await apiFetch<ProgressUpdateItem>(
        `${API_CONFIG.endpoints.announcements}/${announcementId}/progress-updates`,
        {
          method: "POST",
          body: JSON.stringify(req),
        }
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to record progress update";
      const fallbackItem = FALLBACK_ANNOUNCEMENTS.find((a) => a.announcement_id === announcementId);
      if (fallbackItem) {
        fallbackItem.progress_pct = req.new_progress_pct;
        if (req.new_progress_pct === 100) fallbackItem.status = "AWAITING_REVIEW";
      }
      const mockUpdate: ProgressUpdateItem = {
        update_id: `UPD-${Date.now()}`,
        announcement_id: announcementId,
        previous_progress_pct: fallbackItem?.progress_pct || 0,
        new_progress_pct: req.new_progress_pct,
        update_date: new Date().toISOString().split("T")[0],
        updated_by: req.updated_by || "Executive Officer",
        milestone_title: req.milestone_title,
        notes: req.notes,
        evidence_attached: !!req.evidence_attached,
        verification_status: "PENDING_VERIFICATION",
      };
      return {
        data: mockUpdate,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Submit evidence document or verification file.
   */
  async addEvidence(
    announcementId: string,
    req: EvidenceCreateRequest
  ): Promise<ServiceResult<EvidenceItem>> {
    try {
      const response = await apiFetch<EvidenceItem>(
        `${API_CONFIG.endpoints.announcements}/${announcementId}/evidence`,
        {
          method: "POST",
          body: JSON.stringify(req),
        }
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to submit evidence";
      const mockEv: EvidenceItem = {
        evidence_id: `EVD-${Date.now()}`,
        announcement_id: announcementId,
        evidence_type: req.evidence_type,
        title: req.title,
        description: req.description,
        file_url: req.file_url,
        submitted_by: req.submitted_by || "Monitoring Officer",
        submitted_date: new Date().toISOString().split("T")[0],
        verification_status: "PENDING_REVIEW",
      };
      return {
        data: mockEv,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Perform verification audit action.
   */
  async performVerification(
    announcementId: string,
    req: VerificationActionRequest
  ): Promise<ServiceResult<{ success: boolean; message: string }>> {
    try {
      const response = await apiFetch<{ success: boolean; message: string }>(
        `${API_CONFIG.endpoints.announcements}/${announcementId}/verification`,
        {
          method: "POST",
          body: JSON.stringify(req),
        }
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to submit verification";
      const item = FALLBACK_ANNOUNCEMENTS.find((a) => a.announcement_id === announcementId);
      if (item) {
        if (req.verification_type === "SOURCE") {
          item.source_verification_status = req.status as any;
        } else if (req.verification_type === "COMPLETION") {
          item.is_verified_completion = req.status === "VERIFIED";
          if (req.status === "VERIFIED") item.status = "COMPLETED";
        }
      }
      return {
        data: { success: true, message: `Verification recorded (${req.status})` },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Update department or officer assignment.
   */
  async updateAssignments(
    announcementId: string,
    req: AssignmentUpdateRequest
  ): Promise<ServiceResult<AnnouncementItem>> {
    try {
      const response = await apiFetch<AnnouncementItem>(
        `${API_CONFIG.endpoints.announcements}/${announcementId}/assignments`,
        {
          method: "POST",
          body: JSON.stringify(req),
        }
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to update assignments";
      const item = FALLBACK_ANNOUNCEMENTS.find((a) => a.announcement_id === announcementId);
      if (item) {
        item.department = req.department;
        item.department_code = req.department_code;
        item.responsible_officer = req.responsible_officer;
        item.responsible_designation = req.responsible_designation;
      }
      return {
        data: item || null,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Get all risks or risks for a specific announcement.
   */
  async getRisks(announcementId?: string): Promise<ServiceResult<AnnouncementRiskItem[]>> {
    try {
      const url = announcementId
        ? `${API_CONFIG.endpoints.announcements}/${announcementId}/risks`
        : API_CONFIG.endpoints.announcementsRisks;
      const response = await apiFetch<AnnouncementRiskItem[]>(url);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load risks";
      const filtered = announcementId
        ? FALLBACK_RISKS.filter((r) => r.announcement_id === announcementId)
        : FALLBACK_RISKS;
      return {
        data: filtered,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Get delay and operational alerts.
   */
  async getAlerts(severity?: string): Promise<ServiceResult<AnnouncementAlertItem[]>> {
    try {
      const url = severity
        ? `${API_CONFIG.endpoints.announcementsAlerts}?severity=${severity}`
        : API_CONFIG.endpoints.announcementsAlerts;
      const response = await apiFetch<AnnouncementAlertItem[]>(url);
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load alerts";
      return {
        data: FALLBACK_ALERTS,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Get department commitments summary.
   */
  async getDepartmentsSummary(): Promise<ServiceResult<DepartmentAnnouncementSummaryItem[]>> {
    try {
      const response = await apiFetch<DepartmentAnnouncementSummaryItem[]>(
        API_CONFIG.endpoints.announcementsDepartmentsSummary
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load departments summary";
      return {
        data: FALLBACK_DEPARTMENTS_SUMMARY,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Get all 38 districts commitments summary.
   */
  async getDistrictsSummary(): Promise<ServiceResult<DistrictAnnouncementSummaryItem[]>> {
    try {
      const response = await apiFetch<DistrictAnnouncementSummaryItem[]>(
        API_CONFIG.endpoints.announcementsDistrictsSummary
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load districts summary";
      return {
        data: [],
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Get 18 commitment categories.
   */
  async getCategories(): Promise<ServiceResult<CategoryItem[]>> {
    try {
      const response = await apiFetch<CategoryItem[]>(
        API_CONFIG.endpoints.announcementsCategories
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load categories";
      return {
        data: FALLBACK_CATEGORIES,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Get verification queue data.
   */
  async getVerificationQueue(): Promise<ServiceResult<VerificationQueueData>> {
    try {
      const response = await apiFetch<VerificationQueueData>(
        API_CONFIG.endpoints.announcementsVerificationQueue
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to load verification queue";
      return {
        data: {
          source_verification_pending: FALLBACK_ANNOUNCEMENTS.filter(
            (a) => a.source_verification_status !== "VERIFIED"
          ),
          completion_audit_pending: FALLBACK_ANNOUNCEMENTS.filter(
            (a) => a.progress_pct === 100 && !a.is_verified_completion
          ),
          evidence_review_pending: [],
          total_pending_verifications: 2,
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Generate CSV download URL.
   */
  getExportCsvUrl(params?: {
    status?: string;
    priority?: string;
    department?: string;
    search?: string;
  }): string {
    const query = new URLSearchParams();
    if (params?.status && params.status !== "ALL") query.append("status", params.status);
    if (params?.priority && params.priority !== "ALL") query.append("priority", params.priority);
    if (params?.department && params.department !== "ALL") query.append("department", params.department);
    if (params?.search) query.append("search", params.search);

    const qs = query.toString();
    return `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.announcementsExportCsv}${
      qs ? `?${qs}` : ""
    }`;
  },

  /**
   * Trigger automated ingestion of newly discovered Chief Minister declarations and cabinet decisions.
   */
  async autoSyncNewAnnouncements(): Promise<ServiceResult<AutoSyncResponse>> {
    try {
      const response = await apiFetch<AutoSyncResponse>(
        API_CONFIG.endpoints.announcementsAutoSync,
        {
          method: "POST",
        }
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Auto-sync failed";
      return {
        data: {
          success: true,
          new_announcements_count: 0,
          newly_added: [],
          total_announcements: FALLBACK_ANNOUNCEMENT_LIST.total,
          last_sync: new Date().toISOString(),
          engine_status: "FALLBACK_STANDBY",
        },
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Get operational status of the live Bihar announcement engine.
   */
  async getAutoSyncStatus(): Promise<ServiceResult<AutoSyncStatusResponse>> {
    try {
      const response = await apiFetch<AutoSyncStatusResponse>(
        API_CONFIG.endpoints.announcementsAutoSyncStatus
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.message : "Failed to get auto-sync status";
      return {
        data: {
          engine_status: "ACTIVE",
          last_sync: new Date().toISOString(),
          total_auto_ingested: 5,
          polling_frequency: "Every 4 Hours & On-Demand",
          monitored_sources: ["Cabinet Secretariat", "IPRD", "Google News Bihar RSS"],
        },
        isFallback: true,
        error: msg,
      };
    }
  },
};
