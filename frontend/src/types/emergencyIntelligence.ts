export interface EmergencyOverviewKpis {
  active_emergencies: number;
  critical_emergencies: number;
  districts_affected: number;
  blocks_affected: number;
  people_affected_verified: number;
  people_displaced_verified: number;
  active_rescue_operations: number;
  active_relief_operations: number;
  relief_camps_active: number;
  total_camp_occupancy: number;
  critical_resource_gaps_count: number;
  emergencies_requiring_attention: number;
  incidents_awaiting_verification: number;
  severely_affected_districts?: number;
  total_affected_districts?: number;
  total_affected_blocks?: number;
  affected_families_count?: string;
  total_relief_camps?: number;
  total_animal_camps?: number;
  rivers_monitored_count?: number;
  river_discharge_status?: string;
  last_synced: string;
  is_demo_data: boolean;
}

export interface EmergencyIncidentItem {
  id: number;
  incident_id: string;
  title: string;
  incident_type: string;
  incident_category: string;
  description: string;
  severity: "CRITICAL" | "HIGH" | "MODERATE" | "LOW" | string;
  status: "Reported" | "Under Assessment" | "Response Active" | "Contained" | "Resolved" | "Closed" | "De-escalated" | string;
  date_reported: string;
  date_occurred?: string | null;
  last_updated_date: string;
  district_code: string;
  district_name: string;
  division: string;
  block_name?: string | null;
  panchayat_name?: string | null;
  village_name?: string | null;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  source: string;
  verification_status: "Verified" | "Under Verification" | "Unverified" | "Contradicted" | string;
  reporting_authority: string;
  responsible_department_code: string;
  responsible_department_name: string;
  incident_commander?: string | null;
  population_affected?: number | null;
  people_displaced?: number | null;
  casualties_count?: number | null;
  infrastructure_affected?: string | null;
  related_announcement_id?: string | null;
  related_grievance_id?: string | null;
  related_project_id?: string | null;
  related_media_issue_id?: string | null;
  is_demo: boolean;
}

export interface EmergencyIncidentCreateRequest {
  title: string;
  incident_type: string;
  incident_category?: string;
  description: string;
  severity: string;
  district_code: string;
  district_name: string;
  division?: string;
  block_name?: string;
  panchayat_name?: string;
  village_name?: string;
  location: string;
  latitude?: number;
  longitude?: number;
  source?: string;
  reporting_authority?: string;
  responsible_department_code?: string;
  responsible_department_name?: string;
  population_affected?: number;
  people_displaced?: number;
  casualties_count?: number;
  infrastructure_affected?: string;
}

export interface EmergencyIncidentUpdateRequest {
  title?: string;
  description?: string;
  severity?: string;
  status?: string;
  verification_status?: string;
  incident_commander?: string;
  population_affected?: number;
  people_displaced?: number;
  casualties_count?: number;
  infrastructure_affected?: string;
}

export interface EmergencyIncidentStatusRequest {
  status: string;
  reason: string;
  remarks: string;
  user_name?: string;
}

export interface EmergencyStatusHistoryItem {
  id: number;
  incident_id: string;
  from_status?: string | null;
  to_status: string;
  user_name: string;
  timestamp: string;
  reason: string;
  remarks: string;
}

export interface EmergencyOperationItem {
  id: number;
  operation_id: string;
  operation_name: string;
  related_incident_id: string;
  operation_type: string;
  description: string;
  district_code: string;
  district_name: string;
  location: string;
  responsible_department: string;
  responsible_authority: string;
  start_time: string;
  expected_completion?: string | null;
  actual_completion?: string | null;
  status: string;
  priority: string;
  teams_deployed?: string | null;
  personnel_count: number;
  progress_pct: number;
  target_metric?: string | null;
  completed_actions?: string | null;
  pending_actions?: string | null;
  remarks?: string | null;
}

export interface EmergencyOperationCreateRequest {
  operation_name: string;
  related_incident_id: string;
  operation_type: string;
  description: string;
  district_code: string;
  district_name: string;
  location: string;
  responsible_department?: string;
  responsible_authority?: string;
  priority?: string;
  teams_deployed?: string;
  personnel_count?: number;
  target_metric?: string;
}

export interface EmergencyReliefCampItem {
  id: number;
  camp_id: string;
  camp_name: string;
  related_incident_id?: string | null;
  district_code: string;
  district_name: string;
  block_name?: string | null;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  camp_type: string;
  operating_status: "Active" | "Standby" | "Decommissioned" | string;
  managing_department: string;
  camp_incharge: string;
  contact_number?: string | null;
  capacity: number;
  current_occupancy: number;
  opening_date: string;
  closing_date?: string | null;
  medical_facility_available: boolean;
  food_supply_status: string;
  drinking_water_status: string;
  sanitation_units_count: number;
  special_care_units?: string | null;
  remarks?: string | null;
}

export interface EmergencyReliefCampCreateRequest {
  camp_name: string;
  related_incident_id?: string;
  district_code: string;
  district_name: string;
  block_name?: string;
  location: string;
  latitude?: number;
  longitude?: number;
  camp_type?: string;
  managing_department?: string;
  camp_incharge: string;
  contact_number?: string;
  capacity?: number;
  current_occupancy?: number;
  medical_facility_available?: boolean;
  food_supply_status?: string;
  drinking_water_status?: string;
  sanitation_units_count?: number;
}

export interface EmergencyResourceItem {
  id: number;
  resource_id: string;
  resource_name: string;
  resource_type: string;
  district_code: string;
  district_name: string;
  location: string;
  responsible_department: string;
  quantity_available: number;
  quantity_deployed: number;
  quantity_reserved: number;
  quantity_in_maintenance: number;
  unit_of_measure: string;
  status: string;
  last_inspected?: string | null;
  remarks?: string | null;
}

export interface EmergencyResourceCreateRequest {
  resource_name: string;
  resource_type: string;
  district_code: string;
  district_name: string;
  location: string;
  responsible_department?: string;
  quantity_available: number;
  quantity_reserved?: number;
  unit_of_measure?: string;
}

export interface EmergencyResourceRequirementItem {
  id: number;
  requirement_id: string;
  incident_id: string;
  resource_type: string;
  required_quantity: number;
  available_quantity: number;
  deployed_quantity: number;
  pending_gap: number;
  priority: string;
  status: string;
  requesting_district: string;
  responsible_department: string;
  created_at: string;
}

export interface EmergencyResourceRequirementCreateRequest {
  incident_id: string;
  resource_type: string;
  required_quantity: number;
  available_quantity?: number;
  deployed_quantity?: number;
  priority?: string;
  requesting_district: string;
  responsible_department?: string;
}

export interface EmergencyAlertItem {
  id: number;
  alert_id: string;
  alert_type: string;
  severity: "CRITICAL" | "HIGH" | "MODERATE" | "LOW" | string;
  related_incident_id?: string | null;
  district_code?: string | null;
  district_name?: string | null;
  location?: string | null;
  source: string;
  timestamp: string;
  valid_until?: string | null;
  title: string;
  description: string;
  status: "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED" | "EXPIRED" | string;
  action_required: string;
  responsible_role?: string | null;
}

export interface EmergencySituationReportItem {
  id: number;
  report_id: string;
  report_title: string;
  report_type: string;
  related_incident_id?: string | null;
  district_code?: string | null;
  district_name?: string | null;
  reporting_authority: string;
  report_timestamp: string;
  situation_summary: string;
  impact_summary: string;
  rescue_operations_summary: string;
  relief_distribution_summary: string;
  camps_summary: string;
  critical_resource_gaps?: string | null;
  pending_actions: string;
  recommendations: string;
  status: string;
  version: number;
}

export interface EmergencySituationReportCreateRequest {
  report_title: string;
  report_type?: string;
  related_incident_id?: string;
  district_code?: string;
  district_name?: string;
  reporting_authority?: string;
  situation_summary: string;
  impact_summary: string;
  rescue_operations_summary: string;
  relief_distribution_summary: string;
  camps_summary: string;
  critical_resource_gaps?: string;
  pending_actions: string;
  recommendations: string;
}

export interface DistrictEmergencyItem {
  district_code: string;
  district_name: string;
  division: string;
  active_incidents_count: number;
  critical_incidents_count: number;
  affected_blocks_count: number;
  active_relief_camps_count: number;
  total_camp_occupancy: number;
  deployed_boats_count: number;
  deployed_personnel_count: number;
  resource_gap_count: number;
  top_hazard_type: string;
}

export interface EmergencyIncidentTypeItem {
  type_code: string;
  type_name: string;
  category: string;
  description: string;
  default_severity: string;
  is_active: boolean;
}

export interface EmergencyIncidentDetailResponse {
  incident: EmergencyIncidentItem;
  timeline: EmergencyStatusHistoryItem[];
  operations: EmergencyOperationItem[];
  camps: EmergencyReliefCampItem[];
  requirements: EmergencyResourceRequirementItem[];
  alerts: EmergencyAlertItem[];
  reports: EmergencySituationReportItem[];
}

export interface EmergencyIncidentListResponse {
  items: EmergencyIncidentItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface EmergencyAnalyticsResponse {
  kpis: EmergencyOverviewKpis;
  type_distribution: { type: string; count: number }[];
  severity_distribution: { severity: string; count: number }[];
  division_analytics: {
    division: string;
    active_incidents: number;
    blocks_affected: number;
    camps_active: number;
  }[];
  total_operations: number;
  total_camps: number;
  total_alerts: number;
}
