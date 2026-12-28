"""
Unit tests for Bihar Government Upcoming Events & Programs Intelligence API.
"""

import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.mark.asyncio
async def test_get_upcoming_events():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/events/upcoming")
        assert response.status_code == 200
        payload = response.json()
        assert payload["success"] is True
        data = payload["data"]
        assert data["total"] >= 8
        assert len(data["events"]) >= 8
        first_event = data["events"][0]
        assert "title_hi" in first_event
        assert "event_date" in first_event
        assert "venue" in first_event
        assert "presided_by" in first_event
        assert first_event["days_remaining"] >= 0


@pytest.mark.asyncio
async def test_filter_events_by_category():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/events/upcoming?category=CABINET")
        assert response.status_code == 200
        data = response.json()["data"]
        assert data["filtered"] >= 1
        for e in data["events"]:
            assert e["category"] == "CABINET"


@pytest.mark.asyncio
async def test_get_events_summary():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/events/summary")
        assert response.status_code == 200
        data = response.json()["data"]
        assert data["total_upcoming_events"] >= 8
        assert data["cm_events_count"] >= 5
        assert data["confirmed_events_count"] >= 1


@pytest.mark.asyncio
async def test_get_single_event_detail():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/events/EVT-BIH-01")
        assert response.status_code == 200
        event = response.json()["data"]
        assert event["id"] == "EVT-BIH-01"
        assert "agenda_points" in event
        assert len(event["agenda_points"]) > 0


@pytest.mark.asyncio
async def test_get_nonexistent_event_detail():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/events/EVT-INVALID-999")
        assert response.status_code == 404
