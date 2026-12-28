import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_get_emergency_overview_kpis():
    response = client.get("/api/v1/emergency/overview")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    kpis = data["data"]
    assert kpis["active_emergencies"] > 0
    assert kpis["critical_emergencies"] >= 0
    assert kpis["districts_affected"] > 0
    assert kpis["blocks_affected"] > 0
    assert kpis["relief_camps_active"] > 0
    assert kpis["is_demo_data"] is True


def test_get_emergency_analytics():
    response = client.get("/api/v1/emergency/analytics")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    body = data["data"]
    assert "kpis" in body
    assert "type_distribution" in body
    assert "severity_distribution" in body
    assert "division_analytics" in body
    assert body["total_operations"] > 0
    assert body["total_camps"] > 0
    assert body["total_alerts"] > 0


def test_get_incidents_list_and_filters():
    # 1. Base list
    res = client.get("/api/v1/emergency/incidents?page=1&page_size=5")
    assert res.status_code == 200
    data = res.json()["data"]
    assert len(data["items"]) <= 5
    assert data["total"] > 0

    # 2. Filter by severity
    res_sev = client.get("/api/v1/emergency/incidents?severity=CRITICAL")
    assert res_sev.status_code == 200
    for item in res_sev.json()["data"]["items"]:
        assert item["severity"] == "CRITICAL"

    # 3. Filter by district
    res_dist = client.get("/api/v1/emergency/incidents?district=Supaul")
    assert res_dist.status_code == 200
    for item in res_dist.json()["data"]["items"]:
        assert item["district_name"] == "Supaul"

    # 4. Search query
    res_search = client.get("/api/v1/emergency/incidents?search=कोसी")
    assert res_search.status_code == 200
    assert res_search.json()["data"]["total"] >= 1


def test_get_incident_detail():
    res = client.get("/api/v1/emergency/incidents/INC-2026-001")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["incident"]["incident_id"] == "INC-2026-001"
    assert len(data["timeline"]) > 0
    assert len(data["operations"]) > 0
    assert len(data["camps"]) > 0

    # 404 test
    res_404 = client.get("/api/v1/emergency/incidents/INC-NONEXISTENT")
    assert res_404.status_code == 404


def test_create_incident():
    payload = {
        "title": "Muzaffarpur Bagmati River Embankment Seepage",
        "incident_type": "FLOOD",
        "incident_category": "NATURAL_DISASTER",
        "description": "Seepage detected at chainage 18.5 km near Katra block. Geobag reinforcement initiated.",
        "severity": "HIGH",
        "district_code": "MUZ",
        "district_name": "Muzaffarpur",
        "division": "Tirhut",
        "location": "Katra Block Embankment km 18.5",
        "population_affected": 250,
        "people_displaced": 40,
        "casualties_count": 0,
        "infrastructure_affected": "Rural embankment seepage under watch",
    }
    res = client.post("/api/v1/emergency/incidents", json=payload)
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["district_name"] == "Muzaffarpur"
    assert data["severity"] == "HIGH"
    assert data["verification_status"] == "Under Verification"
    assert data["incident_id"].startswith("INC-2026-")


def test_update_incident_and_status():
    # 1. Update fields
    patch_res = client.patch(
        "/api/v1/emergency/incidents/INC-2026-001",
        json={"incident_commander": "Col. R. K. Singh (SDRF)", "population_affected": 4500},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["data"]["incident_commander"] == "Col. R. K. Singh (SDRF)"
    assert patch_res.json()["data"]["population_affected"] == 4500

    # 2. Update status
    status_res = client.post(
        "/api/v1/emergency/incidents/INC-2026-001/status",
        json={
            "status": "Contained",
            "reason": "Discharge receding below danger mark",
            "remarks": "Left embankment stabilized with geo-mattress armor.",
            "user_name": "Chief Engineer WRD",
        },
    )
    assert status_res.status_code == 200
    assert status_res.json()["data"]["status"] == "Contained"


def test_export_incidents_csv():
    res = client.get("/api/v1/emergency/incidents/export/csv")
    assert res.status_code == 200
    assert res.headers["content-type"] == "text/csv; charset=utf-8"
    assert "incident_id,title,incident_type" in res.text
    assert "INC-2026-001" in res.text


def test_get_and_create_operations():
    res = client.get("/api/v1/emergency/operations")
    assert res.status_code == 200
    data = res.json()["data"]
    assert len(data) > 0

    # Create new operation
    op_payload = {
        "operation_name": "Katra Block Embankment Geo-Armoring",
        "related_incident_id": "INC-2026-001",
        "operation_type": "Embankment Protection",
        "description": "Deployment of 15,000 sandbags and porcupines along 350 meters seepage stretch.",
        "district_code": "MUZ",
        "district_name": "Muzaffarpur",
        "location": "Katra Embankment km 18.5",
        "responsible_department": "Water Resources Department",
        "responsible_authority": "Executive Engineer WRD Muzaffarpur",
        "priority": "HIGH",
        "personnel_count": 45,
    }
    create_res = client.post("/api/v1/emergency/operations", json=op_payload)
    assert create_res.status_code == 200
    assert create_res.json()["data"]["operation_id"].startswith("OP-2026-")


def test_update_operation():
    patch_res = client.patch(
        "/api/v1/emergency/operations/OP-2026-001",
        json={"progress_pct": 90.0, "status": "In Progress", "remarks": "Evacuation 90% completed."},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["data"]["progress_pct"] == 90.0


def test_get_and_create_camps():
    res = client.get("/api/v1/emergency/camps")
    assert res.status_code == 200
    camps = res.json()["data"]
    assert len(camps) > 0

    camp_payload = {
        "camp_name": "Katra Government High School Relief Centre",
        "related_incident_id": "INC-2026-001",
        "district_code": "MUZ",
        "district_name": "Muzaffarpur",
        "block_name": "Katra",
        "location": "Katra Main Market",
        "camp_incharge": "Block Education Officer, Katra",
        "capacity": 350,
        "current_occupancy": 85,
        "medical_facility_available": True,
        "food_supply_status": "Sufficient",
        "drinking_water_status": "Available",
        "sanitation_units_count": 8,
    }
    create_res = client.post("/api/v1/emergency/camps", json=camp_payload)
    assert create_res.status_code == 200
    assert create_res.json()["data"]["camp_id"].startswith("CMP-2026-")


def test_update_camp():
    patch_res = client.patch(
        "/api/v1/emergency/camps/CMP-2026-001",
        json={"current_occupancy": 520, "food_supply_status": "Abundant"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["data"]["current_occupancy"] == 520


def test_resources_deploy_and_return():
    res = client.get("/api/v1/emergency/resources")
    assert res.status_code == 200
    resources = res.json()["data"]
    assert len(resources) > 0

    first_res = resources[0]["resource_id"]
    avail_before = resources[0]["quantity_available"]

    # Deploy 2 units
    dep_res = client.post(f"/api/v1/emergency/resources/{first_res}/deploy?quantity=2")
    assert dep_res.status_code == 200
    assert dep_res.json()["data"]["quantity_available"] == avail_before - 2

    # Return 2 units
    ret_res = client.post(f"/api/v1/emergency/resources/{first_res}/return?quantity=2")
    assert ret_res.status_code == 200
    assert ret_res.json()["data"]["quantity_available"] == avail_before


def test_resource_requirements_and_gaps():
    res = client.get("/api/v1/emergency/resource-requirements")
    assert res.status_code == 200
    reqs = res.json()["data"]
    assert len(reqs) > 0

    req_payload = {
        "incident_id": "INC-2026-001",
        "resource_type": "Dewatering Pumps (100 HP)",
        "required_quantity": 10,
        "available_quantity": 4,
        "deployed_quantity": 0,
        "priority": "HIGH",
        "requesting_district": "Supaul",
        "responsible_department": "Water Resources Department",
    }
    create_res = client.post("/api/v1/emergency/resource-requirements", json=req_payload)
    assert create_res.status_code == 200
    data = create_res.json()["data"]
    assert data["pending_gap"] == 6
    assert data["status"] == "Partially Met"


def test_get_and_update_alerts():
    res = client.get("/api/v1/emergency/alerts")
    assert res.status_code == 200
    alerts = res.json()["data"]
    assert len(alerts) > 0

    alert_id = alerts[0]["alert_id"]
    update_res = client.post(
        f"/api/v1/emergency/alerts/{alert_id}/status?status=ACKNOWLEDGED&action_taken=SDRF%20stationed%20at%20site"
    )
    assert update_res.status_code == 200
    assert update_res.json()["data"]["status"] == "ACKNOWLEDGED"


def test_get_and_create_situation_reports():
    res = client.get("/api/v1/emergency/reports")
    assert res.status_code == 200
    reports = res.json()["data"]
    assert len(reports) > 0

    sitrep_payload = {
        "report_title": "SitRep #01 - Muzaffarpur Bagmati Seepage Response",
        "report_type": "District Situation Report",
        "related_incident_id": "INC-2026-001",
        "district_code": "MUZ",
        "district_name": "Muzaffarpur",
        "situation_summary": "Seepage stabilized by emergency armoring team with no overflow.",
        "impact_summary": "No residential houses submerged; traffic diverted on rural road.",
        "rescue_operations_summary": "1 SDRF squad deployed as precautionary guard.",
        "relief_distribution_summary": "No dry ration distribution required currently.",
        "camps_summary": "One shelter kept on standby at Katra High School.",
        "critical_resource_gaps": "None",
        "pending_actions": "Night patrol along embankment toe.",
        "recommendations": "Maintain round-the-clock gauge monitoring until discharge drops below 1.5L cusecs.",
    }
    create_res = client.post("/api/v1/emergency/reports", json=sitrep_payload)
    assert create_res.status_code == 200
    data = create_res.json()["data"]
    assert data["report_id"].startswith("SITREP-2026-")
    assert data["status"] == "Submitted to Chief Minister Secretariat"


def test_get_district_analytics_and_types():
    # 1. District analytics
    d_res = client.get("/api/v1/emergency/analytics/districts")
    assert d_res.status_code == 200
    districts = d_res.json()["data"]
    assert len(districts) == 38

    # 2. Incident types taxonomy
    t_res = client.get("/api/v1/emergency/types")
    assert t_res.status_code == 200
    types = t_res.json()["data"]
    assert len(types) >= 14
