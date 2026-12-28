"""
Automated unit tests for Bihar CM Law & Order Watchtower endpoints.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_get_law_and_order_summary():
    response = client.get("/api/v1/law-and-order/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "data" in data
    res_data = data["data"]
    assert res_data["kpis"]["active_critical_alerts"] == 4
    assert res_data["kpis"]["major_incidents"] == 12
    assert res_data["kpis"]["avg_police_response_min"] == 11
    assert res_data["kpis"]["pending_investigations"] == 86
    assert res_data["total_districts"] == 38
    assert len(res_data["priority_alerts"]) >= 4
    assert len(res_data["crime_trends"]) == 6
    assert res_data["crime_trend_delta_pct"] == -15.7


def test_get_law_and_order_districts():
    response = client.get("/api/v1/law-and-order/districts")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert len(data["data"]) == 38


def test_filter_districts_by_critical_status():
    response = client.get("/api/v1/law-and-order/districts?status=CRITICAL")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    critical_names = [d["district_name"] for d in data["data"]]
    assert "Patna" in critical_names
    assert "Muzaffarpur" in critical_names
    assert "Gaya" in critical_names


def test_get_priority_alerts():
    response = client.get("/api/v1/law-and-order/alerts")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert len(data["data"]) >= 4


def test_execute_cm_action():
    payload = {
        "alert_id": "ALT-LO-01",
        "action_type": "ASSIGN_OFFICER",
        "assigned_officer": "आईपीएस विशेष कार्यबल (IPS STF)",
        "deadline": "10 Jan 2025, 05:00 PM",
        "notes": "Immediate on-site verification mandated.",
    }
    response = client.post("/api/v1/law-and-order/action", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["data"]["assigned_officer"] == "आईपीएस विशेष कार्यबल (IPS STF)"
    assert data["data"]["updated_status"] == "OFFICER_ASSIGNED"


def test_get_live_telemetry():
    response = client.get("/api/v1/law-and-order/live-telemetry")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "data" in data
    res_data = data["data"]
    assert "kpis" in res_data
    assert "live_events" in res_data
    assert len(res_data["live_events"]) > 0
    assert res_data["kpis"]["active_patrol_vehicles"] >= 1400


def test_auto_sync_status_and_trigger():
    # 1. Check auto-sync status
    res_status = client.get("/api/v1/law-and-order/auto-sync/status")
    assert res_status.status_code == 200
    status_data = res_status.json()["data"]
    assert status_data["status"] == "RUNNING"
    assert status_data["next_sync_in_sec"] >= 0

    # 2. Trigger manual sync
    res_sync = client.post("/api/v1/law-and-order/sync")
    assert res_sync.status_code == 200
    sync_data = res_sync.json()["data"]
    assert sync_data["success"] is True
    assert "new_event_id" in sync_data

