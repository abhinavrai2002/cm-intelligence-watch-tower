"""
Unit and integration tests for Language Converter (English <-> Hindi) API Endpoints.
"""

import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.mark.asyncio
async def test_translate_english_to_hindi():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        payload = {
            "text": "Chief Minister of Bihar reviewed disaster preparedness and relief operations.",
            "source_language": "en",
            "target_language": "hi",
        }
        response = await client.post("/api/v1/translate", json=payload)
        assert response.status_code == 200
        data = response.json()["data"]
        assert data["source_language"] == "en"
        assert data["target_language"] == "hi"
        assert len(data["translated_text"]) > 0
        assert data["character_count"] == len(payload["text"])
        assert data["word_count"] == 10
        assert data["latency_ms"] >= 0


@pytest.mark.asyncio
async def test_translate_hindi_to_english():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        payload = {
            "text": "बिहार सरकार ने सभी 38 जिलों में आपातकालीन टीमों को अलर्ट पर रखा है।",
            "source_language": "hi",
            "target_language": "en",
        }
        response = await client.post("/api/v1/translate", json=payload)
        assert response.status_code == 200
        data = response.json()["data"]
        assert data["source_language"] == "hi"
        assert data["target_language"] == "en"
        assert len(data["translated_text"]) > 0


@pytest.mark.asyncio
async def test_translate_auto_language_detection():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Devanagari input with auto source
        payload = {
            "text": "सुशासन और विकास बिहार सरकार की सर्वोच्च प्राथमिकता है।",
            "source_language": "auto",
            "target_language": "en",
        }
        response = await client.post("/api/v1/translate", json=payload)
        assert response.status_code == 200
        data = response.json()["data"]
        assert data["source_language"] == "hi"
        assert data["target_language"] == "en"
        assert len(data["translated_text"]) > 0


@pytest.mark.asyncio
async def test_translate_samples_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/translate/samples")
        assert response.status_code == 200
        samples = response.json()["data"]
        assert len(samples) >= 5
        for s in samples:
            assert "english" in s
            assert "hindi" in s
            assert "category" in s


@pytest.mark.asyncio
async def test_translate_languages_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/translate/languages")
        assert response.status_code == 200
        languages = response.json()["data"]
        codes = [l["code"] for l in languages]
        assert "en" in codes
        assert "hi" in codes


@pytest.mark.asyncio
async def test_translate_empty_text_error():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/v1/translate", json={"text": "", "source_language": "en", "target_language": "hi"})
        assert response.status_code in [400, 422]
