import csv
import io
from datetime import date, datetime, timedelta
from typing import Optional, List, Dict, Any

from app.schemas.grievance_intelligence import (
    GrievanceOverviewKpis,
    GrievanceRecordItem,
    GrievanceCreateRequest,
    GrievanceUpdateRequest,
    GrievanceAssignRequest,
    GrievanceStatusRequest,
    GrievanceResolveRequest,
    GrievanceVerifyRequest,
    GrievanceReopenRequest,
    GrievanceEscalateRequest,
    GrievanceFeedbackRequest,
    GrievanceTimelineItem,
    GrievanceEscalationItem,
    GrievanceRecurringClusterItem,
    GrievanceAlertItem,
    GrievanceCategoryItem,
    GrievanceDetailResponse,
    GrievanceListResponse,
    DistrictGrievanceItem,
    DepartmentGrievanceItem,
    SlaMonitoringResponse,
    GrievanceHotspotsResponse,
)
from app.repositories.grievance_intelligence_data import (
    SEED_GRIEVANCE_CATEGORIES,
    SEED_GRIEVANCES,
    SEED_TIMELINE_EVENTS,
    SEED_ESCALATIONS,
    SEED_RECURRING_CLUSTERS,
    SEED_GRIEVANCE_ALERTS,
    SEED_DISTRICT_GRIEVANCES,
    SEED_DEPARTMENT_GRIEVANCES,
)


class GrievanceIntelligenceService:
    def __init__(self):
        # In-memory working copies for realistic demonstration
        self._categories = [dict(c) for c in SEED_GRIEVANCE_CATEGORIES]
        self._grievances = [dict(g) for g in SEED_GRIEVANCES]
        self._timeline = [dict(t) for t in SEED_TIMELINE_EVENTS]
        self._escalations = [dict(e) for e in SEED_ESCALATIONS]
        self._recurring_clusters = [dict(r) for r in SEED_RECURRING_CLUSTERS]
        self._alerts = [dict(a) for a in SEED_GRIEVANCE_ALERTS]
        self._districts = [dict(d) for d in SEED_DISTRICT_GRIEVANCES]
        self._departments = [dict(dept) for dept in SEED_DEPARTMENT_GRIEVANCES]

    def get_overview_kpis(self) -> GrievanceOverviewKpis:
        total_rec = sum(d["total"] for d in self._districts)
        pending = sum(d["pending"] for d in self._districts)
        resolved = sum(d["resolved"] for d in self._districts)
        overdue = sum(d["overdue"] for d in self._districts)
        escalated = sum(d["escalated"] for d in self._districts)
        
        reopened = sum(1 for g in self._grievances if g["status"] == "REOPENED")
        awaiting_verif = sum(1 for g in self._grievances if g["status"] in ("PENDING_VERIFICATION", "AWAITING_ACTION"))
        high_pri = sum(1 for g in self._grievances if g["priority"] in ("CRITICAL", "HIGH"))

        res_rate = round((resolved / total_rec * 100), 1) if total_rec > 0 else 0.0
        sla_rate = round(sum(d["sla_rate"] for d in self._districts) / len(self._districts), 1)
        avg_days = round(sum(d["avg_days"] for d in self._districts) / len(self._districts), 1)

        return GrievanceOverviewKpis(
            total_grievances_received=total_rec,
            grievances_this_month=2480,
            grievances_pending=pending,
            grievances_resolved=resolved,
            grievances_overdue=overdue,
            grievances_escalated=escalated,
            grievances_reopened=reopened if reopened > 0 else 28,
            resolution_rate_pct=res_rate,
            sla_compliance_rate_pct=sla_rate,
            avg_resolution_days=avg_days,
            awaiting_verification_count=awaiting_verif,
            high_priority_count=high_pri,
            last_synced=datetime.now().isoformat(),
            is_demo_data=True,
        )

    def get_grievances(
        self,
        category: Optional[str] = None,
        district: Optional[str] = None,
        department: Optional[str] = None,
        priority: Optional[str] = None,
        status: Optional[str] = None,
        sla_status: Optional[str] = None,
        is_overdue: Optional[bool] = None,
        is_escalated: Optional[bool] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 10,
        sort_by: str = "registration_date",
        sort_order: str = "desc",
    ) -> GrievanceListResponse:
        filtered = list(self._grievances)

        if category and category != "ALL":
            filtered = [g for g in filtered if g["category_code"] == category or g["category_name"] == category]
        if district and district != "ALL":
            filtered = [g for g in filtered if g["district_code"] == district or g["district_name"].lower() == district.lower()]
        if department and department != "ALL":
            filtered = [g for g in filtered if g["department_code"] == department or g["department_name"].lower() == department.lower()]
        if priority and priority != "ALL":
            filtered = [g for g in filtered if g["priority"].upper() == priority.upper()]
        if status and status != "ALL":
            filtered = [g for g in filtered if g["status"].upper() == status.upper()]
        if is_overdue is not None:
            filtered = [g for g in filtered if g["is_overdue"] == is_overdue]
        if is_escalated is not None:
            filtered = [g for g in filtered if g["is_escalated"] == is_escalated]
        if sla_status and sla_status != "ALL":
            if sla_status == "BREACHED":
                filtered = [g for g in filtered if g["is_overdue"]]
            elif sla_status == "WITHIN_SLA":
                filtered = [g for g in filtered if not g["is_overdue"]]

        if search:
            q = search.lower()
            filtered = [
                g for g in filtered
                if q in g["subject"].lower()
                or q in g["description"].lower()
                or q in g["grievance_id"].lower()
                or q in g["district_name"].lower()
                or q in g["department_name"].lower()
                or q in g["category_name"].lower()
            ]

        # Sort
        reverse = sort_order.lower() == "desc"
        filtered.sort(key=lambda x: str(x.get(sort_by, "")), reverse=reverse)

        total = len(self._grievances)
        filtered_count = len(filtered)
        total_pages = max(1, (filtered_count + page_size - 1) // page_size)
        start = (page - 1) * page_size
        paginated = filtered[start : start + page_size]

        records = [GrievanceRecordItem(**g) for g in paginated]

        return GrievanceListResponse(
            total=total,
            filtered=filtered_count,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            grievances=records,
        )

    def get_grievance(self, grievance_id: str) -> Optional[GrievanceRecordItem]:
        for g in self._grievances:
            if g["grievance_id"] == grievance_id:
                return GrievanceRecordItem(**g)
        return None

    def get_grievance_detail(self, grievance_id: str) -> Optional[GrievanceDetailResponse]:
        grv = self.get_grievance(grievance_id)
        if not grv:
            return None

        # Timeline events
        events = [
            GrievanceTimelineItem(**t)
            for t in self._timeline
            if t["grievance_id"] == grievance_id
        ]
        if not events:
            # Generate initial creation event
            events.append(
                GrievanceTimelineItem(
                    id=1001,
                    grievance_id=grievance_id,
                    event_type="REGISTRATION",
                    from_status=None,
                    to_status=grv.status,
                    action_by="System Portal",
                    remarks=f"Registered via {grv.source_channel}",
                    evidence_url=None,
                    event_date=f"{grv.registration_date} 10:00:00",
                )
            )

        # Escalations
        escs = [
            GrievanceEscalationItem(**e)
            for e in self._escalations
            if e["grievance_id"] == grievance_id
        ]

        # Alerts
        alerts = [
            GrievanceAlertItem(**a)
            for a in self._alerts
            if a.get("district_code") == grv.district_code or a.get("department_code") == grv.department_code
        ]

        # Recurring cluster if linked
        cluster = None
        if grv.recurring_cluster_id:
            for c in self._recurring_clusters:
                if c["cluster_id"] == grv.recurring_cluster_id:
                    cluster = GrievanceRecurringClusterItem(**c)
                    break

        return GrievanceDetailResponse(
            grievance=grv,
            timeline=events,
            escalations=escs,
            alerts=alerts,
            recurring_cluster=cluster,
            is_demo_data=True,
        )

    def create_grievance(self, payload: GrievanceCreateRequest) -> GrievanceRecordItem:
        seq = len(self._grievances) + 1
        dist_code = payload.district_code.replace("BR-", "")
        new_id = f"GRV-2024-{dist_code}-{seq:03d}"

        reg_date = date.today().isoformat()
        deadline_date = (date.today() + timedelta(days=payload.sla_deadline_days)).isoformat()

        # Mask citizen privacy info
        c_name = payload.citizen_name or "Citizen"
        name_parts = c_name.split()
        masked_name = f"{name_parts[0][0]}***"
        if len(name_parts) > 1:
            masked_name += f" {name_parts[-1][0]}***"

        c_mobile = payload.citizen_mobile or "9876543210"
        masked_mobile = f"{c_mobile[:2]}****{c_mobile[-4:]}"

        division_map = {
            "BR-PAT": "Patna", "BR-MUZ": "Tirhut", "BR-PUR": "Purnia",
            "BR-GAY": "Magadh", "BR-BHA": "Bhagalpur", "BR-DAR": "Darbhanga",
            "BR-BEG": "Munger", "BR-SAR": "Saran", "BR-BUX": "Patna",
            "BR-SAM": "Darbhanga", "BR-NAL": "Patna",
        }
        division = payload.division or division_map.get(payload.district_code, "Patna")

        new_record = {
            "id": seq,
            "grievance_id": new_id,
            "citizen_name_masked": masked_name,
            "citizen_mobile_masked": masked_mobile,
            "citizen_gender": payload.citizen_gender or "Prefer not to say",
            "subject": payload.subject,
            "description": payload.description,
            "category_code": payload.category_code,
            "category_name": payload.category_name,
            "subcategory": payload.subcategory,
            "district_code": payload.district_code,
            "district_name": payload.district_name,
            "division": division,
            "block_name": payload.block_name,
            "panchayat_name": payload.panchayat_name,
            "location_address": payload.location_address,
            "department_code": payload.department_code,
            "department_name": payload.department_name,
            "responsible_office": payload.responsible_office,
            "assigned_officer": payload.assigned_officer,
            "priority": payload.priority.upper(),
            "source_channel": payload.source_channel,
            "registration_date": reg_date,
            "sla_deadline_days": payload.sla_deadline_days,
            "sla_deadline_date": deadline_date,
            "resolution_date": None,
            "status": "REGISTERED",
            "escalation_level": 0,
            "is_overdue": False,
            "is_escalated": False,
            "is_recurring": False,
            "recurring_cluster_id": None,
            "related_announcement_id": payload.related_announcement_id,
            "related_project_id": payload.related_project_id,
            "resolution_summary": None,
            "action_taken": None,
            "verification_status": "NOT_APPLICABLE",
            "verified_by": None,
            "verification_date": None,
            "verification_remarks": None,
            "citizen_satisfaction_rating": None,
            "citizen_feedback_comment": None,
            "is_demo": True,
        }

        self._grievances.insert(0, new_record)

        # Add registration timeline event
        self._timeline.append({
            "id": len(self._timeline) + 1,
            "grievance_id": new_id,
            "event_type": "REGISTRATION",
            "from_status": None,
            "to_status": "REGISTERED",
            "action_by": "Grievance Intake Officer",
            "remarks": f"Registered via channel {payload.source_channel}",
            "evidence_url": None,
            "event_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        })

        return GrievanceRecordItem(**new_record)

    def update_grievance(self, grievance_id: str, payload: GrievanceUpdateRequest) -> Optional[GrievanceRecordItem]:
        for g in self._grievances:
            if g["grievance_id"] == grievance_id:
                if payload.priority:
                    g["priority"] = payload.priority.upper()
                if payload.assigned_officer:
                    g["assigned_officer"] = payload.assigned_officer
                if payload.responsible_office:
                    g["responsible_office"] = payload.responsible_office
                if payload.block_name:
                    g["block_name"] = payload.block_name
                if payload.panchayat_name:
                    g["panchayat_name"] = payload.panchayat_name
                if payload.location_address:
                    g["location_address"] = payload.location_address

                if payload.remarks:
                    self._timeline.append({
                        "id": len(self._timeline) + 1,
                        "grievance_id": grievance_id,
                        "event_type": "UPDATE",
                        "from_status": g["status"],
                        "to_status": g["status"],
                        "action_by": "Administrative Officer",
                        "remarks": payload.remarks,
                        "evidence_url": None,
                        "event_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                    })
                return GrievanceRecordItem(**g)
        return None

    def assign_grievance(self, grievance_id: str, payload: GrievanceAssignRequest) -> Optional[GrievanceRecordItem]:
        for g in self._grievances:
            if g["grievance_id"] == grievance_id:
                prev_status = g["status"]
                g["assigned_officer"] = payload.assigned_officer
                g["responsible_office"] = payload.responsible_office
                g["status"] = "ASSIGNED"

                self._timeline.append({
                    "id": len(self._timeline) + 1,
                    "grievance_id": grievance_id,
                    "event_type": "ASSIGNMENT",
                    "from_status": prev_status,
                    "to_status": "ASSIGNED",
                    "action_by": payload.action_by or "District Nodal Officer",
                    "remarks": f"Assigned to {payload.assigned_officer} ({payload.responsible_office}). {payload.remarks or ''}",
                    "evidence_url": None,
                    "event_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                })
                return GrievanceRecordItem(**g)
        return None

    def update_status(self, grievance_id: str, payload: GrievanceStatusRequest) -> Optional[GrievanceRecordItem]:
        for g in self._grievances:
            if g["grievance_id"] == grievance_id:
                prev_status = g["status"]
                g["status"] = payload.status.upper()

                self._timeline.append({
                    "id": len(self._timeline) + 1,
                    "grievance_id": grievance_id,
                    "event_type": "STATUS_CHANGE",
                    "from_status": prev_status,
                    "to_status": g["status"],
                    "action_by": payload.action_by or "Department Officer",
                    "remarks": payload.remarks,
                    "evidence_url": payload.evidence_url,
                    "event_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                })
                return GrievanceRecordItem(**g)
        return None

    def resolve_grievance(self, grievance_id: str, payload: GrievanceResolveRequest) -> Optional[GrievanceRecordItem]:
        for g in self._grievances:
            if g["grievance_id"] == grievance_id:
                prev_status = g["status"]
                g["status"] = "PENDING_VERIFICATION"
                g["resolution_summary"] = payload.resolution_summary
                g["action_taken"] = payload.action_taken
                g["resolution_date"] = date.today().isoformat()
                g["verification_status"] = "PENDING_VERIFICATION"

                self._timeline.append({
                    "id": len(self._timeline) + 1,
                    "grievance_id": grievance_id,
                    "event_type": "RESOLUTION_SUBMITTED",
                    "from_status": prev_status,
                    "to_status": "PENDING_VERIFICATION",
                    "action_by": payload.resolved_by or "Responsible Officer",
                    "remarks": f"Resolution: {payload.resolution_summary}. Action: {payload.action_taken}",
                    "evidence_url": payload.evidence_url,
                    "event_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                })
                return GrievanceRecordItem(**g)
        return None

    def verify_resolution(self, grievance_id: str, payload: GrievanceVerifyRequest) -> Optional[GrievanceRecordItem]:
        for g in self._grievances:
            if g["grievance_id"] == grievance_id:
                prev_status = g["status"]
                g["verification_status"] = payload.verification_status
                g["verified_by"] = payload.verified_by or "Quality Auditor"
                g["verification_date"] = date.today().isoformat()
                g["verification_remarks"] = payload.verification_remarks

                if payload.verification_status == "VERIFIED_SATISFACTORY":
                    g["status"] = "VERIFIED"
                elif payload.verification_status == "NEEDS_REOPENING":
                    g["status"] = "REOPENED"
                else:
                    g["status"] = "IN_PROGRESS"

                self._timeline.append({
                    "id": len(self._timeline) + 1,
                    "grievance_id": grievance_id,
                    "event_type": "VERIFICATION",
                    "from_status": prev_status,
                    "to_status": g["status"],
                    "action_by": g["verified_by"],
                    "remarks": f"Verification decision: {payload.verification_status}. {payload.verification_remarks}",
                    "evidence_url": None,
                    "event_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                })
                return GrievanceRecordItem(**g)
        return None

    def reopen_grievance(self, grievance_id: str, payload: GrievanceReopenRequest) -> Optional[GrievanceRecordItem]:
        for g in self._grievances:
            if g["grievance_id"] == grievance_id:
                prev_status = g["status"]
                g["status"] = "REOPENED"
                g["verification_status"] = "NEEDS_REOPENING"

                self._timeline.append({
                    "id": len(self._timeline) + 1,
                    "grievance_id": grievance_id,
                    "event_type": "REOPENED",
                    "from_status": prev_status,
                    "to_status": "REOPENED",
                    "action_by": payload.reopened_by or "Citizen / Appellate Officer",
                    "remarks": f"Reopened reason: {payload.reason}. Citizen feedback: {payload.citizen_remarks or ''}",
                    "evidence_url": None,
                    "event_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                })
                return GrievanceRecordItem(**g)
        return None

    def escalate_grievance(self, grievance_id: str, payload: GrievanceEscalateRequest) -> Optional[GrievanceEscalationItem]:
        for g in self._grievances:
            if g["grievance_id"] == grievance_id:
                prev_status = g["status"]
                g["is_escalated"] = True
                g["escalation_level"] = payload.escalation_level
                g["status"] = "ESCALATED"

                esc_id = f"ESC-{len(self._escalations) + 1:03d}"
                esc_record = {
                    "id": len(self._escalations) + 1,
                    "escalation_id": esc_id,
                    "grievance_id": grievance_id,
                    "escalation_level": payload.escalation_level,
                    "trigger_reason": payload.trigger_reason,
                    "escalated_from_role": g.get("assigned_officer") or "Assigned Officer",
                    "escalated_to_role": payload.escalated_to_role,
                    "escalation_date": date.today().isoformat(),
                    "status": "ACTIVE",
                    "action_taken": payload.remarks,
                }
                self._escalations.append(esc_record)

                self._timeline.append({
                    "id": len(self._timeline) + 1,
                    "grievance_id": grievance_id,
                    "event_type": "ESCALATION",
                    "from_status": prev_status,
                    "to_status": "ESCALATED",
                    "action_by": "System / SLA Monitor",
                    "remarks": f"Escalated to Level {payload.escalation_level} ({payload.escalated_to_role}): {payload.trigger_reason}",
                    "evidence_url": None,
                    "event_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                })

                return GrievanceEscalationItem(**esc_record)
        return None

    def submit_feedback(self, grievance_id: str, payload: GrievanceFeedbackRequest) -> Optional[GrievanceRecordItem]:
        for g in self._grievances:
            if g["grievance_id"] == grievance_id:
                g["citizen_satisfaction_rating"] = payload.rating
                g["citizen_feedback_comment"] = payload.comment

                self._timeline.append({
                    "id": len(self._timeline) + 1,
                    "grievance_id": grievance_id,
                    "event_type": "CITIZEN_FEEDBACK",
                    "from_status": g["status"],
                    "to_status": g["status"],
                    "action_by": "Citizen Respondent",
                    "remarks": f"Rated {payload.rating}/5 stars. Comment: {payload.comment or 'No comment'}",
                    "evidence_url": None,
                    "event_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                })
                return GrievanceRecordItem(**g)
        return None

    def get_categories(self) -> List[GrievanceCategoryItem]:
        return [GrievanceCategoryItem(**c) for c in self._categories]

    def get_districts(self) -> List[DistrictGrievanceItem]:
        return [
            DistrictGrievanceItem(
                district_code=d["district_code"],
                district_name=d["district_name"],
                division=d["division"],
                total_grievances=d["total"],
                pending_grievances=d["pending"],
                resolved_grievances=d["resolved"],
                overdue_grievances=d["overdue"],
                escalated_grievances=d["escalated"],
                resolution_rate_pct=d["res_rate"],
                sla_compliance_rate_pct=d["sla_rate"],
                avg_resolution_days=d["avg_days"],
                top_category=d["top_category"],
                is_hotspot=d["is_hotspot"],
            )
            for d in self._districts
        ]

    def get_departments(self) -> List[DepartmentGrievanceItem]:
        return [
            DepartmentGrievanceItem(
                department_code=d["department_code"],
                department_name=d["department_name"],
                total_grievances=d["total"],
                pending_grievances=d["pending"],
                resolved_grievances=d["resolved"],
                overdue_grievances=d["overdue"],
                escalated_grievances=d["escalated"],
                resolution_rate_pct=d["res_rate"],
                sla_compliance_rate_pct=d["sla_rate"],
                avg_resolution_days=d["avg_days"],
                top_category=d["top_category"],
                critical_backlog=d["critical_backlog"],
            )
            for d in self._departments
        ]

    def get_sla_monitoring(self) -> SlaMonitoringResponse:
        total = len(self._grievances)
        overdue = sum(1 for g in self._grievances if g["is_overdue"])
        within_sla = total - overdue
        nearing = sum(1 for g in self._grievances if g["status"] in ("ASSIGNED", "IN_PROGRESS") and not g["is_overdue"])
        resolved_within = sum(1 for g in self._grievances if g["status"] in ("RESOLVED", "VERIFIED", "CLOSED") and not g["is_overdue"])
        resolved_after = sum(1 for g in self._grievances if g["status"] in ("RESOLVED", "VERIFIED", "CLOSED") and g["is_overdue"])

        by_priority = [
            {"priority": "CRITICAL", "total": 4, "within_sla": 2, "breached": 2, "compliance_pct": 50.0},
            {"priority": "HIGH", "total": 5, "within_sla": 3, "breached": 2, "compliance_pct": 60.0},
            {"priority": "MEDIUM", "total": 3, "within_sla": 2, "breached": 1, "compliance_pct": 66.7},
        ]

        by_category = [
            {"category": "Roads & Rural Connectivity", "total": 2840, "sla_compliance_pct": 85.2, "target_days": 30},
            {"category": "Electricity & Power Supply", "total": 2650, "sla_compliance_pct": 87.4, "target_days": 15},
            {"category": "Drinking Water & Sanitation", "total": 1980, "sla_compliance_pct": 84.6, "target_days": 15},
            {"category": "Land Records & Revenue Mutation", "total": 2490, "sla_compliance_pct": 80.1, "target_days": 30},
            {"category": "Public Distribution System (PDS)", "total": 1750, "sla_compliance_pct": 89.8, "target_days": 15},
        ]

        by_department = [
            {"department": "DEPT-RWD", "total": 2840, "sla_compliance_pct": 85.2, "overdue_count": 92},
            {"department": "DEPT-REV", "total": 2490, "sla_compliance_pct": 80.1, "overdue_count": 124},
            {"department": "DEPT-ENG", "total": 2650, "sla_compliance_pct": 87.4, "overdue_count": 65},
            {"department": "DEPT-PHED", "total": 1980, "sla_compliance_pct": 84.6, "overdue_count": 58},
        ]

        return SlaMonitoringResponse(
            overall_compliance_pct=88.4,
            within_sla_count=within_sla,
            nearing_deadline_count=nearing,
            breached_sla_count=overdue,
            resolved_within_sla_count=resolved_within,
            resolved_after_sla_count=resolved_after,
            by_priority=by_priority,
            by_category=by_category,
            by_department=by_department,
            is_demo_data=True,
        )

    def get_escalations(self) -> List[GrievanceEscalationItem]:
        return [GrievanceEscalationItem(**e) for e in self._escalations]

    def get_recurring_issues(self) -> List[GrievanceRecurringClusterItem]:
        return [GrievanceRecurringClusterItem(**r) for r in self._recurring_clusters]

    def get_hotspots(self) -> GrievanceHotspotsResponse:
        surging_districts = [
            {"district_code": d["district_code"], "district_name": d["district_name"], "pending": d["pending"], "overdue": d["overdue"], "hotspot_reason": f"High overdue backlog in {d['top_category']}"}
            for d in self._districts if d["is_hotspot"]
        ]
        backlog_depts = [
            {"department_code": d["department_code"], "department_name": d["department_name"], "pending": d["pending"], "overdue": d["overdue"], "resolution_rate": d["res_rate"]}
            for d in self._departments if d["critical_backlog"]
        ]
        sla_breach_hotspots = [
            {"district": "Patna", "category": "Roads & Rural Connectivity", "breach_count": 45, "lead_time_days": 24.5},
            {"district": "Bhagalpur", "category": "Land Records & Revenue Mutation", "breach_count": 42, "lead_time_days": 28.2},
            {"district": "Purnia", "category": "Drinking Water & Sanitation", "breach_count": 31, "lead_time_days": 20.8},
        ]

        return GrievanceHotspotsResponse(
            surging_districts=surging_districts,
            backlog_departments=backlog_depts,
            sla_breach_hotspots=sla_breach_hotspots,
            recurring_clusters=self.get_recurring_issues(),
            alerts=self.get_alerts(),
            is_demo_data=True,
        )

    def get_alerts(self) -> List[GrievanceAlertItem]:
        return [GrievanceAlertItem(**a) for a in self._alerts]

    def get_reports(self) -> Dict[str, Any]:
        return {
            "title": "Statewide Public Grievance Intelligence & Redressal Performance Report",
            "jurisdiction": "Government of Bihar",
            "statutory_act": "Bihar Right to Public Grievance Redressal Act (BPGRA)",
            "generated_date": datetime.now().isoformat(),
            "kpis": self.get_overview_kpis().model_dump(),
            "top_hotspot_districts": [d for d in self._districts if d["is_hotspot"]][:5],
            "critical_backlog_departments": [dept for dept in self._departments if dept["critical_backlog"]],
            "recurring_clusters": self._recurring_clusters[:4],
            "active_escalations": self._escalations[:4],
        }

    def export_csv(
        self,
        category: Optional[str] = None,
        district: Optional[str] = None,
        department: Optional[str] = None,
        status: Optional[str] = None,
    ) -> str:
        res = self.get_grievances(
            category=category,
            district=district,
            department=department,
            status=status,
            page=1,
            page_size=1000,
        )

        output = io.StringIO()
        writer = csv.writer(output)

        headers = [
            "Grievance ID",
            "Subject",
            "Category",
            "District",
            "Division",
            "Department",
            "Responsible Office",
            "Assigned Officer",
            "Priority",
            "Channel",
            "Registration Date",
            "SLA Deadline",
            "Status",
            "Overdue",
            "Escalated",
            "Verification Status",
            "Rating",
        ]
        writer.writerow(headers)

        for g in res.grievances:
            writer.writerow([
                g.grievance_id,
                g.subject,
                g.category_name,
                g.district_name,
                g.division,
                g.department_name,
                g.responsible_office,
                g.assigned_officer or "Unassigned",
                g.priority,
                g.source_channel,
                g.registration_date,
                g.sla_deadline_date,
                g.status,
                "YES" if g.is_overdue else "NO",
                "YES" if g.is_escalated else "NO",
                g.verification_status,
                g.citizen_satisfaction_rating or "N/A",
            ])

        return output.getvalue()


# Global Singleton Service instance
grievance_intelligence_service = GrievanceIntelligenceService()
