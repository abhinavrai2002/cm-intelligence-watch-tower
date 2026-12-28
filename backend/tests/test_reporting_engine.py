"""
Phase 15: Centralized Reporting Engine Backend Unit & Integration Tests
Validates report generation, multi-module aggregation, review lifecycles,
template management, custom builder previews, automated schedules, exports (CSV, HTML),
and data traceability.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.reporting_service import reporting_service

client = TestClient(app)


def test_get_reporting_dashboard_and_kpis():
    """Verify reporting dashboard, KPIs, and analytics metrics."""
    res = client.get("/api/v1/reports/kpis")
    assert res.status_code == 200
    data = res.json()["data"]
    assert "reports_generated" in data
    assert data["reports_generated"] >= 7
    assert data["reports_scheduled"] >= 4
    assert data["compliance_audit_rate"] > 90.0
    assert data["is_demo_data"] is True

    # Dashboard endpoint
    dash_res = client.get("/api/v1/reports/dashboard")
    assert dash_res.status_code == 200
    dash_data = dash_res.json()["data"]
    assert "recent_reports" in dash_data
    assert "scheduled_reports" in dash_data
    assert "category_breakdown" in dash_data
    assert len(dash_data["recent_reports"]) > 0

    # Analytics endpoint
    ana_res = client.get("/api/v1/reports/analytics")
    assert ana_res.status_code == 200
    ana_data = ana_res.json()["data"]
    assert "monthly_generation_trends" in ana_data
    assert "category_distribution" in ana_data
    assert "format_distribution" in ana_data


def test_reports_listing_filtering_and_pagination():
    """Verify search, category filters, approval filters, and pagination."""
    # List all
    res = client.get("/api/v1/reports")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["total"] >= 7
    assert len(data["items"]) > 0

    # Filter by category
    cat_res = client.get("/api/v1/reports?category=EXECUTIVE")
    assert cat_res.status_code == 200
    for r in cat_res.json()["data"]["items"]:
        assert r["category"] == "EXECUTIVE"

    # Filter by approval_status
    app_res = client.get("/api/v1/reports?approval_status=APPROVED")
    assert app_res.status_code == 200
    for r in app_res.json()["data"]["items"]:
        assert r["approval_status"] == "APPROVED"

    # Search filter
    search_res = client.get("/api/v1/reports?search=Patna")
    assert search_res.status_code == 200
    assert len(search_res.json()["data"]["items"]) >= 1


def test_get_report_detail():
    """Verify retrieving comprehensive report detail with sections and versions."""
    res = client.get("/api/v1/reports/REP-2026-001")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["report_id"] == "REP-2026-001"
    assert data["title"] == "Daily CM Governance Intelligence Briefing"
    assert "data_payload" in data
    assert "sections" in data
    assert "versions" in data
    assert data["data_coverage_pct"] == 100.0


def test_generate_report_workflow():
    """Verify generating a new multi-module report with AI summary."""
    payload = {
        "title": "Special Flood & Infrastructure Executive Synthesis",
        "report_type": "GOVERNANCE_WEEKLY",
        "category": "EXECUTIVE",
        "reporting_period": "WEEKLY",
        "start_date": "2026-11-18",
        "end_date": "2026-11-25",
        "modules": ["DIRECTIVES", "FINANCIAL", "EMERGENCY"],
        "include_executive_summary": True,
        "include_ai_summary": True,
        "classification": "CONFIDENTIAL",
    }
    res = client.post("/api/v1/reports/generate", json=payload)
    assert res.status_code == 201
    created = res.json()["data"]
    assert created["report_id"].startswith("REP-")
    assert created["title"] == "Special Flood & Infrastructure Executive Synthesis"
    assert "DIRECTIVES" in created["data_source_modules"]
    assert created["ai_summary_generated"] is True
    assert created["status"] == "GENERATED"


def test_update_and_delete_report():
    """Verify updating metadata and deleting draft/generated reports."""
    # Generate temporary report
    payload = {
        "title": "Temp Report For Modification",
        "report_type": "CUSTOM_GOVERNANCE",
        "category": "CUSTOM",
        "reporting_period": "CUSTOM",
        "start_date": "2026-11-01",
        "end_date": "2026-11-15",
    }
    create_res = client.post("/api/v1/reports/generate", json=payload)
    temp_id = create_res.json()["data"]["report_id"]

    # Update
    update_res = client.put(f"/api/v1/reports/{temp_id}", json={
        "title": "Updated Temp Report Title",
        "classification": "SECRET",
    })
    assert update_res.status_code == 200
    assert update_res.json()["data"]["title"] == "Updated Temp Report Title"
    assert update_res.json()["data"]["classification"] == "SECRET"

    # Delete
    del_res = client.delete(f"/api/v1/reports/{temp_id}")
    assert del_res.status_code == 200
    assert del_res.json()["data"]["success"] is True

    # Confirm deletion
    get_res = client.get(f"/api/v1/reports/{temp_id}")
    assert get_res.status_code == 404


def test_export_report_csv_and_html():
    """Verify exporting report to CSV and HTML formats and downloading."""
    # Export POST endpoint
    export_payload = {"export_format": "CSV"}
    res = client.post("/api/v1/reports/REP-2026-001/export", json=export_payload)
    assert res.status_code == 200
    exp_data = res.json()["data"]
    assert exp_data["export_format"] == "CSV"
    assert "content" in exp_data
    assert "CM INTELLIGENCE WATCHTOWER" in exp_data["content"]

    # Download GET endpoint (CSV)
    dl_csv = client.get("/api/v1/reports/REP-2026-001/download?format=CSV")
    assert dl_csv.status_code == 200
    assert "text/csv" in dl_csv.headers["content-type"]
    assert "REP-2026-001" in dl_csv.text

    # Download GET endpoint (HTML)
    dl_html = client.get("/api/v1/reports/REP-2026-001/download?format=HTML")
    assert dl_html.status_code == 200
    assert "text/html" in dl_html.headers["content-type"]
    assert "<!DOCTYPE html>" in dl_html.text


def test_report_templates_crud():
    """Verify report templates listing, creation, and detail retrieval."""
    # List templates
    res = client.get("/api/v1/reports/templates")
    assert res.status_code == 200
    templates = res.json()["data"]
    assert len(templates) >= 20

    # Get specific template
    tmpl_res = client.get("/api/v1/reports/templates/TMPL-EXEC-01")
    assert tmpl_res.status_code == 200
    assert tmpl_res.json()["data"]["template_name"] == "Daily CM Governance Brief"

    # Create new custom template
    new_tmpl_payload = {
        "template_name": "Divisional Road Infrastructure Audit",
        "template_type": "INFRA_AUDIT",
        "category": "DEPARTMENT",
        "description": "Bi-weekly divisional physical and financial progress audit.",
        "frequency": "FORTNIGHTLY",
        "default_period_days": 15,
        "required_modules": ["DEPARTMENT", "FINANCIAL"],
    }
    create_res = client.post("/api/v1/reports/templates", json=new_tmpl_payload)
    assert create_res.status_code == 201
    assert create_res.json()["data"]["template_name"] == "Divisional Road Infrastructure Audit"


def test_report_builder_preview_and_save():
    """Verify custom report builder validation, preview, and configuration saving."""
    # Preview
    preview_payload = {
        "title": "Ad-hoc Infrastructure & Revenue Review",
        "modules": ["DIRECTIVES", "FINANCIAL"],
        "start_date": "2026-11-01",
        "end_date": "2026-11-20",
    }
    prev_res = client.post("/api/v1/reports/builder/preview", json=preview_payload)
    assert prev_res.status_code == 200
    prev_data = prev_res.json()["data"]
    assert prev_data["preview_status"] == "VALIDATED"
    assert prev_data["data_coverage_pct"] == 100.0

    # Save Configuration
    save_payload = {
        "config_name": "Executive Saturday Review Config",
        "modules": ["DIRECTIVES", "FINANCIAL", "GRIEVANCES"],
        "include_ai_summary": True,
    }
    save_res = client.post("/api/v1/reports/builder/save", json=save_payload)
    assert save_res.status_code == 201
    assert save_res.json()["data"]["config_name"] == "Executive Saturday Review Config"

    # List Configurations
    list_res = client.get("/api/v1/reports/builder/configs")
    assert list_res.status_code == 200
    assert len(list_res.json()["data"]) >= 1


def test_report_review_and_approval_workflow():
    """Verify submit for review, review queue, and formal sign-off."""
    # Submit for review
    sub_res = client.post("/api/v1/reports/REP-2026-004/submit-review")
    assert sub_res.status_code == 200
    assert sub_res.json()["data"]["approval_status"] == "PENDING_REVIEW"

    # Review Queue
    queue_res = client.get("/api/v1/reports/review-queue")
    assert queue_res.status_code == 200
    queue = queue_res.json()["data"]
    assert any(r["report_id"] == "REP-2026-004" for r in queue)

    # Approve report
    approval_payload = {
        "reviewer_name": "Shri Anupam Kumar, IAS",
        "reviewer_role": "Secretary to Chief Minister",
        "review_status": "APPROVED",
        "review_comments": "Verified and sanctioned for Cabinet briefing inclusion.",
    }
    rev_res = client.post("/api/v1/reports/REP-2026-004/review", json=approval_payload)
    assert rev_res.status_code == 200
    assert rev_res.json()["data"]["review_status"] == "APPROVED"


def test_report_scheduling_workflow():
    """Verify schedules listing, creation, pause, resume, and run-now execution."""
    # List schedules
    res = client.get("/api/v1/reports/schedules")
    assert res.status_code == 200
    schedules = res.json()["data"]
    assert len(schedules) >= 4

    # Pause schedule
    pause_res = client.post("/api/v1/reports/schedules/SCHED-001/pause")
    assert pause_res.status_code == 200
    assert pause_res.json()["data"]["schedule_status"] == "PAUSED"

    # Resume schedule
    res_res = client.post("/api/v1/reports/schedules/SCHED-001/resume")
    assert res_res.status_code == 200
    assert res_res.json()["data"]["schedule_status"] == "ACTIVE"

    # Run schedule now
    run_res = client.post("/api/v1/reports/schedules/SCHED-001/run-now")
    assert run_res.status_code == 200
    new_rep = run_res.json()["data"]
    assert "Scheduler" in new_rep["generated_by"]


def test_report_archive_workflow():
    """Verify archiving reports and retrieving archived dossiers."""
    # Archive a report
    arch_res = client.post("/api/v1/reports/REP-2026-007/archive")
    assert arch_res.status_code == 200
    assert arch_res.json()["data"]["status"] == "ARCHIVED"

    # Retrieve archive
    list_arch = client.get("/api/v1/reports/archive")
    assert list_arch.status_code == 200
    arch_items = list_arch.json()["data"]["items"]
    assert any(r["report_id"] == "REP-2026-007" for r in arch_items)


def test_report_data_traceability_and_security():
    """Verify error handling on non-existent reports and data traceability."""
    # Non-existent report
    res = client.get("/api/v1/reports/REP-NONEXISTENT")
    assert res.status_code == 404

    # Non-existent template
    tmpl_res = client.get("/api/v1/reports/templates/TMPL-INVALID")
    assert tmpl_res.status_code == 404
