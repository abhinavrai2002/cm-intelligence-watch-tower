"""Unit and integration tests for Phase 3 National Ranking Intelligence Module."""

import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.mark.asyncio
async def test_national_rankings_summary():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/national-rankings/summary")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]
        
        # Check KPI summary
        kpis = data["kpi_summary"]
        assert kpis["total_tracked_indices"] >= 10
        assert kpis["bihar_average_rank"] > 0
        assert kpis["indices_improving"] >= 1
        assert "upcoming_assessments_count" in kpis
        assert kpis["is_demo_data"] is True
        
        # Check highlight lists
        assert len(data["top_improving"]) > 0
        assert len(data["priority_attention"]) > 0
        assert len(data["upcoming_assessments"]) > 0
        assert len(data["recent_insights"]) > 0


@pytest.mark.asyncio
async def test_national_rankings_listing_and_pagination():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Default listing
        response = await client.get("/api/v1/national-rankings?page=1&page_size=5")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]
        assert data["page"] == 1
        assert data["page_size"] == 5
        assert len(data["indices"]) == 5
        assert data["total"] >= 10
        assert data["total_pages"] >= 2
        
        # Verify index item structure
        first = data["indices"][0]
        assert "index_id" in first
        assert "name" in first
        assert "bihar_rank" in first
        assert "bihar_score" in first
        assert "trend" in first
        assert first["is_demo"] is True


@pytest.mark.asyncio
async def test_national_rankings_filtering_and_search():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Search by keyword
        resp_search = await client.get("/api/v1/national-rankings?search=SDG")
        assert resp_search.status_code == 200
        data_search = resp_search.json()["data"]
        assert data_search["filtered"] >= 1
        assert any("SDG" in i["name"] for i in data_search["indices"])
        
        # Filter by trend
        resp_trend = await client.get("/api/v1/national-rankings?trend=IMPROVING")
        assert resp_trend.status_code == 200
        data_trend = resp_trend.json()["data"]
        for idx in data_trend["indices"]:
            assert idx["trend"] == "IMPROVING"

        # Filter by category
        resp_cat = await client.get("/api/v1/national-rankings?category=Health+%26+Nutrition")
        assert resp_cat.status_code == 200
        data_cat = resp_cat.json()["data"]
        for idx in data_cat["indices"]:
            assert idx["category"] == "Health & Nutrition"


@pytest.mark.asyncio
async def test_national_rankings_sorting():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Sort by rank asc
        resp_asc = await client.get("/api/v1/national-rankings?sort_by=rank&sort_order=asc")
        assert resp_asc.status_code == 200
        indices_asc = resp_asc.json()["data"]["indices"]
        ranks_asc = [i["bihar_rank"] for i in indices_asc]
        assert ranks_asc == sorted(ranks_asc)

        # Sort by score desc
        resp_desc = await client.get("/api/v1/national-rankings?sort_by=score&sort_order=desc")
        assert resp_desc.status_code == 200
        indices_desc = resp_desc.json()["data"]["indices"]
        scores_desc = [i["bihar_score"] for i in indices_desc]
        assert scores_desc == sorted(scores_desc, reverse=True)


@pytest.mark.asyncio
async def test_national_ranking_categories_and_publishers():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp_cats = await client.get("/api/v1/national-rankings/categories")
        assert resp_cats.status_code == 200
        cats = resp_cats.json()["data"]
        assert len(cats) >= 5
        assert "SDG Performance" in cats

        resp_pubs = await client.get("/api/v1/national-rankings/publishers")
        assert resp_pubs.status_code == 200
        pubs = resp_pubs.json()["data"]
        assert len(pubs) >= 3
        assert any("NITI Aayog" in p for p in pubs)

        resp_yrs = await client.get("/api/v1/national-rankings/years")
        assert resp_yrs.status_code == 200
        yrs = resp_yrs.json()["data"]
        assert len(yrs) >= 2


@pytest.mark.asyncio
async def test_national_ranking_detail_and_sub_resources():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        index_id = "NAT-SDG-01"
        
        # Detail view
        resp_detail = await client.get(f"/api/v1/national-rankings/{index_id}")
        assert resp_detail.status_code == 200
        detail = resp_detail.json()["data"]
        assert detail["index"]["index_id"] == index_id
        assert len(detail["history"]) >= 3
        assert len(detail["indicators"]) >= 4
        assert len(detail["peer_states"]) >= 5
        assert detail["is_demo_data"] is True

        # History endpoint
        resp_hist = await client.get(f"/api/v1/national-rankings/{index_id}/history")
        assert resp_hist.status_code == 200
        hist_list = resp_hist.json()["data"]
        assert len(hist_list) >= 3
        assert all("year" in h and "rank" in h for h in hist_list)

        # Indicators endpoint
        resp_ind = await client.get(f"/api/v1/national-rankings/{index_id}/indicators")
        assert resp_ind.status_code == 200
        ind_list = resp_ind.json()["data"]
        assert len(ind_list) >= 4
        assert all("indicator_code" in i and "bihar_score" in i for i in ind_list)

        # State comparison endpoint
        resp_st = await client.get(f"/api/v1/national-rankings/{index_id}/states")
        assert resp_st.status_code == 200
        st_data = resp_st.json()["data"]
        assert st_data["index_id"] == index_id
        assert len(st_data["states"]) >= 5
        assert any(s["is_bihar"] for s in st_data["states"])


@pytest.mark.asyncio
async def test_national_ranking_state_comparison_tool():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Compare selected states
        response = await client.get("/api/v1/national-rankings/compare?index_id=NAT-SDG-01&states=BR&states=UP&states=JH")
        assert response.status_code == 200
        payload = response.json()["data"]
        codes = [s["state_code"] for s in payload["states"]]
        assert "BR" in codes
        assert "UP" in codes
        assert "JH" in codes


@pytest.mark.asyncio
async def test_national_ranking_opportunities_and_insights():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Opportunities
        resp_opps = await client.get("/api/v1/national-rankings/opportunities")
        assert resp_opps.status_code == 200
        opps = resp_opps.json()["data"]
        assert len(opps) >= 3
        for opp in opps:
            assert opp["is_rule_based"] is True
            assert "primary_department" in opp
            assert "potential_impact" in opp

        # Insights
        resp_ins = await client.get("/api/v1/national-rankings/insights")
        assert resp_ins.status_code == 200
        insights = resp_ins.json()["data"]
        assert len(insights) >= 3
        for ins in insights:
            assert ins["is_rules_based"] is True
            assert "severity" in ins


@pytest.mark.asyncio
async def test_national_ranking_calendar_and_departments():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Calendar
        resp_cal = await client.get("/api/v1/national-rankings/calendar")
        assert resp_cal.status_code == 200
        cal_items = resp_cal.json()["data"]
        assert len(cal_items) >= 3
        assert all("expected_period" in c for c in cal_items)

        # Department mapping
        resp_dept = await client.get("/api/v1/national-rankings/departments")
        assert resp_dept.status_code == 200
        depts = resp_dept.json()["data"]
        assert len(depts) >= 4
        assert all("department_code" in d and "lead_indices" in d for d in depts)

        # Sources
        resp_src = await client.get("/api/v1/national-rankings/sources")
        assert resp_src.status_code == 200
        srcs = resp_src.json()["data"]
        assert len(srcs) >= 3


@pytest.mark.asyncio
async def test_national_ranking_csv_export():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/national-rankings/export/csv")
        assert response.status_code == 200
        assert "text/csv" in response.headers.get("content-type", "")
        content = response.text
        assert "Index ID,Index Name,Category" in content
        assert "NAT-SDG-01" in content
        assert "DEMO DATA" in content


@pytest.mark.asyncio
async def test_national_ranking_not_found():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/national-rankings/NON-EXISTENT-INDEX")
        assert response.status_code == 404
        payload = response.json()
        assert payload["success"] is False


@pytest.mark.asyncio
async def test_national_ranking_live_telemetry_and_sync():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Get live telemetry
        resp = await client.get("/api/v1/national-rankings/live-telemetry")
        assert resp.status_code == 200
        telemetry = resp.json()["data"]
        assert telemetry["is_automated"] is True
        assert telemetry["total_tracked_indices"] >= 10
        assert len(telemetry["live_shift_alerts"]) > 0
        assert "NITI Aayog NDAP" in telemetry["connected_portals"]
        assert telemetry["average_state_rank"] > 0

        # Trigger on-demand sync
        resp_sync = await client.post("/api/v1/national-rankings/sync")
        assert resp_sync.status_code == 200
        sync_data = resp_sync.json()["data"]
        assert "sync_result" in sync_data
        assert sync_data["sync_result"]["success"] is True
        assert sync_data["telemetry"]["total_live_updates_count"] >= 1
