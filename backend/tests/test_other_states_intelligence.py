import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_innovation_dashboard_and_kpis():
    """Test dashboard summary endpoint and high-level KPIs."""
    res = client.get("/api/v1/other-states-intelligence/dashboard")
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert "kpis" in data["data"]
    kpis = data["data"]["kpis"]
    assert kpis["innovations_tracked_count"] >= 6
    assert kpis["states_covered_count"] >= 4
    assert kpis["under_evaluation_count"] >= 1
    assert len(data["data"]["recently_discovered"]) > 0
    assert len(data["data"]["state_activity"]) > 0
    assert len(data["data"]["sector_distribution"]) > 0
    assert len(data["data"]["executive_recommendations"]) > 0

    # Test /overview shortcut
    res_ov = client.get("/api/v1/other-states-intelligence/overview")
    assert res_ov.status_code == 200
    assert res_ov.json()["data"]["innovations_tracked_count"] == kpis["innovations_tracked_count"]


def test_states_directory_and_detail():
    """Test state directory and individual state profile."""
    res = client.get("/api/v1/other-states-intelligence/states")
    assert res.status_code == 200
    states = res.json()["data"]
    assert len(states) >= 10
    assert any(s["state_code"] == "KL" for s in states)
    assert any(s["state_code"] == "MH" for s in states)

    # Filter by region
    res_south = client.get("/api/v1/other-states-intelligence/states?region=SOUTH")
    assert res_south.status_code == 200
    assert all(s["region"] == "SOUTH" for s in res_south.json()["data"])

    # Detail profile for Kerala
    res_kl = client.get("/api/v1/other-states-intelligence/states/KL")
    assert res_kl.status_code == 200
    kl_data = res_kl.json()["data"]
    assert kl_data["state_name"] == "Kerala"
    assert "top_innovations" in kl_data

    # 404 for invalid state
    res_inv = client.get("/api/v1/other-states-intelligence/states/ZZ")
    assert res_inv.status_code == 404


def test_sectors_listing():
    """Test innovation sectors listing."""
    res = client.get("/api/v1/other-states-intelligence/sectors")
    assert res.status_code == 200
    sectors = res.json()["data"]
    assert len(sectors) >= 10
    codes = [sec["sector_code"] for sec in sectors]
    assert "AGR" in codes
    assert "EDU" in codes
    assert "HLT" in codes

    # Filter by priority
    res_crit = client.get("/api/v1/other-states-intelligence/sectors?priority=CRITICAL")
    assert res_crit.status_code == 200
    assert all(sec["bihar_priority_level"] == "CRITICAL" for sec in res_crit.json()["data"])


def test_innovations_listing_and_filtering():
    """Test innovation register filtering, search, and pagination."""
    res = client.get("/api/v1/other-states-intelligence/innovations")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["total"] >= 6
    assert len(data["items"]) > 0

    # Filter by origin state
    res_od = client.get("/api/v1/other-states-intelligence/innovations?state_code=OD")
    assert res_od.status_code == 200
    assert all(i["origin_state_code"] == "OD" for i in res_od.json()["data"]["items"])

    # Search keyword
    res_search = client.get("/api/v1/other-states-intelligence/innovations?search=Kudumbashree")
    assert res_search.status_code == 200
    assert len(res_search.json()["data"]["items"]) >= 1


def test_innovation_detail_and_not_found():
    """Test detailed profile with assessments and sub-resources."""
    res = client.get("/api/v1/other-states-intelligence/innovations/INN-OD-2023-002")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["innovation"]["title"] == "Mo Sarkar Random Citizen Feedback & Accountability Directives"
    assert "assessments" in data
    assert "adaptation_plans" in data
    assert "pilots" in data
    assert "status_history" in data

    # 404 for non-existent
    res_404 = client.get("/api/v1/other-states-intelligence/innovations/INN-UNKNOWN-999")
    assert res_404.status_code == 404


def test_innovation_create_and_update():
    """Test innovation registration and workflow status update."""
    payload = {
        "title": "FRUITS Unified Farmer ID & Direct Benefit Grid",
        "origin_state_code": "KA",
        "origin_state_name": "Karnataka",
        "origin_department": "Department of Agriculture",
        "sector_code": "AGR",
        "sector_name": "Agriculture & Allied",
        "description": "Unified portal creating an authenticated digital farmer ID linked with land titles.",
        "problem_addressed": "Multiple submissions of land records for agricultural loans and subsidies.",
        "implementation_model": "Integrated with Bhoomi land records and Aadhaar.",
        "target_beneficiaries": "7 million farmers in Karnataka.",
        "key_outcomes": "Zero paperwork for agricultural bank loans.",
        "evidence_of_results": "NABARD Evaluation Report 2023.",
        "source_references": "https://fruits.karnataka.gov.in",
        "bihar_relevance_score": 88.0,
        "bihar_relevance_level": "HIGH",
        "evaluation_status": "Discovered",
    }
    create_res = client.post("/api/v1/other-states-intelligence/innovations", json=payload)
    assert create_res.status_code == 201
    created = create_res.json()["data"]
    assert created["origin_state_code"] == "KA"
    inn_id = created["innovation_id"]

    # Update status to Adaptation Recommended
    update_res = client.patch(
        f"/api/v1/other-states-intelligence/innovations/{inn_id}",
        json={"evaluation_status": "Adaptation Recommended", "assigned_department_code": "AGR"},
    )
    assert update_res.status_code == 200
    assert update_res.json()["data"]["evaluation_status"] == "Adaptation Recommended"
    assert update_res.json()["data"]["assigned_department_code"] == "AGR"


def test_export_innovations_csv():
    """Test CSV streaming of innovation records."""
    res = client.get("/api/v1/other-states-intelligence/innovations/export/csv")
    assert res.status_code == 200
    assert res.headers["content-type"].startswith("text/csv")
    assert "Innovation ID" in res.text
    assert "Kudumbashree" in res.text


def test_assessments_workflow():
    """Test Bihar relevance multi-criteria assessment."""
    payload = {
        "innovation_id": "INN-MH-2023-005",
        "evaluator_name": "Senior Advisor Technology",
        "evaluator_role": "Directorate of IT Bihar",
        "relevance_to_priorities": 9.0,
        "problem_similarity": 9.5,
        "demographic_fit": 9.0,
        "administrative_feasibility": 8.0,
        "financial_feasibility": 8.5,
        "tech_readiness": 9.0,
        "legal_feasibility": 9.5,
        "supporting_rationale": "High applicability to eliminate delay in Balika Cycle and Post-Matric scholarships.",
        "local_adaptation_requirements": "Integration with Medhasoft database.",
        "implementation_risks": "Bank account IFSC mismatch in rural areas.",
        "recommendation": "PILOT_RECOMMENDED",
    }
    res = client.post("/api/v1/other-states-intelligence/assessments", json=payload)
    assert res.status_code == 201
    asm = res.json()["data"]
    assert asm["composite_relevance_score"] >= 80.0
    assert asm["recommendation"] == "PILOT_RECOMMENDED"

    # Verify listing
    res_list = client.get("/api/v1/other-states-intelligence/assessments?innovation_id=INN-MH-2023-005")
    assert res_list.status_code == 200
    assert len(res_list.json()["data"]) >= 1


def test_adaptation_plans_and_pilots():
    """Test adaptation planning and pilot project execution monitoring."""
    # 1. Create adaptation plan
    plan_payload = {
        "innovation_id": "INN-MH-2023-005",
        "title": "MahaDBT Verification Automation for Bihar Scholarship Portal",
        "bihar_department_code": "SWD",
        "bihar_department_name": "Social Welfare Department",
        "pilot_district_code": "PAT",
        "pilot_district_name": "Patna",
        "implementing_agency": "BAPMS / BELTRON",
        "adaptation_objectives": "Automate verification for 50,000 welfare applicants in Patna.",
        "required_policy_changes": "Accept DigiLocker verified certificates as statutory original.",
        "resource_requirements": "BELTRON API gateway server.",
        "estimated_budget_cr": 2.5,
        "timeline_months": 4,
        "target_beneficiaries_count": 50000,
        "success_indicators": "Disbursal time reduced from 90 days to 14 days.",
        "status": "APPROVED",
        "assigned_officer": "Shri Santosh Kumar, Special Secretary",
    }
    plan_res = client.post("/api/v1/other-states-intelligence/adaptation-plans", json=plan_payload)
    assert plan_res.status_code == 201
    plan_id = plan_res.json()["data"]["plan_id"]

    # 2. Create Pilot
    pilot_payload = {
        "innovation_id": "INN-MH-2023-005",
        "plan_id": plan_id,
        "pilot_title": "Patna Digital Scholarship Verification Pilot",
        "district_code": "PAT",
        "district_name": "Patna",
        "department_code": "SWD",
        "department_name": "Social Welfare Department",
        "start_date": "2025-02-01",
        "end_date": "2025-05-31",
        "milestones_total": 4,
        "milestones_completed": 1,
        "allocated_budget_cr": 2.5,
        "expenditure_cr": 0.5,
        "beneficiaries_reached": 12000,
        "pilot_status": "ACTIVE",
    }
    plt_res = client.post("/api/v1/other-states-intelligence/pilots", json=pilot_payload)
    assert plt_res.status_code == 201
    plt_id = plt_res.json()["data"]["pilot_id"]

    # 3. Update Pilot
    update_plt = client.patch(
        f"/api/v1/other-states-intelligence/pilots/{plt_id}",
        json={"milestones_completed": 2, "beneficiaries_reached": 25000},
    )
    assert update_plt.status_code == 200
    assert update_plt.json()["data"]["milestones_completed"] == 2
    assert update_plt.json()["data"]["beneficiaries_reached"] == 25000


def test_sources_and_evidence():
    """Test innovation sources registry and empirical evidence verification."""
    # List sources
    res_src = client.get("/api/v1/other-states-intelligence/sources")
    assert res_src.status_code == 200
    assert len(res_src.json()["data"]) >= 3

    # Add source
    src_res = client.post(
        "/api/v1/other-states-intelligence/sources",
        json={
            "source_title": "Karnataka Sakala Guarantee Scheme Review 2024",
            "publisher": "Administrative Reforms Commission",
            "state_code": "KA",
            "source_type": "Government Report",
            "source_url": "https://sakala.kar.nic.in",
            "publication_date": "2024-06-01",
        },
    )
    assert src_res.status_code == 201

    # Evidence verification
    ev_res = client.get("/api/v1/other-states-intelligence/evidence?innovation_id=INN-KL-2023-001")
    assert ev_res.status_code == 200
    assert len(ev_res.json()["data"]) >= 1


def test_comparisons_and_ai_analysis():
    """Test multi-state comparison tool and AI-assisted innovation synthesis."""
    # State comparison
    res_comp = client.get("/api/v1/other-states-intelligence/comparisons?states=KL&states=MH&states=OD")
    assert res_comp.status_code == 200
    comp_data = res_comp.json()["data"]
    assert len(comp_data["metrics"]) == 3
    assert "sector_breakdown" in comp_data

    # AI analysis
    res_ai = client.get("/api/v1/other-states-intelligence/ai-analysis/INN-OD-2023-002")
    assert res_ai.status_code == 200
    ai_data = res_ai.json()["data"]
    assert "AI-GENERATED SYNTHESIS" in ai_data["disclaimer"]
    assert len(ai_data["potential_roadmap"]) > 0
    assert len(ai_data["implementation_risks"]) > 0
    assert ai_data["recommended_pilot_district"] != ""


def test_reports_listing():
    """Test statutory report templates list."""
    res = client.get("/api/v1/other-states-intelligence/reports")
    assert res.status_code == 200
    reports = res.json()["data"]
    assert len(reports) == 8
