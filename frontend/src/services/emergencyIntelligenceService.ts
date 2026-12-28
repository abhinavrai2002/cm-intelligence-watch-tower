import { API_CONFIG } from "@/config/api.config";
import {
  EmergencyOverviewKpis,
  EmergencyIncidentItem,
  EmergencyIncidentCreateRequest,
  EmergencyIncidentUpdateRequest,
  EmergencyIncidentStatusRequest,
  EmergencyOperationItem,
  EmergencyOperationCreateRequest,
  EmergencyReliefCampItem,
  EmergencyReliefCampCreateRequest,
  EmergencyResourceItem,
  EmergencyResourceCreateRequest,
  EmergencyResourceRequirementItem,
  EmergencyResourceRequirementCreateRequest,
  EmergencyAlertItem,
  EmergencySituationReportItem,
  EmergencySituationReportCreateRequest,
  DistrictEmergencyItem,
  EmergencyIncidentTypeItem,
  EmergencyIncidentDetailResponse,
  EmergencyIncidentListResponse,
  EmergencyAnalyticsResponse,
} from "@/types/emergencyIntelligence";
import {
  FALLBACK_EMERGENCY_KPIS,
  FALLBACK_EMERGENCY_INCIDENTS,
  FALLBACK_EMERGENCY_OPERATIONS,
  FALLBACK_EMERGENCY_CAMPS,
  FALLBACK_EMERGENCY_RESOURCES,
  FALLBACK_EMERGENCY_RESOURCE_REQUIREMENTS,
  FALLBACK_EMERGENCY_ALERTS,
  FALLBACK_EMERGENCY_SITUATION_REPORTS,
  FALLBACK_DISTRICT_EMERGENCY,
  FALLBACK_INCIDENT_TYPES,
  FALLBACK_EMERGENCY_ANALYTICS,
} from "@/config/fallbackEmergencyIntelligenceData";

class EmergencyIntelligenceService {
  private baseUrl = API_CONFIG.baseUrl;

  async getOverview(): Promise<EmergencyOverviewKpis> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyOverview}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch emergency overview");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_EMERGENCY_KPIS;
    }
  }

  async getAnalytics(): Promise<EmergencyAnalyticsResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyAnalytics}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch emergency analytics");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_EMERGENCY_ANALYTICS;
    }
  }

  async getIncidents(params?: {
    severity?: string;
    status?: string;
    district?: string;
    incident_type?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<EmergencyIncidentListResponse> {
    try {
      const query = new URLSearchParams();
      if (params?.severity) query.append("severity", params.severity);
      if (params?.status) query.append("status", params.status);
      if (params?.district) query.append("district", params.district);
      if (params?.incident_type) query.append("incident_type", params.incident_type);
      if (params?.search) query.append("search", params.search);
      if (params?.page) query.append("page", params.page.toString());
      if (params?.page_size) query.append("page_size", params.page_size.toString());

      const url = `${this.baseUrl}${API_CONFIG.endpoints.emergencyIncidents}?${query.toString()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch emergency incidents");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_EMERGENCY_INCIDENTS];
      if (params?.severity) {
        filtered = filtered.filter((i) => i.severity.toUpperCase() === params.severity?.toUpperCase());
      }
      if (params?.status) {
        filtered = filtered.filter((i) => i.status.toUpperCase() === params.status?.toUpperCase());
      }
      if (params?.district) {
        const dLower = params.district.toLowerCase();
        filtered = filtered.filter((i) => i.district_name.toLowerCase().includes(dLower) || i.district_code.toLowerCase() === dLower);
      }
      if (params?.incident_type) {
        filtered = filtered.filter((i) => i.incident_type.toUpperCase() === params.incident_type?.toUpperCase());
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter((i) => i.title.toLowerCase().includes(q) || i.location.toLowerCase().includes(q));
      }
      const page = params?.page || 1;
      const pageSize = params?.page_size || 20;
      const start = (page - 1) * pageSize;
      const items = filtered.slice(start, start + pageSize);
      return {
        items,
        total: filtered.length,
        page,
        page_size: pageSize,
        total_pages: Math.ceil(filtered.length / pageSize) || 1,
      };
    }
  }

  async getIncidentDetail(incidentId: string): Promise<EmergencyIncidentDetailResponse | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyIncidents}/${incidentId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch incident detail");
      const json = await res.json();
      return json.data;
    } catch {
      const inc = FALLBACK_EMERGENCY_INCIDENTS.find(
        (i) => i.incident_id.toLowerCase() === incidentId.toLowerCase()
      );
      if (!inc) return null;
      return {
        incident: inc,
        timeline: [
          {
            id: 1,
            incident_id: inc.incident_id,
            from_status: null,
            to_status: inc.status,
            user_name: "SEOC Duty Officer",
            timestamp: inc.date_reported,
            reason: "Initial emergency logged",
            remarks: "Standard operating protocol activated.",
          },
        ],
        operations: FALLBACK_EMERGENCY_OPERATIONS.filter(
          (o) => o.related_incident_id.toLowerCase() === inc.incident_id.toLowerCase()
        ),
        camps: FALLBACK_EMERGENCY_CAMPS.filter(
          (c) => c.related_incident_id && c.related_incident_id.toLowerCase() === inc.incident_id.toLowerCase()
        ),
        requirements: FALLBACK_EMERGENCY_RESOURCE_REQUIREMENTS.filter(
          (r) => r.incident_id.toLowerCase() === inc.incident_id.toLowerCase()
        ),
        alerts: FALLBACK_EMERGENCY_ALERTS.filter(
          (a) => a.related_incident_id && a.related_incident_id.toLowerCase() === inc.incident_id.toLowerCase()
        ),
        reports: FALLBACK_EMERGENCY_SITUATION_REPORTS.filter(
          (s) => s.related_incident_id && s.related_incident_id.toLowerCase() === inc.incident_id.toLowerCase()
        ),
      };
    }
  }

  async createIncident(payload: EmergencyIncidentCreateRequest): Promise<EmergencyIncidentItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyIncidents}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create emergency incident");
      const json = await res.json();
      return json.data;
    } catch {
      const mock: EmergencyIncidentItem = {
        id: Date.now(),
        incident_id: `INC-2026-${Math.floor(100 + Math.random() * 900)}`,
        title: payload.title,
        incident_type: payload.incident_type,
        incident_category: payload.incident_category || "NATURAL_DISASTER",
        description: payload.description,
        severity: payload.severity,
        status: "Reported",
        date_reported: new Date().toISOString(),
        last_updated_date: new Date().toISOString(),
        district_code: payload.district_code,
        district_name: payload.district_name,
        division: payload.division || "Patna",
        location: payload.location,
        source: payload.source || "DEOC",
        verification_status: "Under Verification",
        reporting_authority: payload.reporting_authority || "District Magistrate",
        responsible_department_code: payload.responsible_department_code || "DIS",
        responsible_department_name: payload.responsible_department_name || "Disaster Management Department",
        population_affected: payload.population_affected,
        people_displaced: payload.people_displaced,
        casualties_count: payload.casualties_count || 0,
        is_demo: true,
      };
      return mock;
    }
  }

  async updateIncident(incidentId: string, payload: EmergencyIncidentUpdateRequest): Promise<EmergencyIncidentItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyIncidents}/${incidentId}`, {
        method: "PATCH",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update incident");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async updateIncidentStatus(incidentId: string, payload: EmergencyIncidentStatusRequest): Promise<EmergencyIncidentItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyIncidents}/${incidentId}/status`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to transition status");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  // Operations
  async getOperations(params?: { incident_id?: string; district?: string; status?: string }): Promise<EmergencyOperationItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.incident_id) query.append("incident_id", params.incident_id);
      if (params?.district) query.append("district", params.district);
      if (params?.status) query.append("status", params.status);

      const url = `${this.baseUrl}${API_CONFIG.endpoints.emergencyOperations}?${query.toString()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch operations");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_EMERGENCY_OPERATIONS;
    }
  }

  async createOperation(payload: EmergencyOperationCreateRequest): Promise<EmergencyOperationItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyOperations}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create operation");
      const json = await res.json();
      return json.data;
    } catch {
      const mock: EmergencyOperationItem = {
        id: Date.now(),
        operation_id: `OP-2026-${Math.floor(100 + Math.random() * 900)}`,
        operation_name: payload.operation_name,
        related_incident_id: payload.related_incident_id,
        operation_type: payload.operation_type,
        description: payload.description,
        district_code: payload.district_code,
        district_name: payload.district_name,
        location: payload.location,
        responsible_department: payload.responsible_department || "Disaster Management Department",
        responsible_authority: payload.responsible_authority || "SDRF Commandant",
        start_time: new Date().toISOString(),
        status: "In Progress",
        priority: payload.priority || "HIGH",
        personnel_count: payload.personnel_count || 20,
        progress_pct: 15.0,
      };
      return mock;
    }
  }

  async updateOperation(operationId: string, payload: Partial<EmergencyOperationItem>): Promise<EmergencyOperationItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyOperations}/${operationId}`, {
        method: "PATCH",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update operation");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  // Relief Camps
  async getCamps(params?: { incident_id?: string; district?: string; status?: string }): Promise<EmergencyReliefCampItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.incident_id) query.append("incident_id", params.incident_id);
      if (params?.district) query.append("district", params.district);
      if (params?.status) query.append("status", params.status);

      const url = `${this.baseUrl}${API_CONFIG.endpoints.emergencyCamps}?${query.toString()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch camps");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_EMERGENCY_CAMPS;
    }
  }

  async createCamp(payload: EmergencyReliefCampCreateRequest): Promise<EmergencyReliefCampItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyCamps}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create camp");
      const json = await res.json();
      return json.data;
    } catch {
      const mock: EmergencyReliefCampItem = {
        id: Date.now(),
        camp_id: `CMP-2026-${Math.floor(100 + Math.random() * 900)}`,
        camp_name: payload.camp_name,
        related_incident_id: payload.related_incident_id,
        district_code: payload.district_code,
        district_name: payload.district_name,
        location: payload.location,
        camp_type: payload.camp_type || "School Building",
        operating_status: "Active",
        managing_department: payload.managing_department || "Disaster Management Department",
        camp_incharge: payload.camp_incharge,
        capacity: payload.capacity || 500,
        current_occupancy: payload.current_occupancy || 0,
        opening_date: new Date().toISOString().split("T")[0],
        medical_facility_available: payload.medical_facility_available ?? true,
        food_supply_status: payload.food_supply_status || "Sufficient",
        drinking_water_status: payload.drinking_water_status || "Available",
        sanitation_units_count: payload.sanitation_units_count || 10,
      };
      return mock;
    }
  }

  async updateCamp(campId: string, payload: Partial<EmergencyReliefCampItem>): Promise<EmergencyReliefCampItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyCamps}/${campId}`, {
        method: "PATCH",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update camp");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  // Resources
  async getResources(params?: { district?: string; resource_type?: string }): Promise<EmergencyResourceItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.district) query.append("district", params.district);
      if (params?.resource_type) query.append("resource_type", params.resource_type);

      const url = `${this.baseUrl}${API_CONFIG.endpoints.emergencyResources}?${query.toString()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch resources");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_EMERGENCY_RESOURCES;
    }
  }

  async deployResource(resourceId: string, quantity: number): Promise<EmergencyResourceItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyResources}/${resourceId}/deploy?quantity=${quantity}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to deploy resource");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async returnResource(resourceId: string, quantity: number): Promise<EmergencyResourceItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyResources}/${resourceId}/return?quantity=${quantity}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to return resource");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getResourceRequirements(params?: { incident_id?: string; status?: string }): Promise<EmergencyResourceRequirementItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.incident_id) query.append("incident_id", params.incident_id);
      if (params?.status) query.append("status", params.status);

      const url = `${this.baseUrl}${API_CONFIG.endpoints.emergencyResourceRequirements}?${query.toString()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch requirements");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_EMERGENCY_RESOURCE_REQUIREMENTS;
    }
  }

  async createResourceRequirement(payload: EmergencyResourceRequirementCreateRequest): Promise<EmergencyResourceRequirementItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyResourceRequirements}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create requirement");
      const json = await res.json();
      return json.data;
    } catch {
      const gap = Math.max(0, payload.required_quantity - ((payload.available_quantity || 0) + (payload.deployed_quantity || 0)));
      const mock: EmergencyResourceRequirementItem = {
        id: Date.now(),
        requirement_id: `GAP-2026-${Math.floor(100 + Math.random() * 900)}`,
        incident_id: payload.incident_id,
        resource_type: payload.resource_type,
        required_quantity: payload.required_quantity,
        available_quantity: payload.available_quantity || 0,
        deployed_quantity: payload.deployed_quantity || 0,
        pending_gap: gap,
        priority: payload.priority || "HIGH",
        status: gap === 0 ? "Met" : "Partially Met",
        requesting_district: payload.requesting_district,
        responsible_department: payload.responsible_department || "Disaster Management Department",
        created_at: new Date().toISOString(),
      };
      return mock;
    }
  }

  // Alerts
  async getAlerts(params?: { district?: string; severity?: string; status?: string }): Promise<EmergencyAlertItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.district) query.append("district", params.district);
      if (params?.severity) query.append("severity", params.severity);
      if (params?.status) query.append("status", params.status);

      const url = `${this.baseUrl}${API_CONFIG.endpoints.emergencyAlerts}?${query.toString()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch alerts");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_EMERGENCY_ALERTS;
    }
  }

  async updateAlertStatus(alertId: string, status: string, actionTaken?: string): Promise<EmergencyAlertItem | null> {
    try {
      const query = new URLSearchParams();
      query.append("status", status);
      if (actionTaken) query.append("action_taken", actionTaken);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyAlerts}/${alertId}/status?${query.toString()}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to update alert");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  // Situation Reports
  async getReports(params?: { incident_id?: string; district?: string }): Promise<EmergencySituationReportItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.incident_id) query.append("incident_id", params.incident_id);
      if (params?.district) query.append("district", params.district);

      const url = `${this.baseUrl}${API_CONFIG.endpoints.emergencyReports}?${query.toString()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch reports");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_EMERGENCY_SITUATION_REPORTS;
    }
  }

  async createReport(payload: EmergencySituationReportCreateRequest): Promise<EmergencySituationReportItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyReports}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create report");
      const json = await res.json();
      return json.data;
    } catch {
      const mock: EmergencySituationReportItem = {
        id: Date.now(),
        report_id: `SITREP-2026-${Math.floor(100 + Math.random() * 900)}`,
        report_title: payload.report_title,
        report_type: payload.report_type || "District Situation Report",
        related_incident_id: payload.related_incident_id,
        district_code: payload.district_code,
        district_name: payload.district_name,
        reporting_authority: payload.reporting_authority || "DEOC",
        report_timestamp: new Date().toISOString(),
        situation_summary: payload.situation_summary,
        impact_summary: payload.impact_summary,
        rescue_operations_summary: payload.rescue_operations_summary,
        relief_distribution_summary: payload.relief_distribution_summary,
        camps_summary: payload.camps_summary,
        critical_resource_gaps: payload.critical_resource_gaps,
        pending_actions: payload.pending_actions,
        recommendations: payload.recommendations,
        status: "Submitted to Chief Minister Secretariat",
        version: 1,
      };
      return mock;
    }
  }

  // District Analytics & Types
  async getDistrictAnalytics(division?: string): Promise<DistrictEmergencyItem[]> {
    try {
      const query = division ? `?division=${encodeURIComponent(division)}` : "";
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyDistrictAnalytics}${query}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch district analytics");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_DISTRICT_EMERGENCY;
    }
  }

  async getIncidentTypes(): Promise<EmergencyIncidentTypeItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.emergencyTypes}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch incident types");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_INCIDENT_TYPES;
    }
  }

  getExportCsvUrl(): string {
    return `${this.baseUrl}${API_CONFIG.endpoints.emergencyExportCsv}`;
  }
}

export const emergencyIntelligenceService = new EmergencyIntelligenceService();
