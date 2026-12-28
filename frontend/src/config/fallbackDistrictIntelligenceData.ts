/**
 * Fallback & Demo Data for District & Divisional Intelligence (Phase 5).
 * Explicitly labeled as DEMO DATA / PROVISIONAL.
 */

import {
  DistrictKpiSummary,
  DivisionDetail,
  DistrictOverviewItem,
  DistrictProjectItem,
  DistrictAlertItem,
  DistrictInsightItem,
  DistrictListResponse,
  ProjectListResponse,
  DistrictIndicatorItem,
} from "@/types/districtIntelligence";

export const FALLBACK_DISTRICT_SUMMARY: DistrictKpiSummary = {
  total_divisions: 9,
  total_districts: 38,
  districts_with_critical_alerts: 6,
  districts_with_overdue_commitments: 5,
  districts_requiring_attention: 5,
  districts_showing_improvement: 22,
  total_active_projects: 1079,
  active_district_grievances: 10420,
  last_synced: new Date().toISOString(),
  is_demo_data: true,
};

export const FALLBACK_DIVISIONS: DivisionDetail[] = [
  { division_code: "DIV-PAT", division_name: "Patna", headquarters: "Patna", district_count: 6, districts: ["Patna", "Nalanda", "Bhojpur", "Buxar", "Rohtas", "Kaimur"], average_kpi_score: 78.4, active_projects: 194, completed_projects: 62, delayed_projects: 14, active_grievances: 1420, overdue_cm_commitments: 2, critical_alerts: 3, data_freshness: "Real-time Telemetry" },
  { division_code: "DIV-TIR", division_name: "Tirhut", headquarters: "Muzaffarpur", district_count: 6, districts: ["Muzaffarpur", "West Champaran", "East Champaran", "Sitamarhi", "Sheohar", "Vaishali"], average_kpi_score: 71.2, active_projects: 168, completed_projects: 48, delayed_projects: 22, active_grievances: 1850, overdue_cm_commitments: 4, critical_alerts: 5, data_freshness: "Real-time Telemetry" },
  { division_code: "DIV-SAR", division_name: "Saran", headquarters: "Chhapra", district_count: 3, districts: ["Saran", "Siwan", "Gopalganj"], average_kpi_score: 73.8, active_projects: 98, completed_projects: 34, delayed_projects: 8, active_grievances: 920, overdue_cm_commitments: 1, critical_alerts: 2, data_freshness: "Real-time Telemetry" },
  { division_code: "DIV-DAR", division_name: "Darbhanga", headquarters: "Darbhanga", district_count: 3, districts: ["Darbhanga", "Madhubani", "Samastipur"], average_kpi_score: 69.5, active_projects: 112, completed_projects: 31, delayed_projects: 18, active_grievances: 1280, overdue_cm_commitments: 3, critical_alerts: 4, data_freshness: "Real-time Telemetry" },
  { division_code: "DIV-KOS", division_name: "Kosi", headquarters: "Saharsa", district_count: 3, districts: ["Saharsa", "Supaul", "Madhepura"], average_kpi_score: 66.8, active_projects: 82, completed_projects: 29, delayed_projects: 12, active_grievances: 740, overdue_cm_commitments: 2, critical_alerts: 3, data_freshness: "Real-time Telemetry" },
  { division_code: "DIV-PUR", division_name: "Purnia", headquarters: "Purnia", district_count: 4, districts: ["Purnia", "Katihar", "Araria", "Kishanganj"], average_kpi_score: 67.4, active_projects: 105, completed_projects: 32, delayed_projects: 15, active_grievances: 1100, overdue_cm_commitments: 3, critical_alerts: 3, data_freshness: "Real-time Telemetry" },
  { division_code: "DIV-BHP", division_name: "Bhagalpur", headquarters: "Bhagalpur", district_count: 2, districts: ["Bhagalpur", "Banka"], average_kpi_score: 74.1, active_projects: 74, completed_projects: 26, delayed_projects: 6, active_grievances: 650, overdue_cm_commitments: 1, critical_alerts: 1, data_freshness: "Real-time Telemetry" },
  { division_code: "DIV-MUN", division_name: "Munger", headquarters: "Munger", district_count: 6, districts: ["Munger", "Jamui", "Khagaria", "Lakhisarai", "Begusarai", "Sheikhpura"], average_kpi_score: 72.3, active_projects: 142, completed_projects: 44, delayed_projects: 11, active_grievances: 1340, overdue_cm_commitments: 2, critical_alerts: 2, data_freshness: "Real-time Telemetry" },
  { division_code: "DIV-MAG", division_name: "Magadh", headquarters: "Gaya", district_count: 5, districts: ["Gaya", "Nawada", "Aurangabad", "Jehanabad", "Arwal"], average_kpi_score: 70.9, active_projects: 136, completed_projects: 41, delayed_projects: 14, active_grievances: 1180, overdue_cm_commitments: 2, critical_alerts: 3, data_freshness: "Real-time Telemetry" },
];

export const FALLBACK_DISTRICTS: DistrictOverviewItem[] = [
  { id: 1, code: "BR-PAT", name: "Patna", division: "Patna", headquarters: "Patna", lat: 25.5941, lng: 85.1376, area_sq_km: 3202.0, population_approx: 5838465, composite_kpi_score: 88.5, composite_rank: 1, performance_status: "EXCELLENT", development_progress_pct: 91.2, active_grievances: 420, pending_announcements: 4, alert_count: 2, critical_alerts_count: 2, active_projects_count: 84, completed_projects_count: 28, delayed_projects_count: 4, grievances_resolution_rate: 92.4, budget_spend_rate: 87.6, is_demo: true },
  { id: 2, code: "BR-NAL", name: "Nalanda", division: "Patna", headquarters: "Bihar Sharif", lat: 25.1982, lng: 85.5149, area_sq_km: 2355.0, population_approx: 2874523, composite_kpi_score: 84.2, composite_rank: 2, performance_status: "EXCELLENT", development_progress_pct: 87.8, active_grievances: 290, pending_announcements: 2, alert_count: 1, critical_alerts_count: 1, active_projects_count: 48, completed_projects_count: 18, delayed_projects_count: 2, grievances_resolution_rate: 89.1, budget_spend_rate: 84.3, is_demo: true },
  { id: 3, code: "BR-GAY", name: "Gaya", division: "Magadh", headquarters: "Gaya", lat: 24.7914, lng: 85.0002, area_sq_km: 4976.0, population_approx: 4391418, composite_kpi_score: 81.0, composite_rank: 3, performance_status: "EXCELLENT", development_progress_pct: 84.5, active_grievances: 380, pending_announcements: 3, alert_count: 3, critical_alerts_count: 3, active_projects_count: 62, completed_projects_count: 22, delayed_projects_count: 5, grievances_resolution_rate: 86.5, budget_spend_rate: 82.1, is_demo: true },
  { id: 4, code: "BR-MUZ", name: "Muzaffarpur", division: "Tirhut", headquarters: "Muzaffarpur", lat: 26.1209, lng: 85.3647, area_sq_km: 3172.0, population_approx: 4801062, composite_kpi_score: 79.4, composite_rank: 4, performance_status: "NORMAL", development_progress_pct: 81.4, active_grievances: 510, pending_announcements: 5, alert_count: 4, critical_alerts_count: 4, active_projects_count: 59, completed_projects_count: 17, delayed_projects_count: 8, grievances_resolution_rate: 84.2, budget_spend_rate: 79.8, is_demo: true },
  { id: 5, code: "BR-BHO", name: "Bhojpur", division: "Patna", headquarters: "Arrah", lat: 25.5560, lng: 84.6603, area_sq_km: 2395.0, population_approx: 2728407, composite_kpi_score: 77.8, composite_rank: 5, performance_status: "NORMAL", development_progress_pct: 79.6, active_grievances: 260, pending_announcements: 2, alert_count: 1, critical_alerts_count: 1, active_projects_count: 36, completed_projects_count: 12, delayed_projects_count: 3, grievances_resolution_rate: 83.0, budget_spend_rate: 78.5, is_demo: true },
  { id: 6, code: "BR-BHP", name: "Bhagalpur", division: "Bhagalpur", headquarters: "Bhagalpur", lat: 25.2425, lng: 87.0169, area_sq_km: 2569.0, population_approx: 3037766, composite_kpi_score: 76.5, composite_rank: 6, performance_status: "NORMAL", development_progress_pct: 78.2, active_grievances: 340, pending_announcements: 3, alert_count: 2, critical_alerts_count: 2, active_projects_count: 44, completed_projects_count: 15, delayed_projects_count: 4, grievances_resolution_rate: 82.5, budget_spend_rate: 77.0, is_demo: true },
  { id: 7, code: "BR-DAR", name: "Darbhanga", division: "Darbhanga", headquarters: "Darbhanga", lat: 26.1542, lng: 85.8918, area_sq_km: 2279.0, population_approx: 3937385, composite_kpi_score: 74.0, composite_rank: 12, performance_status: "NEEDS_ATTENTION", development_progress_pct: 72.4, active_grievances: 490, pending_announcements: 4, alert_count: 4, critical_alerts_count: 3, active_projects_count: 46, completed_projects_count: 11, delayed_projects_count: 9, grievances_resolution_rate: 81.2, budget_spend_rate: 72.4, is_demo: true },
  { id: 8, code: "BR-NAW", name: "Nawada", division: "Magadh", headquarters: "Nawada", lat: 24.8872, lng: 85.5422, area_sq_km: 2494.0, population_approx: 2219142, composite_kpi_score: 75.8, composite_rank: 8, performance_status: "NORMAL", development_progress_pct: 82.1, active_grievances: 210, pending_announcements: 2, alert_count: 1, critical_alerts_count: 0, active_projects_count: 32, completed_projects_count: 12, delayed_projects_count: 2, grievances_resolution_rate: 85.4, budget_spend_rate: 81.5, is_demo: true },
  { id: 9, code: "BR-PUR", name: "Purnia", division: "Purnia", headquarters: "Purnia", lat: 25.7771, lng: 87.4753, area_sq_km: 3229.0, population_approx: 3264619, composite_kpi_score: 71.4, composite_rank: 18, performance_status: "NORMAL", development_progress_pct: 73.8, active_grievances: 390, pending_announcements: 3, alert_count: 2, critical_alerts_count: 1, active_projects_count: 38, completed_projects_count: 10, delayed_projects_count: 6, grievances_resolution_rate: 80.5, budget_spend_rate: 74.2, is_demo: true },
  { id: 10, code: "BR-SUP", name: "Supaul", division: "Kosi", headquarters: "Supaul", lat: 26.1260, lng: 86.6074, area_sq_km: 2425.0, population_approx: 2229076, composite_kpi_score: 68.2, composite_rank: 25, performance_status: "NEEDS_ATTENTION", development_progress_pct: 69.5, active_grievances: 310, pending_announcements: 2, alert_count: 3, critical_alerts_count: 2, active_projects_count: 29, completed_projects_count: 9, delayed_projects_count: 5, grievances_resolution_rate: 78.4, budget_spend_rate: 71.0, is_demo: true },
];

export const FALLBACK_DISTRICT_LIST: DistrictListResponse = {
  total: 38,
  filtered: 10,
  page: 1,
  page_size: 10,
  total_pages: 4,
  districts: FALLBACK_DISTRICTS,
};

export const FALLBACK_PROJECTS: DistrictProjectItem[] = [
  { project_id: "PRJ-PAT-001", title: "Patna Metro Priority Corridor Civil Viaduct", district_code: "BR-PAT", district_name: "Patna", division: "Patna", department: "Urban Development & Housing Department", department_code: "UDHD", project_category: "CONNECTIVITY", description: "Construction of elevated metro viaduct and 5 passenger stations from Malahi Pakri to ISBT.", start_date: "2023-01-15", target_completion_date: "2026-06-30", sanctioned_budget_cr: 13365.0, expenditure_cr: 9820.0, progress_pct: 74.0, status: "IN_PROGRESS", risk_level: "MEDIUM", nodal_officer: "Sri Anand Kishore, IAS", is_demo: true },
  { project_id: "PRJ-DAR-001", title: "AIIMS Darbhanga 4-Lane Elevated Access Corridor", district_code: "BR-DAR", district_name: "Darbhanga", division: "Darbhanga", department: "Road Construction Department", department_code: "RCD", project_category: "CONNECTIVITY", description: "Connecting NH-27 Shobhan Bypass directly to Darbhanga AIIMS medical campus.", start_date: "2024-02-01", target_completion_date: "2025-10-31", sanctioned_budget_cr: 650.0, expenditure_cr: 260.0, progress_pct: 42.0, status: "DELAYED", risk_level: "CRITICAL", nodal_officer: "Sri Shailesh Kumar (Chief Engineer North)", is_demo: true },
  { project_id: "PRJ-NAW-001", title: "Har Ghar Ganga Jal Extension & Water Treatment Facilities", district_code: "BR-NAW", district_name: "Nawada", division: "Magadh", department: "Water Resources Department", department_code: "WRD", project_category: "WATER_RESOURCES", description: "180 MLD pressurized drinking water conduit and storage balancing reservoirs.", start_date: "2023-12-01", target_completion_date: "2026-03-31", sanctioned_budget_cr: 1100.0, expenditure_cr: 980.0, progress_pct: 91.0, status: "IN_PROGRESS", risk_level: "LOW", nodal_officer: "Executive Engineer (Nawada Pipeline)", is_demo: true },
  { project_id: "PRJ-MUZ-001", title: "Muzaffarpur Smart City Stormwater Drainage Trunk Main", district_code: "BR-MUZ", district_name: "Muzaffarpur", division: "Tirhut", department: "Urban Development & Housing Department", department_code: "UDHD", project_category: "URBAN_INFRA", description: "Constructing 38 km underground box drains to prevent severe urban inundation.", start_date: "2023-04-10", target_completion_date: "2026-04-30", sanctioned_budget_cr: 480.0, expenditure_cr: 310.0, progress_pct: 65.0, status: "IN_PROGRESS", risk_level: "MEDIUM", nodal_officer: "Municipal Commissioner Muzaffarpur", is_demo: true },
  { project_id: "PRJ-SUP-001", title: "Kosi Embankment Strengthening & SDRF Base Camp", district_code: "BR-SUP", district_name: "Supaul", division: "Kosi", department: "Disaster Management Department", department_code: "DMD", project_category: "DISASTER_MGMT", description: "River embankment riprap protection and 120-person capacity motorized rescue station.", start_date: "2023-05-01", target_completion_date: "2025-07-31", sanctioned_budget_cr: 185.0, expenditure_cr: 182.5, progress_pct: 100.0, status: "COMPLETED", risk_level: "LOW", nodal_officer: "Commandant SDRF Supaul", is_demo: true },
];

export const FALLBACK_PROJECT_LIST: ProjectListResponse = {
  total: 5,
  filtered: 5,
  page: 1,
  page_size: 10,
  total_pages: 1,
  projects: FALLBACK_PROJECTS,
};

export const FALLBACK_ALERTS: DistrictAlertItem[] = [
  { alert_id: "ALT-DST-001", district_code: "BR-DAR", district_name: "Darbhanga", division: "Darbhanga", alert_type: "PROJECT_DELAY", title: "Darbhanga AIIMS Elevated Access Road Past Deadline", description: "Culvert construction delayed 25 days due to site waterlogging and utility relocation stall.", severity: "CRITICAL", detected_date: "2026-12-05", source: "Chief Minister Inspection Desk", verification_status: "VERIFIED", related_id: "PRJ-DAR-001", recommended_action: "Convene coordination session between DM Darbhanga and RCD Chief Engineer North to issue contractor directive.", is_demo: true },
  { alert_id: "ALT-DST-002", district_code: "BR-MUZ", district_name: "Muzaffarpur", division: "Tirhut", alert_type: "GRIEVANCE_ESCALATION", title: "Surge in Drainage & Waterlogging Grievances (Maripur Ward 14)", description: "512 complaints logged in 14 days following pre-monsoon shower overflow.", severity: "WARNING", detected_date: "2026-12-07", source: "CPGRAMS / Bihar Lok Shikayat", verification_status: "RULE_BASED", related_id: "PRJ-MUZ-001", recommended_action: "Direct Municipal Corporation to deploy temporary suction pump arrays and de-silt secondary conduits.", is_demo: true },
  { alert_id: "ALT-DST-003", district_code: "BR-PUR", district_name: "Purnia", division: "Purnia", alert_type: "DATA_DELAY", title: "Purnia Airport Land Possession Demarcation Pending", description: "District Revenue Officer has not submitted physical handover report past 60 days.", severity: "WARNING", detected_date: "2026-12-03", source: "Civil Aviation Directorate", verification_status: "VERIFIED", related_id: "PRJ-PUR-001", recommended_action: "Issue formal compliance notice from Principal Secretary Revenue to Collector Purnia.", is_demo: true },
];

export const FALLBACK_INSIGHTS: DistrictInsightItem[] = [
  { insight_id: "INS-DST-001", district_code: "BR-DAR", district_name: "Darbhanga", intelligence_type: "INFRASTRUCTURE_BOTTLENECK", severity: "CRITICAL", reason: "AIIMS road delay directly impacts medical college commissioning milestone planned for late 2026.", triggered_rule: "CRITICAL_PATH_PROJECT_DELAYED_OVER_20_DAYS", data_source: "District Project Telemetry Engine", detection_date: "2026-12-06", recommended_action: "Activate CMO special fast-track coordination cell with daily drone inspection feeds.", is_demo: true },
  { insight_id: "INS-DST-002", district_code: "BR-NAW", district_name: "Nawada", intelligence_type: "POSITIVE_DELIVERY_MOMENTUM", severity: "LOW", reason: "Har Ghar Ganga Jal Nawada pipeline reached 91% milestone; high probability of early delivery ahead of 31 March 2026 deadline.", triggered_rule: "MILESTONE_EXCEEDING_PLANNED_TRAJECTORY_BY_10_PERCENT", data_source: "WRD Telemetry", detection_date: "2026-12-07", recommended_action: "Prepare inauguration readiness brief and water quality sensor audit.", is_demo: true },
];
