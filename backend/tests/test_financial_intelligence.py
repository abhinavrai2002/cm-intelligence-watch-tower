import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_get_financial_dashboard_kpis():
    response = client.get("/api/v1/financial-intelligence/dashboard")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    kpis = data["data"]
    assert kpis["total_budget_allocation_cr"] > 200000.0
    assert kpis["total_funds_released_cr"] > 100000.0
    assert kpis["total_expenditure_cr"] > 100000.0
    assert 0.0 <= kpis["budget_utilization_pct"] <= 100.0
    assert 0.0 <= kpis["release_ratio_pct"] <= 100.0
    assert kpis["remaining_budget_cr"] > 0.0
    assert kpis["unreleased_funds_cr"] > 0.0
    assert kpis["schemes_monitored_count"] > 0
    assert kpis["departments_monitored_count"] == 44
    assert kpis["is_demo_data"] is True


def test_get_financial_analytics():
    response = client.get("/api/v1/financial-intelligence/analytics")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    body = data["data"]
    assert "kpis" in body
    assert "monthly_trend" in body
    assert len(body["monthly_trend"]) > 0
    assert "quarterly_trend" in body
    assert len(body["department_spending"]) > 0
    assert len(body["utilization_distribution"]) > 0


def test_get_records_list_and_filters():
    # 1. Base paginated list
    res = client.get("/api/v1/financial-intelligence/records?page=1&page_size=5")
    assert res.status_code == 200
    data = res.json()["data"]
    assert len(data["items"]) <= 5
    assert data["total"] > 0

    # 2. Filter by financial year
    res_fy = client.get("/api/v1/financial-intelligence/records?financial_year=2025-26")
    assert res_fy.status_code == 200
    for item in res_fy.json()["data"]["items"]:
        assert item["financial_year"] == "2025-26"

    # 3. Filter by department
    res_dept = client.get("/api/v1/financial-intelligence/records?department=EDU")
    assert res_dept.status_code == 200
    for item in res_dept.json()["data"]["items"]:
        assert item["department_code"] == "EDU"

    # 4. Search query
    res_search = client.get("/api/v1/financial-intelligence/records?search=Balak")
    assert res_search.status_code == 200
    assert res_search.json()["data"]["total"] >= 1


def test_record_crud_and_validation():
    # 1. Create a new financial record
    payload = {
        "financial_year": "2025-26",
        "department_code": "WRD",
        "department_name": "Water Resources Department",
        "scheme_id": "SCH-005",
        "scheme_name": "Kosi-Mechi River Interlinking Phase 1",
        "budget_head": "4700 - Capital Outlay on Major Irrigation",
        "budget_allocation_cr": 850.0,
        "funds_released_cr": 600.0,
        "expenditure_cr": 420.0,
        "reporting_period": "Q3 (Oct-Dec)",
        "district_code": "SUP",
        "district_name": "Supaul",
        "remarks": "Canal civil work execution",
    }
    create_res = client.post("/api/v1/financial-intelligence/records", json=payload)
    assert create_res.status_code == 200
    created = create_res.json()["data"]
    rec_id = created["record_id"]
    assert created["remaining_balance_cr"] == 430.0  # 850 - 420

    # 2. Get detail
    get_res = client.get(f"/api/v1/financial-intelligence/records/{rec_id}")
    assert get_res.status_code == 200
    assert get_res.json()["data"]["record_id"] == rec_id

    # 3. Update record
    patch_res = client.patch(
        f"/api/v1/financial-intelligence/records/{rec_id}",
        json={"expenditure_cr": 450.0, "verification_status": "Audited"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["data"]["expenditure_cr"] == 450.0
    assert patch_res.json()["data"]["remaining_balance_cr"] == 400.0  # 850 - 450


def test_export_records_csv():
    res = client.get("/api/v1/financial-intelligence/records/export/csv")
    assert res.status_code == 200
    assert res.headers["content-type"] == "text/csv; charset=utf-8"
    assert "record_id,financial_year,department_code" in res.text
    assert "FIN-2025-001" in res.text


def test_budget_and_expenditure_endpoints():
    # Budget allocations
    res_b = client.get("/api/v1/financial-intelligence/budget")
    assert res_b.status_code == 200
    allocs = res_b.json()["data"]
    assert len(allocs) > 0
    assert allocs[0]["revised_allocation_cr"] > 0

    # Expenditure intelligence
    res_e = client.get("/api/v1/financial-intelligence/expenditure")
    assert res_e.status_code == 200
    exp = res_e.json()["data"]
    assert "monthly_trend" in exp
    assert "department_spending" in exp


def test_fund_releases_and_create():
    res = client.get("/api/v1/financial-intelligence/fund-releases")
    assert res.status_code == 200
    releases = res.json()["data"]
    assert len(releases) > 0

    # Create new release
    payload = {
        "financial_year": "2025-26",
        "department_code": "RWD",
        "department_name": "Rural Works Department",
        "scheme_id": "SCH-002",
        "scheme_name": "Mukhyamantri Gram Sadak Yojana",
        "sanction_order_number": "FD/BIH/2025/RWD-9944",
        "allocated_amount_cr": 1200.0,
        "released_amount_cr": 950.0,
        "release_date": "2025-10-15",
        "release_stage": "Tranche 3",
        "status": "Released",
    }
    create_res = client.post("/api/v1/financial-intelligence/fund-releases", json=payload)
    assert create_res.status_code == 200
    assert create_res.json()["data"]["pending_release_cr"] == 250.0  # 1200 - 950


def test_schemes_and_physical_vs_financial():
    # 1. Scheme list
    res_s = client.get("/api/v1/financial-intelligence/schemes")
    assert res_s.status_code == 200
    schemes = res_s.json()["data"]
    assert len(schemes) > 0

    # 2. Scheme detail
    sch_id = schemes[0]["scheme_id"]
    res_detail = client.get(f"/api/v1/financial-intelligence/schemes/{sch_id}")
    assert res_detail.status_code == 200
    assert res_detail.json()["data"]["scheme_id"] == sch_id

    # 3. Physical vs Financial
    res_comp = client.get("/api/v1/financial-intelligence/physical-vs-financial")
    assert res_comp.status_code == 200
    comps = res_comp.json()["data"]
    assert len(comps) > 0
    assert "variance_pct" in comps[0]
    assert "mismatch_signal" in comps[0]


def test_districts_and_departments():
    # 1. Districts (All 38)
    res_d = client.get("/api/v1/financial-intelligence/districts")
    assert res_d.status_code == 200
    districts = res_d.json()["data"]
    assert len(districts) == 38

    # 2. Departments roll-up
    res_dept = client.get("/api/v1/financial-intelligence/departments")
    assert res_dept.status_code == 200
    depts = res_dept.json()["data"]
    assert len(depts) > 0
    assert depts[0]["total_budget_cr"] > 0


def test_risks_and_alerts():
    # 1. Risks
    res_r = client.get("/api/v1/financial-intelligence/risks")
    assert res_r.status_code == 200
    risks = res_r.json()["data"]
    assert len(risks) > 0

    # 2. Update risk status
    first_risk = risks[0]["risk_id"]
    patch_risk = client.patch(
        f"/api/v1/financial-intelligence/risks/{first_risk}",
        json={"status": "Acknowledged", "review_notes": "Reviewed by Finance Secretary."},
    )
    assert patch_risk.status_code == 200
    assert patch_risk.json()["data"]["status"] == "Acknowledged"

    # 3. Alerts
    res_a = client.get("/api/v1/financial-intelligence/alerts")
    assert res_a.status_code == 200
    alerts = res_a.json()["data"]
    assert len(alerts) > 0

    # 4. Update alert status
    first_alert = alerts[0]["alert_id"]
    post_alert = client.post(
        f"/api/v1/financial-intelligence/alerts/{first_alert}/status?status=ACKNOWLEDGED&action=Reviewed"
    )
    assert post_alert.status_code == 200
    assert post_alert.json()["data"]["status"] == "ACKNOWLEDGED"


def test_reports_and_data_sources():
    # 1. Reports
    res_rep = client.get("/api/v1/financial-intelligence/reports")
    assert res_rep.status_code == 200
    reports = res_rep.json()["data"]
    assert len(reports) >= 8

    # 2. Data sources
    res_src = client.get("/api/v1/financial-intelligence/data-sources")
    assert res_src.status_code == 200
    sources = res_src.json()["data"]
    assert len(sources) >= 4
