from datetime import date, datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class EmergencyOverviewKpis(BaseModel):
    """Executive KPI summary for Emergency & Disaster Intelligence."""
    active_emergencies: int
    critical_emergencies: int
    districts_affected: int
    blocks_affected: int
    people_affected_verified: int
    people_displaced_verified: int
    active_rescue_operations: int
    active_relief_operations: int
    relief_camps_active: int
    total_camp_occupancy: int
    critical_resource_gaps_count: int
    emergencies_requiring_attention: int
    incidents_awaiting_verification: int
    severely_affected_districts: int = 12
    total_affected_districts: int = 25
    total_affected_blocks: int = 214
    affected_families_count: str = "3.42 लाख"
    total_relief_camps: int = 486
    total_animal_camps: int = 12826
    rivers_monitored_count: int = 10
    river_discharge_status: str = "गंगा, कोसी, बागमती, गंडक समेत 10 नदियों में लाइव डिस्चार्ज ट्रैकिंग सक्रिय।"
    last_synced: str
    is_demo_data: bool = True


class EmergencyIncidentItem(BaseModel):
    """Emergency and disaster incident record."""
    id: int
    incident_id: str
    title: str
    incident_type: str
    incident_category: str
    description: str
    severity: str
    status: str
    date_reported: str
    date_occurred: Optional[str] = None
    last_updated_date: str
    district_code: str
    district_name: str
    division: str
    block_name: Optional[str] = None
    panchayat_name: Optional[str] = None
    village_name: Optional[str] = None
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    source: str
    verification_status: str
    reporting_authority: str
    responsible_department_code: str
    responsible_department_name: str
    incident_commander: Optional[str] = None
    population_affected: Optional[int] = None
    people_displaced: Optional[int] = None
    casualties_count: Optional[int] = None
    infrastructure_affected: Optional[str] = None
    related_announcement_id: Optional[str] = None
    related_grievance_id: Optional[str] = None
    related_project_id: Optional[str] = None
    related_media_issue_id: Optional[str] = None
    is_demo: bool = True


class EmergencyIncidentCreateRequest(BaseModel):
    """Input payload to register a new emergency incident."""
    title: str = Field(..., min_length=5, max_length=255)
    incident_type: str
    incident_category: str = "NATURAL_DISASTER"
    description: str = Field(..., min_length=10)
    severity: str = "MODERATE"
    district_code: str
    district_name: str
    division: Optional[str] = None
    block_name: Optional[str] = None
    panchayat_name: Optional[str] = None
    village_name: Optional[str] = None
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    source: Optional[str] = "State Emergency Operations Centre (SEOC)"
    reporting_authority: Optional[str] = "District Magistrate / DSEO"
    responsible_department_code: Optional[str] = "DIS"
    responsible_department_name: Optional[str] = "Disaster Management Department"
    population_affected: Optional[int] = None
    people_displaced: Optional[int] = None
    casualties_count: Optional[int] = None
    infrastructure_affected: Optional[str] = None


class EmergencyIncidentUpdateRequest(BaseModel):
    """Update incident attributes."""
    title: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None
    verification_status: Optional[str] = None
    incident_commander: Optional[str] = None
    population_affected: Optional[int] = None
    people_displaced: Optional[int] = None
    casualties_count: Optional[int] = None
    infrastructure_affected: Optional[str] = None


class EmergencyIncidentStatusRequest(BaseModel):
    """Transition incident status with reason and remarks."""
    status: str
    reason: str
    remarks: str
    user_name: Optional[str] = "SEOC Duty Officer"


class EmergencyStatusHistoryItem(BaseModel):
    """Incident status transition audit entry."""
    id: int
    incident_id: str
    from_status: Optional[str] = None
    to_status: str
    user_name: str
    timestamp: str
    reason: str
    remarks: str


class EmergencyOperationItem(BaseModel):
    """Response / Relief / Rescue Operation."""
    id: int
    operation_id: str
    operation_name: str
    related_incident_id: str
    operation_type: str
    description: str
    district_code: str
    district_name: str
    location: str
    responsible_department: str
    responsible_authority: str
    start_time: str
    expected_completion: Optional[str] = None
    actual_completion: Optional[str] = None
    status: str
    priority: str
    teams_deployed: Optional[str] = None
    personnel_count: int
    progress_pct: float
    target_metric: Optional[str] = None
    completed_actions: Optional[str] = None
    pending_actions: Optional[str] = None
    remarks: Optional[str] = None


class EmergencyOperationCreateRequest(BaseModel):
    """Deploy or initiate a new response operation."""
    operation_name: str = Field(..., min_length=5, max_length=255)
    related_incident_id: str
    operation_type: str
    description: str = Field(..., min_length=10)
    district_code: str
    district_name: str
    location: str
    responsible_department: str = "Disaster Management Department"
    responsible_authority: str = "SDRF Commandant / District Magistrate"
    priority: str = "HIGH"
    teams_deployed: Optional[str] = None
    personnel_count: int = 25
    target_metric: Optional[str] = None


class EmergencyReliefCampItem(BaseModel):
    """Relief Camp Management Record."""
    id: int
    camp_id: str
    camp_name: str
    related_incident_id: Optional[str] = None
    district_code: str
    district_name: str
    block_name: Optional[str] = None
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    camp_type: str
    operating_status: str
    managing_department: str
    camp_incharge: str
    contact_number: Optional[str] = None
    capacity: int
    current_occupancy: int
    opening_date: str
    closing_date: Optional[str] = None
    medical_facility_available: bool
    food_supply_status: str
    drinking_water_status: str
    sanitation_units_count: int
    special_care_units: Optional[str] = None
    remarks: Optional[str] = None


class EmergencyReliefCampCreateRequest(BaseModel):
    """Establish a new relief camp."""
    camp_name: str = Field(..., min_length=5, max_length=255)
    related_incident_id: Optional[str] = None
    district_code: str
    district_name: str
    block_name: Optional[str] = None
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    camp_type: str = "Government High School / Community Hall"
    managing_department: str = "Disaster Management Department"
    camp_incharge: str
    contact_number: Optional[str] = None
    capacity: int = 500
    current_occupancy: int = 0
    medical_facility_available: bool = True
    food_supply_status: str = "Sufficient"
    drinking_water_status: str = "Available"
    sanitation_units_count: int = 10


class EmergencyResourceItem(BaseModel):
    """Inventory item for disaster response resources."""
    id: int
    resource_id: str
    resource_name: str
    resource_type: str
    district_code: str
    district_name: str
    location: str
    responsible_department: str
    quantity_available: int
    quantity_deployed: int
    quantity_reserved: int
    quantity_in_maintenance: int
    unit_of_measure: str
    status: str
    last_inspected: Optional[str] = None
    remarks: Optional[str] = None


class EmergencyResourceCreateRequest(BaseModel):
    """Add a resource pool."""
    resource_name: str
    resource_type: str
    district_code: str
    district_name: str
    location: str
    responsible_department: str = "Disaster Management Department"
    quantity_available: int
    quantity_reserved: int = 0
    unit_of_measure: str = "Units"


class EmergencyResourceRequirementItem(BaseModel):
    """Resource requirement and gap item."""
    id: int
    requirement_id: str
    incident_id: str
    resource_type: str
    required_quantity: int
    available_quantity: int
    deployed_quantity: int
    pending_gap: int
    priority: str
    status: str
    requesting_district: str
    responsible_department: str
    created_at: str


class EmergencyResourceRequirementCreateRequest(BaseModel):
    """Log an incident resource requirement."""
    incident_id: str
    resource_type: str
    required_quantity: int
    available_quantity: int = 0
    deployed_quantity: int = 0
    priority: str = "HIGH"
    requesting_district: str
    responsible_department: str = "Disaster Management Department"


class EmergencyAlertItem(BaseModel):
    """Early Warning Disaster Alert."""
    id: int
    alert_id: str
    alert_type: str
    severity: str
    related_incident_id: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    location: Optional[str] = None
    source: str
    timestamp: str
    valid_until: Optional[str] = None
    title: str
    description: str
    status: str
    action_required: str
    responsible_role: Optional[str] = None


class EmergencySituationReportItem(BaseModel):
    """Structured Situation Report (SitRep)."""
    id: int
    report_id: str
    report_title: str
    report_type: str
    related_incident_id: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    reporting_authority: str
    report_timestamp: str
    situation_summary: str
    impact_summary: str
    rescue_operations_summary: str
    relief_distribution_summary: str
    camps_summary: str
    critical_resource_gaps: Optional[str] = None
    pending_actions: str
    recommendations: str
    status: str
    version: int


class EmergencySituationReportCreateRequest(BaseModel):
    """Submit a structured situation report."""
    report_title: str = Field(..., min_length=5, max_length=255)
    report_type: str = "District Situation Report"
    related_incident_id: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    reporting_authority: str = "District Emergency Operations Centre (DEOC)"
    situation_summary: str = Field(..., min_length=10)
    impact_summary: str = Field(..., min_length=10)
    rescue_operations_summary: str
    relief_distribution_summary: str
    camps_summary: str
    critical_resource_gaps: Optional[str] = None
    pending_actions: str
    recommendations: str


class DistrictEmergencyItem(BaseModel):
    """Roll-up summary of emergency metrics for each Bihar district."""
    district_code: str
    district_name: str
    division: str
    active_incidents_count: int
    critical_incidents_count: int
    affected_blocks_count: int
    active_relief_camps_count: int
    total_camp_occupancy: int
    deployed_boats_count: int
    deployed_personnel_count: int
    resource_gap_count: int
    top_hazard_type: str


class EmergencyIncidentTypeItem(BaseModel):
    """Configurable incident taxonomy item."""
    type_code: str
    type_name: str
    category: str
    description: str
    default_severity: str
    is_active: bool = True


class EmergencyIncidentDetailResponse(BaseModel):
    """Full deep-dive detail for an emergency incident."""
    incident: EmergencyIncidentItem
    timeline: List[EmergencyStatusHistoryItem] = []
    operations: List[EmergencyOperationItem] = []
    camps: List[EmergencyReliefCampItem] = []
    requirements: List[EmergencyResourceRequirementItem] = []
    alerts: List[EmergencyAlertItem] = []
    reports: List[EmergencySituationReportItem] = []


class EmergencyIncidentListResponse(BaseModel):
    """Paginated list of emergency incidents."""
    items: List[EmergencyIncidentItem]
    total: int
    page: int
    page_size: int
    total_pages: int
