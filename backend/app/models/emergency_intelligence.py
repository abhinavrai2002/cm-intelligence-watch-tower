from datetime import datetime, date
from typing import Optional
from sqlalchemy import String, Integer, Float, Boolean, DateTime, Date, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class EmergencyIncidentModel(Base):
    """
    Emergency & Disaster Incident Master Record (Phase 10).
    Captures verified hydrometeorological, industrial, and infrastructure disaster incidents.
    """
    __tablename__ = "emergency_incidents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    incident_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255), index=True)
    incident_type: Mapped[str] = mapped_column(String(64), index=True)
    # Flood, Heavy Rainfall, Heatwave, Drought, Lightning, Storm, Fire, Cyclone, Landslide,
    # Industrial Accident, Infrastructure Failure, Road Emergency, Public Safety Emergency, Other
    incident_category: Mapped[str] = mapped_column(String(64), default="NATURAL_DISASTER")
    description: Mapped[str] = mapped_column(Text)
    severity: Mapped[str] = mapped_column(String(32), default="MODERATE", index=True)  # LOW, MODERATE, HIGH, CRITICAL
    status: Mapped[str] = mapped_column(String(64), default="Reported", index=True)
    # Reported, Under Verification, Confirmed, Monitoring, Response Active, Contained, Recovery, Resolved, Closed
    
    date_reported: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
    date_occurred: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    last_updated_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Geography & Jurisdiction
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    division: Mapped[str] = mapped_column(String(64), index=True)
    block_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    panchayat_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    village_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    location: Mapped[str] = mapped_column(String(255))
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    
    # Authority & Verification
    source: Mapped[str] = mapped_column(String(128), default="State Emergency Operations Centre (SEOC)")
    verification_status: Mapped[str] = mapped_column(String(64), default="Under Verification", index=True)
    # Unverified, Under Verification, Verified, Contradicted
    reporting_authority: Mapped[str] = mapped_column(String(128), default="District Magistrate / DSEO")
    responsible_department_code: Mapped[str] = mapped_column(String(32), default="DIS", index=True)
    responsible_department_name: Mapped[str] = mapped_column(String(128), default="Disaster Management Department")
    incident_commander: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    
    # Verified Impact Metrics (Truth in Governance - no fabricated figures)
    population_affected: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    people_displaced: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    casualties_count: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    infrastructure_affected: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    # Cross-Module Linkages
    related_announcement_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_grievance_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_project_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    related_media_issue_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class EmergencyIncidentStatusHistoryModel(Base):
    """Incident status transition audit log."""
    __tablename__ = "emergency_incident_status_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    incident_id: Mapped[str] = mapped_column(String(64), index=True)
    from_status: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    to_status: Mapped[str] = mapped_column(String(64))
    user_name: Mapped[str] = mapped_column(String(128))
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    reason: Mapped[str] = mapped_column(String(255))
    remarks: Mapped[str] = mapped_column(Text)


class EmergencyOperationModel(Base):
    """Emergency Response & Relief Operation."""
    __tablename__ = "emergency_operations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    operation_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    operation_name: Mapped[str] = mapped_column(String(255), index=True)
    related_incident_id: Mapped[str] = mapped_column(String(64), index=True)
    operation_type: Mapped[str] = mapped_column(String(64), index=True)
    # Rescue, Evacuation, Relief Distribution, Medical Assistance, Infrastructure Restoration,
    # Shelter Management, Emergency Logistics, Damage Assessment, Recovery, Other
    description: Mapped[str] = mapped_column(Text)
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100))
    location: Mapped[str] = mapped_column(String(255))
    responsible_department: Mapped[str] = mapped_column(String(128))
    responsible_authority: Mapped[str] = mapped_column(String(128))
    start_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    expected_completion: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    actual_completion: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(String(64), default="Active", index=True)
    # Planned, Assigned, Active, Delayed, Completed, Cancelled
    priority: Mapped[str] = mapped_column(String(32), default="HIGH")  # CRITICAL, HIGH, MEDIUM, LOW
    teams_deployed: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    personnel_count: Mapped[int] = mapped_column(Integer, default=0)
    progress_pct: Mapped[float] = mapped_column(Float, default=0.0)
    target_metric: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    completed_actions: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    pending_actions: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class EmergencyReliefCampModel(Base):
    """Relief Camp Management & Occupancy."""
    __tablename__ = "emergency_relief_camps"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    camp_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    camp_name: Mapped[str] = mapped_column(String(255), index=True)
    related_incident_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    block_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    location: Mapped[str] = mapped_column(String(255))
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    camp_type: Mapped[str] = mapped_column(String(64), default="Government School / Community Hall")
    operating_status: Mapped[str] = mapped_column(String(64), default="Active", index=True)
    # Active, Standby, Closed, Full
    managing_department: Mapped[str] = mapped_column(String(128), default="Disaster Management Department / Social Welfare")
    camp_incharge: Mapped[str] = mapped_column(String(128))
    contact_number: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    capacity: Mapped[int] = mapped_column(Integer, default=500)
    current_occupancy: Mapped[int] = mapped_column(Integer, default=0)
    opening_date: Mapped[date] = mapped_column(Date, index=True)
    closing_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    medical_facility_available: Mapped[bool] = mapped_column(Boolean, default=True)
    food_supply_status: Mapped[str] = mapped_column(String(64), default="Sufficient")
    drinking_water_status: Mapped[str] = mapped_column(String(64), default="Available")
    sanitation_units_count: Mapped[int] = mapped_column(Integer, default=10)
    special_care_units: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class EmergencyResourceModel(Base):
    """Emergency Resource Inventory & Staging."""
    __tablename__ = "emergency_resources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    resource_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    resource_name: Mapped[str] = mapped_column(String(128), index=True)
    resource_type: Mapped[str] = mapped_column(String(64), index=True)
    # Inflatable Rescue Boats, NDRF/SDRF Personnel, Ambulances, Mobile Water Purification Units,
    # Heavy Generators, Dry Food Packets, Tarpaulin Sheets, Tents, Life Jackets, Medical Triage Kits
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    district_name: Mapped[str] = mapped_column(String(100), index=True)
    location: Mapped[str] = mapped_column(String(255))
    responsible_department: Mapped[str] = mapped_column(String(128))
    quantity_available: Mapped[int] = mapped_column(Integer, default=0)
    quantity_deployed: Mapped[int] = mapped_column(Integer, default=0)
    quantity_reserved: Mapped[int] = mapped_column(Integer, default=0)
    quantity_in_maintenance: Mapped[int] = mapped_column(Integer, default=0)
    unit_of_measure: Mapped[str] = mapped_column(String(32), default="Units")
    status: Mapped[str] = mapped_column(String(32), default="Available", index=True)
    # Available, Deployed, Reserved, Maintenance, Depleted
    last_inspected: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class EmergencyResourceRequirementModel(Base):
    """Resource requirement and gap tracking per incident."""
    __tablename__ = "emergency_resource_requirements"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    requirement_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    incident_id: Mapped[str] = mapped_column(String(64), index=True)
    resource_type: Mapped[str] = mapped_column(String(64), index=True)
    required_quantity: Mapped[int] = mapped_column(Integer)
    available_quantity: Mapped[int] = mapped_column(Integer)
    deployed_quantity: Mapped[int] = mapped_column(Integer)
    pending_gap: Mapped[int] = mapped_column(Integer)
    priority: Mapped[str] = mapped_column(String(32), default="HIGH")
    status: Mapped[str] = mapped_column(String(64), default="PENDING_ALLOCATION")
    requesting_district: Mapped[str] = mapped_column(String(100))
    responsible_department: Mapped[str] = mapped_column(String(128))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class EmergencyAlertModel(Base):
    """Early Warning Disaster Alert."""
    __tablename__ = "emergency_disaster_alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    alert_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    alert_type: Mapped[str] = mapped_column(String(64), index=True)
    # FLASH_FLOOD_WARNING, HEAVY_RAINFALL, LIGHTNING_STRIKE_SURGE, HEATWAVE_ALERT,
    # EMBANKMENT_BREACH_RISK, RELIEF_CAMP_SHORTAGE, RESOURCE_DEFICIT
    severity: Mapped[str] = mapped_column(String(32), default="HIGH", index=True)  # CRITICAL, HIGH, MODERATE, LOW
    related_incident_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    district_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True, index=True)
    district_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    location: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    source: Mapped[str] = mapped_column(String(128), default="Central Water Commission / IMD / SEOC")
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
    valid_until: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), default="Active", index=True)
    # Active, Acknowledged, Under Review, Action Initiated, Resolved, Expired
    action_required: Mapped[str] = mapped_column(Text)
    responsible_role: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class EmergencySituationReportModel(Base):
    """Structured Situation Report (SitRep)."""
    __tablename__ = "emergency_situation_reports"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    report_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    report_title: Mapped[str] = mapped_column(String(255), index=True)
    report_type: Mapped[str] = mapped_column(String(64), default="State Situation Report", index=True)
    # State Situation Report, District Situation Report, Incident Report, Flash Update, Relief Camp Status
    related_incident_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)
    district_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True, index=True)
    district_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    reporting_authority: Mapped[str] = mapped_column(String(128), default="State Emergency Operations Centre (SEOC)")
    report_timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
    situation_summary: Mapped[str] = mapped_column(Text)
    impact_summary: Mapped[str] = mapped_column(Text)
    rescue_operations_summary: Mapped[str] = mapped_column(Text)
    relief_distribution_summary: Mapped[str] = mapped_column(Text)
    camps_summary: Mapped[str] = mapped_column(Text)
    critical_resource_gaps: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    pending_actions: Mapped[str] = mapped_column(Text)
    recommendations: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(64), default="Published Internally", index=True)
    # Draft, Submitted, Under Review, Approved, Published Internally, Archived
    version: Mapped[int] = mapped_column(Integer, default=1)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class EmergencyIncidentTypeModel(Base):
    """Configurable Taxonomy for Emergency Incident Categories."""
    __tablename__ = "emergency_incident_types"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    type_code: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    type_name: Mapped[str] = mapped_column(String(128), index=True)
    category: Mapped[str] = mapped_column(String(64))
    description: Mapped[str] = mapped_column(Text)
    default_severity: Mapped[str] = mapped_column(String(32), default="HIGH")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
