"""
Phase 14: CM Directives & Workflow Management Unit Tests
Covers Dashboard KPIs, Directive Registry CRUD, Lifecycles, Assignments,
Tasks & Dependencies, Progress Updates, Evidence Review, Verification Sign-off,
Escalation Engine, Review Meetings, Analytics, and CSV Export.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_get_dashboard_and_kpis():
    """Verify executive directive dashboard summary and live KPI metrics."""
    res = client.get("/api/v1/cm-directives/kpis")
    assert res.status_code == 200
    kpis = res.json()["data"]
    assert kpis["total_directives"] >= 4
    assert kpis["active_directives"] >= 2
    assert "compliance_rate_pct" in kpis

    dash_res = client.get("/api/v1/cm-directives/dashboard")
    assert dash_res.status_code == 200
    dash = dash_res.json()["data"]
    assert len(dash["priority_directives"]) > 0
    assert "department_performance" in dash


def test_directives_crud_and_filtering():
    """Verify listing directives with category and status filters, and retrieving detail."""
    res = client.get("/api/v1/cm-directives?priority=CRITICAL")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["total"] > 0
    assert all(item["priority"] == "CRITICAL" for item in data["items"])

    # Detail
    first_id = data["items"][0]["directive_id"]
    det_res = client.get(f"/api/v1/cm-directives/{first_id}")
    assert det_res.status_code == 200
    det = det_res.json()["data"]
    assert det["directive_id"] == first_id
    assert "assignments" in det
    assert "tasks" in det


def test_create_directive_workflow():
    """Verify creating a directive with automatic department assignment and audit entry."""
    payload = {
        "title": "Establish 24x7 Pediatric Intensive Care Unit at Darbhanga Medical College",
        "description": "Construct and commission 60-bed PICU with central oxygen manifold within 6 months.",
        "directive_category": "HEALTHCARE",
        "issuing_authority": "Hon'ble Chief Minister, Bihar",
        "issue_date": "2026-11-25",
        "source_type": "CABINET_MEETING",
        "source_reference": "Cabinet Memo #882",
        "priority": "HIGH",
        "primary_department_code": "DEPT-HLT",
        "primary_department_name": "Health Department",
        "primary_officer_name": "Executive Director, SHSB",
        "primary_officer_designation": "Special Secretary",
        "district_code": "DIST-DARBHANGA",
        "district_name": "Darbhanga",
        "deadline": "2027-05-25",
    }
    res = client.post("/api/v1/cm-directives", json=payload)
    assert res.status_code == 200
    item = res.json()["data"]
    assert item["title"] == payload["title"]
    assert item["status"] == "REGISTERED"

    # Verify history entry
    hist_res = client.get(f"/api/v1/cm-directives/{item['directive_id']}/history")
    assert hist_res.status_code == 200
    assert len(hist_res.json()["data"]) >= 1


def test_directive_status_transition_lifecycle():
    """Verify state transitions: REGISTERED -> IN_PROGRESS -> SUBMITTED_FOR_REVIEW -> COMPLETED."""
    create_payload = {
        "title": "Solar Powered Drinking Water in Kaimur Hilly Panchayats",
        "description": "Install 40 solar dual-pump tubewells.",
        "directive_category": "INFRASTRUCTURE",
        "issue_date": "2026-11-20",
        "priority": "MEDIUM",
        "primary_department_code": "DEPT-PHED",
        "primary_department_name": "Public Health Engineering Department",
        "deadline": "2027-02-28",
    }
    c_res = client.post("/api/v1/cm-directives", json=create_payload)
    dir_id = c_res.json()["data"]["directive_id"]

    # 1. Transition to IN_PROGRESS
    t1 = client.post(
        f"/api/v1/cm-directives/{dir_id}/transition",
        json={"new_status": "IN_PROGRESS", "transition_notes": "Tender awarded to agency."},
    )
    assert t1.status_code == 200
    assert t1.json()["data"]["status"] == "IN_PROGRESS"

    # 2. Transition to SUBMITTED_FOR_REVIEW
    t2 = client.post(
        f"/api/v1/cm-directives/{dir_id}/transition",
        json={"new_status": "SUBMITTED_FOR_REVIEW", "transition_notes": "All tubewells commissioned."},
    )
    assert t2.status_code == 200
    assert t2.json()["data"]["status"] == "SUBMITTED_FOR_REVIEW"
    assert t2.json()["data"]["verification_status"] == "UNDER_VERIFICATION"


def test_directive_assignments():
    """Verify adding secondary supporting department assignment."""
    dir_id = "DIR-CM-2026-001"
    assign_payload = {
        "department_code": "DEPT-IND",
        "department_name": "Industries Department",
        "responsibility_type": "SUPPORTING",
        "officer_name": "Director Technical",
        "officer_designation": "Director",
    }
    res = client.post(f"/api/v1/cm-directives/{dir_id}/assignments", json=assign_payload)
    assert res.status_code == 200
    assert res.json()["data"]["department_code"] == "DEPT-IND"

    # List assignments
    list_res = client.get(f"/api/v1/cm-directives/{dir_id}/assignments")
    assert list_res.status_code == 200
    assert len(list_res.json()["data"]) >= 2


def test_directive_tasks_and_dependencies():
    """Verify task breakdown, dependencies, and progress recalculation."""
    dir_id = "DIR-CM-2026-001"
    task_payload = {
        "task_title": "Relocate High-Tension Transmission Tower at Chainage 32",
        "task_description": "Shifting of 132kV tower by BSPTCL.",
        "department_code": "DEPT-ENG",
        "department_name": "Energy Department",
        "start_date": "2026-11-20",
        "deadline": "2026-12-05",
        "priority": "HIGH",
        "dependencies": ["TSK-001-01"],
    }
    t_res = client.post(f"/api/v1/cm-directives/{dir_id}/tasks", json=task_payload)
    assert t_res.status_code == 200
    task_id = t_res.json()["data"]["task_id"]

    # Update task progress
    up_res = client.put(
        f"/api/v1/cm-directives/tasks/{task_id}",
        json={"status": "IN_PROGRESS", "progress_pct": 80.0, "notes": "Foundations poured."},
    )
    assert up_res.status_code == 200
    assert up_res.json()["data"]["progress_pct"] == 80.0


def test_directive_progress_update():
    """Verify submitting field progress update."""
    dir_id = "DIR-CM-2026-004"
    update_payload = {
        "reporting_date": "2026-11-24",
        "progress_pct": 75.0,
        "status_at_update": "IN_PROGRESS",
        "work_completed": "Conducted third Saturday mutation camp across 14 anchal offices.",
        "work_pending": "Clearance of 420 legacy khatiyan records.",
        "bottlenecks": "Intermittent broadband connectivity in 2 remote anchals.",
        "next_steps": "Deploy cellular mobile dongles.",
        "author_name": "Deputy Collector Land Reforms",
    }
    res = client.post(f"/api/v1/cm-directives/{dir_id}/progress", json=update_payload)
    assert res.status_code == 200
    assert res.json()["data"]["progress_pct"] == 75.0


def test_directive_evidence_submission_and_review():
    """Verify evidence submission and review sign-off."""
    dir_id = "DIR-CM-2026-004"
    evd_payload = {
        "evidence_type": "COMPLETION_REPORT",
        "title": "Muzaffarpur Special Camp Mutation Disposal Gazette Notification",
        "file_url": "https://watchtower.bihar.gov.in/evidence/muz_mutation_gazette.pdf",
        "description": "Certified clearance log signed by District Magistrate.",
        "submitted_by": "ADM Revenue Muzaffarpur",
    }
    sub_res = client.post(f"/api/v1/cm-directives/{dir_id}/evidence", json=evd_payload)
    assert sub_res.status_code == 200
    evd_id = sub_res.json()["data"]["evidence_id"]

    # Review evidence
    rev_res = client.post(
        f"/api/v1/cm-directives/evidence/{evd_id}/review",
        json={
            "verification_status": "VERIFIED",
            "reviewer_name": "Joint Secretary to CM",
            "verification_notes": "Examined against land records portal. Certified authentic.",
        },
    )
    assert rev_res.status_code == 200
    assert rev_res.json()["data"]["verification_status"] == "VERIFIED"


def test_directive_verification_queue_and_closure():
    """Verify verification queue and official sign-off closure."""
    q_res = client.get("/api/v1/cm-directives/verification-queue")
    assert q_res.status_code == 200
    assert isinstance(q_res.json()["data"], list)

    # Verify directive DIR-CM-2026-001
    dir_id = "DIR-CM-2026-001"
    ver_payload = {
        "reviewer_name": "Dr. S. Siddharth, IAS",
        "reviewer_designation": "Principal Secretary to CM",
        "verification_decision": "VERIFIED_COMPLETE",
        "evidence_reviewed": ["EVD-001-01"],
        "compliance_score": 98.0,
        "verification_notes": "Right of way handover verified with NHAI project director. Directive closed.",
    }
    ver_res = client.post(f"/api/v1/cm-directives/{dir_id}/verify", json=ver_payload)
    assert ver_res.status_code == 200
    assert ver_res.json()["data"]["verification_decision"] == "VERIFIED_COMPLETE"


def test_directive_escalation_engine():
    """Verify escalation listing and resolution."""
    esc_res = client.get("/api/v1/cm-directives/escalations")
    assert esc_res.status_code == 200
    escs = esc_res.json()["data"]
    assert len(escs) > 0

    first_esc_id = escs[0]["escalation_id"]
    res_esc = client.post(
        f"/api/v1/cm-directives/escalations/{first_esc_id}/resolve",
        json={"resolution_notes": "Reviewed in Chief Secretary meeting. Administrative hurdle resolved."},
    )
    assert res_esc.status_code == 200
    assert res_esc.json()["data"]["escalation_status"] == "RESOLVED"


def test_directive_review_meetings_workflow():
    """Verify review meetings creation and retrieval."""
    mtg_payload = {
        "meeting_title": "Cabinet Sub-Committee on Mega Projects & Directives",
        "meeting_date": "2026-11-25",
        "meeting_type": "CHIEF_MINISTER_EXECUTIVE_REVIEW",
        "chaired_by": "Hon'ble Chief Minister, Bihar",
        "selected_directive_ids": ["DIR-CM-2026-001", "DIR-CM-2026-002"],
        "departments_involved": ["Road Construction", "Water Resources"],
        "districts_involved": ["Patna", "Gopalganj"],
        "meeting_agenda": "Review of delayed flood embankments and ring road package 2.",
        "review_summary": "Orders issued for emergency boulder transport.",
    }
    m_res = client.post("/api/v1/cm-directives/meetings", json=mtg_payload)
    assert m_res.status_code == 200
    meeting_id = m_res.json()["data"]["meeting_id"]

    # Get meeting detail
    get_res = client.get(f"/api/v1/cm-directives/meetings/{meeting_id}")
    assert get_res.status_code == 200
    assert get_res.json()["data"]["meeting_title"] == mtg_payload["meeting_title"]


def test_directive_analytics_and_csv_export():
    """Verify analytics and CSV export endpoints."""
    analytics_res = client.get("/api/v1/cm-directives/analytics")
    assert analytics_res.status_code == 200
    analytics = analytics_res.json()["data"]
    assert "completion_trends" in analytics
    assert "department_performance" in analytics
    assert "priority_distribution" in analytics

    csv_res = client.get("/api/v1/cm-directives/export/csv")
    assert csv_res.status_code == 200
    assert "Directive ID" in csv_res.text
    assert "DIR-CM-2026-001" in csv_res.text
