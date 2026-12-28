"""Unit and integration tests for Phase 4 CM Announcement Intelligence Module."""

import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.mark.asyncio
async def test_announcements_summary():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/announcements/summary")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]

        # Check all 8 executive KPI cards
        assert data["total_announcements"] >= 10
        assert data["completed_count"] >= 1
        assert data["in_progress_count"] >= 1
        assert "not_started_count" in data
        assert "overdue_count" in data
        assert "upcoming_deadlines_count" in data
        assert "at_risk_count" in data
        assert "verified_completion_rate" in data
        assert data["is_demo_data"] is True


@pytest.mark.asyncio
async def test_announcements_listing_and_pagination():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/announcements?page=1&page_size=5")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]

        assert data["page"] == 1
        assert data["page_size"] == 5
        assert len(data["announcements"]) == 5
        assert data["total"] >= 10
        assert data["total_pages"] >= 2

        # Verify announcement item fields
        item = data["announcements"][0]
        assert "announcement_id" in item
        assert "title" in item
        assert "category" in item
        assert "status" in item
        assert "priority" in item
        assert "progress_pct" in item
        assert "department" in item
        assert "district" in item
        assert item["is_demo"] is True


@pytest.mark.asyncio
async def test_announcements_filtering_and_search():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Filter by status
        resp_status = await client.get("/api/v1/announcements?status=IN_PROGRESS")
        assert resp_status.status_code == 200
        for item in resp_status.json()["data"]["announcements"]:
            assert item["status"] == "IN_PROGRESS"

        # Filter by priority
        resp_prio = await client.get("/api/v1/announcements?priority=CRITICAL")
        assert resp_prio.status_code == 200
        for item in resp_prio.json()["data"]["announcements"]:
            assert item["priority"] == "CRITICAL"

        # Search keyword
        resp_search = await client.get("/api/v1/announcements?search=Metro")
        assert resp_search.status_code == 200
        data = resp_search.json()["data"]
        assert data["filtered"] >= 1
        assert any("metro" in a["title"].lower() for a in data["announcements"])


@pytest.mark.asyncio
async def test_announcement_detail():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Known seed announcement ID
        response = await client.get("/api/v1/announcements/CM-ANN-2026-001")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]

        assert data["announcement"]["announcement_id"] == "CM-ANN-2026-001"
        assert len(data["timeline"]) > 0
        assert len(data["progress_history"]) > 0
        assert len(data["evidence"]) > 0
        assert data["is_demo_data"] is True

        # Non-existent ID returns 404
        resp_404 = await client.get("/api/v1/announcements/NON-EXISTENT-ID")
        assert resp_404.status_code == 404


@pytest.mark.asyncio
async def test_announcement_creation_workflow():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        new_payload = {
            "title": "Statewide Drone Survey for Agricultural Land Mapping",
            "original_statement": "The State Government shall conduct comprehensive drone mapping across all agricultural blocks.",
            "summary": "Drone survey to map farmland and verify irrigation connectivity.",
            "announced_date": "2026-02-15",
            "announcement_location": "Bikramganj, Rohtas",
            "source_type": "SPEECH",
            "source_name": "Chief Minister Address at Kisan Mahasabha",
            "source_url": "https://cm.bihar.gov.in/speeches/kisan-2026",
            "category": "AGRICULTURE",
            "priority": "HIGH",
            "department": "Agriculture Department",
            "department_code": "AGRI",
            "district": "Rohtas",
            "division": "Patna",
            "deadline": "2026-12-31",
            "estimated_budget_cr": 45.0,
            "responsible_officer": "Dr. R. K. Singh, IAS",
            "responsible_designation": "Director of Agriculture",
            "initial_progress": 0,
            "initial_status": "IDENTIFIED",
            "notes": "Fast-track technical RFP preparation",
        }

        response = await client.post("/api/v1/announcements", json=new_payload)
        assert response.status_code == 201
        payload = response.json()
        assert payload["success"] is True
        created = payload["data"]

        assert created["announcement_id"].startswith("CM-ANN-2026-")
        assert created["title"] == new_payload["title"]
        assert created["source_verification_status"] == "PENDING_VERIFICATION"
        assert created["progress_pct"] == 0
        assert created["status"] == "IDENTIFIED"


@pytest.mark.asyncio
async def test_announcement_progress_update_workflow():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        aid = "CM-ANN-2026-002"
        upd_payload = {
            "new_progress_pct": 85,
            "milestone_title": "Phase 2 Pipeline Pressure Testing Passed",
            "notes": "Testing completed for underground conduits in Sector 4.",
            "updated_by": "Executive Engineer WRD Patna",
            "evidence_attached": True,
        }

        response = await client.post(f"/api/v1/announcements/{aid}/progress-updates", json=upd_payload)
        assert response.status_code == 201
        payload = response.json()
        assert payload["success"] is True
        upd = payload["data"]
        assert upd["new_progress_pct"] == 85
        assert upd["milestone_title"] == upd_payload["milestone_title"]

        # Verify announcement progress was updated
        detail_resp = await client.get(f"/api/v1/announcements/{aid}")
        assert detail_resp.status_code == 200
        announcement = detail_resp.json()["data"]["announcement"]
        assert announcement["progress_pct"] == 85


@pytest.mark.asyncio
async def test_announcement_evidence_submission():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        aid = "CM-ANN-2026-003"
        ev_payload = {
            "evidence_type": "GEOTAGGED_PHOTO",
            "title": "Site Inspection of High School Solar Rooftops",
            "description": "Geo-tagged photo set showing 15kW solar arrays installed on roof.",
            "file_url": "https://evidence.bihar.gov.in/solar-darbhanga-inspection.pdf",
            "submitted_by": "District Education Officer Darbhanga",
        }

        response = await client.post(f"/api/v1/announcements/{aid}/evidence", json=ev_payload)
        assert response.status_code == 201
        payload = response.json()
        assert payload["success"] is True
        ev = payload["data"]
        assert ev["evidence_type"] == "GEOTAGGED_PHOTO"
        assert ev["verification_status"] == "PENDING_REVIEW"


@pytest.mark.asyncio
async def test_announcement_verification_workflow():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        aid = "CM-ANN-2026-005"
        # Perform source verification
        ver_payload = {
            "verification_type": "SOURCE",
            "status": "VERIFIED",
            "verification_notes": "Official gazette notification cross-referenced and authenticated.",
            "verified_by": "Cabinet Secretariat Audit Cell",
        }

        response = await client.post(f"/api/v1/announcements/{aid}/verification", json=ver_payload)
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        assert payload["data"]["status"] == "VERIFIED"

        # Verify announcement status updated
        detail_resp = await client.get(f"/api/v1/announcements/{aid}")
        assert detail_resp.json()["data"]["announcement"]["source_verification_status"] == "VERIFIED"


@pytest.mark.asyncio
async def test_announcement_assignment_update():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        aid = "CM-ANN-2026-004"
        assign_payload = {
            "department": "Energy Department",
            "department_code": "ENERGY",
            "supporting_departments": ["Panchayati Raj Department", "Revenue Department"],
            "responsible_officer": "Shri Santosh Kumar Mall, IAS",
            "responsible_designation": "Principal Secretary, Energy",
        }

        response = await client.post(f"/api/v1/announcements/{aid}/assignments", json=assign_payload)
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        assert payload["data"]["department_code"] == "ENERGY"
        assert payload["data"]["responsible_officer"] == "Shri Santosh Kumar Mall, IAS"


@pytest.mark.asyncio
async def test_departments_and_districts_summary():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Department summary
        resp_dept = await client.get("/api/v1/announcements/departments/summary")
        assert resp_dept.status_code == 200
        depts = resp_dept.json()["data"]
        assert len(depts) >= 5
        first_dept = depts[0]
        assert "department_name" in first_dept
        assert "total_commitments" in first_dept
        assert "avg_progress_pct" in first_dept

        # District summary
        resp_dist = await client.get("/api/v1/announcements/districts/summary")
        assert resp_dist.status_code == 200
        districts = resp_dist.json()["data"]
        assert len(districts) == 38  # All 38 districts of Bihar


@pytest.mark.asyncio
async def test_announcement_risks_and_alerts():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Risks
        resp_risks = await client.get("/api/v1/announcements/risks")
        assert resp_risks.status_code == 200
        risks = resp_risks.json()["data"]
        assert len(risks) > 0
        first_risk = risks[0]
        assert "risk_id" in first_risk
        assert "risk_level" in first_risk
        assert "triggering_rule" in first_risk
        assert "risk_reason" in first_risk

        # Alerts
        resp_alerts = await client.get("/api/v1/announcements/alerts")
        assert resp_alerts.status_code == 200
        alerts = resp_alerts.json()["data"]
        assert len(alerts) > 0


@pytest.mark.asyncio
async def test_announcements_csv_export():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/announcements/export/csv")
        assert response.status_code == 200
        assert "text/csv" in response.headers.get("content-type", "")
        content = response.text
        assert "Announcement ID" in content
        assert "Patna Metro" in content
        assert "DEMO DATA" in content
