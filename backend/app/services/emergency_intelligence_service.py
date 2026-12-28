import csv
import io
from datetime import date, datetime, timedelta
from typing import Optional, List, Dict, Any

from app.schemas.emergency_intelligence import (
    EmergencyOverviewKpis,
    EmergencyIncidentItem,
    EmergencyIncidentCreateRequest,
    EmergencyIncidentUpdateRequest,
    EmergencyIncidentStatusRequest,
    EmergencyStatusHistoryItem,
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
from app.repositories.emergency_intelligence_data import (
    SEED_INCIDENT_TYPES,
    SEED_EMERGENCY_INCIDENTS,
    SEED_INCIDENT_STATUS_HISTORY,
    SEED_EMERGENCY_OPERATIONS,
    SEED_RELIEF_CAMPS,
    SEED_EMERGENCY_RESOURCES,
    SEED_RESOURCE_REQUIREMENTS,
    SEED_EMERGENCY_ALERTS,
    SEED_SITUATION_REPORTS,
    SEED_DISTRICT_EMERGENCY,
)


class EmergencyIntelligenceService:
    def __init__(self):
        # In-memory working copies for rich interactive features
        self._types = [dict(t) for t in SEED_INCIDENT_TYPES]
        self._incidents = [dict(i) for i in SEED_EMERGENCY_INCIDENTS]
        self._history = [dict(h) for h in SEED_INCIDENT_STATUS_HISTORY]
        self._operations = [dict(o) for o in SEED_EMERGENCY_OPERATIONS]
        self._camps = [dict(c) for c in SEED_RELIEF_CAMPS]
        self._resources = [dict(r) for r in SEED_EMERGENCY_RESOURCES]
        self._requirements = [dict(req) for req in SEED_RESOURCE_REQUIREMENTS]
        self._alerts = [dict(a) for a in SEED_EMERGENCY_ALERTS]
        self._reports = [dict(rep) for rep in SEED_SITUATION_REPORTS]
        self._districts = [dict(d) for d in SEED_DISTRICT_EMERGENCY]

    def get_overview_kpis(self) -> EmergencyOverviewKpis:
        active_inc = sum(1 for i in self._incidents if i["status"] not in ("Resolved", "Closed", "De-escalated"))
        crit_inc = sum(1 for i in self._incidents if i["severity"] == "CRITICAL" and i["status"] not in ("Resolved", "Closed"))
        
        # Districts with active emergencies
        active_districts = set(i["district_code"] for i in self._incidents if i["status"] not in ("Resolved", "Closed"))
        districts_aff = len(active_districts)
        
        # Total blocks affected
        blocks_aff = sum(d["affected_blocks_count"] for d in self._districts)
        
        # People affected & displaced (Truth in Governance: verified only)
        total_affected = sum(i.get("population_affected") or 0 for i in self._incidents if i.get("verification_status") == "Verified")
        total_displaced = sum(i.get("people_displaced") or 0 for i in self._incidents if i.get("verification_status") == "Verified")
        
        # Operations count
        rescue_ops = sum(1 for o in self._operations if "Rescue" in o["operation_type"] and o["status"] == "In Progress")
        relief_ops = sum(1 for o in self._operations if "Relief" in o["operation_type"] and o["status"] == "In Progress")
        
        # Camps
        active_camps = sum(1 for c in self._camps if c["operating_status"] == "Active")
        camp_occupancy = sum(c["current_occupancy"] for c in self._camps if c["operating_status"] == "Active")
        
        # Critical resource gaps
        crit_gaps = sum(1 for r in self._requirements if r["pending_gap"] > 0 and r["priority"] in ("CRITICAL", "HIGH"))
        
        # Incidents requiring attention & awaiting verification
        req_attention = sum(1 for i in self._incidents if i["severity"] in ("CRITICAL", "HIGH") and i["status"] in ("Reported", "Under Assessment", "Response Active"))
        awaiting_verif = sum(1 for i in self._incidents if i.get("verification_status") in ("Unverified", "Under Verification"))

        return EmergencyOverviewKpis(
            active_emergencies=active_inc,
            critical_emergencies=crit_inc,
            districts_affected=districts_aff,
            blocks_affected=blocks_aff,
            people_affected_verified=total_affected,
            people_displaced_verified=total_displaced,
            active_rescue_operations=rescue_ops,
            active_relief_operations=relief_ops,
            relief_camps_active=active_camps,
            total_camp_occupancy=camp_occupancy,
            critical_resource_gaps_count=crit_gaps,
            emergencies_requiring_attention=req_attention,
            incidents_awaiting_verification=awaiting_verif,
            severely_affected_districts=12,
            total_affected_districts=25,
            total_affected_blocks=214,
            affected_families_count="3.42 लाख",
            total_relief_camps=486,
            total_animal_camps=12826,
            rivers_monitored_count=10,
            river_discharge_status="गंगा, कोसी, बागमती, गंडक समेत 10 नदियों में लाइव डिस्चार्ज ट्रैकिंग सक्रिय।",
            last_synced=datetime.now().isoformat(),
            is_demo_data=False,
        )

    def get_incidents(
        self,
        severity: Optional[str] = None,
        status: Optional[str] = None,
        district: Optional[str] = None,
        incident_type: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> EmergencyIncidentListResponse:
        filtered = list(self._incidents)

        if severity:
            sev_upper = severity.strip().upper()
            filtered = [i for i in filtered if i["severity"].upper() == sev_upper]

        if status:
            st_upper = status.strip().upper()
            filtered = [i for i in filtered if i["status"].upper() == st_upper]

        if district:
            dist_lower = district.strip().lower()
            filtered = [
                i for i in filtered
                if dist_lower in i["district_name"].lower() or dist_lower == i["district_code"].lower()
            ]

        if incident_type:
            type_upper = incident_type.strip().upper()
            filtered = [i for i in filtered if i["incident_type"].upper() == type_upper]

        if search:
            q = search.strip().lower()
            filtered = [
                i for i in filtered
                if q in i["title"].lower()
                or q in i["incident_id"].lower()
                or q in i["location"].lower()
                or q in i["description"].lower()
                or q in i.get("responsible_department_name", "").lower()
            ]

        # Sort: CRITICAL and HIGH severity first, then newest
        severity_order = {"CRITICAL": 0, "HIGH": 1, "MODERATE": 2, "LOW": 3}
        filtered.sort(
            key=lambda x: (
                severity_order.get(x.get("severity", "LOW"), 4),
                x.get("date_reported", ""),
            ),
            reverse=False,
        )

        total = len(filtered)
        start = (page - 1) * page_size
        end = start + page_size
        items = [EmergencyIncidentItem(**item) for item in filtered[start:end]]
        total_pages = (total + page_size - 1) // page_size if page_size > 0 else 1

        return EmergencyIncidentListResponse(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_incident(self, incident_id: str) -> Optional[EmergencyIncidentDetailResponse]:
        inc = next((i for i in self._incidents if i["incident_id"].lower() == incident_id.lower()), None)
        if not inc:
            return None

        incident_item = EmergencyIncidentItem(**inc)
        timeline = [
            EmergencyStatusHistoryItem(**h)
            for h in self._history
            if h["incident_id"].lower() == incident_id.lower()
        ]
        timeline.sort(key=lambda x: x.timestamp, reverse=True)

        operations = [
            EmergencyOperationItem(**o)
            for o in self._operations
            if o["related_incident_id"].lower() == incident_id.lower()
        ]

        camps = [
            EmergencyReliefCampItem(**c)
            for c in self._camps
            if c.get("related_incident_id") and c["related_incident_id"].lower() == incident_id.lower()
        ]

        reqs = [
            EmergencyResourceRequirementItem(**r)
            for r in self._requirements
            if r["incident_id"].lower() == incident_id.lower()
        ]

        alerts = [
            EmergencyAlertItem(**a)
            for a in self._alerts
            if a.get("related_incident_id") and a["related_incident_id"].lower() == incident_id.lower()
        ]

        reports = [
            EmergencySituationReportItem(**rep)
            for rep in self._reports
            if rep.get("related_incident_id") and rep["related_incident_id"].lower() == incident_id.lower()
        ]

        return EmergencyIncidentDetailResponse(
            incident=incident_item,
            timeline=timeline,
            operations=operations,
            camps=camps,
            requirements=reqs,
            alerts=alerts,
            reports=reports,
        )

    def create_incident(self, req: EmergencyIncidentCreateRequest) -> EmergencyIncidentItem:
        new_id = len(self._incidents) + 1
        code_num = f"{new_id:03d}"
        incident_id = f"INC-2026-{code_num}"
        now_iso = datetime.now().isoformat()

        district_name = req.district_name
        division = req.division or "Patna"
        # Match division from district records if possible
        d_rec = next((d for d in self._districts if d["district_code"].lower() == req.district_code.lower()), None)
        if d_rec:
            division = d_rec["division"]
            district_name = d_rec["district_name"]

        record = {
            "id": new_id,
            "incident_id": incident_id,
            "title": req.title,
            "incident_type": req.incident_type,
            "incident_category": req.incident_category,
            "description": req.description,
            "severity": req.severity,
            "status": "Reported",
            "date_reported": now_iso,
            "date_occurred": now_iso,
            "last_updated_date": now_iso,
            "district_code": req.district_code,
            "district_name": district_name,
            "division": division,
            "block_name": req.block_name,
            "panchayat_name": req.panchayat_name,
            "village_name": req.village_name,
            "location": req.location,
            "latitude": req.latitude,
            "longitude": req.longitude,
            "source": req.source or "State Emergency Operations Centre (SEOC)",
            "verification_status": "Under Verification",
            "reporting_authority": req.reporting_authority or "District Magistrate / DSEO",
            "responsible_department_code": req.responsible_department_code or "DIS",
            "responsible_department_name": req.responsible_department_name or "Disaster Management Department",
            "incident_commander": None,
            "population_affected": req.population_affected,
            "people_displaced": req.people_displaced,
            "casualties_count": req.casualties_count or 0,
            "infrastructure_affected": req.infrastructure_affected,
            "related_announcement_id": None,
            "related_grievance_id": None,
            "related_project_id": None,
            "related_media_issue_id": None,
            "is_demo": True,
        }
        self._incidents.insert(0, record)

        # Log initial status history
        self._history.append({
            "id": len(self._history) + 1,
            "incident_id": incident_id,
            "from_status": None,
            "to_status": "Reported",
            "user_name": "SEOC Intake Officer",
            "timestamp": now_iso,
            "reason": "Incident registered in Watchtower Command Center",
            "remarks": f"Initial report logged for {district_name}.",
        })

        return EmergencyIncidentItem(**record)

    def update_incident(self, incident_id: str, req: EmergencyIncidentUpdateRequest) -> Optional[EmergencyIncidentItem]:
        inc = next((i for i in self._incidents if i["incident_id"].lower() == incident_id.lower()), None)
        if not inc:
            return None

        for field, value in (req.model_dump(exclude_unset=True) if hasattr(req, "model_dump") else req.dict(exclude_unset=True)).items():
            if value is not None:
                inc[field] = value

        inc["last_updated_date"] = datetime.now().isoformat()
        return EmergencyIncidentItem(**inc)

    def update_incident_status(self, incident_id: str, req: EmergencyIncidentStatusRequest) -> Optional[EmergencyIncidentItem]:
        inc = next((i for i in self._incidents if i["incident_id"].lower() == incident_id.lower()), None)
        if not inc:
            return None

        old_status = inc["status"]
        inc["status"] = req.status
        now_iso = datetime.now().isoformat()
        inc["last_updated_date"] = now_iso

        # If marking resolved, verify
        if req.status in ("Resolved", "Closed") and inc.get("verification_status") != "Verified":
            inc["verification_status"] = "Verified"

        # Append to audit history
        self._history.append({
            "id": len(self._history) + 1,
            "incident_id": incident_id,
            "from_status": old_status,
            "to_status": req.status,
            "user_name": req.user_name or "SEOC Duty Officer",
            "timestamp": now_iso,
            "reason": req.reason,
            "remarks": req.remarks,
        })

        return EmergencyIncidentItem(**inc)

    # Operations
    def get_operations(
        self,
        incident_id: Optional[str] = None,
        district: Optional[str] = None,
        status: Optional[str] = None,
    ) -> List[EmergencyOperationItem]:
        ops = list(self._operations)
        if incident_id:
            ops = [o for o in ops if o["related_incident_id"].lower() == incident_id.lower()]
        if district:
            d_lower = district.strip().lower()
            ops = [o for o in ops if d_lower in o["district_name"].lower() or d_lower == o["district_code"].lower()]
        if status:
            ops = [o for o in ops if o["status"].lower() == status.strip().lower()]
        return [EmergencyOperationItem(**o) for o in ops]

    def create_operation(self, req: EmergencyOperationCreateRequest) -> EmergencyOperationItem:
        new_id = len(self._operations) + 1
        op_id = f"OP-2026-{new_id:03d}"
        now_iso = datetime.now().isoformat()

        record = {
            "id": new_id,
            "operation_id": op_id,
            "operation_name": req.operation_name,
            "related_incident_id": req.related_incident_id,
            "operation_type": req.operation_type,
            "description": req.description,
            "district_code": req.district_code,
            "district_name": req.district_name,
            "location": req.location,
            "responsible_department": req.responsible_department,
            "responsible_authority": req.responsible_authority,
            "start_time": now_iso,
            "expected_completion": None,
            "actual_completion": None,
            "status": "In Progress",
            "priority": req.priority,
            "teams_deployed": req.teams_deployed or "SDRF Team 1 & Local Circle Officers",
            "personnel_count": req.personnel_count,
            "progress_pct": 10.0,
            "target_metric": req.target_metric,
            "completed_actions": "Operation staged and mobilized.",
            "pending_actions": "Field team deployment and perimeter securing.",
            "remarks": "Created via Watchtower Executive Operations Center.",
        }
        self._operations.insert(0, record)
        return EmergencyOperationItem(**record)

    def update_operation(self, operation_id: str, updates: dict) -> Optional[EmergencyOperationItem]:
        op = next((o for o in self._operations if o["operation_id"].lower() == operation_id.lower()), None)
        if not op:
            return None
        for k, v in updates.items():
            if v is not None:
                op[k] = v
        return EmergencyOperationItem(**op)

    # Relief Camps
    def get_camps(
        self,
        incident_id: Optional[str] = None,
        district: Optional[str] = None,
        status: Optional[str] = None,
    ) -> List[EmergencyReliefCampItem]:
        camps = list(self._camps)
        if incident_id:
            camps = [c for c in camps if c.get("related_incident_id") and c["related_incident_id"].lower() == incident_id.lower()]
        if district:
            d_lower = district.strip().lower()
            camps = [c for c in camps if d_lower in c["district_name"].lower() or d_lower == c["district_code"].lower()]
        if status:
            camps = [c for c in camps if c["operating_status"].lower() == status.strip().lower()]
        return [EmergencyReliefCampItem(**c) for c in camps]

    def create_camp(self, req: EmergencyReliefCampCreateRequest) -> EmergencyReliefCampItem:
        new_id = len(self._camps) + 1
        camp_id = f"CMP-2026-{new_id:03d}"
        now_date = date.today().isoformat()

        record = {
            "id": new_id,
            "camp_id": camp_id,
            "camp_name": req.camp_name,
            "related_incident_id": req.related_incident_id,
            "district_code": req.district_code,
            "district_name": req.district_name,
            "block_name": req.block_name,
            "location": req.location,
            "latitude": req.latitude,
            "longitude": req.longitude,
            "camp_type": req.camp_type,
            "operating_status": "Active",
            "managing_department": req.managing_department,
            "camp_incharge": req.camp_incharge,
            "contact_number": req.contact_number or "0612-2217359",
            "capacity": req.capacity,
            "current_occupancy": req.current_occupancy,
            "opening_date": now_date,
            "closing_date": None,
            "medical_facility_available": req.medical_facility_available,
            "food_supply_status": req.food_supply_status,
            "drinking_water_status": req.drinking_water_status,
            "sanitation_units_count": req.sanitation_units_count,
            "special_care_units": "First Aid Post & Maternal Care Tent",
            "remarks": "Camp commissioned and active.",
        }
        self._camps.insert(0, record)
        return EmergencyReliefCampItem(**record)

    def update_camp(self, camp_id: str, updates: dict) -> Optional[EmergencyReliefCampItem]:
        camp = next((c for c in self._camps if c["camp_id"].lower() == camp_id.lower()), None)
        if not camp:
            return None
        for k, v in updates.items():
            if v is not None:
                camp[k] = v
        return EmergencyReliefCampItem(**camp)

    # Resources
    def get_resources(
        self,
        district: Optional[str] = None,
        resource_type: Optional[str] = None,
    ) -> List[EmergencyResourceItem]:
        res = list(self._resources)
        if district:
            d_lower = district.strip().lower()
            res = [r for r in res if d_lower in r["district_name"].lower() or d_lower == r["district_code"].lower()]
        if resource_type:
            res = [r for r in res if r["resource_type"].lower() == resource_type.strip().lower()]
        return [EmergencyResourceItem(**r) for r in res]

    def create_resource(self, req: EmergencyResourceCreateRequest) -> EmergencyResourceItem:
        new_id = len(self._resources) + 1
        res_id = f"RES-2026-{new_id:03d}"

        record = {
            "id": new_id,
            "resource_id": res_id,
            "resource_name": req.resource_name,
            "resource_type": req.resource_type,
            "district_code": req.district_code,
            "district_name": req.district_name,
            "location": req.location,
            "responsible_department": req.responsible_department,
            "quantity_available": req.quantity_available,
            "quantity_deployed": 0,
            "quantity_reserved": req.quantity_reserved,
            "quantity_in_maintenance": 0,
            "unit_of_measure": req.unit_of_measure,
            "status": "Available",
            "last_inspected": datetime.now().isoformat(),
            "remarks": "Newly registered regional response pool.",
        }
        self._resources.insert(0, record)
        return EmergencyResourceItem(**record)

    def deploy_resource(self, resource_id: str, quantity: int) -> Optional[EmergencyResourceItem]:
        res = next((r for r in self._resources if r["resource_id"].lower() == resource_id.lower()), None)
        if not res:
            return None
        if quantity > res["quantity_available"]:
            quantity = res["quantity_available"]
        res["quantity_available"] -= quantity
        res["quantity_deployed"] += quantity
        res["status"] = "Partially Deployed" if res["quantity_available"] > 0 else "Fully Deployed"
        return EmergencyResourceItem(**res)

    def return_resource(self, resource_id: str, quantity: int) -> Optional[EmergencyResourceItem]:
        res = next((r for r in self._resources if r["resource_id"].lower() == resource_id.lower()), None)
        if not res:
            return None
        if quantity > res["quantity_deployed"]:
            quantity = res["quantity_deployed"]
        res["quantity_deployed"] -= quantity
        res["quantity_available"] += quantity
        res["status"] = "Available" if res["quantity_deployed"] == 0 else "Partially Deployed"
        return EmergencyResourceItem(**res)

    # Resource Requirements & Gaps
    def get_resource_requirements(
        self,
        incident_id: Optional[str] = None,
        status: Optional[str] = None,
    ) -> List[EmergencyResourceRequirementItem]:
        reqs = list(self._requirements)
        if incident_id:
            reqs = [r for r in reqs if r["incident_id"].lower() == incident_id.lower()]
        if status:
            reqs = [r for r in reqs if r["status"].lower() == status.strip().lower()]
        return [EmergencyResourceRequirementItem(**r) for r in reqs]

    def create_resource_requirement(self, req: EmergencyResourceRequirementCreateRequest) -> EmergencyResourceRequirementItem:
        new_id = len(self._requirements) + 1
        req_id = f"GAP-2026-{new_id:03d}"
        gap = max(0, req.required_quantity - (req.available_quantity + req.deployed_quantity))
        st = "Met" if gap == 0 else ("Partially Met" if (req.available_quantity + req.deployed_quantity) > 0 else "Pending")

        record = {
            "id": new_id,
            "requirement_id": req_id,
            "incident_id": req.incident_id,
            "resource_type": req.resource_type,
            "required_quantity": req.required_quantity,
            "available_quantity": req.available_quantity,
            "deployed_quantity": req.deployed_quantity,
            "pending_gap": gap,
            "priority": req.priority,
            "status": st,
            "requesting_district": req.requesting_district,
            "responsible_department": req.responsible_department,
            "created_at": datetime.now().isoformat(),
        }
        self._requirements.insert(0, record)
        return EmergencyResourceRequirementItem(**record)

    # Alerts
    def get_alerts(
        self,
        district: Optional[str] = None,
        severity: Optional[str] = None,
        status: Optional[str] = None,
    ) -> List[EmergencyAlertItem]:
        alerts = list(self._alerts)
        if district:
            d_lower = district.strip().lower()
            alerts = [a for a in alerts if a.get("district_name") and (d_lower in a["district_name"].lower() or d_lower == (a.get("district_code") or "").lower())]
        if severity:
            alerts = [a for a in alerts if a["severity"].lower() == severity.strip().lower()]
        if status:
            alerts = [a for a in alerts if a["status"].lower() == status.strip().lower()]
        return [EmergencyAlertItem(**a) for a in alerts]

    def update_alert_status(self, alert_id: str, status: str, action_taken: Optional[str] = None) -> Optional[EmergencyAlertItem]:
        alert = next((a for a in self._alerts if a["alert_id"].lower() == alert_id.lower()), None)
        if not alert:
            return None
        alert["status"] = status
        if action_taken:
            alert["action_required"] = f"{alert['action_required']} | Action: {action_taken}"
        return EmergencyAlertItem(**alert)

    # Situation Reports (SitReps)
    def get_situation_reports(
        self,
        incident_id: Optional[str] = None,
        district: Optional[str] = None,
    ) -> List[EmergencySituationReportItem]:
        reps = list(self._reports)
        if incident_id:
            reps = [r for r in reps if r.get("related_incident_id") and r["related_incident_id"].lower() == incident_id.lower()]
        if district:
            d_lower = district.strip().lower()
            reps = [r for r in reps if r.get("district_name") and (d_lower in r["district_name"].lower() or d_lower == (r.get("district_code") or "").lower())]
        return [EmergencySituationReportItem(**r) for r in reps]

    def create_situation_report(self, req: EmergencySituationReportCreateRequest) -> EmergencySituationReportItem:
        new_id = len(self._reports) + 1
        rep_id = f"SITREP-2026-{new_id:03d}"

        record = {
            "id": new_id,
            "report_id": rep_id,
            "report_title": req.report_title,
            "report_type": req.report_type,
            "related_incident_id": req.related_incident_id,
            "district_code": req.district_code,
            "district_name": req.district_name,
            "reporting_authority": req.reporting_authority,
            "report_timestamp": datetime.now().isoformat(),
            "situation_summary": req.situation_summary,
            "impact_summary": req.impact_summary,
            "rescue_operations_summary": req.rescue_operations_summary,
            "relief_distribution_summary": req.relief_distribution_summary,
            "camps_summary": req.camps_summary,
            "critical_resource_gaps": req.critical_resource_gaps,
            "pending_actions": req.pending_actions,
            "recommendations": req.recommendations,
            "status": "Submitted to Chief Minister Secretariat",
            "version": 1,
        }
        self._reports.insert(0, record)
        return EmergencySituationReportItem(**record)

    # District & Incident Types
    def get_district_analytics(self, division: Optional[str] = None) -> List[DistrictEmergencyItem]:
        districts = list(self._districts)
        if division:
            div_lower = division.strip().lower()
            districts = [d for d in districts if d["division"].lower() == div_lower]
        return [DistrictEmergencyItem(**d) for d in districts]

    def get_incident_types(self) -> List[EmergencyIncidentTypeItem]:
        return [EmergencyIncidentTypeItem(**t) for t in self._types]

    # CSV Export
    def export_incidents_csv(self) -> str:
        output = io.StringIO()
        fieldnames = [
            "incident_id",
            "title",
            "incident_type",
            "severity",
            "status",
            "district_name",
            "division",
            "location",
            "date_reported",
            "population_affected",
            "people_displaced",
            "casualties_count",
            "verification_status",
            "reporting_authority",
        ]
        writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        for inc in self._incidents:
            writer.writerow(inc)
        return output.getvalue()


emergency_intelligence_service = EmergencyIntelligenceService()
