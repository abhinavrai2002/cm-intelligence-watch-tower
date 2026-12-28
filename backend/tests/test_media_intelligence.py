import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_get_overview_kpis():
    response = client.get("/api/v1/media-intelligence/overview")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    kpis = data["data"]
    assert kpis["total_monitored_articles"] > 0
    assert kpis["active_public_issues"] > 0
    assert kpis["healthy_sources_count"] > 0
    assert kpis["is_demo_data"] is True


def test_get_analytics():
    response = client.get("/api/v1/media-intelligence/analytics")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    body = data["data"]
    assert "coverage_trend" in body
    assert "severity_distribution" in body
    assert "source_type_distribution" in body
    assert "sentiment_summary" in body
    assert len(body["top_districts"]) > 0


def test_get_alerts_and_update_status():
    response = client.get("/api/v1/media-intelligence/alerts")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    alerts = data["data"]
    assert len(alerts) > 0

    first_alert = alerts[0]["alert_id"]
    put_res = client.put(
        f"/api/v1/media-intelligence/alerts/{first_alert}/status",
        json={"status": "IN_PROGRESS", "review_notes": "Assigned to DPRO desk."},
    )
    assert put_res.status_code == 200
    assert put_res.json()["data"]["status"] == "IN_PROGRESS"


def test_articles_list_and_filtering():
    # 1. Base list
    res = client.get("/api/v1/media-intelligence/articles?page=1&page_size=5")
    assert res.status_code == 200
    data = res.json()["data"]
    assert len(data["items"]) <= 5
    assert data["total"] > 0

    # 2. Filter by district
    res_dist = client.get("/api/v1/media-intelligence/articles?district=PUR")
    assert res_dist.status_code == 200
    for item in res_dist.json()["data"]["items"]:
        assert item["district_code"] == "PUR"

    # 3. Search query
    res_search = client.get("/api/v1/media-intelligence/articles?search=एक्सप्रेसवे")
    assert res_search.status_code == 200
    assert res_search.json()["data"]["total"] >= 1


def test_create_and_get_article_detail():
    # 1. Create article
    new_art = {
        "headline": "समस्तीपुर में नई सौर ऊर्जा मिनी-ग्रिड परियोजना का ट्रायल सफल",
        "summary": "उजियारपुर प्रखंड के तीन गांवों में 500 किलोवाट सौर ऊर्जा ग्रिड स्थापित किया गया जिससे 800 परिवारों को 24 घंटे बिजली मिलेगी।",
        "source_name": "Dainik Jagran Bihar",
        "source_type": "Newspaper",
        "news_category": "ELECTRICITY",
        "district_code": "SAM",
        "district_name": "Samastipur",
        "division": "Darbhanga",
        "department_code": "ENG",
        "department_name": "Energy Department",
        "sentiment": "Positive",
        "severity": "LOW",
        "tags": "Solar Power, Mini Grid, Samastipur",
    }
    create_res = client.post("/api/v1/media-intelligence/articles", json=new_art)
    assert create_res.status_code == 201
    created_item = create_res.json()["data"]
    art_id = created_item["article_id"]
    assert art_id.startswith("ART-2026-")

    # 2. Fetch detail
    detail_res = client.get(f"/api/v1/media-intelligence/articles/{art_id}")
    assert detail_res.status_code == 200
    assert detail_res.json()["data"]["article"]["headline"] == new_art["headline"]


def test_update_article():
    res = client.put(
        "/api/v1/media-intelligence/articles/ART-2026-001",
        json={"verification_status": "Verified", "tags": "UpdatedTag, Expressway"},
    )
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["verification_status"] == "Verified"


def test_article_not_found():
    res = client.get("/api/v1/media-intelligence/articles/ART-NONEXISTENT")
    assert res.status_code == 404


def test_export_articles_csv():
    res = client.get("/api/v1/media-intelligence/articles/export/csv")
    assert res.status_code == 200
    assert "text/csv" in res.headers["content-type"]
    assert "Article ID,Headline,Source" in res.text


def test_media_sources_management():
    # 1. Get sources
    res = client.get("/api/v1/media-intelligence/sources")
    assert res.status_code == 200
    sources = res.json()["data"]
    assert len(sources) >= 5

    # 2. Create source
    new_src = {
        "source_name": "Bihar Rural Bulletin Web",
        "source_type": "Digital News",
        "language": "Hindi",
        "coverage_region": "North Bihar Districts",
        "collection_method": "RSS",
    }
    post_res = client.post("/api/v1/media-intelligence/sources", json=new_src)
    assert post_res.status_code == 201
    src_id = post_res.json()["data"]["source_id"]

    # 3. Collect source probe
    col_res = client.post(f"/api/v1/media-intelligence/sources/{src_id}/collect")
    assert col_res.status_code == 200
    assert col_res.json()["data"]["success"] is True


def test_public_issues_workflow():
    # 1. List issues
    res = client.get("/api/v1/media-intelligence/issues")
    assert res.status_code == 200
    issues = res.json()["data"]["items"]
    assert len(issues) >= 5

    # 2. Create issue
    new_iss = {
        "issue_title": "हाजीपुर औद्योगिक क्षेत्र ड्रेनेज ओवरफ्लो एवं सड़क मरम्मत मांग",
        "issue_description": "हाजीपुर फेज-2 इंडस्ट्रियल एरिया में बारिश के पानी की निकासी न होने से 15 फैक्ट्रियों के परिसर में पानी भरा।",
        "issue_category": "URBAN_DEVELOPMENT",
        "district_code": "VAIS",
        "district_name": "Vaishali",
        "department_code": "IND",
        "department_name": "Industries Department",
        "severity": "HIGH",
    }
    create_res = client.post("/api/v1/media-intelligence/issues", json=new_iss)
    assert create_res.status_code == 201
    iss_id = create_res.json()["data"]["issue_id"]

    # 3. Update status
    status_res = client.put(
        f"/api/v1/media-intelligence/issues/{iss_id}/status",
        json={"status": "Response in Progress", "remarks": "BIADA team deployed super-sucker machines."},
    )
    assert status_res.status_code == 200
    assert status_res.json()["data"]["status"] == "Response in Progress"

    # 4. Detail view
    detail_res = client.get(f"/api/v1/media-intelligence/issues/{iss_id}")
    assert detail_res.status_code == 200
    assert len(detail_res.json()["data"]["timeline"]) >= 2


def test_issue_clusters_operations():
    res = client.get("/api/v1/media-intelligence/clusters")
    assert res.status_code == 200
    clusters = res.json()["data"]
    assert len(clusters) > 0

    first_cluster = clusters[0]["cluster_id"]
    assoc_res = client.post(
        f"/api/v1/media-intelligence/clusters/{first_cluster}/associate",
        json={"article_id": "ART-2026-001"},
    )
    assert assoc_res.status_code == 200
    assert assoc_res.json()["data"]["success"] is True


def test_emerging_issues_and_rules():
    res = client.get("/api/v1/media-intelligence/emerging-issues")
    assert res.status_code == 200
    emerging = res.json()["data"]
    assert len(emerging) > 0
    for item in emerging:
        assert item["is_emerging"] is True

    rules_res = client.get("/api/v1/media-intelligence/emerging-issues/rules")
    assert rules_res.status_code == 200
    rules = rules_res.json()["data"]
    assert len(rules) >= 4


def test_district_and_department_analytics():
    # 38 districts
    dist_res = client.get("/api/v1/media-intelligence/analytics/districts")
    assert dist_res.status_code == 200
    districts = dist_res.json()["data"]
    assert len(districts) == 38

    # 12 departments
    dept_res = client.get("/api/v1/media-intelligence/analytics/departments")
    assert dept_res.status_code == 200
    departments = dept_res.json()["data"]
    assert len(departments) >= 10


def test_narratives_and_sentiment():
    narr_res = client.get("/api/v1/media-intelligence/narratives")
    assert narr_res.status_code == 200
    narratives = narr_res.json()["data"]
    assert len(narratives) >= 4

    sent_res = client.get("/api/v1/media-intelligence/sentiment")
    assert sent_res.status_code == 200
    sent = sent_res.json()["data"]
    assert "sentiment_distribution" in sent
    assert "methodology" in sent


def test_government_responses_and_verification():
    # 1. Responses
    res_list = client.get("/api/v1/media-intelligence/responses")
    assert res_list.status_code == 200
    assert len(res_list.json()["data"]) > 0

    new_resp = {
        "related_issue_id": "ISS-2026-003",
        "department_code": "RCD",
        "department_name": "Road Construction Department",
        "response_description": "ड्रेनेज चैनल गाद मुक्त कर एनएच-80 पर यातायात सामान्य किया गया।",
        "response_type": "Service Restoration",
        "response_source": "Executive Engineer RCD Bhagalpur Memo #29",
    }
    create_resp = client.post("/api/v1/media-intelligence/responses", json=new_resp)
    assert create_resp.status_code == 201

    # 2. Claim Verifications
    vrf_list = client.get("/api/v1/media-intelligence/verification")
    assert vrf_list.status_code == 200
    assert len(vrf_list.json()["data"]) > 0

    new_vrf = {
        "claim_text": "मुंगेर गंगा पुल पर दरार की वायरल तस्वीर",
        "claim_source": "Social Media Platform",
        "review_status": "Contradicted by Evidence",
        "evidence_text": "NHAI मुख्य अभियंता की तकनीकी जांच में संरचना पूरी तरह सुरक्षित पाई गई।",
        "reviewer_name": "State Fact-Check Desk",
    }
    create_vrf = client.post("/api/v1/media-intelligence/verification", json=new_vrf)
    assert create_vrf.status_code == 201


def test_categories_and_reports():
    cat_res = client.get("/api/v1/media-intelligence/categories")
    assert cat_res.status_code == 200
    assert len(cat_res.json()["data"]) >= 15

    rep_res = client.get("/api/v1/media-intelligence/reports")
    assert rep_res.status_code == 200
    rep_data = rep_res.json()["data"]
    assert "report_title" in rep_data
    assert "top_emerging_issues" in rep_data
    assert "kpi_overview" in rep_data
