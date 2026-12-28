"""Unit and integration tests for CM Intelligence Watchtower API (Phase 1 & Phase 2)."""

import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.mark.asyncio
async def test_root():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert "CM INTELLIGENCE WATCHTOWER" in data["platform"]
        assert data["health"] == "/api/v1/health"


@pytest.mark.asyncio
async def test_health_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/health")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        assert payload["data"]["status"] == "healthy"
        assert payload["data"]["service"] == "CM Intelligence Watchtower"


@pytest.mark.asyncio
async def test_system_info_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/system/info")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        assert payload["data"]["focus_state"] == "Bihar"
        assert payload["data"]["total_districts"] == 38
        assert payload["data"]["demo_mode"] is True


@pytest.mark.asyncio
async def test_dashboard_summary_endpoint_phase2():
    """Verify Phase 2 Executive CM Dashboard summary structure and 8 KPI cards."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/dashboard/summary")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]

        # State overview
        assert data["state_overview"]["state_name"] == "Bihar"
        assert data["state_overview"]["total_districts"] == 38

        # 8 Executive KPI cards
        assert len(data["kpi_cards"]) == 8
        kpi_titles = [k["title"] for k in data["kpi_cards"]]
        assert "Total CM Announcements" in kpi_titles
        assert "Announcements Completed" in kpi_titles
        assert "Announcements In Progress" in kpi_titles
        assert "Overdue Announcements" in kpi_titles
        assert "Government Departments" in kpi_titles
        assert "Total Districts (Bihar)" in kpi_titles
        assert "Active Public Grievances" in kpi_titles
        assert "Critical Alerts" in kpi_titles

        # Sub-summaries
        assert data["district_map_summary"]["total_districts"] == 38
        assert data["announcement_summary"]["total_announcements"] == 418
        assert data["development_progress"]["overall_development_score"] > 80.0
        assert data["grievance_overview"]["resolution_rate_pct"] > 80.0
        assert data["financial_overview"]["utilization_percentage"] > 75.0
        assert len(data["alerts_overview"]["alerts"]) >= 5
        assert len(data["activity_feed"]["activities"]) >= 5


@pytest.mark.asyncio
async def test_dashboard_announcements_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Default fetch
        res = await client.get("/api/v1/dashboard/announcements")
        assert res.status_code == 200
        payload = res.json()
        assert payload["success"] is True
        assert payload["data"]["total_announcements"] == 418
        assert len(payload["data"]["status_distribution"]) == 3
        assert len(payload["data"]["announcements"]) >= 10

        # Filter by status
        res_delayed = await client.get("/api/v1/dashboard/announcements?status=DELAYED")
        assert res_delayed.status_code == 200
        payload_delayed = res_delayed.json()
        for ann in payload_delayed["data"]["announcements"]:
            assert ann["status"] == "DELAYED"


@pytest.mark.asyncio
async def test_dashboard_departments_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/dashboard/departments")
        assert res.status_code == 200
        payload = res.json()
        assert payload["success"] is True
        assert payload["data"]["total_departments"] >= 12
        assert len(payload["data"]["departments"]) >= 12


@pytest.mark.asyncio
async def test_dashboard_grievances_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/dashboard/grievances")
        assert res.status_code == 200
        payload = res.json()
        assert payload["success"] is True
        assert payload["data"]["total_grievances"] > 100000
        assert payload["data"]["resolution_rate_pct"] == 88.4
        assert len(payload["data"]["status_breakdown"]) >= 3
        assert len(payload["data"]["recent_cases"]) >= 3


@pytest.mark.asyncio
async def test_dashboard_alerts_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/dashboard/alerts")
        assert res.status_code == 200
        payload = res.json()
        assert payload["success"] is True
        assert payload["data"]["total_alerts"] >= 5
        assert payload["data"]["critical_alerts_count"] >= 2


@pytest.mark.asyncio
async def test_dashboard_financial_overview_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/dashboard/financial-overview")
        assert res.status_code == 200
        payload = res.json()
        assert payload["success"] is True
        assert payload["data"]["total_budget_allocated_cr"] > 100000.0
        assert payload["data"]["utilization_percentage"] > 75.0
        assert len(payload["data"]["department_comparisons"]) >= 5
        assert len(payload["data"]["flagship_projects"]) >= 3


@pytest.mark.asyncio
async def test_dashboard_activity_feed_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/dashboard/activity-feed")
        assert res.status_code == 200
        payload = res.json()
        assert payload["success"] is True
        assert payload["data"]["total_activities"] >= 5


@pytest.mark.asyncio
async def test_dashboard_districts_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/dashboard/districts")
        assert res.status_code == 200
        payload = res.json()
        assert payload["success"] is True
        assert payload["data"]["total_districts"] == 38
        assert len(payload["data"]["districts"]) == 38
        # Verify coordinates and metrics on first district
        d1 = payload["data"]["districts"][0]
        assert "lat" in d1 and "lng" in d1
        assert "active_grievances" in d1
        assert "pending_announcements" in d1
        assert "development_progress_pct" in d1


@pytest.mark.asyncio
async def test_phase1_compatibility_endpoints():
    """Ensure Phase 1 endpoints still function perfectly without regression."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        m_res = await client.get("/api/v1/intelligence/modules")
        assert m_res.status_code == 200
        dist_res = await client.get("/api/v1/districts")
        assert dist_res.status_code == 200
        dept_res = await client.get("/api/v1/departments")
        assert dept_res.status_code == 200
