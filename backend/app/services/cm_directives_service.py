"""
Phase 14: CM Directives Service Layer
Coordinates directive lifecycles, task breakdowns, assignments, progress updates,
evidence verifications, escalations, review meetings, and analytics.
"""

import uuid
import csv
import io
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional

from app.schemas.cm_directives import (
    DirectiveOverviewKpis,
    CMDirectiveItem,
    CMDirectiveDetailItem,
    CMDirectiveCreateRequest,
    CMDirectiveUpdateRequest,
    CMDirectiveListResponse,
    DirectiveTransitionRequest,
    DirectiveStatusHistoryItem,
    DirectiveAssignmentItem,
    DirectiveAssignmentCreateRequest,
    DirectiveTaskItem,
    DirectiveTaskCreateRequest,
    DirectiveTaskUpdateRequest,
    DirectiveProgressUpdateItem,
    DirectiveProgressUpdateRequest,
    DirectiveEvidenceItem,
    DirectiveEvidenceCreateRequest,
    DirectiveEvidenceReviewRequest,
    DirectiveVerificationItem,
    DirectiveVerificationCreateRequest,
    DirectiveEscalationItem,
    DirectiveEscalationResolveRequest,
    DirectiveReviewMeetingItem,
    DirectiveReviewMeetingCreateRequest,
    DirectiveAnalyticsResponse,
    DirectiveReportItem,
)

from app.repositories.cm_directives_data import (
    SEED_CM_DIRECTIVES,
    SEED_DIRECTIVE_REVIEW_MEETINGS,
    SEED_DIRECTIVE_REPORTS,
)


class CMDirectivesService:
    """Unified service for CM Directives and workflow execution tracking."""

    def __init__(self):
        self.directives: Dict[str, Dict[str, Any]] = {}
        self.review_meetings: Dict[str, Dict[str, Any]] = {}
        self.reports: List[Dict[str, Any]] = []

        self._initialize_from_seed()

    def _initialize_from_seed(self):
        for d in SEED_CM_DIRECTIVES:
            self.directives[d["directive_id"]] = {
                **d,
                "assignments": [dict(a) for a in d.get("assignments", [])],
                "tasks": [dict(t) for t in d.get("tasks", [])],
                "progress_updates": [dict(p) for p in d.get("progress_updates", [])],
                "evidence_items": [dict(e) for e in d.get("evidence_items", [])],
                "verifications": [dict(v) for v in d.get("verifications", [])],
                "status_history": [dict(s) for s in d.get("status_history", [])],
                "escalations": [dict(e) for e in d.get("escalations", [])],
            }

        for m in SEED_DIRECTIVE_REVIEW_MEETINGS:
            self.review_meetings[m["meeting_id"]] = {
                **m,
                "actions": [dict(a) for a in m.get("actions", [])],
            }

        self.reports = [dict(r) for r in SEED_DIRECTIVE_REPORTS]

    # =========================================================================
    # 1. OVERVIEW & KPIS
    # =========================================================================

    def get_kpis(self) -> DirectiveOverviewKpis:
        dirs = list(self.directives.values())
        total = len(dirs)
        active = len([d for d in dirs if d["status"] in ["REGISTERED", "ASSIGNED", "IN_PROGRESS", "ESCALATED"]])
        completed = len([d for d in dirs if d["status"] == "COMPLETED"])
        overdue = len([d for d in dirs if d.get("is_overdue", False)])
        due_soon = len([d for d in dirs if d["status"] == "IN_PROGRESS" and not d.get("is_overdue", False)])
        pending_verif = len([d for d in dirs if d["verification_status"] in ["SUBMITTED", "UNDER_VERIFICATION"]])
        escalated = len([d for d in dirs if d.get("is_escalated", False)])
        on_hold = len([d for d in dirs if d["status"] == "ON_HOLD"])

        compliance_rate = round((completed / total) * 100, 1) if total > 0 else 0.0

        return DirectiveOverviewKpis(
            total_directives=total,
            active_directives=active,
            completed_directives=completed,
            overdue_directives=overdue,
            due_soon_directives=due_soon,
            pending_verification=pending_verif,
            escalated_directives=escalated,
            on_hold_directives=on_hold,
            compliance_rate_pct=compliance_rate,
            last_synced=datetime.now(timezone.utc).isoformat(),
            is_demo_data=True,
        )

    def get_dashboard_summary(self) -> Dict[str, Any]:
        kpis = self.get_kpis()
        dirs = list(self.directives.values())

        priority_directives = sorted(
            [d for d in dirs if d.get("priority") in ["CRITICAL", "HIGH"]],
            key=lambda x: x["deadline"],
        )[:4]

        overdue_directives = [d for d in dirs if d.get("is_overdue", False)]

        # Department performance breakdown
        dept_counts: Dict[str, Dict[str, int]] = {}
        for d in dirs:
            dept = d.get("primary_department_name", "General")
            if dept not in dept_counts:
                dept_counts[dept] = {"total": 0, "completed": 0, "active": 0, "overdue": 0}
            dept_counts[dept]["total"] += 1
            if d["status"] == "COMPLETED":
                dept_counts[dept]["completed"] += 1
            elif d["status"] in ["REGISTERED", "ASSIGNED", "IN_PROGRESS"]:
                dept_counts[dept]["active"] += 1
            if d.get("is_overdue"):
                dept_counts[dept]["overdue"] += 1

        dept_performance = [
            {
                "department_name": k,
                "total": v["total"],
                "completed": v["completed"],
                "active": v["active"],
                "overdue": v["overdue"],
                "compliance_pct": round((v["completed"] / v["total"]) * 100, 1) if v["total"] > 0 else 0,
            }
            for k, v in dept_counts.items()
        ]

        return {
            "kpis": kpis,
            "priority_directives": [self._to_item(d) for d in priority_directives],
            "overdue_directives": [self._to_item(d) for d in overdue_directives],
            "department_performance": dept_performance,
            "escalations_count": kpis.escalated_directives,
            "pending_verification_count": kpis.pending_verification,
        }

    # =========================================================================
    # 2. DIRECTIVE REGISTER & CRUD
    # =========================================================================

    def get_directives(
        self,
        category: Optional[str] = None,
        priority: Optional[str] = None,
        status: Optional[str] = None,
        department_code: Optional[str] = None,
        district_code: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> CMDirectiveListResponse:
        filtered = list(self.directives.values())

        if category and category.upper() != "ALL":
            filtered = [d for d in filtered if d.get("directive_category", "").upper() == category.upper()]
        if priority and priority.upper() != "ALL":
            filtered = [d for d in filtered if d.get("priority", "").upper() == priority.upper()]
        if status and status.upper() != "ALL":
            filtered = [d for d in filtered if d.get("status", "").upper() == status.upper()]
        if department_code and department_code.upper() != "ALL":
            filtered = [d for d in filtered if d.get("primary_department_code", "").upper() == department_code.upper()]
        if district_code and district_code.upper() != "ALL":
            filtered = [d for d in filtered if (d.get("district_code") or "").upper() == district_code.upper()]
        if search:
            q = search.lower()
            filtered = [
                d for d in filtered
                if q in d["title"].lower()
                or q in d["description"].lower()
                or q in d["directive_id"].lower()
                or q in d.get("primary_department_name", "").lower()
            ]

        total = len(filtered)
        start = (page - 1) * page_size
        end = start + page_size
        items = [self._to_item(d) for d in filtered[start:end]]
        total_pages = max(1, (total + page_size - 1) // page_size)

        return CMDirectiveListResponse(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_directive_detail(self, directive_id: str) -> Optional[CMDirectiveDetailItem]:
        d = self.directives.get(directive_id)
        if not d:
            return None

        base = self._to_item(d)

        assignments = [
            DirectiveAssignmentItem(
                assignment_id=a["assignment_id"],
                directive_id=directive_id,
                department_code=a["department_code"],
                department_name=a["department_name"],
                responsibility_type=a.get("responsibility_type", "PRIMARY"),
                officer_name=a.get("officer_name"),
                officer_designation=a.get("officer_designation"),
                assignment_date=a["assignment_date"],
                acknowledged=a.get("acknowledged", False),
                acknowledged_at=datetime.fromisoformat(a["acknowledged_at"]) if a.get("acknowledged_at") else None,
                department_progress_pct=a.get("department_progress_pct", 0.0),
                department_status=a.get("department_status", "ASSIGNED"),
                department_notes=a.get("department_notes"),
                created_at=datetime.now(timezone.utc),
            )
            for a in d.get("assignments", [])
        ]

        tasks = [
            DirectiveTaskItem(
                task_id=t["task_id"],
                directive_id=directive_id,
                task_title=t["task_title"],
                task_description=t["task_description"],
                department_code=t["department_code"],
                department_name=t["department_name"],
                assigned_user=t.get("assigned_user"),
                assigned_designation=t.get("assigned_designation"),
                district_code=t.get("district_code"),
                district_name=t.get("district_name"),
                start_date=t["start_date"],
                deadline=t["deadline"],
                priority=t.get("priority", "HIGH"),
                status=t.get("status", "NOT_STARTED"),
                progress_pct=t.get("progress_pct", 0.0),
                dependencies=t.get("dependencies", []),
                evidence_notes=t.get("evidence_notes"),
                notes=t.get("notes"),
                created_at=datetime.fromisoformat(t["created_at"].replace("Z", "+00:00")) if isinstance(t.get("created_at"), str) else datetime.now(timezone.utc),
                updated_at=datetime.fromisoformat(t["updated_at"].replace("Z", "+00:00")) if isinstance(t.get("updated_at"), str) else datetime.now(timezone.utc),
            )
            for t in d.get("tasks", [])
        ]

        progress_updates = [
            DirectiveProgressUpdateItem(
                update_id=p["update_id"],
                directive_id=directive_id,
                task_id=p.get("task_id"),
                reporting_date=p["reporting_date"],
                progress_pct=p["progress_pct"],
                status_at_update=p.get("status_at_update", "IN_PROGRESS"),
                work_completed=p["work_completed"],
                work_pending=p["work_pending"],
                bottlenecks=p.get("bottlenecks"),
                support_required=p.get("support_required"),
                next_steps=p.get("next_steps"),
                estimated_completion_date=p.get("estimated_completion_date"),
                author_name=p["author_name"],
                author_designation=p.get("author_designation"),
                created_at=datetime.fromisoformat(p["created_at"].replace("Z", "+00:00")) if isinstance(p.get("created_at"), str) else datetime.now(timezone.utc),
            )
            for p in d.get("progress_updates", [])
        ]

        evidence_items = [
            DirectiveEvidenceItem(
                evidence_id=e["evidence_id"],
                directive_id=directive_id,
                task_id=e.get("task_id"),
                evidence_type=e["evidence_type"],
                title=e["title"],
                file_url=e.get("file_url"),
                description=e["description"],
                submitted_by=e["submitted_by"],
                submission_date=e["submission_date"],
                verification_status=e.get("verification_status", "SUBMITTED"),
                reviewer_name=e.get("reviewer_name"),
                verification_notes=e.get("verification_notes"),
                verified_at=datetime.fromisoformat(e["verified_at"].replace("Z", "+00:00")) if isinstance(e.get("verified_at"), str) else None,
                created_at=datetime.fromisoformat(e["created_at"].replace("Z", "+00:00")) if isinstance(e.get("created_at"), str) else datetime.now(timezone.utc),
            )
            for e in d.get("evidence_items", [])
        ]

        verifications = [
            DirectiveVerificationItem(
                verification_id=v["verification_id"],
                directive_id=directive_id,
                reviewer_name=v["reviewer_name"],
                reviewer_designation=v["reviewer_designation"],
                verification_decision=v["verification_decision"],
                evidence_reviewed=v.get("evidence_reviewed", []),
                compliance_score=v.get("compliance_score", 100.0),
                verification_notes=v["verification_notes"],
                verification_timestamp=datetime.fromisoformat(v["verification_timestamp"].replace("Z", "+00:00")) if isinstance(v.get("verification_timestamp"), str) else datetime.now(timezone.utc),
            )
            for v in d.get("verifications", [])
        ]

        status_history = [
            DirectiveStatusHistoryItem(
                directive_id=directive_id,
                previous_status=s["previous_status"],
                new_status=s["new_status"],
                actor_name=s["actor_name"],
                actor_role=s.get("actor_role"),
                transition_notes=s.get("transition_notes"),
                changed_at=datetime.fromisoformat(s["changed_at"].replace("Z", "+00:00")) if isinstance(s.get("changed_at"), str) else datetime.now(timezone.utc),
            )
            for s in d.get("status_history", [])
        ]

        escalations = [
            DirectiveEscalationItem(
                escalation_id=esc["escalation_id"],
                directive_id=directive_id,
                task_id=esc.get("task_id"),
                escalation_trigger=esc["escalation_trigger"],
                severity=esc.get("severity", "HIGH"),
                escalation_level=esc.get("escalation_level", 1),
                assigned_review_authority=esc["assigned_review_authority"],
                trigger_date=esc["trigger_date"],
                escalation_status=esc.get("escalation_status", "ACTIVE"),
                resolution_notes=esc.get("resolution_notes"),
                resolved_at=datetime.fromisoformat(esc["resolved_at"].replace("Z", "+00:00")) if isinstance(esc.get("resolved_at"), str) else None,
                created_at=datetime.fromisoformat(esc["created_at"].replace("Z", "+00:00")) if isinstance(esc.get("created_at"), str) else datetime.now(timezone.utc),
            )
            for esc in d.get("escalations", [])
        ]

        return CMDirectiveDetailItem(
            **base.model_dump(),
            assignments=assignments,
            tasks=tasks,
            progress_updates=progress_updates,
            evidence_items=evidence_items,
            verifications=verifications,
            status_history=status_history,
            escalations=escalations,
        )

    def create_directive(self, req: CMDirectiveCreateRequest) -> CMDirectiveItem:
        dir_id = f"DIR-CM-{datetime.now().year}-{str(len(self.directives) + 1).zfill(3)}"
        now = datetime.now(timezone.utc).isoformat()

        new_dir = {
            "directive_id": dir_id,
            "title": req.title,
            "description": req.description,
            "directive_category": req.directive_category,
            "issuing_authority": req.issuing_authority or "Hon'ble Chief Minister, Bihar",
            "issue_date": req.issue_date,
            "source_type": req.source_type or "OFFICIAL_ORDER",
            "source_reference": req.source_reference,
            "priority": req.priority or "HIGH",
            "status": "REGISTERED",
            "progress_pct": 0.0,
            "verification_status": "PENDING_SUBMISSION",
            "primary_department_code": req.primary_department_code,
            "primary_department_name": req.primary_department_name,
            "primary_officer_name": req.primary_officer_name,
            "primary_officer_designation": req.primary_officer_designation,
            "district_code": req.district_code,
            "district_name": req.district_name,
            "deadline": req.deadline,
            "completion_date": None,
            "is_overdue": False,
            "is_escalated": False,
            "escalation_level": 0,
            "risk_level": "LOW",
            "related_project_id": req.related_project_id,
            "related_scheme_id": req.related_scheme_id,
            "related_announcement_id": req.related_announcement_id,
            "created_by": "CM Secretariat Nodal Cell",
            "created_at": now,
            "updated_at": now,
            "assignments": [
                {
                    "assignment_id": f"ASG-{dir_id}-01",
                    "directive_id": dir_id,
                    "department_code": req.primary_department_code,
                    "department_name": req.primary_department_name,
                    "responsibility_type": "PRIMARY",
                    "officer_name": req.primary_officer_name,
                    "officer_designation": req.primary_officer_designation,
                    "assignment_date": req.issue_date,
                    "acknowledged": True,
                    "department_progress_pct": 0.0,
                    "department_status": "ASSIGNED",
                    "department_notes": "Formally assigned upon executive directive registration.",
                }
            ],
            "tasks": [],
            "progress_updates": [],
            "evidence_items": [],
            "verifications": [],
            "status_history": [
                {
                    "directive_id": dir_id,
                    "previous_status": "DRAFT",
                    "new_status": "REGISTERED",
                    "actor_name": "CM Secretariat Desk Officer",
                    "actor_role": "Registrar",
                    "transition_notes": "Official directive recorded and indexed.",
                    "changed_at": now,
                }
            ],
            "escalations": [],
        }

        self.directives[dir_id] = new_dir
        return self._to_item(new_dir)

    def update_directive(self, directive_id: str, req: CMDirectiveUpdateRequest) -> Optional[CMDirectiveItem]:
        d = self.directives.get(directive_id)
        if not d:
            return None

        if req.title is not None:
            d["title"] = req.title
        if req.description is not None:
            d["description"] = req.description
        if req.priority is not None:
            d["priority"] = req.priority
        if req.deadline is not None:
            d["deadline"] = req.deadline
        if req.risk_level is not None:
            d["risk_level"] = req.risk_level
        if req.primary_officer_name is not None:
            d["primary_officer_name"] = req.primary_officer_name
        if req.primary_officer_designation is not None:
            d["primary_officer_designation"] = req.primary_officer_designation

        d["updated_at"] = datetime.now(timezone.utc).isoformat()
        return self._to_item(d)

    def transition_status(self, directive_id: str, req: DirectiveTransitionRequest) -> Optional[CMDirectiveItem]:
        d = self.directives.get(directive_id)
        if not d:
            return None

        prev = d["status"]
        d["status"] = req.new_status

        if req.new_status == "COMPLETED":
            d["completion_date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
            d["progress_pct"] = 100.0
            d["verification_status"] = "VERIFIED"
        elif req.new_status == "ESCALATED":
            d["is_escalated"] = True
            d["escalation_level"] = max(1, d.get("escalation_level", 0) + 1)
        elif req.new_status == "SUBMITTED_FOR_REVIEW":
            d["verification_status"] = "UNDER_VERIFICATION"

        now = datetime.now(timezone.utc).isoformat()
        d["updated_at"] = now
        d["status_history"].append({
            "directive_id": directive_id,
            "previous_status": prev,
            "new_status": req.new_status,
            "actor_name": req.actor_name,
            "actor_role": req.actor_role,
            "transition_notes": req.transition_notes,
            "changed_at": now,
        })

        return self._to_item(d)

    def get_directive_history(self, directive_id: str) -> List[DirectiveStatusHistoryItem]:
        d = self.directives.get(directive_id)
        if not d:
            return []
        return [
            DirectiveStatusHistoryItem(
                directive_id=directive_id,
                previous_status=s["previous_status"],
                new_status=s["new_status"],
                actor_name=s["actor_name"],
                actor_role=s.get("actor_role"),
                transition_notes=s.get("transition_notes"),
                changed_at=datetime.fromisoformat(s["changed_at"].replace("Z", "+00:00")) if isinstance(s.get("changed_at"), str) else datetime.now(timezone.utc),
            )
            for s in d.get("status_history", [])
        ]

    # =========================================================================
    # 3. ASSIGNMENTS & TASKS
    # =========================================================================

    def get_assignments(self, directive_id: str) -> List[DirectiveAssignmentItem]:
        d = self.directives.get(directive_id)
        if not d:
            return []
        return [
            DirectiveAssignmentItem(
                assignment_id=a["assignment_id"],
                directive_id=directive_id,
                department_code=a["department_code"],
                department_name=a["department_name"],
                responsibility_type=a.get("responsibility_type", "PRIMARY"),
                officer_name=a.get("officer_name"),
                officer_designation=a.get("officer_designation"),
                assignment_date=a["assignment_date"],
                acknowledged=a.get("acknowledged", False),
                acknowledged_at=datetime.fromisoformat(a["acknowledged_at"]) if a.get("acknowledged_at") else None,
                department_progress_pct=a.get("department_progress_pct", 0.0),
                department_status=a.get("department_status", "ASSIGNED"),
                department_notes=a.get("department_notes"),
                created_at=datetime.now(timezone.utc),
            )
            for a in d.get("assignments", [])
        ]

    def create_assignment(self, directive_id: str, req: DirectiveAssignmentCreateRequest) -> DirectiveAssignmentItem:
        d = self.directives.get(directive_id)
        if not d:
            raise KeyError(f"Directive {directive_id} not found")

        asg_id = f"ASG-{directive_id}-{str(len(d['assignments']) + 1).zfill(2)}"
        now = datetime.now(timezone.utc).isoformat()

        record = {
            "assignment_id": asg_id,
            "directive_id": directive_id,
            "department_code": req.department_code,
            "department_name": req.department_name,
            "responsibility_type": req.responsibility_type,
            "officer_name": req.officer_name,
            "officer_designation": req.officer_designation,
            "assignment_date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            "acknowledged": True,
            "department_progress_pct": 0.0,
            "department_status": "ASSIGNED",
            "department_notes": "Newly assigned departmental responsibility.",
            "created_at": now,
        }
        d["assignments"].append(record)

        return DirectiveAssignmentItem(
            assignment_id=asg_id,
            directive_id=directive_id,
            department_code=req.department_code,
            department_name=req.department_name,
            responsibility_type=req.responsibility_type,
            officer_name=req.officer_name,
            officer_designation=req.officer_designation,
            assignment_date=record["assignment_date"],
            acknowledged=True,
            department_progress_pct=0.0,
            department_status="ASSIGNED",
            department_notes=record["department_notes"],
            created_at=datetime.fromisoformat(now),
        )

    def get_tasks(self, directive_id: str) -> List[DirectiveTaskItem]:
        d = self.directives.get(directive_id)
        if not d:
            return []
        return [
            DirectiveTaskItem(
                task_id=t["task_id"],
                directive_id=directive_id,
                task_title=t["task_title"],
                task_description=t["task_description"],
                department_code=t["department_code"],
                department_name=t["department_name"],
                assigned_user=t.get("assigned_user"),
                assigned_designation=t.get("assigned_designation"),
                district_code=t.get("district_code"),
                district_name=t.get("district_name"),
                start_date=t["start_date"],
                deadline=t["deadline"],
                priority=t.get("priority", "HIGH"),
                status=t.get("status", "NOT_STARTED"),
                progress_pct=t.get("progress_pct", 0.0),
                dependencies=t.get("dependencies", []),
                evidence_notes=t.get("evidence_notes"),
                notes=t.get("notes"),
                created_at=datetime.fromisoformat(t["created_at"].replace("Z", "+00:00")) if isinstance(t.get("created_at"), str) else datetime.now(timezone.utc),
                updated_at=datetime.fromisoformat(t["updated_at"].replace("Z", "+00:00")) if isinstance(t.get("updated_at"), str) else datetime.now(timezone.utc),
            )
            for t in d.get("tasks", [])
        ]

    def create_task(self, directive_id: str, req: DirectiveTaskCreateRequest) -> DirectiveTaskItem:
        d = self.directives.get(directive_id)
        if not d:
            raise KeyError(f"Directive {directive_id} not found")

        tsk_id = f"TSK-{directive_id}-{str(len(d['tasks']) + 1).zfill(2)}"
        now = datetime.now(timezone.utc).isoformat()

        record = {
            "task_id": tsk_id,
            "directive_id": directive_id,
            "task_title": req.task_title,
            "task_description": req.task_description,
            "department_code": req.department_code,
            "department_name": req.department_name,
            "assigned_user": req.assigned_user,
            "assigned_designation": req.assigned_designation,
            "district_code": req.district_code,
            "district_name": req.district_name,
            "start_date": req.start_date,
            "deadline": req.deadline,
            "priority": req.priority or "HIGH",
            "status": "NOT_STARTED",
            "progress_pct": 0.0,
            "dependencies": req.dependencies or [],
            "notes": None,
            "created_at": now,
            "updated_at": now,
        }
        d["tasks"].append(record)

        return DirectiveTaskItem(
            task_id=tsk_id,
            directive_id=directive_id,
            task_title=req.task_title,
            task_description=req.task_description,
            department_code=req.department_code,
            department_name=req.department_name,
            assigned_user=req.assigned_user,
            assigned_designation=req.assigned_designation,
            district_code=req.district_code,
            district_name=req.district_name,
            start_date=req.start_date,
            deadline=req.deadline,
            priority=req.priority or "HIGH",
            status="NOT_STARTED",
            progress_pct=0.0,
            dependencies=req.dependencies or [],
            created_at=datetime.fromisoformat(now),
            updated_at=datetime.fromisoformat(now),
        )

    def update_task(self, task_id: str, req: DirectiveTaskUpdateRequest) -> Optional[DirectiveTaskItem]:
        for d in self.directives.values():
            for t in d.get("tasks", []):
                if t["task_id"] == task_id:
                    if req.status is not None:
                        t["status"] = req.status
                    if req.progress_pct is not None:
                        t["progress_pct"] = req.progress_pct
                    if req.assigned_user is not None:
                        t["assigned_user"] = req.assigned_user
                    if req.notes is not None:
                        t["notes"] = req.notes
                    t["updated_at"] = datetime.now(timezone.utc).isoformat()

                    # Recalculate directive overall progress %
                    tasks = d.get("tasks", [])
                    if tasks:
                        avg_prog = sum(tsk.get("progress_pct", 0) for tsk in tasks) / len(tasks)
                        d["progress_pct"] = round(avg_prog, 1)

                    return DirectiveTaskItem(
                        task_id=t["task_id"],
                        directive_id=t["directive_id"],
                        task_title=t["task_title"],
                        task_description=t["task_description"],
                        department_code=t["department_code"],
                        department_name=t["department_name"],
                        assigned_user=t.get("assigned_user"),
                        assigned_designation=t.get("assigned_designation"),
                        district_code=t.get("district_code"),
                        district_name=t.get("district_name"),
                        start_date=t["start_date"],
                        deadline=t["deadline"],
                        priority=t.get("priority", "HIGH"),
                        status=t.get("status", "NOT_STARTED"),
                        progress_pct=t.get("progress_pct", 0.0),
                        dependencies=t.get("dependencies", []),
                        notes=t.get("notes"),
                        created_at=datetime.now(timezone.utc),
                        updated_at=datetime.now(timezone.utc),
                    )
        return None

    # =========================================================================
    # 4. PROGRESS UPDATES
    # =========================================================================

    def add_progress_update(self, directive_id: str, req: DirectiveProgressUpdateRequest) -> DirectiveProgressUpdateItem:
        d = self.directives.get(directive_id)
        if not d:
            raise KeyError(f"Directive {directive_id} not found")

        upd_id = f"UPD-{directive_id}-{str(len(d['progress_updates']) + 1).zfill(2)}"
        now = datetime.now(timezone.utc).isoformat()

        d["progress_pct"] = req.progress_pct
        if req.progress_pct >= 100.0:
            d["status"] = "SUBMITTED_FOR_REVIEW"
            d["verification_status"] = "UNDER_VERIFICATION"
        elif req.status_at_update:
            d["status"] = req.status_at_update

        record = {
            "update_id": upd_id,
            "directive_id": directive_id,
            "task_id": req.task_id,
            "reporting_date": req.reporting_date,
            "progress_pct": req.progress_pct,
            "status_at_update": req.status_at_update,
            "work_completed": req.work_completed,
            "work_pending": req.work_pending,
            "bottlenecks": req.bottlenecks,
            "support_required": req.support_required,
            "next_steps": req.next_steps,
            "estimated_completion_date": req.estimated_completion_date,
            "author_name": req.author_name,
            "author_designation": req.author_designation,
            "created_at": now,
        }
        d["progress_updates"].append(record)

        return DirectiveProgressUpdateItem(
            update_id=upd_id,
            directive_id=directive_id,
            task_id=req.task_id,
            reporting_date=req.reporting_date,
            progress_pct=req.progress_pct,
            status_at_update=req.status_at_update,
            work_completed=req.work_completed,
            work_pending=req.work_pending,
            bottlenecks=req.bottlenecks,
            support_required=req.support_required,
            next_steps=req.next_steps,
            estimated_completion_date=req.estimated_completion_date,
            author_name=req.author_name,
            author_designation=req.author_designation,
            created_at=datetime.fromisoformat(now),
        )

    # =========================================================================
    # 5. EVIDENCE & VERIFICATION
    # =========================================================================

    def submit_evidence(self, directive_id: str, req: DirectiveEvidenceCreateRequest) -> DirectiveEvidenceItem:
        d = self.directives.get(directive_id)
        if not d:
            raise KeyError(f"Directive {directive_id} not found")

        evd_id = f"EVD-{directive_id}-{str(len(d['evidence_items']) + 1).zfill(2)}"
        now = datetime.now(timezone.utc).isoformat()

        record = {
            "evidence_id": evd_id,
            "directive_id": directive_id,
            "task_id": req.task_id,
            "evidence_type": req.evidence_type,
            "title": req.title,
            "file_url": req.file_url or f"https://watchtower.bihar.gov.in/evidence/{evd_id}.pdf",
            "description": req.description,
            "submitted_by": req.submitted_by,
            "submission_date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            "verification_status": "SUBMITTED",
            "reviewer_name": None,
            "verification_notes": None,
            "verified_at": None,
            "created_at": now,
        }
        d["evidence_items"].append(record)
        d["verification_status"] = "UNDER_VERIFICATION"

        return DirectiveEvidenceItem(
            evidence_id=evd_id,
            directive_id=directive_id,
            task_id=req.task_id,
            evidence_type=req.evidence_type,
            title=req.title,
            file_url=record["file_url"],
            description=req.description,
            submitted_by=req.submitted_by,
            submission_date=record["submission_date"],
            verification_status="SUBMITTED",
            created_at=datetime.fromisoformat(now),
        )

    def get_evidence(self, directive_id: str) -> List[DirectiveEvidenceItem]:
        d = self.directives.get(directive_id)
        if not d:
            return []
        return [
            DirectiveEvidenceItem(
                evidence_id=e["evidence_id"],
                directive_id=directive_id,
                task_id=e.get("task_id"),
                evidence_type=e["evidence_type"],
                title=e["title"],
                file_url=e.get("file_url"),
                description=e["description"],
                submitted_by=e["submitted_by"],
                submission_date=e["submission_date"],
                verification_status=e.get("verification_status", "SUBMITTED"),
                reviewer_name=e.get("reviewer_name"),
                verification_notes=e.get("verification_notes"),
                verified_at=datetime.fromisoformat(e["verified_at"].replace("Z", "+00:00")) if isinstance(e.get("verified_at"), str) else None,
                created_at=datetime.fromisoformat(e["created_at"].replace("Z", "+00:00")) if isinstance(e.get("created_at"), str) else datetime.now(timezone.utc),
            )
            for e in d.get("evidence_items", [])
        ]

    def review_evidence(self, evidence_id: str, req: DirectiveEvidenceReviewRequest) -> Optional[DirectiveEvidenceItem]:
        for d in self.directives.values():
            for e in d.get("evidence_items", []):
                if e["evidence_id"] == evidence_id:
                    e["verification_status"] = req.verification_status
                    e["reviewer_name"] = req.reviewer_name
                    e["verification_notes"] = req.verification_notes
                    now = datetime.now(timezone.utc).isoformat()
                    e["verified_at"] = now

                    return DirectiveEvidenceItem(
                        evidence_id=e["evidence_id"],
                        directive_id=e["directive_id"],
                        task_id=e.get("task_id"),
                        evidence_type=e["evidence_type"],
                        title=e["title"],
                        file_url=e.get("file_url"),
                        description=e["description"],
                        submitted_by=e["submitted_by"],
                        submission_date=e["submission_date"],
                        verification_status=e["verification_status"],
                        reviewer_name=e.get("reviewer_name"),
                        verification_notes=e.get("verification_notes"),
                        verified_at=datetime.fromisoformat(now),
                        created_at=datetime.now(timezone.utc),
                    )
        return None

    def get_verification_queue(self) -> List[CMDirectiveItem]:
        queue = [
            d for d in self.directives.values()
            if d["status"] in ["SUBMITTED_FOR_REVIEW", "IN_PROGRESS"]
            and d["verification_status"] in ["SUBMITTED", "UNDER_VERIFICATION", "REQUIRES_ADDITIONAL_EVIDENCE"]
        ]
        return [self._to_item(d) for d in queue]

    def verify_directive(self, directive_id: str, req: DirectiveVerificationCreateRequest) -> DirectiveVerificationItem:
        d = self.directives.get(directive_id)
        if not d:
            raise KeyError(f"Directive {directive_id} not found")

        ver_id = f"VER-{directive_id}-{str(len(d['verifications']) + 1).zfill(2)}"
        now = datetime.now(timezone.utc).isoformat()

        record = {
            "verification_id": ver_id,
            "directive_id": directive_id,
            "reviewer_name": req.reviewer_name,
            "reviewer_designation": req.reviewer_designation,
            "verification_decision": req.verification_decision,
            "evidence_reviewed": req.evidence_reviewed or [],
            "compliance_score": req.compliance_score or 100.0,
            "verification_notes": req.verification_notes,
            "verification_timestamp": now,
        }
        d["verifications"].append(record)

        if req.verification_decision == "VERIFIED_COMPLETE":
            d["status"] = "COMPLETED"
            d["verification_status"] = "VERIFIED"
            d["progress_pct"] = 100.0
            d["completion_date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        elif req.verification_decision == "REJECTED_FOR_REWORK":
            d["status"] = "REJECTED_FOR_REWORK"
            d["verification_status"] = "REJECTED"
        elif req.verification_decision == "REQUIRES_FIELD_INSPECTION":
            d["verification_status"] = "REQUIRES_ADDITIONAL_EVIDENCE"

        d["status_history"].append({
            "directive_id": directive_id,
            "previous_status": "SUBMITTED_FOR_REVIEW",
            "new_status": d["status"],
            "actor_name": req.reviewer_name,
            "actor_role": req.reviewer_designation,
            "transition_notes": f"Verification decision: {req.verification_decision}. {req.verification_notes}",
            "changed_at": now,
        })

        return DirectiveVerificationItem(
            verification_id=ver_id,
            directive_id=directive_id,
            reviewer_name=req.reviewer_name,
            reviewer_designation=req.reviewer_designation,
            verification_decision=req.verification_decision,
            evidence_reviewed=req.evidence_reviewed or [],
            compliance_score=req.compliance_score or 100.0,
            verification_notes=req.verification_notes,
            verification_timestamp=datetime.fromisoformat(now),
        )

    # =========================================================================
    # 6. ESCALATIONS
    # =========================================================================

    def get_escalations(self, status: Optional[str] = None) -> List[DirectiveEscalationItem]:
        all_escs: List[DirectiveEscalationItem] = []
        for d in self.directives.values():
            for esc in d.get("escalations", []):
                if status and esc.get("escalation_status") != status:
                    continue
                all_escs.append(
                    DirectiveEscalationItem(
                        escalation_id=esc["escalation_id"],
                        directive_id=esc["directive_id"],
                        task_id=esc.get("task_id"),
                        escalation_trigger=esc["escalation_trigger"],
                        severity=esc.get("severity", "HIGH"),
                        escalation_level=esc.get("escalation_level", 1),
                        assigned_review_authority=esc["assigned_review_authority"],
                        trigger_date=esc["trigger_date"],
                        escalation_status=esc.get("escalation_status", "ACTIVE"),
                        resolution_notes=esc.get("resolution_notes"),
                        resolved_at=datetime.fromisoformat(esc["resolved_at"].replace("Z", "+00:00")) if isinstance(esc.get("resolved_at"), str) else None,
                        created_at=datetime.fromisoformat(esc["created_at"].replace("Z", "+00:00")) if isinstance(esc.get("created_at"), str) else datetime.now(timezone.utc),
                    )
                )
        return all_escs

    def resolve_escalation(self, escalation_id: str, req: DirectiveEscalationResolveRequest) -> Optional[DirectiveEscalationItem]:
        for d in self.directives.values():
            for esc in d.get("escalations", []):
                if esc["escalation_id"] == escalation_id:
                    esc["escalation_status"] = req.escalation_status
                    esc["resolution_notes"] = req.resolution_notes
                    now = datetime.now(timezone.utc).isoformat()
                    esc["resolved_at"] = now
                    d["is_escalated"] = False

                    return DirectiveEscalationItem(
                        escalation_id=esc["escalation_id"],
                        directive_id=esc["directive_id"],
                        task_id=esc.get("task_id"),
                        escalation_trigger=esc["escalation_trigger"],
                        severity=esc.get("severity", "HIGH"),
                        escalation_level=esc.get("escalation_level", 1),
                        assigned_review_authority=esc["assigned_review_authority"],
                        trigger_date=esc["trigger_date"],
                        escalation_status=esc["escalation_status"],
                        resolution_notes=esc.get("resolution_notes"),
                        resolved_at=datetime.fromisoformat(now),
                        created_at=datetime.now(timezone.utc),
                    )
        return None

    # =========================================================================
    # 7. REVIEW MEETINGS
    # =========================================================================

    def list_review_meetings(self) -> List[DirectiveReviewMeetingItem]:
        results: List[DirectiveReviewMeetingItem] = []
        for m in self.review_meetings.values():
            actions = [
                {
                    "action_id": a["action_id"],
                    "meeting_id": a["meeting_id"],
                    "directive_id": a.get("directive_id"),
                    "decision": a["decision"],
                    "action_item": a["action_item"],
                    "responsible_department_code": a["responsible_department_code"],
                    "responsible_department_name": a["responsible_department_name"],
                    "responsible_user": a.get("responsible_user"),
                    "deadline": a["deadline"],
                    "follow_up_status": a.get("follow_up_status", "PENDING"),
                    "created_at": datetime.fromisoformat(a["created_at"].replace("Z", "+00:00")) if isinstance(a.get("created_at"), str) else datetime.now(timezone.utc),
                }
                for a in m.get("actions", [])
            ]

            results.append(
                DirectiveReviewMeetingItem(
                    meeting_id=m["meeting_id"],
                    meeting_title=m["meeting_title"],
                    meeting_date=m["meeting_date"],
                    meeting_type=m["meeting_type"],
                    chaired_by=m["chaired_by"],
                    selected_directive_ids=m.get("selected_directive_ids", []),
                    departments_involved=m.get("departments_involved", []),
                    districts_involved=m.get("districts_involved", []),
                    meeting_agenda=m["meeting_agenda"],
                    review_summary=m.get("review_summary"),
                    status=m.get("status", "COMPLETED"),
                    actions=actions,
                    created_at=datetime.fromisoformat(m["created_at"].replace("Z", "+00:00")) if isinstance(m.get("created_at"), str) else datetime.now(timezone.utc),
                )
            )
        return results

    def create_review_meeting(self, req: DirectiveReviewMeetingCreateRequest) -> DirectiveReviewMeetingItem:
        mtg_id = f"MTG-DIR-{datetime.now().year}-{str(len(self.review_meetings) + 1).zfill(2)}"
        now = datetime.now(timezone.utc).isoformat()

        record = {
            "meeting_id": mtg_id,
            "meeting_title": req.meeting_title,
            "meeting_date": req.meeting_date,
            "meeting_type": req.meeting_type,
            "chaired_by": req.chaired_by or "Hon'ble Chief Minister, Bihar",
            "selected_directive_ids": req.selected_directive_ids,
            "departments_involved": req.departments_involved,
            "districts_involved": req.districts_involved or [],
            "meeting_agenda": req.meeting_agenda,
            "review_summary": req.review_summary or "Executive directive review session conducted.",
            "status": "COMPLETED",
            "actions": [],
            "created_at": now,
        }
        self.review_meetings[mtg_id] = record
        return self.list_review_meetings()[-1]

    def get_review_meeting(self, meeting_id: str) -> Optional[DirectiveReviewMeetingItem]:
        meetings = [m for m in self.list_review_meetings() if m.meeting_id == meeting_id]
        return meetings[0] if meetings else None

    # =========================================================================
    # 8. ANALYTICS & REPORTS
    # =========================================================================

    def get_analytics(self) -> DirectiveAnalyticsResponse:
        return DirectiveAnalyticsResponse(
            completion_trends=[
                {"month": "Jul 2026", "issued": 12, "completed": 9, "overdue": 1},
                {"month": "Aug 2026", "issued": 16, "completed": 13, "overdue": 2},
                {"month": "Sep 2026", "issued": 14, "completed": 11, "overdue": 1},
                {"month": "Oct 2026", "issued": 18, "completed": 15, "overdue": 2},
                {"month": "Nov 2026", "issued": 15, "completed": 12, "overdue": 1},
                {"month": "Dec 2026", "issued": 17, "completed": 14, "overdue": 1},
            ],
            department_performance=[
                {"department": "Road Construction", "assigned": 14, "completed": 11, "rate_pct": 78.5},
                {"department": "Panchayati Raj", "assigned": 10, "completed": 9, "rate_pct": 90.0},
                {"department": "Health", "assigned": 12, "completed": 8, "rate_pct": 66.7},
                {"department": "Water Resources", "assigned": 11, "completed": 6, "rate_pct": 54.5},
                {"department": "Revenue & Land Reforms", "assigned": 9, "completed": 5, "rate_pct": 55.6},
            ],
            overdue_trend=[
                {"week": "W1 Nov", "overdue_count": 2},
                {"week": "W2 Nov", "overdue_count": 3},
                {"week": "W3 Nov", "overdue_count": 2},
                {"week": "W4 Nov", "overdue_count": 1},
            ],
            priority_distribution=[
                {"priority": "CRITICAL", "count": 14, "color": "#ef4444"},
                {"priority": "HIGH", "count": 22, "color": "#f97316"},
                {"priority": "MEDIUM", "count": 10, "color": "#3b82f6"},
                {"priority": "LOW", "count": 2, "color": "#10b981"},
            ],
            task_progress=[
                {"status": "Completed", "count": 64},
                {"status": "In Progress", "count": 32},
                {"status": "Delayed", "count": 8},
                {"status": "Not Started", "count": 12},
            ],
            escalation_trend=[
                {"month": "Jul", "escalated": 1, "resolved": 1},
                {"month": "Aug", "escalated": 3, "resolved": 2},
                {"month": "Sep", "escalated": 2, "resolved": 2},
                {"month": "Oct", "escalated": 4, "resolved": 3},
                {"month": "Nov", "escalated": 2, "resolved": 1},
            ],
        )

    def get_reports(self) -> List[DirectiveReportItem]:
        return [
            DirectiveReportItem(
                report_id=r["report_id"],
                template_type=r["template_type"],
                title=r["title"],
                generated_at=r["generated_at"],
                directives_count=r["directives_count"],
                departments_count=r["departments_count"],
                generated_by=r["generated_by"],
            )
            for r in self.reports
        ]

    def export_csv(self) -> str:
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "Directive ID",
            "Title",
            "Category",
            "Department",
            "District",
            "Priority",
            "Status",
            "Progress %",
            "Deadline",
            "Is Overdue",
            "Is Escalated",
        ])

        for d in self.directives.values():
            writer.writerow([
                d["directive_id"],
                d["title"],
                d["directive_category"],
                d.get("primary_department_name", ""),
                d.get("district_name", "Statewide"),
                d.get("priority", "HIGH"),
                d["status"],
                f"{d.get('progress_pct', 0.0)}%",
                d["deadline"],
                "YES" if d.get("is_overdue") else "NO",
                "YES" if d.get("is_escalated") else "NO",
            ])

        return output.getvalue()

    # =========================================================================
    # Helpers
    # =========================================================================

    def _to_item(self, d: Dict[str, Any]) -> CMDirectiveItem:
        created = d.get("created_at")
        created_dt = datetime.fromisoformat(created.replace("Z", "+00:00")) if isinstance(created, str) else datetime.now(timezone.utc)
        updated = d.get("updated_at")
        updated_dt = datetime.fromisoformat(updated.replace("Z", "+00:00")) if isinstance(updated, str) else datetime.now(timezone.utc)

        return CMDirectiveItem(
            directive_id=d["directive_id"],
            title=d["title"],
            description=d["description"],
            directive_category=d["directive_category"],
            issuing_authority=d.get("issuing_authority", "Hon'ble Chief Minister, Bihar"),
            issue_date=d["issue_date"],
            source_type=d.get("source_type", "OFFICIAL_ORDER"),
            source_reference=d.get("source_reference"),
            priority=d.get("priority", "HIGH"),
            status=d.get("status", "REGISTERED"),
            progress_pct=d.get("progress_pct", 0.0),
            verification_status=d.get("verification_status", "PENDING_SUBMISSION"),
            primary_department_code=d["primary_department_code"],
            primary_department_name=d["primary_department_name"],
            primary_officer_name=d.get("primary_officer_name"),
            primary_officer_designation=d.get("primary_officer_designation"),
            district_code=d.get("district_code"),
            district_name=d.get("district_name"),
            deadline=d["deadline"],
            completion_date=d.get("completion_date"),
            is_overdue=d.get("is_overdue", False),
            is_escalated=d.get("is_escalated", False),
            escalation_level=d.get("escalation_level", 0),
            risk_level=d.get("risk_level", "LOW"),
            related_project_id=d.get("related_project_id"),
            related_scheme_id=d.get("related_scheme_id"),
            related_announcement_id=d.get("related_announcement_id"),
            related_meeting_id=d.get("related_meeting_id"),
            related_grievance_id=d.get("related_grievance_id"),
            created_by=d.get("created_by", "CM Secretariat Nodal Cell"),
            created_at=created_dt,
            updated_at=updated_dt,
        )


cm_directives_service = CMDirectivesService()
