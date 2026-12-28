import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.mark.asyncio
async def test_grievance_overview_kpis():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/grievance-intelligence/overview")
        assert res.status_code == 200
        payload = res.json()
        assert payload["success"] is True
        data = payload["data"]
        assert data["total_grievances_received"] > 10000
        assert data["resolution_rate_pct"] > 80.0
        assert data["sla_compliance_rate_pct"] > 80.0
        assert data["awaiting_verification_count"] >= 0


@pytest.mark.asyncio
async def test_grievances_listing_filtering_and_pagination():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Default listing
        res = await client.get("/api/v1/grievance-intelligence/register?page=1&page_size=5")
        assert res.status_code == 200
        data = res.json()["data"]
        assert data["page"] == 1
        assert data["page_size"] == 5
        assert len(data["grievances"]) <= 5
        assert data["total"] >= 10

        # Filter by priority
        res_pri = await client.get("/api/v1/grievance-intelligence/register?priority=CRITICAL")
        assert res_pri.status_code == 200
        for g in res_pri.json()["data"]["grievances"]:
            assert g["priority"] == "CRITICAL"

        # Filter by district
        res_dist = await client.get("/api/v1/grievance-intelligence/register?district=BR-PAT")
        assert res_dist.status_code == 200
        for g in res_dist.json()["data"]["grievances"]:
            assert g["district_code"] == "BR-PAT"

        # Search query
        res_search = await client.get("/api/v1/grievance-intelligence/register?search=culvert")
        assert res_search.status_code == 200
        assert res_search.json()["data"]["filtered"] >= 1


@pytest.mark.asyncio
async def test_grievance_registration_workflow():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        new_grv = {
            "subject": "Contaminated drinking water pipeline in Block B",
            "description": "Residents in Block B receive murky foul smelling water from Har Ghar Nal Ka Jal supply.",
            "category_code": "CAT-WATER",
            "category_name": "Drinking Water & Sanitation",
            "subcategory": "Pipeline Leakage / Mud Contamination",
            "district_code": "BR-PUR",
            "district_name": "Purnia",
            "location_address": "Ward 6, Near Old Tank, Purnia East",
            "department_code": "DEPT-PHED",
            "department_name": "Public Health Engineering Department",
            "responsible_office": "Executive Engineer PHED Purnia",
            "priority": "HIGH",
            "source_channel": "LOK_SHIKAYAT",
            "citizen_name": "Ramesh Kumar Sharma",
            "citizen_mobile": "9876543210",
            "sla_deadline_days": 15,
        }
        res = await client.post("/api/v1/grievance-intelligence/register", json=new_grv)
        assert res.status_code == 201
        created = res.json()["data"]
        assert created["grievance_id"].startswith("GRV-2024-PUR")
        assert created["status"] == "REGISTERED"
        assert created["citizen_name_masked"] == "R*** S***"
        assert created["citizen_mobile_masked"] == "98****3210"


@pytest.mark.asyncio
async def test_grievance_detail_and_timeline():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/grievance-intelligence/grievances/GRV-2024-PAT-001")
        assert res.status_code == 200
        detail = res.json()["data"]
        assert detail["grievance"]["grievance_id"] == "GRV-2024-PAT-001"
        assert len(detail["timeline"]) >= 1
        assert len(detail["escalations"]) >= 1


@pytest.mark.asyncio
async def test_grievance_assignment_workflow():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        payload = {
            "assigned_officer": "Assistant Engineer, RWD Sub-Division 2",
            "responsible_office": "Executive Engineer RWD Barh",
            "remarks": "Assigned for immediate site inspection.",
        }
        res = await client.post("/api/v1/grievance-intelligence/grievances/GRV-2024-PAT-001/assign", json=payload)
        assert res.status_code == 200
        assigned = res.json()["data"]
        assert assigned["assigned_officer"] == "Assistant Engineer, RWD Sub-Division 2"
        assert assigned["status"] == "ASSIGNED"


@pytest.mark.asyncio
async def test_grievance_status_transition():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        payload = {
            "status": "IN_PROGRESS",
            "remarks": "Materials mobilized to site.",
        }
        res = await client.post("/api/v1/grievance-intelligence/grievances/GRV-2024-PAT-002/status", json=payload)
        assert res.status_code == 200
        assert res.json()["data"]["status"] == "IN_PROGRESS"


@pytest.mark.asyncio
async def test_grievance_resolution_and_verification():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Resolve
        resolve_payload = {
            "resolution_summary": "100kVA transformer replaced and commissioned.",
            "action_taken": "Installed new transformer and restored power supply.",
            "evidence_url": "transformer_inspection_ok.pdf",
        }
        res_res = await client.post(
            "/api/v1/grievance-intelligence/grievances/GRV-2024-PAT-002/resolve",
            json=resolve_payload,
        )
        assert res_res.status_code == 200
        assert res_res.json()["data"]["status"] == "PENDING_VERIFICATION"

        # 2. Verify
        verify_payload = {
            "verification_status": "VERIFIED_SATISFACTORY",
            "verification_remarks": "Complainant telephonically verified full power supply restoration.",
            "verified_by": "Quality Audit Cell",
        }
        res_ver = await client.post(
            "/api/v1/grievance-intelligence/grievances/GRV-2024-PAT-002/verify",
            json=verify_payload,
        )
        assert res_ver.status_code == 200
        assert res_ver.json()["data"]["status"] == "VERIFIED"
        assert res_ver.json()["data"]["verification_status"] == "VERIFIED_SATISFACTORY"


@pytest.mark.asyncio
async def test_grievance_reopen_workflow():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        payload = {
            "reason": "Water supply stopped again after 2 days of temporary repair.",
            "citizen_remarks": "Pipe leaking again.",
        }
        res = await client.post(
            "/api/v1/grievance-intelligence/grievances/GRV-2024-PUR-003/reopen",
            json=payload,
        )
        assert res.status_code == 200
        assert res.json()["data"]["status"] == "REOPENED"


@pytest.mark.asyncio
async def test_grievance_escalation_workflow():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        payload = {
            "escalation_level": 4,
            "trigger_reason": "SLA_BREACHED",
            "escalated_to_role": "Chief Secretary Bihar",
            "remarks": "Escalated to highest executive tier due to chronic inaction.",
        }
        res = await client.post(
            "/api/v1/grievance-intelligence/grievances/GRV-2024-BHA-005/escalate",
            json=payload,
        )
        assert res.status_code == 200
        esc = res.json()["data"]
        assert esc["escalation_level"] == 4
        assert esc["escalated_to_role"] == "Chief Secretary Bihar"

        # Check list of active escalations
        res_list = await client.get("/api/v1/grievance-intelligence/escalations")
        assert res_list.status_code == 200
        assert len(res_list.json()["data"]) >= 4


@pytest.mark.asyncio
async def test_citizen_feedback_submission():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        payload = {
            "rating": 5,
            "comment": "Completely satisfied with prompt resolution.",
        }
        res = await client.post(
            "/api/v1/grievance-intelligence/grievances/GRV-2024-PAT-002/feedback",
            json=payload,
        )
        assert res.status_code == 200
        assert res.json()["data"]["citizen_satisfaction_rating"] == 5


@pytest.mark.asyncio
async def test_categories_and_sla_monitoring():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Categories
        res_cats = await client.get("/api/v1/grievance-intelligence/categories")
        assert res_cats.status_code == 200
        assert len(res_cats.json()["data"]) >= 8

        # SLA monitoring
        res_sla = await client.get("/api/v1/grievance-intelligence/sla/monitoring")
        assert res_sla.status_code == 200
        sla_data = res_sla.json()["data"]
        assert sla_data["overall_compliance_pct"] > 80.0
        assert len(sla_data["by_priority"]) >= 3
        assert len(sla_data["by_category"]) >= 4


@pytest.mark.asyncio
async def test_district_and_department_analytics():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # All 38 districts
        res_dist = await client.get("/api/v1/grievance-intelligence/analytics/districts")
        assert res_dist.status_code == 200
        assert len(res_dist.json()["data"]) == 38

        # Departments
        res_dept = await client.get("/api/v1/grievance-intelligence/analytics/departments")
        assert res_dept.status_code == 200
        assert len(res_dept.json()["data"]) >= 10


@pytest.mark.asyncio
async def test_hotspots_and_recurring_issues():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Hotspots
        res_hot = await client.get("/api/v1/grievance-intelligence/hotspots")
        assert res_hot.status_code == 200
        hotspots = res_hot.json()["data"]
        assert len(hotspots["surging_districts"]) >= 1
        assert len(hotspots["recurring_clusters"]) >= 1

        # Recurring issues
        res_rec = await client.get("/api/v1/grievance-intelligence/recurring-issues")
        assert res_rec.status_code == 200
        assert len(res_rec.json()["data"]) >= 3

        # Alerts
        res_alt = await client.get("/api/v1/grievance-intelligence/alerts")
        assert res_alt.status_code == 200
        assert len(res_alt.json()["data"]) >= 2


@pytest.mark.asyncio
async def test_grievance_reports_and_csv_export():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Reports
        res_rep = await client.get("/api/v1/grievance-intelligence/reports")
        assert res_rep.status_code == 200
        assert "title" in res_rep.json()["data"]

        # CSV export
        res_csv = await client.get("/api/v1/grievance-intelligence/export/csv")
        assert res_csv.status_code == 200
        assert "text/csv" in res_csv.headers["content-type"]
        assert "Grievance ID,Subject,Category" in res_csv.text


@pytest.mark.asyncio
async def test_grievance_not_found():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/grievance-intelligence/grievances/NON-EXISTENT-ID")
        assert res.status_code == 404
