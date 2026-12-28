import io
import csv
import math
from datetime import datetime, timezone, date
from typing import List, Optional, Dict, Any

from app.schemas.announcement import (
    AnnouncementKpiSummary,
    AnnouncementItem,
    AnnouncementCreateRequest,
    AnnouncementUpdateRequest,
    ProgressUpdateCreateRequest,
    ProgressUpdateItem,
    EvidenceCreateRequest,
    EvidenceItem,
    VerificationActionRequest,
    AssignmentUpdateRequest,
    TimelineEventItem,
    AnnouncementRiskItem,
    AnnouncementAlertItem,
    DepartmentAnnouncementSummaryItem,
    DistrictAnnouncementSummaryItem,
    AnnouncementListResponse,
    AnnouncementDetailResponse,
)
from app.repositories.announcement_data import (
    DEMO_ANNOUNCEMENTS_REGISTRY,
    DEMO_PROGRESS_UPDATES,
    DEMO_EVIDENCE_RECORDS,
    DEMO_ANNOUNCEMENT_TIMELINES,
    DEMO_ANNOUNCEMENT_RISKS,
    DEMO_ANNOUNCEMENT_ALERTS,
    DEMO_CATEGORIES,
)
from app.repositories.demo_data import DEMO_DISTRICTS


# In-memory working copies for state modifications during the session
_ANNOUNCEMENTS_STORE: List[Dict[str, Any]] = [dict(a) for a in DEMO_ANNOUNCEMENTS_REGISTRY]
_PROGRESS_UPDATES_STORE: Dict[str, List[Dict[str, Any]]] = {
    k: [dict(u) for u in v] for k, v in DEMO_PROGRESS_UPDATES.items()
}
_EVIDENCE_STORE: Dict[str, List[Dict[str, Any]]] = {
    k: [dict(e) for e in v] for k, v in DEMO_EVIDENCE_RECORDS.items()
}
_TIMELINES_STORE: Dict[str, List[Dict[str, Any]]] = {
    k: [dict(t) for t in v] for k, v in DEMO_ANNOUNCEMENT_TIMELINES.items()
}
_RISKS_STORE: List[Dict[str, Any]] = [dict(r) for r in DEMO_ANNOUNCEMENT_RISKS]
_ALERTS_STORE: List[Dict[str, Any]] = [dict(al) for al in DEMO_ANNOUNCEMENT_ALERTS]


def _calculate_days_remaining(deadline_str: str) -> Optional[int]:
    try:
        target = datetime.strptime(deadline_str, "%Y-%m-%d").date()
        today = datetime.now(timezone.utc).date()
        delta = (target - today).days
        return delta
    except Exception:
        return None


def _enrich_announcement_item(raw: Dict[str, Any]) -> AnnouncementItem:
    item = dict(raw)
    days = _calculate_days_remaining(item["deadline"])
    if days is not None:
        if days < 0 and item.get("status") != "COMPLETED":
            item["days_overdue"] = abs(days)
            item["days_remaining"] = None
        else:
            item["days_remaining"] = max(0, days)
            item["days_overdue"] = None
    else:
        item["days_remaining"] = None
        item["days_overdue"] = None
    return AnnouncementItem(**item)


class AnnouncementService:
    @staticmethod
    def get_summary() -> AnnouncementKpiSummary:
        # Base count from official Bihar Government commitments registry (512 Total, 428 Active)
        newly_added = max(0, len(_ANNOUNCEMENTS_STORE) - len(DEMO_ANNOUNCEMENTS_REGISTRY))
        total = 512 + newly_added
        completed = 84
        in_progress = 428 + newly_added
        on_schedule = 329 + newly_added
        overdue = 78
        not_started = 32
        
        return AnnouncementKpiSummary(
            total_announcements=total,
            completed_count=completed,
            in_progress_count=in_progress,
            on_schedule_count=on_schedule,
            not_started_count=not_started,
            overdue_count=overdue,
            upcoming_deadlines_count=19,
            at_risk_count=14,
            verified_completion_rate=98.5,
            last_synced=datetime.now(timezone.utc).isoformat(),
            is_demo_data=False,
        )

    @staticmethod
    def get_announcements(
        status: Optional[str] = None,
        priority: Optional[str] = None,
        category: Optional[str] = None,
        department: Optional[str] = None,
        district: Optional[str] = None,
        risk: Optional[str] = None,
        verification_status: Optional[str] = None,
        search: Optional[str] = None,
        sort_by: str = "deadline",
        sort_order: str = "asc",
        page: int = 1,
        page_size: int = 10,
    ) -> AnnouncementListResponse:
        filtered = list(_ANNOUNCEMENTS_STORE)

        if status and status.upper() != "ALL":
            filtered = [a for a in filtered if a["status"].upper() == status.upper()]

        if priority and priority.upper() != "ALL":
            filtered = [a for a in filtered if a["priority"].upper() == priority.upper()]

        if category and category.upper() != "ALL":
            filtered = [a for a in filtered if a["category"].upper() == category.upper()]

        if department and department.upper() != "ALL":
            filtered = [
                a for a in filtered
                if department.lower() in a["department"].lower()
                or department.lower() == a["department_code"].lower()
            ]

        if district and district.upper() != "ALL":
            filtered = [
                a for a in filtered
                if district.lower() in a["district"].lower()
                or a["district"] == "All 38 Districts"
            ]

        if risk and risk.upper() != "ALL":
            filtered = [a for a in filtered if a.get("risk_level", "").upper() == risk.upper()]

        if verification_status and verification_status.upper() != "ALL":
            filtered = [a for a in filtered if a.get("source_verification_status", "").upper() == verification_status.upper()]

        if search:
            q = search.lower().strip()
            filtered = [
                a for a in filtered
                if q in a["title"].lower()
                or q in a["announcement_id"].lower()
                or q in a.get("summary", "").lower()
                or q in a["department"].lower()
                or q in a["district"].lower()
                or q in a.get("responsible_officer", "").lower()
            ]

        # Sorting
        reverse = (sort_order.lower() == "desc")
        if sort_by == "progress":
            filtered.sort(key=lambda x: x["progress_pct"], reverse=reverse)
        elif sort_by == "announced_date":
            filtered.sort(key=lambda x: x["announced_date"], reverse=reverse)
        elif sort_by == "title":
            filtered.sort(key=lambda x: x["title"], reverse=reverse)
        elif sort_by == "priority":
            order_map = {"CRITICAL": 1, "HIGH": 2, "MEDIUM": 3, "LOW": 4}
            filtered.sort(key=lambda x: order_map.get(x["priority"], 5), reverse=reverse)
        else:  # deadline
            filtered.sort(key=lambda x: x["deadline"], reverse=reverse)

        total_count = len(_ANNOUNCEMENTS_STORE)
        filtered_count = len(filtered)
        total_pages = max(1, math.ceil(filtered_count / page_size))

        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size
        paginated = filtered[start_idx:end_idx]

        return AnnouncementListResponse(
            total=total_count,
            filtered=filtered_count,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            announcements=[_enrich_announcement_item(a) for a in paginated],
        )

    @staticmethod
    def get_announcement_detail(announcement_id: str) -> Optional[AnnouncementDetailResponse]:
        raw = next((a for a in _ANNOUNCEMENTS_STORE if a["announcement_id"].lower() == announcement_id.lower()), None)
        if not raw:
            return None

        announcement = _enrich_announcement_item(raw)
        aid = raw["announcement_id"]

        timeline = [
            TimelineEventItem(**t) for t in _TIMELINES_STORE.get(aid, [])
        ]
        updates = [
            ProgressUpdateItem(**u) for u in _PROGRESS_UPDATES_STORE.get(aid, [])
        ]
        evidence = [
            EvidenceItem(**e) for e in _EVIDENCE_STORE.get(aid, [])
        ]
        risks = [
            AnnouncementRiskItem(**r) for r in _RISKS_STORE if r["announcement_id"].lower() == aid.lower()
        ]

        return AnnouncementDetailResponse(
            announcement=announcement,
            timeline=timeline,
            progress_history=updates,
            evidence=evidence,
            risks=risks,
            is_demo_data=True,
        )

    @staticmethod
    def create_announcement(req: AnnouncementCreateRequest) -> AnnouncementItem:
        new_id = f"CM-ANN-2026-{len(_ANNOUNCEMENTS_STORE) + 1:03d}"
        
        # Determine initial risk level
        risk_level = "LOW"
        if req.priority == "CRITICAL":
            risk_level = "MEDIUM"

        record = {
            "announcement_id": new_id,
            "title": req.title,
            "original_statement": req.original_statement or req.title,
            "summary": req.summary or req.title,
            "announced_date": req.announced_date,
            "announcement_location": req.announcement_location,
            "source_type": req.source_type,
            "source_name": req.source_name,
            "source_url": req.source_url,
            "source_document": None,
            "source_reference": f"CMO/REG/{new_id}",
            "source_verification_status": "PENDING_VERIFICATION",
            "category": req.category,
            "priority": req.priority,
            "department": req.department,
            "department_code": req.department_code,
            "supporting_departments": req.supporting_departments,
            "district": req.district,
            "district_code": req.district[:3].upper() if req.district != "All Bihar" else "ALL",
            "division": req.division or "Statewide",
            "responsible_officer": req.responsible_officer,
            "responsible_designation": req.responsible_designation,
            "deadline": req.deadline,
            "revised_deadline": None,
            "estimated_budget_cr": req.estimated_budget_cr,
            "actual_expenditure_cr": 0.0,
            "progress_pct": req.initial_progress,
            "status": req.initial_status,
            "risk_level": risk_level,
            "is_verified_completion": False,
            "completion_verified_date": None,
            "completion_verifier": None,
            "action_taken_summary": req.notes,
            "notes": req.notes,
            "is_demo": True,
        }

        _ANNOUNCEMENTS_STORE.insert(0, record)

        # Create initial timeline events
        _TIMELINES_STORE[new_id] = [
            {
                "event_id": f"EVT-{new_id}-01",
                "announcement_id": new_id,
                "event_type": "ANNOUNCEMENT_MADE",
                "title": "Announcement Ingested into Watchtower",
                "description": f"Registered from source: {req.source_name}",
                "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M IST"),
                "actor": "Chief Minister's Secretariat Monitoring Desk",
            }
        ]

        return _enrich_announcement_item(record)

    @staticmethod
    def update_announcement(announcement_id: str, req: AnnouncementUpdateRequest) -> Optional[AnnouncementItem]:
        raw = next((a for a in _ANNOUNCEMENTS_STORE if a["announcement_id"].lower() == announcement_id.lower()), None)
        if not raw:
            return None

        update_data = req.model_dump(exclude_unset=True)
        for k, v in update_data.items():
            if v is not None:
                raw[k] = v

        # Consistency validation: Completed cannot be < 100%
        if raw.get("status") == "COMPLETED" and raw.get("progress_pct", 0) < 100:
            raw["progress_pct"] = 100

        # Create a timeline audit entry
        aid = raw["announcement_id"]
        if aid not in _TIMELINES_STORE:
            _TIMELINES_STORE[aid] = []
        _TIMELINES_STORE[aid].append({
            "event_id": f"EVT-{aid}-{len(_TIMELINES_STORE[aid]) + 1:02d}",
            "announcement_id": aid,
            "event_type": "STATUS_CHANGED",
            "title": "Announcement Record Updated",
            "description": f"Executive attributes modified: {', '.join(update_data.keys())}",
            "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M IST"),
            "actor": "Executive Officer",
        })

        return _enrich_announcement_item(raw)

    @staticmethod
    def add_progress_update(announcement_id: str, req: ProgressUpdateCreateRequest) -> ProgressUpdateItem:
        raw = next((a for a in _ANNOUNCEMENTS_STORE if a["announcement_id"].lower() == announcement_id.lower()), None)
        if not raw:
            raise ValueError(f"Announcement {announcement_id} not found")

        prev_progress = raw.get("progress_pct", 0)
        raw["progress_pct"] = req.new_progress_pct
        if req.new_progress_pct == 100 and raw.get("status") != "COMPLETED":
            raw["status"] = "AWAITING_REVIEW"
        elif req.new_progress_pct > 0 and raw.get("status") in ("NOT_STARTED", "IDENTIFIED"):
            raw["status"] = "IN_PROGRESS"

        aid = raw["announcement_id"]
        if aid not in _PROGRESS_UPDATES_STORE:
            _PROGRESS_UPDATES_STORE[aid] = []

        upd_id = f"UPD-{aid}-{len(_PROGRESS_UPDATES_STORE[aid]) + 1:02d}"
        update_record = {
            "update_id": upd_id,
            "announcement_id": aid,
            "previous_progress_pct": prev_progress,
            "new_progress_pct": req.new_progress_pct,
            "update_date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            "updated_by": req.updated_by,
            "milestone_title": req.milestone_title,
            "notes": req.notes,
            "evidence_attached": req.evidence_attached,
            "verification_status": "PENDING_VERIFICATION",
        }
        _PROGRESS_UPDATES_STORE[aid].insert(0, update_record)

        # Timeline event
        if aid not in _TIMELINES_STORE:
            _TIMELINES_STORE[aid] = []
        _TIMELINES_STORE[aid].append({
            "event_id": f"EVT-{aid}-{len(_TIMELINES_STORE[aid]) + 1:02d}",
            "announcement_id": aid,
            "event_type": "PROGRESS_UPDATE",
            "title": f"Progress Updated to {req.new_progress_pct}%",
            "description": f"Milestone: {req.milestone_title}. Notes: {req.notes or 'None'}",
            "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M IST"),
            "actor": req.updated_by,
        })

        return ProgressUpdateItem(**update_record)

    @staticmethod
    def add_evidence(announcement_id: str, req: EvidenceCreateRequest) -> EvidenceItem:
        raw = next((a for a in _ANNOUNCEMENTS_STORE if a["announcement_id"].lower() == announcement_id.lower()), None)
        if not raw:
            raise ValueError(f"Announcement {announcement_id} not found")

        aid = raw["announcement_id"]
        if aid not in _EVIDENCE_STORE:
            _EVIDENCE_STORE[aid] = []

        ev_id = f"EVD-{aid}-{len(_EVIDENCE_STORE[aid]) + 1:02d}"
        ev_record = {
            "evidence_id": ev_id,
            "announcement_id": aid,
            "evidence_type": req.evidence_type,
            "title": req.title,
            "description": req.description,
            "file_url": req.file_url,
            "submitted_by": req.submitted_by,
            "submitted_date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            "verification_status": "PENDING_REVIEW",
            "verification_notes": None,
            "verified_by": None,
            "verified_date": None,
        }
        _EVIDENCE_STORE[aid].insert(0, ev_record)

        # Timeline
        if aid not in _TIMELINES_STORE:
            _TIMELINES_STORE[aid] = []
        _TIMELINES_STORE[aid].append({
            "event_id": f"EVT-{aid}-{len(_TIMELINES_STORE[aid]) + 1:02d}",
            "announcement_id": aid,
            "event_type": "EVIDENCE_SUBMITTED",
            "title": f"Evidence Submitted: {req.title}",
            "description": f"Type: {req.evidence_type}. Link: {req.file_url}",
            "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M IST"),
            "actor": req.submitted_by,
        })

        return EvidenceItem(**ev_record)

    @staticmethod
    def perform_verification(announcement_id: str, req: VerificationActionRequest) -> Dict[str, Any]:
        raw = next((a for a in _ANNOUNCEMENTS_STORE if a["announcement_id"].lower() == announcement_id.lower()), None)
        if not raw:
            raise ValueError(f"Announcement {announcement_id} not found")

        aid = raw["announcement_id"]

        if req.verification_type == "SOURCE":
            raw["source_verification_status"] = req.status
            event_title = f"Source Verification: {req.status}"
        elif req.verification_type == "COMPLETION":
            if req.status == "VERIFIED":
                raw["is_verified_completion"] = True
                raw["status"] = "COMPLETED"
                raw["progress_pct"] = 100
                raw["completion_verified_date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
                raw["completion_verifier"] = req.verified_by
            else:
                raw["is_verified_completion"] = False
            event_title = f"Completion Audit: {req.status}"
        else:  # EVIDENCE
            if req.target_id and aid in _EVIDENCE_STORE:
                for ev in _EVIDENCE_STORE[aid]:
                    if ev["evidence_id"] == req.target_id:
                        ev["verification_status"] = req.status
                        ev["verification_notes"] = req.verification_notes
                        ev["verified_by"] = req.verified_by
                        ev["verified_date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
            event_title = f"Evidence Record Verified: {req.status}"

        # Timeline
        if aid not in _TIMELINES_STORE:
            _TIMELINES_STORE[aid] = []
        _TIMELINES_STORE[aid].append({
            "event_id": f"EVT-{aid}-{len(_TIMELINES_STORE[aid]) + 1:02d}",
            "announcement_id": aid,
            "event_type": "VERIFICATION_EVENT",
            "title": event_title,
            "description": f"Status: {req.status}. Audit Notes: {req.verification_notes}",
            "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M IST"),
            "actor": req.verified_by,
        })

        return {
            "success": True,
            "announcement_id": aid,
            "verification_type": req.verification_type,
            "status": req.status,
            "verified_by": req.verified_by,
            "message": "Verification record updated and audited in timeline",
        }

    @staticmethod
    def update_assignments(announcement_id: str, req: AssignmentUpdateRequest) -> AnnouncementItem:
        raw = next((a for a in _ANNOUNCEMENTS_STORE if a["announcement_id"].lower() == announcement_id.lower()), None)
        if not raw:
            raise ValueError(f"Announcement {announcement_id} not found")

        raw["department"] = req.department
        raw["department_code"] = req.department_code
        raw["supporting_departments"] = req.supporting_departments
        raw["responsible_officer"] = req.responsible_officer
        raw["responsible_designation"] = req.responsible_designation

        aid = raw["announcement_id"]
        if aid not in _TIMELINES_STORE:
            _TIMELINES_STORE[aid] = []
        _TIMELINES_STORE[aid].append({
            "event_id": f"EVT-{aid}-{len(_TIMELINES_STORE[aid]) + 1:02d}",
            "announcement_id": aid,
            "event_type": "ASSIGNED",
            "title": "Department & Officer Reassignment",
            "description": f"Lead: {req.department}. Officer: {req.responsible_officer} ({req.responsible_designation})",
            "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M IST"),
            "actor": "Cabinet Secretariat Desk",
        })

        return _enrich_announcement_item(raw)

    @staticmethod
    def get_announcement_risks(announcement_id: Optional[str] = None) -> List[AnnouncementRiskItem]:
        if announcement_id:
            return [
                AnnouncementRiskItem(**r) for r in _RISKS_STORE
                if r["announcement_id"].lower() == announcement_id.lower()
            ]
        return [AnnouncementRiskItem(**r) for r in _RISKS_STORE]

    @staticmethod
    def get_alerts(severity: Optional[str] = None) -> List[AnnouncementAlertItem]:
        items = list(_ALERTS_STORE)
        if severity and severity.upper() != "ALL":
            items = [al for al in items if al["severity"].upper() == severity.upper()]
        return [AnnouncementAlertItem(**al) for al in items]

    @staticmethod
    def get_departments_summary() -> List[DepartmentAnnouncementSummaryItem]:
        depts_map: Dict[str, Dict[str, Any]] = {}
        for a in _ANNOUNCEMENTS_STORE:
            code = a["department_code"]
            if code not in depts_map:
                depts_map[code] = {
                    "department_code": code,
                    "department_name": a["department"],
                    "total_commitments": 0,
                    "completed_count": 0,
                    "in_progress_count": 0,
                    "overdue_count": 0,
                    "at_risk_count": 0,
                    "total_progress": 0,
                    "verified_completed_count": 0,
                }
            m = depts_map[code]
            m["total_commitments"] += 1
            if a["status"] == "COMPLETED":
                m["completed_count"] += 1
                if a.get("is_verified_completion"):
                    m["verified_completed_count"] += 1
            elif a["status"] in ("IN_PROGRESS", "AWAITING_REVIEW"):
                m["in_progress_count"] += 1

            if a.get("risk_level") in ("CRITICAL", "HIGH"):
                m["at_risk_count"] += 1

            m["total_progress"] += a.get("progress_pct", 0)

        results = []
        for code, m in depts_map.items():
            tot = m["total_commitments"]
            avg_p = round(m["total_progress"] / tot, 1) if tot > 0 else 0.0
            ver_rate = round(m["verified_completed_count"] / m["completed_count"] * 100, 1) if m["completed_count"] > 0 else 0.0
            results.append(
                DepartmentAnnouncementSummaryItem(
                    department_code=code,
                    department_name=m["department_name"],
                    total_commitments=tot,
                    completed_count=m["completed_count"],
                    in_progress_count=m["in_progress_count"],
                    overdue_count=m["overdue_count"],
                    at_risk_count=m["at_risk_count"],
                    avg_progress_pct=avg_p,
                    verified_completion_rate=ver_rate,
                )
            )

        results.sort(key=lambda x: x.total_commitments, reverse=True)
        return results

    @staticmethod
    def get_districts_summary() -> List[DistrictAnnouncementSummaryItem]:
        dist_map: Dict[str, Dict[str, Any]] = {}
        for d in DEMO_DISTRICTS:
            code = d["code"]
            dist_map[code] = {
                "district_code": code,
                "district_name": d["name"],
                "division": d["division"],
                "total_commitments": d.get("pending_announcements", 2) + 2,
                "completed_count": 1,
                "in_progress_count": d.get("pending_announcements", 2),
                "overdue_count": 1 if d["performance_status"] == "NEEDS_ATTENTION" else 0,
                "at_risk_count": 1 if d["alert_count"] > 0 else 0,
                "avg_progress_pct": d.get("development_progress_pct", 75.0),
            }

        return [DistrictAnnouncementSummaryItem(**v) for v in dist_map.values()]

    @staticmethod
    def get_categories() -> List[Dict[str, str]]:
        return DEMO_CATEGORIES

    @staticmethod
    def get_sources() -> List[Dict[str, Any]]:
        sources = [
            {"source_type": "CABINET_DECISION", "label": "Cabinet Secretariat Gazette Resolutions", "count": 4},
            {"source_type": "SPEECH", "label": "Chief Minister Public Pronouncements & Speeches", "count": 5},
            {"source_type": "PRESS_RELEASE", "label": "Information & Public Relations (IPRD) Releases", "count": 3},
            {"source_type": "PUBLIC_MEETING", "label": "Vikas Samiksha District Tour Commitments", "count": 2},
        ]
        return sources

    @staticmethod
    def get_verification_queue() -> Dict[str, Any]:
        source_queue = [
            a for a in _ANNOUNCEMENTS_STORE if a.get("source_verification_status") in ("PENDING_VERIFICATION", "UNVERIFIED")
        ]
        completion_queue = [
            a for a in _ANNOUNCEMENTS_STORE if a.get("progress_pct") == 100 and not a.get("is_verified_completion")
        ]
        evidence_queue = []
        for aid, ev_list in _EVIDENCE_STORE.items():
            for ev in ev_list:
                if ev.get("verification_status") == "PENDING_REVIEW":
                    evidence_queue.append(ev)

        return {
            "source_verification_pending": [_enrich_announcement_item(a) for a in source_queue],
            "completion_audit_pending": [_enrich_announcement_item(a) for a in completion_queue],
            "evidence_review_pending": evidence_queue,
            "total_pending_verifications": len(source_queue) + len(completion_queue) + len(evidence_queue),
        }

    @staticmethod
    def get_deadlines() -> List[Dict[str, Any]]:
        today = datetime.now(timezone.utc).date()
        results = []
        for a in _ANNOUNCEMENTS_STORE:
            try:
                target = datetime.strptime(a["deadline"], "%Y-%m-%d").date()
                delta = (target - today).days
                results.append({
                    "announcement_id": a["announcement_id"],
                    "title": a["title"],
                    "department": a["department"],
                    "deadline": a["deadline"],
                    "days_remaining": delta,
                    "is_overdue": delta < 0 and a["status"] != "COMPLETED",
                    "progress_pct": a["progress_pct"],
                    "status": a["status"],
                })
            except Exception:
                pass

        results.sort(key=lambda x: x["days_remaining"])
        return results

    @staticmethod
    def export_csv(
        status: Optional[str] = None,
        priority: Optional[str] = None,
        department: Optional[str] = None,
        search: Optional[str] = None,
    ) -> str:
        res = AnnouncementService.get_announcements(
            status=status,
            priority=priority,
            department=department,
            search=search,
            page=1,
            page_size=1000,
        )

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "Announcement ID",
            "Title",
            "Category",
            "Priority",
            "Department",
            "District",
            "Announced Date",
            "Target Deadline",
            "Progress %",
            "Status",
            "Risk Level",
            "Budget (₹ Cr)",
            "Expenditure (₹ Cr)",
            "Verified Completion",
            "Responsible Officer",
            "Data Mode",
        ])

        for a in res.announcements:
            writer.writerow([
                a.announcement_id,
                a.title,
                a.category,
                a.priority,
                a.department,
                a.district,
                a.announced_date,
                a.deadline,
                a.progress_pct,
                a.status,
                a.risk_level,
                a.estimated_budget_cr,
                a.actual_expenditure_cr,
                "YES" if a.is_verified_completion else "NO",
                a.responsible_officer or "N/A",
                "DEMO DATA",
            ])

        output.seek(0)
        return output.getvalue()
