"""Unit and integration tests for Economic & Investment Intelligence Module (Phase 7).
Verifies overview KPIs, investment proposals, milestones CRUD, sector analytics,
district integration, infrastructure, employment, bottlenecks, and CSV export.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_economic_overview_kpis():
    """Verify high-level executive economic and investment indicators."""
    res = client.get("/api/v1/economic-intelligence/overview")
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    data = body["data"]

    assert data["total_investment_proposals"] >= 10
    assert data["total_proposed_investment_cr"] > 0
    assert data["approved_investment_cr"] > 0
    assert data["realized_investment_cr"] > 0
    assert data["realization_rate_pct"] > 0
    assert data["estimated_employment"] > 0
    assert data["actual_employment_generated"] > 0
    assert data["districts_receiving_investments"] >= 5
    assert data["sectors_receiving_investments"] >= 4
    assert data["is_demo_data"] is True


def test_investments_listing_filtering_and_pagination():
    """Verify search, sector filtering, stage filtering, and pagination on investments."""
    # 1. Default listing
    res = client.get("/api/v1/economic-intelligence/investments?page=1&page_size=5")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["page"] == 1
    assert data["page_size"] == 5
    assert len(data["investments"]) == 5
    assert data["total"] >= 10

    # 2. Filter by sector
    res_sec = client.get("/api/v1/economic-intelligence/investments?sector=IT%20%26%20ITES")
    assert res_sec.status_code == 200
    invs = res_sec.json()["data"]["investments"]
    assert len(invs) >= 1
    for i in invs:
        assert i["sector"] == "IT & ITES"

    # 3. Search query
    res_search = client.get("/api/v1/economic-intelligence/investments?search=Ethanol")
    assert res_search.status_code == 200
    invs_search = res_search.json()["data"]["investments"]
    assert len(invs_search) >= 1
    assert any("Ethanol" in i["project_name"] for i in invs_search)


def test_investment_creation_and_update_workflow():
    """Verify end-to-end creation, status update, and progress tracking."""
    # 1. Create new investment
    payload = {
        "project_name": "Katihar Jute Agro-Processing Mill",
        "investor_name": "Katihar Fibres Pvt Ltd",
        "investor_category": "MSME",
        "sector": "Agro-Processing & Ethanol",
        "district_code": "BR-KAT",
        "district_name": "Katihar",
        "division": "Purnia",
        "project_location": "BIADA Industrial Estate, Katihar",
        "investment_proposed_cr": 45.0,
        "investment_approved_cr": 45.0,
        "expected_employment": 300,
        "pipeline_stage": "APPROVED",
        "notes": "Testing investment creation API",
    }
    create_res = client.post("/api/v1/economic-intelligence/investments", json=payload)
    assert create_res.status_code == 200
    new_inv = create_res.json()["data"]
    inv_id = new_inv["investment_id"]
    assert new_inv["project_name"] == "Katihar Jute Agro-Processing Mill"
    assert new_inv["pipeline_stage"] == "APPROVED"

    # 2. Update progress and stage
    update_payload = {
        "pipeline_stage": "IMPLEMENTATION",
        "project_status": "ON_TRACK",
        "progress_pct": 35.0,
        "investment_realized_cr": 15.0,
        "actual_employment": 85,
    }
    upd_res = client.put(f"/api/v1/economic-intelligence/investments/{inv_id}", json=update_payload)
    assert upd_res.status_code == 200
    upd_inv = upd_res.json()["data"]
    assert upd_inv["pipeline_stage"] == "IMPLEMENTATION"
    assert upd_inv["progress_pct"] == 35.0
    assert upd_inv["investment_realized_cr"] == 15.0
    assert upd_inv["actual_employment"] == 85


def test_investment_detail_and_timeline():
    """Verify deep-dive profile of single investment."""
    res = client.get("/api/v1/economic-intelligence/investments/INV-2024-001")
    assert res.status_code == 200
    data = res.json()["data"]

    inv = data["investment"]
    assert inv["investment_id"] == "INV-2024-001"
    assert "Ethanol" in inv["project_name"]
    assert isinstance(data["milestones"], list)
    assert len(data["milestones"]) >= 2
    assert isinstance(data["timeline"], list)
    assert len(data["timeline"]) >= 2
    assert data["is_demo_data"] is True


def test_investment_milestones_crud():
    """Verify adding and retrieving project execution milestones."""
    inv_id = "INV-2024-002"
    ms_payload = {
        "milestone_name": "Phase 2 Cloud Server Rack Commissioning",
        "description": "Installation of 40 edge compute racks in Patna datacenter",
        "planned_completion_date": "2026-05-15",
        "progress_pct": 10.0,
        "status": "IN_PROGRESS",
        "responsible_agency": "MicroMax Systems",
    }
    create_ms = client.post(f"/api/v1/economic-intelligence/investments/{inv_id}/milestones", json=ms_payload)
    assert create_ms.status_code == 200
    ms_data = create_ms.json()["data"]
    assert ms_data["milestone_name"] == "Phase 2 Cloud Server Rack Commissioning"

    # Fetch milestones
    list_ms = client.get(f"/api/v1/economic-intelligence/investments/{inv_id}/milestones")
    assert list_ms.status_code == 200
    all_ms = list_ms.json()["data"]
    assert len(all_ms) >= 1


def test_sectors_aggregation():
    """Verify industry sector breakdown and metrics."""
    res = client.get("/api/v1/economic-intelligence/sectors")
    assert res.status_code == 200
    sectors = res.json()["data"]
    assert len(sectors) >= 5
    sample_sec = sectors[0]
    assert "sector_name" in sample_sec
    assert sample_sec["proposed_cr"] > 0
    assert sample_sec["employment_potential"] >= 0


def test_districts_investment_telemetry():
    """Verify district-level investment integration covering 38 districts."""
    res = client.get("/api/v1/economic-intelligence/districts")
    assert res.status_code == 200
    districts = res.json()["data"]
    assert len(districts) == 38
    patna = next((d for d in districts if d["district_code"] == "BR-PAT"), None)
    assert patna is not None
    assert patna["total_proposals"] > 0
    assert patna["proposed_cr"] > 0


def test_infrastructure_listing():
    """Verify industrial parks and BIADA growth centers endpoint."""
    res = client.get("/api/v1/economic-intelligence/infrastructure")
    assert res.status_code == 200
    infras = res.json()["data"]
    assert len(infras) >= 5
    sample_infra = infras[0]
    assert "name" in sample_infra
    assert sample_infra["total_land_acres"] > 0
    assert sample_infra["managing_authority"] in ("BIADA", "BIADA & CONCOR", "NICDC & BIADA")


def test_employment_intelligence():
    """Verify committed vs realized employment analytics."""
    res = client.get("/api/v1/economic-intelligence/employment")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["total_committed_employment"] > 0
    assert data["total_realized_employment"] > 0
    assert data["realization_rate_pct"] > 0
    assert len(data["sector_employment"]) >= 4
    assert len(data["district_employment"]) >= 5


def test_bottlenecks_crud_and_status():
    """Verify bottleneck logging and resolution workflow."""
    # 1. Log a bottleneck
    bnk_payload = {
        "investment_id": "INV-2024-002",
        "project_name": "Patna IT Centre",
        "district_code": "BR-PAT",
        "department_code": "DEPT-IND",
        "category": "POWER_CONNECTIVITY",
        "description": "33kV dedicated dual-source underground power feeder delayed",
        "severity": "HIGH",
        "expected_resolution_date": "2026-04-30",
        "triggering_rule": "SUBSTATION_ENERGIZATION_PENDING_OVER_30_DAYS",
    }
    create_bnk = client.post("/api/v1/economic-intelligence/bottlenecks", json=bnk_payload)
    assert create_bnk.status_code == 200
    bnk_data = create_bnk.json()["data"]
    bnk_id = bnk_data["bottleneck_id"]
    assert bnk_data["status"] == "OPEN"

    # 2. Resolve bottleneck
    upd_payload = {
        "status": "RESOLVED",
        "resolved_date": "2026-03-15",
        "resolution_notes": "Dual feeder energized by SBPDCL",
    }
    upd_bnk = client.put(f"/api/v1/economic-intelligence/bottlenecks/{bnk_id}", json=upd_payload)
    assert upd_bnk.status_code == 200
    assert upd_bnk.json()["data"]["status"] == "RESOLVED"


def test_investment_opportunities():
    """Verify rule-based industrial growth opportunities."""
    res = client.get("/api/v1/economic-intelligence/opportunities")
    assert res.status_code == 200
    opps = res.json()["data"]
    assert len(opps) >= 3
    for o in opps:
        assert "opportunity_id" in o
        assert "sector" in o
        assert o["is_demo"] is True


def test_economic_reports_and_csv_export():
    """Verify report summary generation and CSV export."""
    # Report summary
    res_rep = client.get("/api/v1/economic-intelligence/reports?report_type=SECTORS")
    assert res_rep.status_code == 200
    rep = res_rep.json()["data"]
    assert rep["report_type"] == "SECTORS"
    assert rep["total_records"] >= 10

    # CSV Export
    res_csv = client.get("/api/v1/economic-intelligence/export/csv")
    assert res_csv.status_code == 200
    assert "text/csv" in res_csv.headers["content-type"]
    lines = res_csv.text.splitlines()
    assert len(lines) >= 11
    assert "Investment ID,Project Name" in lines[0]


def test_investment_not_found():
    """Verify 404 behavior for invalid investment ID."""
    res = client.get("/api/v1/economic-intelligence/investments/INV-NON-EXISTENT")
    assert res.status_code == 404
    assert "not found" in str(res.json()).lower()
