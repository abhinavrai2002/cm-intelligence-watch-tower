"""
Phase 17: Production Readiness, Health Monitoring, Security Hardening & Diagnostics Tests
Validates liveness/readiness probes, tracing headers, OWASP security headers,
rate limiting, configuration validation, and backup integrity.
"""

import pytest
import os
import gzip
import json
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import Settings
from app.db.session import check_db_connection
from scripts.backup_db import run_backup
from scripts.restore_db import verify_backup


@pytest.fixture
def client():
    return TestClient(app)


def test_root_redirect_and_metadata(client):
    """Verifies root redirect returns production platform metadata and version."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["platform"] == "CM INTELLIGENCE WATCHTOWER"
    assert data["state"] == "Bihar"
    assert "version" in data
    assert "1.0.0-phase17" in data["version"]
    assert "health" in data
    assert "liveness" in data
    assert "readiness" in data
    assert "detailed_health" in data


def test_health_endpoint(client):
    """Verifies baseline health endpoint operational status."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    res = response.json()
    assert res["success"] is True
    assert res["data"]["status"] == "healthy"
    assert res["data"]["service"] == "CM Intelligence Watchtower"


def test_liveness_probe(client):
    """Verifies Kubernetes / Docker liveness probe returns 200 alive."""
    response = client.get("/api/v1/health/liveness")
    assert response.status_code == 200
    res = response.json()
    assert res["success"] is True
    assert res["data"]["status"] == "alive"
    assert "version" in res["data"]


def test_readiness_probe(client):
    """Verifies Kubernetes / Docker readiness probe returns ready evaluation."""
    response = client.get("/api/v1/health/readiness")
    assert response.status_code == 200
    res = response.json()
    assert res["success"] is True
    assert res["data"]["is_ready"] is True
    assert "database" in res["data"]
    assert "cache" in res["data"]
    assert "storage" in res["data"]
    assert res["data"]["database"]["status"] in ("OPERATIONAL", "SIMULATED")


def test_detailed_health_telemetry(client):
    """Verifies detailed telemetry endpoint exposes system metrics and subsystem components."""
    response = client.get("/api/v1/health/details")
    assert response.status_code == 200
    res = response.json()
    assert res["success"] is True
    data = res["data"]
    assert data["status"] == "healthy"
    assert data["uptime_seconds"] >= 0
    assert "components" in data
    assert "database" in data["components"]
    assert "api_gateway" in data["components"]
    assert "ai_intelligence_layer" in data["components"]
    assert "reporting_engine" in data["components"]
    assert "security_administration" in data["components"]
    assert "metrics" in data
    assert data["metrics"]["active_modules_count"] == 16


def test_correlation_and_tracing_headers(client):
    """Verifies X-Correlation-ID, X-Request-ID and X-Response-Time-Ms headers are generated and attached."""
    # 1. Automatic generation
    response = client.get("/api/v1/health/liveness")
    assert "x-correlation-id" in response.headers
    assert "x-request-id" in response.headers
    assert "x-response-time-ms" in response.headers

    # 2. Preservation of incoming correlation ID
    custom_id = "test-custom-trace-uuid-12345"
    response_custom = client.get(
        "/api/v1/health/liveness",
        headers={"X-Correlation-ID": custom_id}
    )
    assert response_custom.headers.get("x-correlation-id") == custom_id
    assert response_custom.headers.get("x-request-id") == custom_id


def test_security_headers_owasp(client):
    """Verifies defense-in-depth security headers are present on responses."""
    response = client.get("/api/v1/health")
    headers = response.headers
    assert headers.get("x-content-type-options") == "nosniff"
    assert headers.get("x-frame-options") == "DENY"
    assert headers.get("x-xss-protection") == "1; mode=block"
    assert headers.get("referrer-policy") == "strict-origin-when-cross-origin"
    assert "permissions-policy" in headers


def test_consistent_validation_error_envelope(client):
    """Verifies request validation errors adhere to standardized ApiErrorResponse envelope."""
    # POST to a secured endpoint with invalid/missing body
    response = client.post("/api/v1/security-admin/users", json={})
    assert response.status_code == 422
    res = response.json()
    assert res["success"] is False
    assert res["error"]["code"] == "VALIDATION_ERROR"
    assert "details" in res["error"]


def test_production_environment_secret_key_rejection():
    """Verifies that running in production with the default insecure key raises a critical validation error."""
    with pytest.raises(ValueError) as excinfo:
        Settings(
            ENVIRONMENT="production",
            SECRET_KEY="change-this-in-production-super-secret-governance-key-2026",
        )
    assert "CRITICAL SECURITY CONFIGURATION ERROR" in str(excinfo.value)


@pytest.mark.asyncio
async def test_database_connection_ping_function():
    """Verifies the async check_db_connection function executes gracefully."""
    is_connected, msg, latency = await check_db_connection(timeout_seconds=1.0)
    assert isinstance(is_connected, bool)
    assert isinstance(msg, str)
    assert isinstance(latency, float)
    assert latency >= 0.0


def test_backup_and_restore_script_integrity(tmp_path):
    """Verifies that backup generation creates a valid gzip archive, SHA256 checksum, and passes restore verification."""
    backup_dir = str(tmp_path / "test_backups")
    backup_path = run_backup(dest_dir=backup_dir, dry_run=True)

    assert os.path.exists(backup_path)
    assert os.path.exists(f"{backup_path}.sha256")
    assert os.path.exists(f"{backup_path}.meta.json")

    # Verify backup archive content
    with gzip.open(backup_path, "rt", encoding="utf-8") as f:
        manifest = json.load(f)
        assert manifest["platform"] == "CM INTELLIGENCE WATCHTOWER"
        assert manifest["total_tables"] >= 100

    # Verify restore validation succeeds
    is_valid = verify_backup(backup_path)
    assert is_valid is True
