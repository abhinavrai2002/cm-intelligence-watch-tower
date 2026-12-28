"""Unit and integration tests for Departmental Intelligence Module (Phase 6).
Verifies summary KPIs, department directory, single department profiles, schemes,
indicators, dependencies, bottlenecks, district execution, comparisons, alerts, and CSV export.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_department_intelligence_summary():
    """Verify high-level executive departmental summary metrics."""
    res = client.get("/api/v1/department-intelligence/summary")
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    data = body["data"]

    assert data["total_departments"] >= 12
    assert data["active_departmental_projects"] > 0
    assert data["completed_projects"] > 0
    assert data["active_cm_commitments"] > 0
    assert data["departmental_alerts"] > 0
    assert data["departments_requiring_attention"] >= 0
    assert data["is_demo_data"] is True


def test_departments_listing_filtering_and_pagination():
    """Verify search, category filtering, status filtering, and pagination on departments."""
    # 1. Default listing
    res = client.get("/api/v1/department-intelligence/departments?page=1&page_size=5")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["page"] == 1
    assert data["page_size"] == 5
    assert len(data["departments"]) == 5
    assert data["total"] >= 12

    # 2. Filter by category
    res_cat = client.get("/api/v1/department-intelligence/departments?category=INFRASTRUCTURE")
    assert res_cat.status_code == 200
    depts = res_cat.json()["data"]["departments"]
    for d in depts:
        assert d["category"] == "INFRASTRUCTURE"

    # 3. Filter by search
    res_search = client.get("/api/v1/department-intelligence/departments?search=Health")
    assert res_search.status_code == 200
    depts_search = res_search.json()["data"]["departments"]
    assert any("Health" in d["name"] for d in depts_search)


def test_department_profile_and_sub_resources():
    """Verify complete profile drill-down for a department."""
    res = client.get("/api/v1/department-intelligence/departments/DEPT-RCD")
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    data = body["data"]

    dept = data["department"]
    assert dept["code"] == "DEPT-RCD"
    assert "Road Construction" in dept["name"]
    assert dept["budget_allocated_cr"] > 0

    assert isinstance(data["schemes"], list)
    assert isinstance(data["indicators"], list)
    assert isinstance(data["projects"], list)
    assert isinstance(data["announcements"], list)
    assert isinstance(data["district_performance"], list)
    assert len(data["district_performance"]) == 38  # All 38 districts
    assert isinstance(data["dependencies"], list)
    assert isinstance(data["bottlenecks"], list)
    assert isinstance(data["alerts"], list)
    assert isinstance(data["activity_feed"], list)
    assert data["is_demo_data"] is True


def test_department_indicators():
    """Verify performance indicators endpoint with directionality and target vs achievement."""
    # Department specific indicators
    res = client.get("/api/v1/department-intelligence/departments/DEPT-HLT/indicators")
    assert res.status_code == 200
    indicators = res.json()["data"]
    assert len(indicators) >= 2
    mmr = next((i for i in indicators if "Maternal Mortality" in i["indicator_name"]), None)
    assert mmr is not None
    assert mmr["directionality"] == "LOWER_IS_BETTER"
    assert mmr["target_value"] > 0

    # All indicators
    res_all = client.get("/api/v1/department-intelligence/indicators")
    assert res_all.status_code == 200
    all_ind = res_all.json()["data"]
    assert len(all_ind) >= 8


def test_department_schemes():
    """Verify government schemes listing, filtering, and single scheme lookup."""
    res = client.get("/api/v1/department-intelligence/schemes?page=1&page_size=5")
    assert res.status_code == 200
    data = res.json()["data"]
    assert len(data["schemes"]) <= 5
    assert data["total"] >= 5

    # Single scheme lookup
    res_single = client.get("/api/v1/department-intelligence/schemes/SCH-01")
    assert res_single.status_code == 200
    scheme = res_single.json()["data"]
    assert scheme["scheme_id"] == "SCH-01"
    assert "Nal Ka Jal" in scheme["scheme_name"]
    assert scheme["target_value"] == 100.0


def test_department_district_execution():
    """Verify district-level execution matrix for a department across 38 Bihar districts."""
    res = client.get("/api/v1/department-intelligence/departments/DEPT-WRD/districts")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["department_code"] == "DEPT-WRD"
    districts = data["districts"]
    assert len(districts) == 38
    patna = next((d for d in districts if d["district_code"] == "BR-PAT"), None)
    assert patna is not None
    assert patna["active_projects_count"] >= 0
    assert patna["target_achievement_pct"] > 0


def test_department_dependencies_and_bottlenecks():
    """Verify interdepartmental dependencies and rules-based bottlenecks endpoints."""
    # Dependencies
    res_dep = client.get("/api/v1/department-intelligence/dependencies")
    assert res_dep.status_code == 200
    deps = res_dep.json()["data"]
    assert len(deps) >= 4
    sample_dep = deps[0]
    assert "primary_department_code" in sample_dep
    assert "supporting_department_code" in sample_dep
    assert "dependency_type" in sample_dep

    # Bottlenecks
    res_bnk = client.get("/api/v1/department-intelligence/bottlenecks")
    assert res_bnk.status_code == 200
    bnks = res_bnk.json()["data"]
    assert len(bnks) >= 3
    sample_bnk = bnks[0]
    assert "triggering_rule" in sample_bnk
    assert "inferred_bottleneck" in sample_bnk
    assert "proposed_action" in sample_bnk


def test_department_alerts_and_insights():
    """Verify departmental alerts and rule-based governance insights."""
    # Alerts
    res_alt = client.get("/api/v1/department-intelligence/alerts")
    assert res_alt.status_code == 200
    alerts = res_alt.json()["data"]
    assert len(alerts) >= 4
    for a in alerts:
        assert a["severity"] in ("CRITICAL", "WARNING", "INFO")

    # Insights
    res_ins = client.get("/api/v1/department-intelligence/insights")
    assert res_ins.status_code == 200
    insights = res_ins.json()["data"]
    assert len(insights) >= 3
    for i in insights:
        assert i["classification"] in ("RULE-BASED", "VERIFIED FACT", "PENDING VERIFICATION", "DEMO INSIGHT")


def test_department_comparison_endpoint():
    """Verify multi-department side-by-side comparative benchmarking."""
    res = client.get("/api/v1/department-intelligence/compare?departments=DEPT-RCD&departments=DEPT-HLT&departments=DEPT-EDU")
    assert res.status_code == 200
    comp = res.json()["data"]
    assert len(comp["departments"]) == 3
    assert "DEPT-RCD" in comp["schemes_summary"]
    assert "DEPT-HLT" in comp["financial_summary"]
    assert "DEPT-EDU" in comp["indicators_comparison"]


def test_department_reports_and_csv_export():
    """Verify reports metadata endpoint and streaming CSV export."""
    # Reports summary
    res_rep = client.get("/api/v1/department-intelligence/reports?report_type=PERFORMANCE")
    assert res_rep.status_code == 200
    rep = res_rep.json()["data"]
    assert rep["report_type"] == "PERFORMANCE"
    assert rep["total_records"] >= 12

    # CSV Export
    res_csv = client.get("/api/v1/department-intelligence/export/csv")
    assert res_csv.status_code == 200
    assert "text/csv" in res_csv.headers["content-type"]
    lines = res_csv.text.splitlines()
    assert len(lines) >= 13
    assert "Department Code,Department Name" in lines[0]


def test_department_not_found():
    """Verify 404 behavior for non-existent department."""
    res = client.get("/api/v1/department-intelligence/departments/DEPT-NON-EXISTENT")
    assert res.status_code == 404
    assert "not found" in res.json().get("message", "").lower() or "not found" in str(res.json()).lower()
