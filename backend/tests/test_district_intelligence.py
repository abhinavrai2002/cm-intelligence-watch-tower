"""Unit and integration tests for Phase 5 District & Divisional Intelligence Module."""

import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.mark.asyncio
async def test_district_intelligence_summary():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/district-intelligence/summary")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]

        # Check all 8 executive KPI metrics
        assert data["total_divisions"] == 9
        assert data["total_districts"] == 38
        assert "districts_with_critical_alerts" in data
        assert "districts_with_overdue_commitments" in data
        assert "districts_requiring_attention" in data
        assert "districts_showing_improvement" in data
        assert data["total_active_projects"] > 0
        assert data["active_district_grievances"] > 0
        assert data["is_demo_data"] is True


@pytest.mark.asyncio
async def test_divisions_listing_and_detail():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Listing all 9 divisions
        response = await client.get("/api/v1/district-intelligence/divisions")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        divisions = payload["data"]
        assert len(divisions) == 9

        # Verify Patna division detail
        div_resp = await client.get("/api/v1/district-intelligence/divisions/DIV-PAT")
        assert div_resp.status_code == 200
        div = div_resp.json()["data"]
        assert div["division_code"] == "DIV-PAT"
        assert div["division_name"] == "Patna"
        assert div["district_count"] == 6
        assert "Patna" in div["districts"]
        assert div["active_projects"] > 0


@pytest.mark.asyncio
async def test_districts_listing_filtering_and_pagination():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Default paginated listing
        response = await client.get("/api/v1/district-intelligence/districts?page=1&page_size=10")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]

        assert data["total"] == 38
        assert data["page"] == 1
        assert len(data["districts"]) == 10
        assert data["total_pages"] == 4

        # Filter by division (Tirhut has 6 districts)
        resp_tir = await client.get("/api/v1/district-intelligence/districts?division=Tirhut")
        assert resp_tir.status_code == 200
        tir_data = resp_tir.json()["data"]
        assert tir_data["filtered"] == 6
        for d in tir_data["districts"]:
            assert d["division"] == "Tirhut"

        # Search by district name
        resp_search = await client.get("/api/v1/district-intelligence/districts?search=Nalanda")
        assert resp_search.status_code == 200
        search_data = resp_search.json()["data"]
        assert search_data["filtered"] == 1
        assert search_data["districts"][0]["name"] == "Nalanda"


@pytest.mark.asyncio
async def test_district_profile_and_sub_resources():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Comprehensive profile for Patna
        response = await client.get("/api/v1/district-intelligence/districts/BR-PAT")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        profile = payload["data"]

        assert profile["district"]["code"] == "BR-PAT"
        assert profile["district"]["name"] == "Patna"
        assert len(profile["indicators"]) > 0
        assert len(profile["projects"]) > 0
        # Integrated Phase 4 announcements
        assert len(profile["announcements"]) > 0
        assert len(profile["department_performance"]) > 0
        assert "total_grievances" in profile["grievance_overview"]
        assert "sanctioned_budget_cr" in profile["financial_overview"]
        assert len(profile["alerts"]) > 0
        assert len(profile["activity_feed"]) > 0

        # Sub-resource: Indicators
        resp_ind = await client.get("/api/v1/district-intelligence/districts/BR-PAT/indicators")
        assert resp_ind.status_code == 200
        indicators = resp_ind.json()["data"]
        assert len(indicators) >= 5

        # Sub-resource: Summary
        resp_sum = await client.get("/api/v1/district-intelligence/districts/BR-PAT/summary")
        assert resp_sum.status_code == 200
        assert resp_sum.json()["data"]["name"] == "Patna"


@pytest.mark.asyncio
async def test_district_comparison_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/district-intelligence/compare/districts?districts=BR-PAT&districts=BR-GAY&districts=BR-MUZ")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]

        assert len(data["districts"]) == 3
        codes = [d["code"] for d in data["districts"]]
        assert "BR-PAT" in codes
        assert "BR-GAY" in codes
        assert "BR-MUZ" in codes
        assert "BR-PAT" in data["indicators"]
        assert "project_summary" in data


@pytest.mark.asyncio
async def test_divisional_comparison_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/district-intelligence/compare/divisions")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]
        assert len(data["divisions"]) == 9


@pytest.mark.asyncio
async def test_district_projects_crud():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Listing
        resp_list = await client.get("/api/v1/district-intelligence/projects?page=1&page_size=5")
        assert resp_list.status_code == 200
        data = resp_list.json()["data"]
        assert len(data["projects"]) == 5

        # Detail for known project
        resp_detail = await client.get("/api/v1/district-intelligence/projects/PRJ-PAT-001")
        assert resp_detail.status_code == 200
        proj = resp_detail.json()["data"]
        assert proj["project_id"] == "PRJ-PAT-001"
        assert "Patna Metro" in proj["title"]

        # Create new project
        new_payload = {
            "title": "Buxar Thermal Power Transmission Link Feeder",
            "district_code": "BR-BUX",
            "department": "Energy Department",
            "department_code": "ENERGY",
            "project_category": "ENERGY",
            "description": "Constructing 220kV transmission line from Chausa.",
            "start_date": "2024-01-01",
            "target_completion_date": "2026-12-31",
            "sanctioned_budget_cr": 220.0,
            "progress_pct": 35.0,
            "status": "IN_PROGRESS",
            "risk_level": "LOW",
            "nodal_officer": "Executive Engineer BSPTCL Buxar",
        }
        resp_create = await client.post("/api/v1/district-intelligence/projects", json=new_payload)
        assert resp_create.status_code == 201
        created = resp_create.json()["data"]
        assert created["title"] == new_payload["title"]
        new_pid = created["project_id"]

        # Update project
        upd_payload = {
            "progress_pct": 42.0,
            "status": "IN_PROGRESS",
            "expenditure_cr": 88.0,
        }
        resp_upd = await client.patch(f"/api/v1/district-intelligence/projects/{new_pid}", json=upd_payload)
        assert resp_upd.status_code == 200
        updated = resp_upd.json()["data"]
        assert updated["progress_pct"] == 42.0


@pytest.mark.asyncio
async def test_district_alerts_and_insights():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Alerts
        resp_alerts = await client.get("/api/v1/district-intelligence/alerts")
        assert resp_alerts.status_code == 200
        alerts = resp_alerts.json()["data"]
        assert len(alerts) > 0
        first_alert = alerts[0]
        assert "alert_id" in first_alert
        assert "severity" in first_alert
        assert "recommended_action" in first_alert

        # Insights
        resp_insights = await client.get("/api/v1/district-intelligence/insights")
        assert resp_insights.status_code == 200
        insights = resp_insights.json()["data"]
        assert len(insights) > 0
        first_insight = insights[0]
        assert "triggered_rule" in first_insight


@pytest.mark.asyncio
async def test_district_geo_data():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/district-intelligence/geo-data")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        geo = payload["data"]
        assert geo["type"] == "FeatureCollection"
        assert geo["total_districts"] == 38
        assert len(geo["features"]) == 38
        first_feat = geo["features"][0]
        assert "geometry" in first_feat
        assert first_feat["geometry"]["type"] == "Point"


@pytest.mark.asyncio
async def test_district_csv_export():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/district-intelligence/export/csv")
        assert response.status_code == 200
        assert "text/csv" in response.headers.get("content-type", "")
        content = response.text
        assert "District Code" in content
        assert "Patna" in content
        assert "DEMO DATA" in content


@pytest.mark.asyncio
async def test_district_not_found():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/district-intelligence/districts/INVALID-CODE")
        assert response.status_code == 404
