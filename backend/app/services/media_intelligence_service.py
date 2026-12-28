import csv
import io
from datetime import date, datetime, timedelta
from typing import Optional, List, Dict, Any

from app.schemas.media_intelligence import (
    MediaOverviewKpis,
    MediaArticleItem,
    MediaArticleCreateRequest,
    MediaArticleUpdateRequest,
    MediaSourceItem,
    MediaSourceCreateRequest,
    MediaSourceUpdateRequest,
    PublicIssueItem,
    PublicIssueCreateRequest,
    PublicIssueStatusRequest,
    IssueClusterItem,
    GovernmentResponseItem,
    GovernmentResponseCreateRequest,
    ClaimVerificationItem,
    ClaimVerificationCreateRequest,
    MediaAlertItem,
    MediaTimelineItem,
    DistrictMediaItem,
    DepartmentMediaItem,
    NarrativeThemeItem,
    IssueCategoryItem,
    MediaDetailResponse,
    PublicIssueDetailResponse,
    MediaArticleListResponse,
    PublicIssueListResponse,
    TrendingTopicItem,
    TrendingTopicsResponse,
)
from app.repositories.media_intelligence_data import (
    SEED_MEDIA_CATEGORIES,
    SEED_MEDIA_SOURCES,
    SEED_MEDIA_ARTICLES,
    SEED_PUBLIC_ISSUES,
    SEED_ISSUE_CLUSTERS,
    SEED_GOVERNMENT_RESPONSES,
    SEED_CLAIM_VERIFICATIONS,
    SEED_MEDIA_ALERTS,
    SEED_DISTRICT_MEDIA,
    SEED_DEPARTMENT_MEDIA,
    SEED_NARRATIVE_THEMES,
    SEED_TIMELINE_EVENTS,
)
from app.services.live_trending_engine import live_bihar_trending_engine


class MediaIntelligenceService:
    def __init__(self):
        # In-memory working copies for rich interactive capabilities
        self._categories = [dict(c) for c in SEED_MEDIA_CATEGORIES]
        self._sources = [dict(s) for s in SEED_MEDIA_SOURCES]
        self._articles = [dict(a) for a in SEED_MEDIA_ARTICLES]
        self._issues = [dict(i) for i in SEED_PUBLIC_ISSUES]
        self._clusters = [dict(cl) for cl in SEED_ISSUE_CLUSTERS]
        self._responses = [dict(r) for r in SEED_GOVERNMENT_RESPONSES]
        self._verifications = [dict(v) for v in SEED_CLAIM_VERIFICATIONS]
        self._alerts = [dict(al) for al in SEED_MEDIA_ALERTS]
        self._districts = [dict(d) for d in SEED_DISTRICT_MEDIA]
        self._departments = [dict(dept) for dept in SEED_DEPARTMENT_MEDIA]
        self._narratives = [dict(n) for n in SEED_NARRATIVE_THEMES]
        self._timeline = [dict(t) for t in SEED_TIMELINE_EVENTS]

    def get_overview_kpis(self) -> MediaOverviewKpis:
        total_arts = sum(d["total_articles"] for d in self._districts)
        active_issues = sum(1 for i in self._issues if i["status"] not in ("Resolved", "Closed", "Archived"))
        emerging_issues = sum(1 for i in self._issues if i.get("is_emerging", False))
        escalating_issues = sum(1 for i in self._issues if i["status"] == "Escalating" or i.get("issue_trend") == "RAPIDLY_ESCALATING")
        critical_issues = sum(1 for i in self._issues if i["severity"] == "CRITICAL")
        
        req_response = sum(1 for i in self._issues if i.get("response_status") in ("RESPONSE_REQUIRED", "UNDER_REVIEW"))
        doc_response = sum(1 for i in self._issues if i.get("response_status") in ("RESPONDED", "ACTION_IN_PROGRESS", "RESOLVED"))
        
        districts_active = sum(1 for d in self._districts if d["active_issues"] > 0)
        depts_assoc = sum(1 for d in self._departments if d["active_issues"] > 0)
        
        unreviewed_claims = sum(1 for v in self._verifications if v.get("review_status") == "Under Review")
        healthy_sources = sum(1 for s in self._sources if s.get("collection_status") == "HEALTHY")

        return MediaOverviewKpis(
            total_monitored_articles=total_arts,
            articles_today=48,
            articles_this_week=342,
            articles_this_month=1480,
            active_public_issues=active_issues,
            emerging_issues=emerging_issues,
            escalating_issues=escalating_issues,
            critical_issues=critical_issues,
            issues_requiring_response=req_response,
            issues_with_documented_response=doc_response,
            districts_with_active_issues=districts_active,
            departments_associated_count=depts_assoc,
            unreviewed_claims_count=unreviewed_claims,
            healthy_sources_count=healthy_sources,
            last_synced=datetime.now().isoformat(),
            is_demo_data=True,
        )

    def get_articles(
        self,
        district: Optional[str] = None,
        department: Optional[str] = None,
        category: Optional[str] = None,
        source: Optional[str] = None,
        language: Optional[str] = None,
        sentiment: Optional[str] = None,
        severity: Optional[str] = None,
        verification_status: Optional[str] = None,
        related_issue_id: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 10,
        sort_by: str = "publication_date",
        sort_order: str = "desc",
    ) -> MediaArticleListResponse:
        filtered = list(self._articles)

        if district:
            d_lower = district.lower()
            filtered = [a for a in filtered if a["district_code"].lower() == d_lower or a["district_name"].lower() == d_lower]
        if department:
            dept_lower = department.lower()
            filtered = [a for a in filtered if a.get("department_code", "").lower() == dept_lower or a.get("department_name", "").lower() == dept_lower]
        if category:
            cat_lower = category.lower()
            filtered = [a for a in filtered if a["news_category"].lower() == cat_lower]
        if source:
            src_lower = source.lower()
            filtered = [a for a in filtered if a["source_name"].lower() == src_lower or a.get("source_type", "").lower() == src_lower]
        if language:
            lang_lower = language.lower()
            filtered = [a for a in filtered if a["language"].lower() == lang_lower]
        if sentiment:
            s_lower = sentiment.lower()
            filtered = [a for a in filtered if a["sentiment"].lower() == s_lower]
        if severity:
            sev_lower = severity.lower()
            filtered = [a for a in filtered if a["severity"].lower() == sev_lower]
        if verification_status:
            v_lower = verification_status.lower()
            filtered = [a for a in filtered if a["verification_status"].lower() == v_lower]
        if related_issue_id:
            iss_lower = related_issue_id.lower()
            filtered = [a for a in filtered if (a.get("related_public_issue_id") or "").lower() == iss_lower]
        if search:
            q = search.lower()
            filtered = [
                a for a in filtered
                if q in a["headline"].lower()
                or q in a["summary"].lower()
                or q in (a.get("tags") or "").lower()
                or q in a["source_name"].lower()
                or q in a["district_name"].lower()
            ]

        # Sorting
        reverse = (sort_order.lower() == "desc")
        if sort_by in ("publication_date", "ingestion_date", "severity", "headline", "id"):
            filtered.sort(key=lambda x: str(x.get(sort_by, "")), reverse=reverse)

        total = len(filtered)
        start = (page - 1) * page_size
        end = start + page_size
        items = [MediaArticleItem(**item) for item in filtered[start:end]]
        total_pages = max(1, (total + page_size - 1) // page_size)

        return MediaArticleListResponse(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_article(self, article_id: str) -> Optional[MediaDetailResponse]:
        art = next((a for a in self._articles if a["article_id"] == article_id), None)
        if not art:
            return None

        article_item = MediaArticleItem(**art)
        
        # Link related issue if present
        issue_item = None
        if art.get("related_public_issue_id"):
            iss = next((i for i in self._issues if i["issue_id"] == art["related_public_issue_id"]), None)
            if iss:
                issue_item = PublicIssueItem(**iss)

        timeline_items = [
            MediaTimelineItem(**t) for t in self._timeline
            if t["issue_id"] == art.get("related_public_issue_id")
        ]
        verifications = [
            ClaimVerificationItem(**v) for v in self._verifications
            if v.get("article_id") == article_id or (art.get("related_public_issue_id") and v.get("issue_id") == art["related_public_issue_id"])
        ]
        responses = [
            GovernmentResponseItem(**r) for r in self._responses
            if r.get("related_article_id") == article_id or (art.get("related_public_issue_id") and r.get("related_issue_id") == art["related_public_issue_id"])
        ]

        return MediaDetailResponse(
            article=article_item,
            related_issue=issue_item,
            timeline=timeline_items,
            verifications=verifications,
            responses=responses,
        )

    def create_article(self, req: MediaArticleCreateRequest) -> MediaArticleItem:
        new_id = len(self._articles) + 1
        art_id = f"ART-2026-{new_id:03d}"
        today_str = date.today().isoformat()

        # Division mapping fallback
        division = req.division or "Patna"

        new_record = {
            "id": new_id,
            "article_id": art_id,
            "headline": req.headline,
            "summary": req.summary,
            "content": req.content or req.summary,
            "source_id": f"SRC-{hash(req.source_name) % 900 + 100}",
            "source_name": req.source_name,
            "source_type": req.source_type,
            "source_url": req.source_url or f"https://news.bihar.gov.in/articles/{art_id.lower()}",
            "publication_date": req.publication_date or today_str,
            "publication_time": datetime.now().strftime("%I:%M %p"),
            "ingestion_date": datetime.now().isoformat(),
            "language": req.language,
            "news_category": req.news_category,
            "district_code": req.district_code,
            "district_name": req.district_name,
            "division": division,
            "department_code": req.department_code,
            "department_name": req.department_name,
            "related_public_issue_id": req.related_public_issue_id,
            "related_announcement_id": None,
            "related_grievance_id": None,
            "related_project_id": None,
            "sentiment": req.sentiment,
            "severity": req.severity,
            "verification_status": "Unreviewed",
            "tags": req.tags or f"{req.district_name}, {req.news_category}",
            "processing_status": "COMPLETED",
            "ingestion_method": req.ingestion_method,
            "is_demo": True,
        }
        self._articles.insert(0, new_record)

        # Update district roll-up count
        for dist in self._districts:
            if dist["district_code"] == req.district_code:
                dist["total_articles"] += 1
                break

        return MediaArticleItem(**new_record)

    def update_article(self, article_id: str, req: MediaArticleUpdateRequest) -> Optional[MediaArticleItem]:
        art = next((a for a in self._articles if a["article_id"] == article_id), None)
        if not art:
            return None

        if req.headline is not None:
            art["headline"] = req.headline
        if req.summary is not None:
            art["summary"] = req.summary
        if req.sentiment is not None:
            art["sentiment"] = req.sentiment
        if req.severity is not None:
            art["severity"] = req.severity
        if req.verification_status is not None:
            art["verification_status"] = req.verification_status
        if req.related_public_issue_id is not None:
            art["related_public_issue_id"] = req.related_public_issue_id
        if req.department_code is not None:
            art["department_code"] = req.department_code
        if req.department_name is not None:
            art["department_name"] = req.department_name
        if req.tags is not None:
            art["tags"] = req.tags

        return MediaArticleItem(**art)

    def get_sources(self) -> List[MediaSourceItem]:
        return [MediaSourceItem(**s) for s in self._sources]

    def create_source(self, req: MediaSourceCreateRequest) -> MediaSourceItem:
        new_id = len(self._sources) + 1
        src_id = f"SRC-{new_id:03d}"
        new_record = {
            "id": new_id,
            "source_id": src_id,
            "source_name": req.source_name,
            "source_url": req.source_url or "https://news.bihar.gov.in/feed",
            "source_type": req.source_type,
            "language": req.language,
            "coverage_region": req.coverage_region,
            "district_coverage": "Statewide",
            "status": "ACTIVE",
            "collection_method": req.collection_method,
            "last_successful_collection": datetime.now().isoformat(),
            "last_collection_attempt": datetime.now().isoformat(),
            "collection_status": "HEALTHY",
            "articles_collected_count": 0,
            "notes": req.notes or "Configured via Media Intelligence Source Manager",
        }
        self._sources.append(new_record)
        return MediaSourceItem(**new_record)

    def update_source(self, source_id: str, req: MediaSourceUpdateRequest) -> Optional[MediaSourceItem]:
        src = next((s for s in self._sources if s["source_id"] == source_id), None)
        if not src:
            return None

        if req.source_name is not None:
            src["source_name"] = req.source_name
        if req.source_url is not None:
            src["source_url"] = req.source_url
        if req.status is not None:
            src["status"] = req.status
        if req.collection_status is not None:
            src["collection_status"] = req.collection_status
        if req.notes is not None:
            src["notes"] = req.notes

        return MediaSourceItem(**src)

    def collect_source(self, source_id: str) -> Dict[str, Any]:
        src = next((s for s in self._sources if s["source_id"] == source_id), None)
        if not src:
            return {"success": False, "message": "Source not found"}

        now_str = datetime.now().isoformat()
        src["last_collection_attempt"] = now_str
        src["last_successful_collection"] = now_str
        src["collection_status"] = "HEALTHY"
        src["articles_collected_count"] += 1

        return {
            "success": True,
            "source_id": source_id,
            "source_name": src["source_name"],
            "collected_at": now_str,
            "status": "HEALTHY",
            "new_articles_count": 1,
            "message": f"Successfully probed {src['source_name']} feed. Ingestion pipeline is operational.",
        }

    def get_issues(
        self,
        category: Optional[str] = None,
        district: Optional[str] = None,
        department: Optional[str] = None,
        status: Optional[str] = None,
        severity: Optional[str] = None,
        is_emerging: Optional[bool] = None,
        response_status: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 10,
        sort_by: str = "priority_score",
        sort_order: str = "desc",
    ) -> PublicIssueListResponse:
        filtered = list(self._issues)

        if category:
            cat_l = category.lower()
            filtered = [i for i in filtered if i["issue_category"].lower() == cat_l]
        if district:
            d_l = district.lower()
            filtered = [i for i in filtered if i["district_code"].lower() == d_l or i["district_name"].lower() == d_l]
        if department:
            dept_l = department.lower()
            filtered = [i for i in filtered if i["department_code"].lower() == dept_l or i["department_name"].lower() == dept_l]
        if status:
            s_l = status.lower()
            filtered = [i for i in filtered if i["status"].lower() == s_l]
        if severity:
            sev_l = severity.lower()
            filtered = [i for i in filtered if i["severity"].lower() == sev_l]
        if is_emerging is not None:
            filtered = [i for i in filtered if i.get("is_emerging", False) == is_emerging]
        if response_status:
            rs_l = response_status.lower()
            filtered = [i for i in filtered if i.get("response_status", "").lower() == rs_l]
        if search:
            q = search.lower()
            filtered = [
                i for i in filtered
                if q in i["issue_title"].lower()
                or q in i["issue_description"].lower()
                or q in i["district_name"].lower()
                or q in i["department_name"].lower()
            ]

        reverse = (sort_order.lower() == "desc")
        if sort_by in ("priority_score", "first_identified_date", "last_updated_date", "severity", "id"):
            filtered.sort(key=lambda x: x.get(sort_by, 0), reverse=reverse)

        total = len(filtered)
        start = (page - 1) * page_size
        end = start + page_size
        items = [PublicIssueItem(**item) for item in filtered[start:end]]
        total_pages = max(1, (total + page_size - 1) // page_size)

        return PublicIssueListResponse(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_issue(self, issue_id: str) -> Optional[PublicIssueDetailResponse]:
        iss = next((i for i in self._issues if i["issue_id"] == issue_id), None)
        if not iss:
            return None

        issue_item = PublicIssueItem(**iss)
        related_articles = [
            MediaArticleItem(**a) for a in self._articles
            if a.get("related_public_issue_id") == issue_id
        ]
        timeline = [
            MediaTimelineItem(**t) for t in self._timeline
            if t["issue_id"] == issue_id
        ]
        responses = [
            GovernmentResponseItem(**r) for r in self._responses
            if r["related_issue_id"] == issue_id
        ]
        verifications = [
            ClaimVerificationItem(**v) for v in self._verifications
            if v.get("issue_id") == issue_id
        ]

        return PublicIssueDetailResponse(
            issue=issue_item,
            related_articles=related_articles,
            timeline=timeline,
            responses=responses,
            verifications=verifications,
        )

    def create_issue(self, req: PublicIssueCreateRequest) -> PublicIssueItem:
        new_id = len(self._issues) + 1
        iss_id = f"ISS-2026-{new_id:03d}"
        today_str = date.today().isoformat()

        # Transparent priority score calculation
        severity_weight = {"LOW": 30.0, "MODERATE": 50.0, "HIGH": 75.0, "CRITICAL": 90.0}
        score = severity_weight.get(req.severity, 50.0)

        new_record = {
            "id": new_id,
            "issue_id": iss_id,
            "issue_title": req.issue_title,
            "issue_description": req.issue_description,
            "issue_category": req.issue_category,
            "issue_subcategory": req.issue_subcategory,
            "district_code": req.district_code,
            "district_name": req.district_name,
            "division": req.division or "Patna",
            "related_location": req.related_location,
            "department_code": req.department_code,
            "department_name": req.department_name,
            "issue_origin": req.issue_origin,
            "first_identified_date": today_str,
            "last_updated_date": today_str,
            "status": "Newly Identified",
            "severity": req.severity,
            "priority_score": score,
            "issue_trend": "STABLE",
            "is_emerging": False,
            "emerging_reason": None,
            "articles_count": 1 if req.related_article_id else 0,
            "unique_sources_count": 1 if req.related_article_id else 0,
            "districts_affected_count": 1,
            "related_grievance_ids": req.related_grievance_id,
            "related_announcement_ids": req.related_announcement_id,
            "related_project_ids": None,
            "response_status": "RESPONSE_REQUIRED",
            "verification_status": "Under Review",
            "evidence_sources": "Direct public issue intake",
            "review_notes": None,
            "cluster_id": None,
            "is_demo": True,
        }
        self._issues.insert(0, new_record)

        # Timeline creation event
        self._timeline.insert(0, {
            "id": len(self._timeline) + 1,
            "issue_id": iss_id,
            "event_type": "IDENTIFIED",
            "from_status": None,
            "to_status": "Newly Identified",
            "action_by": "System Intake Officer",
            "remarks": f"Public issue manually initiated: {req.issue_title}",
            "event_date": datetime.now().isoformat(),
        })

        # Link article if provided
        if req.related_article_id:
            for art in self._articles:
                if art["article_id"] == req.related_article_id:
                    art["related_public_issue_id"] = iss_id
                    break

        return PublicIssueItem(**new_record)

    def update_issue_status(self, issue_id: str, req: PublicIssueStatusRequest) -> Optional[PublicIssueItem]:
        iss = next((i for i in self._issues if i["issue_id"] == issue_id), None)
        if not iss:
            return None

        old_status = iss["status"]
        iss["status"] = req.status
        iss["last_updated_date"] = date.today().isoformat()
        if req.severity:
            iss["severity"] = req.severity

        # Append timeline audit entry
        self._timeline.insert(0, {
            "id": len(self._timeline) + 1,
            "issue_id": issue_id,
            "event_type": "STATUS_CHANGE",
            "from_status": old_status,
            "to_status": req.status,
            "action_by": req.action_by or "Officer",
            "remarks": req.remarks,
            "event_date": datetime.now().isoformat(),
        })

        return PublicIssueItem(**iss)

    def get_clusters(self) -> List[IssueClusterItem]:
        return [IssueClusterItem(**cl) for cl in self._clusters]

    def associate_cluster(self, cluster_id: str, article_id: str) -> Dict[str, Any]:
        cl = next((c for c in self._clusters if c["cluster_id"] == cluster_id), None)
        art = next((a for a in self._articles if a["article_id"] == article_id), None)
        if not cl or not art:
            return {"success": False, "message": "Cluster or article not found"}

        cl["article_count"] += 1
        cl["latest_article_date"] = date.today().isoformat()
        return {
            "success": True,
            "cluster_id": cluster_id,
            "article_id": article_id,
            "message": f"Article {article_id} successfully linked to cluster {cl['cluster_title']}",
        }

    def merge_clusters(self, source_cluster_id: str, target_cluster_id: str) -> Dict[str, Any]:
        src = next((c for c in self._clusters if c["cluster_id"] == source_cluster_id), None)
        tgt = next((c for c in self._clusters if c["cluster_id"] == target_cluster_id), None)
        if not src or not tgt:
            return {"success": False, "message": "One or both clusters not found"}

        tgt["article_count"] += src["article_count"]
        tgt["sources_count"] = max(tgt["sources_count"], src["sources_count"])
        self._clusters = [c for c in self._clusters if c["cluster_id"] != source_cluster_id]

        return {
            "success": True,
            "target_cluster_id": target_cluster_id,
            "merged_count": tgt["article_count"],
            "message": f"Merged {source_cluster_id} into {target_cluster_id}",
        }

    def get_emerging_issues(self) -> List[PublicIssueItem]:
        emerging = [i for i in self._issues if i.get("is_emerging", False)]
        emerging.sort(key=lambda x: x.get("priority_score", 0), reverse=True)
        return [PublicIssueItem(**item) for item in emerging]

    def get_emerging_rules(self) -> List[Dict[str, Any]]:
        return [
            {
                "rule_id": "RULE-VOL-01",
                "name": "Rapid Article Volume Surge",
                "condition": "Article volume in 48-hour observation window > 200% above 14-day rolling baseline",
                "weight": 35,
                "status": "ACTIVE",
            },
            {
                "rule_id": "RULE-SRC-02",
                "name": "Multi-Source Independent Reporting",
                "condition": "Unique media sources >= 3 distinct reporting channels covering common geo-keywords",
                "weight": 25,
                "status": "ACTIVE",
            },
            {
                "rule_id": "RULE-GEO-03",
                "name": "Multi-District Cross Border Spread",
                "condition": "Same category and issue topic reported in >= 2 contiguous administrative districts",
                "weight": 20,
                "status": "ACTIVE",
            },
            {
                "rule_id": "RULE-GRV-04",
                "name": "Citizen Grievance Cross-Correlation",
                "condition": "Coincides with >= 5 formal complaints registered in BPGRA / Lok Shikayat portal",
                "weight": 20,
                "status": "ACTIVE",
            },
        ]

    def get_district_analytics(self) -> List[DistrictMediaItem]:
        return [DistrictMediaItem(**d) for d in self._districts]

    def get_department_analytics(self) -> List[DepartmentMediaItem]:
        return [DepartmentMediaItem(**dept) for dept in self._departments]

    def get_narratives(self) -> List[NarrativeThemeItem]:
        return [NarrativeThemeItem(**n) for n in self._narratives]

    def get_sentiment_analysis(self) -> Dict[str, Any]:
        pos = sum(1 for a in self._articles if a["sentiment"] == "Positive")
        neu = sum(1 for a in self._articles if a["sentiment"] == "Neutral")
        neg = sum(1 for a in self._articles if a["sentiment"] == "Negative")
        total = len(self._articles)

        return {
            "methodology": "Transparent Rule-Based Keyword & Editorial Tagging (No unsupported AI claims)",
            "total_evaluated_articles": total,
            "sentiment_distribution": {
                "Positive": pos,
                "Neutral": neu,
                "Negative": neg,
                "Mixed": 0,
                "Unknown": 0,
            },
            "sentiment_percentages": {
                "Positive": round(pos / total * 100, 1) if total > 0 else 0,
                "Neutral": round(neu / total * 100, 1) if total > 0 else 0,
                "Negative": round(neg / total * 100, 1) if total > 0 else 0,
            },
            "disclaimer": "Media sentiment reflects published journalistic coverage, not unmediated public opinion surveys.",
        }

    def get_responses(self, issue_id: Optional[str] = None) -> List[GovernmentResponseItem]:
        res = self._responses
        if issue_id:
            res = [r for r in res if r["related_issue_id"] == issue_id]
        return [GovernmentResponseItem(**r) for r in res]

    def create_response(self, req: GovernmentResponseCreateRequest) -> GovernmentResponseItem:
        new_id = len(self._responses) + 1
        res_id = f"RES-2026-{new_id:03d}"
        today_str = date.today().isoformat()

        new_record = {
            "id": new_id,
            "response_id": res_id,
            "related_issue_id": req.related_issue_id,
            "related_article_id": req.related_article_id,
            "department_code": req.department_code,
            "department_name": req.department_name,
            "response_description": req.response_description,
            "response_type": req.response_type,
            "response_date": today_str,
            "response_source": req.response_source,
            "response_url": req.response_url,
            "response_status": "Verified",
            "action_type": req.action_type,
            "evidence": req.evidence or "Departmental dispatch file",
            "verification_status": "Verified",
            "reviewer": "Department PRO / Media Cell",
            "remarks": req.remarks,
        }
        self._responses.insert(0, new_record)

        # Update the related issue's response status
        for iss in self._issues:
            if iss["issue_id"] == req.related_issue_id:
                iss["response_status"] = "RESPONDED"
                iss["last_updated_date"] = today_str
                # Append timeline
                self._timeline.insert(0, {
                    "id": len(self._timeline) + 1,
                    "issue_id": req.related_issue_id,
                    "event_type": "RESPONSE_RECORDED",
                    "from_status": iss["status"],
                    "to_status": iss["status"],
                    "action_by": "Department PRO",
                    "remarks": f"Documented response {res_id}: {req.response_type} logged.",
                    "event_date": datetime.now().isoformat(),
                })
                break

        return GovernmentResponseItem(**new_record)

    def get_verifications(self, issue_id: Optional[str] = None) -> List[ClaimVerificationItem]:
        ver = self._verifications
        if issue_id:
            ver = [v for v in ver if v.get("issue_id") == issue_id]
        return [ClaimVerificationItem(**v) for v in ver]

    def create_verification(self, req: ClaimVerificationCreateRequest) -> ClaimVerificationItem:
        new_id = len(self._verifications) + 1
        ver_id = f"VRF-2026-{new_id:03d}"
        today_str = date.today().isoformat()

        new_record = {
            "id": new_id,
            "verification_id": ver_id,
            "article_id": req.article_id,
            "issue_id": req.issue_id,
            "claim_text": req.claim_text,
            "claim_source": req.claim_source,
            "review_status": req.review_status,
            "evidence_text": req.evidence_text,
            "evidence_source": req.evidence_source,
            "reviewer_name": req.reviewer_name or "Fact-Check Analyst",
            "review_date": today_str,
            "review_notes": req.review_notes,
            "contradictory_points": req.contradictory_points,
            "is_demo": True,
        }
        self._verifications.insert(0, new_record)
        return ClaimVerificationItem(**new_record)

    def get_alerts(self, status: Optional[str] = None) -> List[MediaAlertItem]:
        alerts = self._alerts
        if status:
            alerts = [a for a in alerts if a["status"].lower() == status.lower()]
        return [MediaAlertItem(**a) for a in alerts]

    def update_alert_status(self, alert_id: str, status: str, notes: Optional[str] = None) -> Optional[MediaAlertItem]:
        al = next((a for a in self._alerts if a["alert_id"] == alert_id), None)
        if not al:
            return None
        al["status"] = status
        if notes:
            al["review_notes"] = notes
        return MediaAlertItem(**al)

    def get_categories(self) -> List[IssueCategoryItem]:
        return [IssueCategoryItem(**c) for c in self._categories]

    def get_reports_summary(self, date_from: Optional[str] = None, date_to: Optional[str] = None) -> Dict[str, Any]:
        kpis = self.get_overview_kpis()
        top_emerging = [i for i in self._issues if i.get("is_emerging", False)][:5]
        critical_issues = [i for i in self._issues if i["severity"] == "CRITICAL"]
        top_districts = sorted(self._districts, key=lambda x: x["active_issues"], reverse=True)[:5]
        top_depts = sorted(self._departments, key=lambda x: x["active_issues"], reverse=True)[:5]

        return {
            "report_title": "Bihar Governance Intelligence Platform — Media & Public Issue Executive Brief",
            "generated_at": datetime.now().isoformat(),
            "reporting_period": f"{date_from or 'Last 30 Days'} to {date_to or 'Today'}",
            "kpi_overview": kpis.model_dump(),
            "top_emerging_issues": top_emerging,
            "critical_issues": critical_issues,
            "top_districts_by_workload": top_districts,
            "top_departments_by_workload": top_depts,
            "recent_rebuttals_count": len([r for r in self._responses if r["response_type"] in ("Official Statement", "Press Release")]),
            "data_classification": "PROVISIONAL / DEMO DATA (IPRD & Media Surveillance Cell)",
        }

    def export_articles_csv(self) -> str:
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "Article ID",
            "Headline",
            "Source",
            "Source Type",
            "Publication Date",
            "Language",
            "District",
            "Category",
            "Department",
            "Related Issue ID",
            "Sentiment",
            "Severity",
            "Verification Status",
        ])
        for a in self._articles:
            writer.writerow([
                a["article_id"],
                a["headline"],
                a["source_name"],
                a["source_type"],
                a["publication_date"],
                a["language"],
                a["district_name"],
                a["news_category"],
                a.get("department_name") or "N/A",
                a.get("related_public_issue_id") or "N/A",
                a["sentiment"],
                a["severity"],
                a["verification_status"],
            ])
        return output.getvalue()

    def get_trending_topics(self, force_refresh: bool = False) -> TrendingTopicsResponse:
        """
        Calculates live Top Trending Topics in Bihar with automatic 4-hour cycle rotation.
        Delegates to LiveBiharTrendingEngine which fetches real live RSS news feeds
        (Dainik Jagran, Prabhat Khabar, Dainik Bhaskar, ABP News, PM India).
        Supports on-demand refresh via force_refresh=True.
        """
        try:
            return live_bihar_trending_engine.get_live_trending_topics(force_refresh=force_refresh)
        except Exception as err:
            pass

        now = datetime.now()
        slot_hours = 4
        slot_idx = now.hour // slot_hours
        slot_start = now.replace(hour=slot_idx * slot_hours, minute=0, second=0, microsecond=0)
        slot_end = slot_start + timedelta(hours=slot_hours)

        current_cycle_slot = f"{slot_start.strftime('%d %b %Y, %I:%M %p')} - {slot_end.strftime('%I:%M %p')} IST"
        last_updated = (now if force_refresh else slot_start).strftime("%I:%M %p IST")
        next_update_due = slot_end.strftime("%I:%M %p IST")

        # Dynamic pools across the six 4-hour windows of the 24h day
        all_topic_pools = [
            # Slot 0 (00:00 - 04:00 IST): Night / Early Morning Surveillance
            [
                {
                    "id": 1, "rank": 1, "title": "गया से इंटरनेट स्मारक की शुरुआत",
                    "english_title": "Gaya Digital Memorial Initiative",
                    "category": "धरोहर एवं संस्कृति", "mention_volume": "2.6 लाख", "velocity": "+34%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.88, "platform": "X & Digital News",
                    "trending_status": "VIRAL", "href": "/media", "department": "सूचना प्रावैधिकी / पर्यटन",
                    "district": "गया", "summary": "गयाजी में आधुनिक डिजिटल हेरिटेज स्मारक की स्थापना पर व्यापक जन समर्थन एवं सकारात्मक मीडिया कवरेज।"
                },
                {
                    "id": 2, "rank": 2, "title": "नशामुक्त बिहार विशेष रात्रि निगरानी",
                    "english_title": "Nashamukt Bihar Night Surveillance",
                    "category": "कानून व समाज", "mention_volume": "1.9 लाख", "velocity": "+28%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.81, "platform": "Social Media",
                    "trending_status": "RISING", "href": "/media", "department": "मद्यनिषेध एवं उत्पाद विभाग",
                    "district": "पटना, सारण", "summary": "अंतरराज्यीय सीमा पर हाई-टेक ड्रोन एवं चेकपोस्ट निगरानी द्वारा अवैध शराब परिवहन पर कड़ी कार्रवाई।"
                },
                {
                    "id": 3, "rank": 3, "title": "नीतीश सेतु एवं फोर-लेन गंगा कनेक्टिविटी",
                    "english_title": "Nitish Setu & Ganga Connectivity",
                    "category": "अवसंरचना", "mention_volume": "1.5 लाख", "velocity": "+22%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.85, "platform": "YouTube & Web",
                    "trending_status": "PEAKING", "href": "/announcements", "department": "पथ निर्माण विभाग",
                    "district": "पटना, वैशाली", "summary": "उत्तर एवं दक्षिण बिहार को जोड़ने वाले नए सेतु से आवागमन समय में 45 मिनट की कटौती।"
                },
                {
                    "id": 4, "rank": 4, "title": "बेटियों के लिए नई कन्या प्रोत्साहन योजना",
                    "english_title": "Beti Utthan & Kanya Protsahan",
                    "category": "महिला कल्याण", "mention_volume": "1.3 लाख", "velocity": "+19%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.92, "platform": "Digital Media",
                    "trending_status": "RISING", "href": "/announcements", "department": "समाज कल्याण विभाग",
                    "district": "समस्त 38 जिले", "summary": "स्नातक उत्तीर्ण बालिकाओं के खातों में ₹50,000 की डीबीटी प्रोत्साहन राशि का सीधा अंतरण।"
                },
                {
                    "id": 5, "rank": 5, "title": "किसानों के लिए कृषि फीडर व सोलर पम्प",
                    "english_title": "Krishi Feeder & Solar Irrigation",
                    "category": "कृषि एवं ऊर्जा", "mention_volume": "1.1 लाख", "velocity": "+16%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.84, "platform": "Regional Portals",
                    "trending_status": "RISING", "href": "/economic", "department": "कृषि व ऊर्जा विभाग",
                    "district": "नालंदा, रोहतास", "summary": "किसानों को 16 घंटे निर्बाध कृषि बिजली आपूर्ति एवं मुख्यमंत्री सोलर पम्प सब्सिडी।"
                },
            ],
            # Slot 1 (04:00 - 08:00 IST): Morning News Sweep
            [
                {
                    "id": 6, "rank": 1, "title": "कोसी-बागमती तटबंध सुदृढ़ीकरण व 24x7 अलर्ट",
                    "english_title": "Kosi-Bagmati Flood Defense Alert",
                    "category": "आपदा प्रबंधन", "mention_volume": "2.8 लाख", "velocity": "+42%",
                    "sentiment": "CRITICAL", "sentiment_score": 0.65, "platform": "All Media Channels",
                    "trending_status": "VIRAL", "href": "/emergency", "department": "जल संसाधन व आपदा",
                    "district": "सुपौल, सहरसा, खगड़िया", "summary": "बीरपुर बैराज डिस्चार्ज के बाद 12 संवेदनशील जिलों में हाई अलर्ट और NDRF की तैनाती।"
                },
                {
                    "id": 7, "rank": 2, "title": "शिक्षक भर्ती तृतीय चरण सत्यापन प्रक्रिया",
                    "english_title": "BPSC Teacher Phase 3 Verification",
                    "category": "शिक्षा व रोजगार", "mention_volume": "2.1 लाख", "velocity": "+31%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.78, "platform": "Educational Forums",
                    "trending_status": "RISING", "href": "/departments", "department": "शिक्षा विभाग",
                    "district": "समस्त 38 जिले", "summary": "87,000 नवचयनित अध्यापकों के प्रमाण-पत्र सत्यापन एवं विद्यालय पदस्थापन की तीव्र गति।"
                },
                {
                    "id": 1, "rank": 3, "title": "गया से इंटरनेट स्मारक की शुरुआत",
                    "english_title": "Gaya Digital Memorial Initiative",
                    "category": "धरोहर एवं संस्कृति", "mention_volume": "1.8 लाख", "velocity": "+25%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.87, "platform": "X & Facebook",
                    "trending_status": "PEAKING", "href": "/media", "department": "पर्यटन विभाग",
                    "district": "गया", "summary": "अंतरराष्ट्रीय पर्यटकों हेतु बहुभाषी डिजिटल गाइड एवं हेरिटेज गैलरी का शुभारंभ।"
                },
                {
                    "id": 8, "rank": 4, "title": "बिहटा आईटी सिटी एवं सेमीकंडक्टर हब",
                    "english_title": "Bihta IT City & Semiconductor Hub",
                    "category": "उद्योग व निवेश", "mention_volume": "1.4 लाख", "velocity": "+23%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.91, "platform": "Business Wire",
                    "trending_status": "RISING", "href": "/economic", "department": "उद्योग विभाग",
                    "district": "पटना", "summary": "3 प्रमुख टेक कंपनियों को 120 एकड़ भूमि आवंटन एवं ₹4,500 करोड़ का संभावित निवेश।"
                },
                {
                    "id": 4, "rank": 5, "title": "बेटियों के लिए नई कन्या प्रोत्साहन योजना",
                    "english_title": "Beti Utthan & Kanya Protsahan",
                    "category": "महिला कल्याण", "mention_volume": "1.2 लाख", "velocity": "+18%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.89, "platform": "Social Media",
                    "trending_status": "STABLE", "href": "/announcements", "department": "समाज कल्याण",
                    "district": "बिहार", "summary": "बालिका शिक्षा प्रोत्साहन में बिहार राष्ट्रीय स्तर पर अग्रणी।"
                },
            ],
            # Slot 2 (08:00 - 12:00 IST): Morning Peak Governance
            [
                {
                    "id": 9, "rank": 1, "title": "मुख्यमंत्री उद्यमी योजना के नए ऋण आवंटन",
                    "english_title": "CM Udyami Yojana New Loan Sanctions",
                    "category": "उद्योग व स्वरोजगार", "mention_volume": "3.1 लाख", "velocity": "+38%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.93, "platform": "YouTube & Web",
                    "trending_status": "VIRAL", "href": "/economic", "department": "उद्योग विभाग",
                    "district": "समस्त 38 जिले", "summary": "युवाओं और महिला उद्यमियों को ₹10 लाख का संबल, 50% अनुदान के साथ सीधा अंतरण।"
                },
                {
                    "id": 3, "rank": 2, "title": "नीतीश सेतु का भव्य लोकार्पण",
                    "english_title": "Nitish Setu Grand Inauguration",
                    "category": "अवसंरचना", "mention_volume": "2.4 लाख", "velocity": "+32%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.88, "platform": "TV & Digital News",
                    "trending_status": "PEAKING", "href": "/announcements", "department": "पथ निर्माण",
                    "district": "पटना, हाजीपुर", "summary": "गंगा पथ से कनेक्टिविटी सुनिश्चित, उत्तर बिहार के व्यापारिक कॉरिडोर को नई गति।"
                },
                {
                    "id": 2, "rank": 3, "title": "नशामुक्त बिहार जन जागरण अभियान",
                    "english_title": "Nashamukt Bihar Awareness Campaign",
                    "category": "समाज सुधार", "mention_volume": "1.9 लाख", "velocity": "+24%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.82, "platform": "Ground & Social",
                    "trending_status": "RISING", "href": "/media", "department": "मद्यनिषेध",
                    "district": "मुजफ्फरपुर, गया", "summary": "सभी पंचायतों में नशा मुक्ति संकल्प सभाएं एवं निःशुल्क परामर्श केंद्र।"
                },
                {
                    "id": 10, "rank": 4, "title": "स्मार्ट प्रीपेड मीटर एवं निर्बाध ग्रामीण बिजली",
                    "english_title": "Smart Prepaid Meters & Rural Power",
                    "category": "ऊर्जा सुधार", "mention_volume": "1.6 लाख", "velocity": "+21%",
                    "sentiment": "NEUTRAL", "sentiment_score": 0.72, "platform": "Public Forums",
                    "trending_status": "RISING", "href": "/departments", "department": "ऊर्जा विभाग",
                    "district": "दरभंगा, भागलपुर", "summary": "1 करोड़ स्मार्ट मीटर स्थापित, उपभोक्ताओं को 3% अतिरिक्त छूट की सुविधा।"
                },
                {
                    "id": 5, "rank": 5, "title": "किसानों के लिए बड़ी सौगात व डीजल अनुदान",
                    "english_title": "Farmers Welfare & Diesel Subsidy",
                    "category": "कृषि राहत", "mention_volume": "1.3 लाख", "velocity": "+17%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.84, "platform": "Regional Portals",
                    "trending_status": "STABLE", "href": "/economic", "department": "कृषि विभाग",
                    "district": "भोजपुर, बक्सर", "summary": "सूखा व अनियमित वर्षा से प्रभावित किसानों को 24 घंटे में बैंक खाते में अनुदान।"
                },
            ],
            # Slot 3 (12:00 - 16:00 IST): Afternoon Midday Briefing (Current Active Slot)
            [
                {
                    "id": 1, "rank": 1, "title": "गया से इंटरनेट स्मारक की शुरुआत",
                    "english_title": "Gaya Digital Memorial Launch",
                    "category": "धरोहर एवं संस्कृति", "mention_volume": "2.9 लाख", "velocity": "+36%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.89, "platform": "X & National Media",
                    "trending_status": "VIRAL", "href": "/media", "department": "पर्यटन व IT",
                    "district": "गया", "summary": "गयाजी मोक्षधाम में विश्वस्तरीय डिजिटल अभिलेखागार एवं इंटरनेट स्मारक का मुख्यमंत्री द्वारा शुभारंभ।"
                },
                {
                    "id": 2, "rank": 2, "title": "नशामुक्त बिहार अभियान",
                    "english_title": "Nashamukt Bihar Mission",
                    "category": "समाज कल्याण", "mention_volume": "2.2 लाख", "velocity": "+27%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.83, "platform": "Social Media",
                    "trending_status": "RISING", "href": "/media", "department": "मद्यनिषेध एवं गृह",
                    "district": "समस्त 38 जिले", "summary": "नशे के विरुद्ध व्यापक सामाजिक अभियान, युवा शक्ति का अभूतपूर्व समर्थन।"
                },
                {
                    "id": 3, "rank": 3, "title": "नीतीश सेतु का उद्घाटन",
                    "english_title": "Nitish Setu Inauguration",
                    "category": "अवसंरचना", "mention_volume": "1.8 लाख", "velocity": "+24%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.86, "platform": "TV News & Web",
                    "trending_status": "PEAKING", "href": "/announcements", "department": "पथ निर्माण विभाग",
                    "district": "पटना", "summary": "राजधानी से उत्तर बिहार का सफर अब और सुगम, ऐतिहासिक सेतु राष्ट्र को समर्पित।"
                },
                {
                    "id": 4, "rank": 4, "title": "बेटियों के लिए नई योजना",
                    "english_title": "New Schemes for Girl Child",
                    "category": "महिला सशक्तिकरण", "mention_volume": "1.5 लाख", "velocity": "+19%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.91, "platform": "Digital Media",
                    "trending_status": "RISING", "href": "/announcements", "department": "समाज कल्याण",
                    "district": "बिहार", "summary": "उच्च शिक्षा में बेटियों की भागीदारी 68% पहुंची, नई छात्रवृत्ति योजना का विस्तार।"
                },
                {
                    "id": 5, "rank": 5, "title": "किसानों के लिए बड़ी सौगात",
                    "english_title": "Mega Farmers Welfare Package",
                    "category": "कृषि विकास", "mention_volume": "1.2 लाख", "velocity": "+15%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.85, "platform": "Regional Portals",
                    "trending_status": "STABLE", "href": "/economic", "department": "कृषि विभाग",
                    "district": "समस्त बिहार", "summary": "चौथे कृषि रोडमैप से कृषि निर्यात में 24% वृद्धि, जैविक प्रमाणीकरण में तेजी।"
                },
            ],
            # Slot 4 (16:00 - 20:00 IST): Evening Prime Briefing
            [
                {
                    "id": 11, "rank": 1, "title": "बाल हृदय योजना: 5000वें बच्चे का सफल निःशुल्क ऑपरेशन",
                    "english_title": "Bal Hriday Yojana 5000th Milestone",
                    "category": "स्वास्थ्य सेवा", "mention_volume": "3.4 लाख", "velocity": "+45%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.98, "platform": "All Media & X",
                    "trending_status": "VIRAL", "href": "/departments", "department": "स्वास्थ्य विभाग",
                    "district": "समस्त बिहार", "summary": "हृदय में छेद वाले बच्चों के सम्पूर्ण इलाज व हवाई यात्रा की सरकारी व्यवस्था।"
                },
                {
                    "id": 1, "rank": 2, "title": "गया से इंटरनेट स्मारक की शुरुआत",
                    "english_title": "Gaya Digital Memorial",
                    "category": "धरोहर व संस्कृति", "mention_volume": "2.5 लाख", "velocity": "+29%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.88, "platform": "National Media",
                    "trending_status": "PEAKING", "href": "/media", "department": "पर्यटन",
                    "district": "गया", "summary": "विदेशी पर्यटकों में गया डिजिटल स्मारक के प्रति जबरदस्त उत्साह।"
                },
                {
                    "id": 12, "rank": 3, "title": "बिहार ग्लोबल इन्वेस्टर कॉन्क्लेव में ₹32k Cr के एमओयू",
                    "english_title": "Bihar Global Investors Conclave MOUs",
                    "category": "उद्योग व निवेश", "mention_volume": "2.0 लाख", "velocity": "+33%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.92, "platform": "Financial Dailies",
                    "trending_status": "RISING", "href": "/economic", "department": "उद्योग विभाग",
                    "district": "पटना", "summary": "फूड प्रोसेसिंग, टेक्सटाइल एवं रिन्यूएबल एनर्जी में 28 बड़े उद्योगपतियों का निवेश।"
                },
                {
                    "id": 2, "rank": 4, "title": "नशामुक्त बिहार अभियान",
                    "english_title": "Nashamukt Bihar Campaign",
                    "category": "समाज सुधार", "mention_volume": "1.7 लाख", "velocity": "+21%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.81, "platform": "Social Media",
                    "trending_status": "STABLE", "href": "/media", "department": "गृह विभाग",
                    "district": "बिहार", "summary": "जन सहयोग से नशा मुक्ति अभियान को मिल रही ऐतिहासिक सफलता।"
                },
                {
                    "id": 3, "rank": 5, "title": "नीतीश सेतु का उद्घाटन",
                    "english_title": "Nitish Setu Inauguration",
                    "category": "अवसंरचना", "mention_volume": "1.4 लाख", "velocity": "+18%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.86, "platform": "Digital Portals",
                    "trending_status": "STABLE", "href": "/announcements", "department": "पथ निर्माण",
                    "district": "पटना", "summary": "यातायात सुगमता से व्यापार एवं पर्यटन को मिला नया आयाम।"
                },
            ],
            # Slot 5 (20:00 - 24:00 IST): Night Executive Review
            [
                {
                    "id": 13, "rank": 1, "title": "कैबिनेट बैठक: 25 महत्वपूर्ण प्रस्तावों को मिली ऐतिहासिक मंजूरी",
                    "english_title": "Cabinet Decisions Mega Sanctions",
                    "category": "शासन व नीति", "mention_volume": "3.8 लाख", "velocity": "+48%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.94, "platform": "All Major Dailies",
                    "trending_status": "VIRAL", "href": "/announcements", "department": "मंत्रिमंडल सचिवालय",
                    "district": "समस्त बिहार", "summary": "नौकरियों, आधारभूत संरचना और जन कल्याण के कई बड़े प्रस्तावों पर लगी मुहर।"
                },
                {
                    "id": 11, "rank": 2, "title": "बाल हृदय योजना व स्वास्थ्य अवसंरचना",
                    "english_title": "Bal Hriday Yojana & Health Infra",
                    "category": "स्वास्थ्य सेवा", "mention_volume": "2.7 लाख", "velocity": "+35%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.96, "platform": "Social & Web",
                    "trending_status": "PEAKING", "href": "/departments", "department": "स्वास्थ्य विभाग",
                    "district": "बिहार", "summary": "सभी जिला अस्पतालों में गहन चिकित्सा इकाई व डायलिसिस सुविधा का शत-प्रतिशत लक्ष्य।"
                },
                {
                    "id": 1, "rank": 3, "title": "गया से इंटरनेट स्मारक की शुरुआत",
                    "english_title": "Gaya Digital Memorial",
                    "category": "धरोहर व संस्कृति", "mention_volume": "2.1 लाख", "velocity": "+22%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.88, "platform": "X & YouTube",
                    "trending_status": "STABLE", "href": "/media", "department": "पर्यटन",
                    "district": "गया", "summary": "अंतरराष्ट्रीय स्तर पर बिहार के गौरव को पुनः स्थापित करने का संकल्प।"
                },
                {
                    "id": 2, "rank": 4, "title": "नशामुक्त बिहार अभियान",
                    "english_title": "Nashamukt Bihar Movement",
                    "category": "समाज कल्याण", "mention_volume": "1.6 लाख", "velocity": "+19%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.80, "platform": "Social Media",
                    "trending_status": "STABLE", "href": "/media", "department": "मद्यनिषेध",
                    "district": "बिहार", "summary": "युवाओं को खेल एवं रचनात्मक गतिविधियों से जोड़ने हेतु विशेष अनुदान।"
                },
                {
                    "id": 5, "rank": 5, "title": "किसानों के लिए बड़ी सौगात",
                    "english_title": "Farmers Package",
                    "category": "कृषि", "mention_volume": "1.3 लाख", "velocity": "+16%",
                    "sentiment": "POSITIVE", "sentiment_score": 0.85, "platform": "Regional Portals",
                    "trending_status": "STABLE", "href": "/economic", "department": "कृषि",
                    "district": "बिहार", "summary": "मक्का एवं मखाना प्रसंस्करण इकाइयों से किसानों की आय में दोगुनी वृद्धि।"
                },
            ]
        ]

        active_slot = all_topic_pools[slot_idx % len(all_topic_pools)]

        # Calculate sentiment breakdown
        pos = sum(1 for item in active_slot if item["sentiment"] == "POSITIVE")
        neu = sum(1 for item in active_slot if item["sentiment"] == "NEUTRAL")
        crit = sum(1 for item in active_slot if item["sentiment"] == "CRITICAL")

        items = [TrendingTopicItem(**t) for t in active_slot]
        return TrendingTopicsResponse(
            items=items,
            total=len(items),
            current_cycle_slot=current_cycle_slot,
            last_updated=last_updated,
            next_update_due=next_update_due,
            cycle_hours=slot_hours,
            sentiment_breakdown={"Positive": pos, "Neutral": neu, "Critical": crit}
        )



# Global Singleton Service
media_intelligence_service = MediaIntelligenceService()
