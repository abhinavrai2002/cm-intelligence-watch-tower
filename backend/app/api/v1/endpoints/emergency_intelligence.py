from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query, Response
from fastapi.responses import PlainTextResponse

from app.schemas.common import ApiResponse, ResponseMetadata
from app.schemas.emergency_intelligence import (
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
)
from app.services.emergency_intelligence_service import emergency_intelligence_service

router = APIRouter(prefix="/emergency", tags=["Emergency & Disaster Intelligence"])


def _metadata(processing_time_ms: float = 2.0) -> ResponseMetadata:
    return ResponseMetadata(
        timestamp=datetime.now(),
        processing_time_ms=processing_time_ms,
        data_source="State Emergency Operations Centre (SEOC) & Disaster Management Department, Govt of Bihar",
        is_demo_data=True,
    )


# 1. Overview & Analytics
@router.get("/overview", response_model=ApiResponse[EmergencyOverviewKpis])
def get_overview():
    """Retrieve executive KPIs for Emergency & Disaster monitoring across Bihar."""
    kpis = emergency_intelligence_service.get_overview_kpis()
    return ApiResponse(success=True, data=kpis, metadata=_metadata())


@router.get("/analytics", response_model=ApiResponse[Dict[str, Any]])
def get_analytics():
    """Comprehensive analytical aggregations for Recharts visualizers."""
    kpis = emergency_intelligence_service.get_overview_kpis()
    types = emergency_intelligence_service.get_incident_types()
    districts = emergency_intelligence_service.get_district_analytics()
    ops = emergency_intelligence_service.get_operations()
    camps = emergency_intelligence_service.get_camps()
    alerts = emergency_intelligence_service.get_alerts()

    # Hazard type distribution
    type_counts = {}
    for inc in emergency_intelligence_service._incidents:
        t = inc.get("incident_type", "OTHER")
        type_counts[t] = type_counts.get(t, 0) + 1
    type_distribution = [{"type": k, "count": v} for k, v in type_counts.items()]

    # Severity distribution
    sev_counts = {"CRITICAL": 0, "HIGH": 0, "MODERATE": 0, "LOW": 0}
    for inc in emergency_intelligence_service._incidents:
        s = inc.get("severity", "MODERATE")
        if s in sev_counts:
            sev_counts[s] += 1
    severity_distribution = [{"severity": k, "count": v} for k, v in sev_counts.items()]

    # Division impact
    div_impact = {}
    for d in districts:
        div = d.division
        if div not in div_impact:
            div_impact[div] = {"division": div, "active_incidents": 0, "blocks_affected": 0, "camps_active": 0}
        div_impact[div]["active_incidents"] += d.active_incidents_count
        div_impact[div]["blocks_affected"] += d.affected_blocks_count
        div_impact[div]["camps_active"] += d.active_relief_camps_count
    division_analytics = list(div_impact.values())

    data = {
        "kpis": kpis.model_dump() if hasattr(kpis, "model_dump") else kpis.dict(),
        "type_distribution": type_distribution,
        "severity_distribution": severity_distribution,
        "division_analytics": division_analytics,
        "total_operations": len(ops),
        "total_camps": len(camps),
        "total_alerts": len(alerts),
    }
    return ApiResponse(success=True, data=data, metadata=_metadata(3.2))


# 2. Incidents CRUD & CSV
@router.get("/incidents", response_model=ApiResponse[EmergencyIncidentListResponse])
def get_incidents(
    severity: Optional[str] = Query(None, description="Filter by severity (CRITICAL, HIGH, MODERATE, LOW)"),
    status: Optional[str] = Query(None, description="Filter by status (Reported, Under Assessment, Response Active, Contained, Resolved, Closed)"),
    district: Optional[str] = Query(None, description="Filter by district name or code"),
    incident_type: Optional[str] = Query(None, description="Filter by incident type (FLOOD, HEATWAVE, etc.)"),
    search: Optional[str] = Query(None, description="Full-text search in title, location, description"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    """Retrieve paginated disaster and emergency incidents."""
    result = emergency_intelligence_service.get_incidents(
        severity=severity,
        status=status,
        district=district,
        incident_type=incident_type,
        search=search,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(success=True, data=result, metadata=_metadata())


@router.post("/incidents", response_model=ApiResponse[EmergencyIncidentItem])
def create_incident(payload: EmergencyIncidentCreateRequest):
    """Register a new emergency or disaster incident into the Watchtower."""
    created = emergency_intelligence_service.create_incident(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata(4.0))


@router.get("/incidents/export/csv")
def export_incidents_csv():
    """Export emergency incidents as downloadable CSV."""
    csv_data = emergency_intelligence_service.export_incidents_csv()
    filename = f"bihar_emergency_incidents_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@router.get("/incidents/{incident_id}", response_model=ApiResponse[EmergencyIncidentDetailResponse])
def get_incident_detail(incident_id: str):
    """Deep-dive audit of an emergency incident with timeline, operations, camps, and alerts."""
    detail = emergency_intelligence_service.get_incident(incident_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found")
    return ApiResponse(success=True, data=detail, metadata=_metadata())


@router.patch("/incidents/{incident_id}", response_model=ApiResponse[EmergencyIncidentItem])
def update_incident(incident_id: str, payload: EmergencyIncidentUpdateRequest):
    """Update fields of an emergency incident."""
    updated = emergency_intelligence_service.update_incident(incident_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


@router.post("/incidents/{incident_id}/status", response_model=ApiResponse[EmergencyIncidentItem])
def update_incident_status(incident_id: str, payload: EmergencyIncidentStatusRequest):
    """Transition an incident's status with mandatory reason and remarks logged to audit trail."""
    updated = emergency_intelligence_service.update_incident_status(incident_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


# 3. Operations
@router.get("/operations", response_model=ApiResponse[List[EmergencyOperationItem]])
def get_operations(
    incident_id: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
):
    """List response operations (rescue, evacuation, relief, embankment repair)."""
    ops = emergency_intelligence_service.get_operations(incident_id=incident_id, district=district, status=status)
    return ApiResponse(success=True, data=ops, metadata=_metadata())


@router.post("/operations", response_model=ApiResponse[EmergencyOperationItem])
def create_operation(payload: EmergencyOperationCreateRequest):
    """Deploy or initiate a new emergency field operation."""
    created = emergency_intelligence_service.create_operation(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


@router.patch("/operations/{operation_id}", response_model=ApiResponse[EmergencyOperationItem])
def update_operation(operation_id: str, payload: Dict[str, Any]):
    """Update progress percentage, completed actions, or status of an operation."""
    updated = emergency_intelligence_service.update_operation(operation_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Operation {operation_id} not found")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


# 4. Relief Camps
@router.get("/camps", response_model=ApiResponse[List[EmergencyReliefCampItem]])
def get_camps(
    incident_id: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
):
    """List relief camps, capacity, occupancy, and medical provision status."""
    camps = emergency_intelligence_service.get_camps(incident_id=incident_id, district=district, status=status)
    return ApiResponse(success=True, data=camps, metadata=_metadata())


@router.post("/camps", response_model=ApiResponse[EmergencyReliefCampItem])
def create_camp(payload: EmergencyReliefCampCreateRequest):
    """Commission a new disaster relief shelter."""
    created = emergency_intelligence_service.create_camp(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


@router.patch("/camps/{camp_id}", response_model=ApiResponse[EmergencyReliefCampItem])
def update_camp(camp_id: str, payload: Dict[str, Any]):
    """Update occupancy, food supplies, or status of a relief camp."""
    updated = emergency_intelligence_service.update_camp(camp_id, payload)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Camp {camp_id} not found")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


# 5. Resources & Gaps
@router.get("/resources", response_model=ApiResponse[List[EmergencyResourceItem]])
def get_resources(
    district: Optional[str] = Query(None),
    resource_type: Optional[str] = Query(None),
):
    """List available disaster response resources (boats, dewatering pumps, NDRF/SDRF personnel)."""
    res = emergency_intelligence_service.get_resources(district=district, resource_type=resource_type)
    return ApiResponse(success=True, data=res, metadata=_metadata())


@router.post("/resources", response_model=ApiResponse[EmergencyResourceItem])
def create_resource(payload: EmergencyResourceCreateRequest):
    """Register a new response resource inventory item."""
    created = emergency_intelligence_service.create_resource(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


@router.post("/resources/{resource_id}/deploy", response_model=ApiResponse[EmergencyResourceItem])
def deploy_resource(resource_id: str, quantity: int = Query(..., ge=1)):
    """Deploy resources to an emergency zone."""
    updated = emergency_intelligence_service.deploy_resource(resource_id, quantity)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Resource {resource_id} not found")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


@router.post("/resources/{resource_id}/return", response_model=ApiResponse[EmergencyResourceItem])
def return_resource(resource_id: str, quantity: int = Query(..., ge=1)):
    """Return deployed resources back to regional staging pool."""
    updated = emergency_intelligence_service.return_resource(resource_id, quantity)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Resource {resource_id} not found")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


@router.get("/resource-requirements", response_model=ApiResponse[List[EmergencyResourceRequirementItem]])
def get_resource_requirements(
    incident_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
):
    """Retrieve field resource requirements and pending supply gaps."""
    reqs = emergency_intelligence_service.get_resource_requirements(incident_id=incident_id, status=status)
    return ApiResponse(success=True, data=reqs, metadata=_metadata())


@router.post("/resource-requirements", response_model=ApiResponse[EmergencyResourceRequirementItem])
def create_resource_requirement(payload: EmergencyResourceRequirementCreateRequest):
    """Log an incident resource requirement and calculate pending gap."""
    created = emergency_intelligence_service.create_resource_requirement(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


# 6. Alerts
@router.get("/alerts", response_model=ApiResponse[List[EmergencyAlertItem]])
def get_alerts(
    district: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
):
    """List early-warning alerts (Indravajra lightning, IMD heavy rain, CWC barrage discharge)."""
    alerts = emergency_intelligence_service.get_alerts(district=district, severity=severity, status=status)
    return ApiResponse(success=True, data=alerts, metadata=_metadata())


@router.post("/alerts/{alert_id}/status", response_model=ApiResponse[EmergencyAlertItem])
def update_alert_status(alert_id: str, status: str = Query(...), action_taken: Optional[str] = Query(None)):
    """Acknowledge, escalate, or resolve an early-warning disaster alert."""
    updated = emergency_intelligence_service.update_alert_status(alert_id, status, action_taken)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Alert {alert_id} not found")
    return ApiResponse(success=True, data=updated, metadata=_metadata())


# 7. Situation Reports (SitReps)
@router.get("/reports", response_model=ApiResponse[List[EmergencySituationReportItem]])
def get_situation_reports(
    incident_id: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
):
    """Retrieve structured Situation Reports submitted to leadership."""
    reports = emergency_intelligence_service.get_situation_reports(incident_id=incident_id, district=district)
    return ApiResponse(success=True, data=reports, metadata=_metadata())


@router.post("/reports", response_model=ApiResponse[EmergencySituationReportItem])
def create_situation_report(payload: EmergencySituationReportCreateRequest):
    """Submit a formal Situation Report (SitRep) to Chief Minister Secretariat."""
    created = emergency_intelligence_service.create_situation_report(payload)
    return ApiResponse(success=True, data=created, metadata=_metadata())


# 8. District Analytics & Incident Types
@router.get("/analytics/districts", response_model=ApiResponse[List[DistrictEmergencyItem]])
def get_district_analytics(division: Optional[str] = Query(None)):
    """Retrieve spatial disaster analytics across all 38 Bihar districts."""
    districts = emergency_intelligence_service.get_district_analytics(division=division)
    return ApiResponse(success=True, data=districts, metadata=_metadata())


@router.get("/types", response_model=ApiResponse[List[EmergencyIncidentTypeItem]])
def get_incident_types():
    """Retrieve the configurable emergency hazard taxonomy."""
    types = emergency_intelligence_service.get_incident_types()
    return ApiResponse(success=True, data=types, metadata=_metadata())
