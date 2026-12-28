"""District & Divisional Intelligence Service Layer (Phase 5).

Handles business logic for:
- 9 Administrative Divisions
- 38 Bihar Districts
- Development Indicators across sectors
- District Development Projects
- CM Commitment District Integration (Phase 4 integration)
- District Alerts & Rules-Based Insights
- District & Divisional Comparisons
- Reporting & CSV Export
"""

import io
import csv
import math
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any

from app.schemas.district_intelligence import (
    DistrictKpiSummary,
    DivisionDetail,
    DistrictOverviewItem,
    DistrictIndicatorItem,
    DistrictProjectItem,
    DistrictAlertItem,
    DistrictInsightItem,
    DistrictComparisonResponse,
    DivisionComparisonResponse,
    DistrictProfileResponse,
    DistrictListResponse,
    ProjectListResponse,
    ProjectCreateRequest,
    ProjectUpdateRequest,
)
from app.repositories.demo_data import DEMO_DISTRICTS, DEMO_DIVISIONS
from app.repositories.district_intelligence_data import (
    DEMO_DIVISION_REGISTRY,
    DEMO_DISTRICT_PROJECTS,
    DEMO_DISTRICT_INDICATORS,
    DEMO_DISTRICT_ALERTS,
    DEMO_DISTRICT_INSIGHTS,
)
# Integrate Phase 4 CM Announcements without duplicate state
from app.services.announcement_service import AnnouncementService

# Working in-memory stores for runtime additions
_DISTRICTS_STORE: List[Dict[str, Any]] = [dict(d) for d in DEMO_DISTRICTS]
_DIVISIONS_STORE: List[Dict[str, Any]] = [dict(div) for div in DEMO_DIVISION_REGISTRY]
_PROJECTS_STORE: List[Dict[str, Any]] = [dict(p) for p in DEMO_DISTRICT_PROJECTS]
_ALERTS_STORE: List[Dict[str, Any]] = [dict(a) for a in DEMO_DISTRICT_ALERTS]
_INSIGHTS_STORE: List[Dict[str, Any]] = [dict(ins) for ins in DEMO_DISTRICT_INSIGHTS]


def _match_district(identifier: str) -> Optional[Dict[str, Any]]:
    clean = identifier.strip().lower()
    for d in _DISTRICTS_STORE:
        if d["code"].lower() == clean or d["name"].lower() == clean or str(d.get("id")) == clean:
            return d
    return None


class DistrictIntelligenceService:
    @staticmethod
    def get_summary() -> DistrictKpiSummary:
        crit_alerts_count = sum(1 for d in _DISTRICTS_STORE if d.get("critical_alerts_count", 0) > 0)
        overdue_cm = sum(1 for d in _DISTRICTS_STORE if d.get("performance_status") == "NEEDS_ATTENTION")
        attention_count = sum(1 for d in _DISTRICTS_STORE if d.get("performance_status") == "NEEDS_ATTENTION")
        improving_count = sum(1 for d in _DISTRICTS_STORE if d.get("composite_kpi_score", 0) >= 75.0)
        total_projects = sum(d.get("active_projects_count", 0) for d in _DISTRICTS_STORE)
        total_grievances = sum(d.get("active_grievances", 0) for d in _DISTRICTS_STORE)

        return DistrictKpiSummary(
            total_divisions=len(_DIVISIONS_STORE),
            total_districts=len(_DISTRICTS_STORE),
            districts_with_critical_alerts=crit_alerts_count,
            districts_with_overdue_commitments=overdue_cm,
            districts_requiring_attention=attention_count,
            districts_showing_improvement=improving_count,
            total_active_projects=total_projects,
            active_district_grievances=total_grievances,
            last_synced=datetime.now(timezone.utc).isoformat(),
            is_demo_data=True,
        )

    @staticmethod
    def get_divisions() -> List[DivisionDetail]:
        return [DivisionDetail(**div) for div in _DIVISIONS_STORE]

    @staticmethod
    def get_division(division_code_or_name: str) -> Optional[DivisionDetail]:
        clean = division_code_or_name.strip().lower()
        for div in _DIVISIONS_STORE:
            if div["division_code"].lower() == clean or div["division_name"].lower() == clean:
                return DivisionDetail(**div)
        return None

    @staticmethod
    def get_districts(
        division: Optional[str] = None,
        status: Optional[str] = None,
        search: Optional[str] = None,
        sort_by: str = "rank",
        sort_order: str = "asc",
        page: int = 1,
        page_size: int = 10,
    ) -> DistrictListResponse:
        filtered = list(_DISTRICTS_STORE)

        if division and division.upper() != "ALL":
            filtered = [d for d in filtered if d["division"].lower() == division.lower()]

        if status and status.upper() != "ALL":
            filtered = [d for d in filtered if d["performance_status"].upper() == status.upper()]

        if search:
            q = search.lower()
            filtered = [
                d for d in filtered
                if q in d["name"].lower()
                or q in d["code"].lower()
                or q in d.get("headquarters", "").lower()
                or q in d["division"].lower()
            ]

        # Sorting
        reverse = sort_order.lower() == "desc"
        if sort_by == "name":
            filtered.sort(key=lambda x: x["name"], reverse=reverse)
        elif sort_by == "score":
            filtered.sort(key=lambda x: x.get("composite_kpi_score", 0), reverse=reverse)
        elif sort_by == "progress":
            filtered.sort(key=lambda x: x.get("development_progress_pct", 0), reverse=reverse)
        elif sort_by == "grievances":
            filtered.sort(key=lambda x: x.get("active_grievances", 0), reverse=reverse)
        else:  # default rank
            filtered.sort(key=lambda x: x.get("composite_rank", 999), reverse=reverse)

        total_count = len(_DISTRICTS_STORE)
        filtered_count = len(filtered)
        total_pages = max(1, math.ceil(filtered_count / page_size))
        start_idx = (page - 1) * page_size
        paginated = filtered[start_idx : start_idx + page_size]

        return DistrictListResponse(
            total=total_count,
            filtered=filtered_count,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            districts=[DistrictOverviewItem(**d) for d in paginated],
        )

    @staticmethod
    def get_district(code_or_name: str) -> Optional[DistrictOverviewItem]:
        raw = _match_district(code_or_name)
        if not raw:
            return None
        return DistrictOverviewItem(**raw)

    @staticmethod
    def get_district_summary(code_or_name: str) -> Optional[Dict[str, Any]]:
        raw = _match_district(code_or_name)
        if not raw:
            return None
        return {
            "code": raw["code"],
            "name": raw["name"],
            "division": raw["division"],
            "headquarters": raw["headquarters"],
            "composite_kpi_score": raw["composite_kpi_score"],
            "composite_rank": raw["composite_rank"],
            "performance_status": raw["performance_status"],
            "active_projects": raw.get("active_projects_count", 0),
            "pending_commitments": raw.get("pending_announcements", 0),
            "critical_alerts": raw.get("critical_alerts_count", 0),
            "data_freshness": "Real-time Telemetry",
        }

    @staticmethod
    def get_district_indicators(district_code_or_name: str, category: Optional[str] = None) -> List[DistrictIndicatorItem]:
        raw = _match_district(district_code_or_name)
        if not raw:
            return []
        code = raw["code"]
        indicators = DEMO_DISTRICT_INDICATORS.get(code)
        if not indicators:
            # Generate consistent indicators based on district composite score
            base_score = raw.get("composite_kpi_score", 70.0)
            indicators = [
                {"indicator_id": f"IND-ROADS-{code}", "district_code": code, "name": "Rural Road Surfacing %", "category": "INFRASTRUCTURE", "value": round(base_score * 0.95, 1), "unit": "%", "benchmark": 85.0, "trend": "IMPROVING", "previous_value": round(base_score * 0.92, 1), "reporting_period": "2026-Q1", "data_source": "RCD GIS Portal", "responsible_department": "Road Construction"},
                {"indicator_id": f"IND-HEALTH-{code}", "district_code": code, "name": "Institutional Delivery Coverage", "category": "HEALTH", "value": round(base_score * 1.05, 1), "unit": "%", "benchmark": 90.0, "trend": "IMPROVING", "previous_value": round(base_score * 1.02, 1), "reporting_period": "2026-Q1", "data_source": "HMIS Bihar", "responsible_department": "Health"},
                {"indicator_id": f"IND-EDU-{code}", "district_code": code, "name": "Smart Classroom Saturation in Schools", "category": "EDUCATION", "value": round(base_score * 0.85, 1), "unit": "%", "benchmark": 80.0, "trend": "IMPROVING", "previous_value": round(base_score * 0.80, 1), "reporting_period": "2026-Q1", "data_source": "BSEIDC", "responsible_department": "Education"},
                {"indicator_id": f"IND-WATER-{code}", "district_code": code, "name": "Functional Household Tap Connection", "category": "WATER_SANITATION", "value": round(base_score * 1.02, 1), "unit": "%", "benchmark": 95.0, "trend": "STABLE", "previous_value": round(base_score * 1.01, 1), "reporting_period": "2026-Q1", "data_source": "PHED Mission", "responsible_department": "PHED"},
                {"indicator_id": f"IND-ELEC-{code}", "district_code": code, "name": "Average Daily Rural Power Hours", "category": "ELECTRICITY", "value": round(min(24.0, (base_score / 100) * 24.5), 1), "unit": "Hours", "benchmark": 22.0, "trend": "IMPROVING", "previous_value": 20.5, "reporting_period": "2026-Q1", "data_source": "Energy SCADA", "responsible_department": "Energy"},
                {"indicator_id": f"IND-FIN-{code}", "district_code": code, "name": "District Plan Budget Utilization", "category": "FINANCIAL", "value": round(raw.get("budget_spend_rate", 78.0), 1), "unit": "%", "benchmark": 80.0, "trend": "IMPROVING", "previous_value": 75.0, "reporting_period": "2026-Q1", "data_source": "CFMS Finance", "responsible_department": "Finance"},
                {"indicator_id": f"IND-RTPS-{code}", "district_code": code, "name": "Public Services Disposal within SLA", "category": "PUBLIC_SERVICE", "value": round(raw.get("grievances_resolution_rate", 85.0), 1), "unit": "%", "benchmark": 88.0, "trend": "IMPROVING", "previous_value": 82.0, "reporting_period": "2026-Q1", "data_source": "RTPS Bihar Portal", "responsible_department": "GAD"},
            ]
        if category and category.upper() != "ALL":
            indicators = [ind for ind in indicators if ind["category"].upper() == category.upper()]
        return [DistrictIndicatorItem(**ind) for ind in indicators]

    @staticmethod
    def get_district_projects(district_code_or_name: str, status: Optional[str] = None, category: Optional[str] = None) -> List[DistrictProjectItem]:
        raw = _match_district(district_code_or_name)
        if not raw:
            return []
        code = raw["code"]
        name = raw["name"]
        projects = [
            p for p in _PROJECTS_STORE
            if p["district_code"].lower() == code.lower()
            or p["district_name"].lower() == name.lower()
        ]
        if not projects:
            # Provide standard district public works entry
            projects = [
                {
                    "project_id": f"PRJ-{code[3:]}-01",
                    "title": f"{name} Sub-divisional Hospital Infrastructure Upgrade",
                    "district_code": code,
                    "district_name": name,
                    "division": raw["division"],
                    "department": "Health Department",
                    "department_code": "HEALTH",
                    "project_category": "HEALTHCARE",
                    "description": "50-bed expansion with modern diagnostic ICU facilities.",
                    "start_date": "2023-06-01",
                    "target_completion_date": "2026-06-30",
                    "revised_completion_date": None,
                    "sanctioned_budget_cr": 45.0,
                    "expenditure_cr": 32.5,
                    "progress_pct": 72.0,
                    "status": "IN_PROGRESS",
                    "risk_level": "LOW",
                    "nodal_officer": f"Civil Surgeon {name}",
                    "is_demo": True,
                },
                {
                    "project_id": f"PRJ-{code[3:]}-02",
                    "title": f"{name} Rural Connectivity Bypass Link",
                    "district_code": code,
                    "district_name": name,
                    "division": raw["division"],
                    "department": "Rural Works Department",
                    "department_code": "RWD",
                    "project_category": "CONNECTIVITY",
                    "description": "18.5 km all-weather two-lane bypass to decongest main bazaar.",
                    "start_date": "2023-09-15",
                    "target_completion_date": "2025-12-31",
                    "revised_completion_date": None,
                    "sanctioned_budget_cr": 68.0,
                    "expenditure_cr": 58.0,
                    "progress_pct": 85.0,
                    "status": "IN_PROGRESS",
                    "risk_level": "LOW",
                    "nodal_officer": f"Executive Engineer RWD {name}",
                    "is_demo": True,
                },
            ]

        if status and status.upper() != "ALL":
            projects = [p for p in projects if p["status"].upper() == status.upper()]
        if category and category.upper() != "ALL":
            projects = [p for p in projects if p["project_category"].upper() == category.upper()]

        return [DistrictProjectItem(**p) for p in projects]

    @staticmethod
    def get_district_announcements(district_code_or_name: str) -> List[Dict[str, Any]]:
        raw = _match_district(district_code_or_name)
        if not raw:
            return []
        name = raw["name"]
        # Fetch directly from Phase 4 AnnouncementService without duplicating data
        announcements_res = AnnouncementService.get_announcements(page_size=100)
        matched = []
        for a in announcements_res.announcements:
            if name.lower() in a.district.lower() or a.district == "All 38 Districts":
                matched.append(a.model_dump())
        return matched

    @staticmethod
    def get_district_departments(district_code_or_name: str) -> List[Dict[str, Any]]:
        raw = _match_district(district_code_or_name)
        if not raw:
            return []
        return [
            {"department_code": "WRD", "department_name": "Water Resources", "active_projects": 8, "completed_tasks": 42, "pending_tasks": 6, "progress_pct": 88.0, "status": "ON_TRACK"},
            {"department_code": "RCD", "department_name": "Road Construction", "active_projects": 12, "completed_tasks": 38, "pending_tasks": 9, "progress_pct": 74.0, "status": "ON_TRACK"},
            {"department_code": "HEALTH", "department_name": "Health & Family Welfare", "active_projects": 6, "completed_tasks": 28, "pending_tasks": 5, "progress_pct": 82.0, "status": "ON_TRACK"},
            {"department_code": "EDU", "department_name": "Education", "active_projects": 15, "completed_tasks": 64, "pending_tasks": 8, "progress_pct": 85.0, "status": "ON_TRACK"},
            {"department_code": "UDHD", "department_name": "Urban Development", "active_projects": 7, "completed_tasks": 19, "pending_tasks": 7, "progress_pct": 69.0, "status": "NEEDS_ATTENTION"},
        ]

    @staticmethod
    def get_district_grievances(district_code_or_name: str) -> Dict[str, Any]:
        raw = _match_district(district_code_or_name)
        if not raw:
            return {}
        active = raw.get("active_grievances", 250)
        res_rate = raw.get("grievances_resolution_rate", 85.0)
        resolved = int(active * (res_rate / 15))
        escalated = max(2, int(active * 0.08))
        return {
            "total_grievances": active + resolved,
            "resolved_grievances": resolved,
            "pending_grievances": active,
            "escalated_grievances": escalated,
            "resolution_rate_pct": res_rate,
            "average_resolution_days": 11.4,
            "top_categories": [
                {"category": "Land & Revenue Demarcation", "count": int(active * 0.35)},
                {"category": "Rural Drinking Water Supply (Nal Ka Jal)", "count": int(active * 0.28)},
                {"category": "Electricity Billing & Transformer Replacement", "count": int(active * 0.22)},
                {"category": "PMAY Housing Verification", "count": int(active * 0.15)},
            ],
        }

    @staticmethod
    def get_district_financial_overview(district_code_or_name: str) -> Dict[str, Any]:
        raw = _match_district(district_code_or_name)
        if not raw:
            return {}
        spend_rate = raw.get("budget_spend_rate", 80.0)
        base_budget = 420.0 + (raw.get("composite_kpi_score", 70.0) * 4)
        expenditure = round(base_budget * (spend_rate / 100), 1)
        return {
            "financial_year": "2025-26",
            "sanctioned_budget_cr": round(base_budget, 1),
            "expenditure_cr": expenditure,
            "utilization_rate_pct": spend_rate,
            "capital_outlay_cr": round(base_budget * 0.65, 1),
            "revenue_expenditure_cr": round(base_budget * 0.35, 1),
            "top_spending_departments": [
                {"department": "Road Construction", "expenditure_cr": round(expenditure * 0.32, 1)},
                {"department": "Education", "expenditure_cr": round(expenditure * 0.26, 1)},
                {"department": "Water Resources", "expenditure_cr": round(expenditure * 0.22, 1)},
                {"department": "Health", "expenditure_cr": round(expenditure * 0.20, 1)},
            ],
        }

    @staticmethod
    def get_district_alerts(district_code_or_name: Optional[str] = None, severity: Optional[str] = None) -> List[DistrictAlertItem]:
        items = list(_ALERTS_STORE)
        if district_code_or_name and district_code_or_name.upper() != "ALL":
            raw = _match_district(district_code_or_name)
            if raw:
                code = raw["code"]
                items = [al for al in items if al["district_code"].lower() == code.lower()]
        if severity and severity.upper() != "ALL":
            items = [al for al in items if al["severity"].upper() == severity.upper()]
        return [DistrictAlertItem(**al) for al in items]

    @staticmethod
    def get_district_activity_feed(district_code_or_name: str) -> List[Dict[str, Any]]:
        raw = _match_district(district_code_or_name)
        name = raw["name"] if raw else district_code_or_name
        return [
            {"activity_id": f"ACT-{name}-01", "activity_type": "FIELD_INSPECTION", "title": f"District Magistrate Inspected Road Bypass in {name}", "timestamp": "2026-12-08 15:30 IST", "actor": f"DM {name}"},
            {"activity_id": f"ACT-{name}-02", "activity_type": "GRIEVANCE_RESOLVED", "title": "45 Water Supply Grievances Cleared on Samadhan Portal", "timestamp": "2026-12-07 18:00 IST", "actor": f"Executive Engineer PHED {name}"},
            {"activity_id": f"ACT-{name}-03", "activity_type": "MILESTONE_COMPLETED", "title": "12 High School Smart Classrooms Energized", "timestamp": "2026-12-06 11:20 IST", "actor": f"District Education Officer {name}"},
            {"activity_id": f"ACT-{name}-04", "activity_type": "ALERT_TRIGGERED", "title": f"Telemetry delay alert logged for culvert bridge project", "timestamp": "2026-12-05 09:45 IST", "actor": "Rules Engine"},
        ]

    @staticmethod
    def get_district_profile(district_code_or_name: str) -> Optional[DistrictProfileResponse]:
        raw = _match_district(district_code_or_name)
        if not raw:
            return None
        code = raw["code"]

        return DistrictProfileResponse(
            district=DistrictOverviewItem(**raw),
            indicators=DistrictIntelligenceService.get_district_indicators(code),
            projects=DistrictIntelligenceService.get_district_projects(code),
            announcements=DistrictIntelligenceService.get_district_announcements(code),
            department_performance=DistrictIntelligenceService.get_district_departments(code),
            grievance_overview=DistrictIntelligenceService.get_district_grievances(code),
            financial_overview=DistrictIntelligenceService.get_district_financial_overview(code),
            alerts=DistrictIntelligenceService.get_district_alerts(code),
            activity_feed=DistrictIntelligenceService.get_district_activity_feed(code),
            is_demo_data=True,
        )

    @staticmethod
    def compare_districts(district_identifiers: List[str]) -> DistrictComparisonResponse:
        matched: List[DistrictOverviewItem] = []
        indicators_map: Dict[str, List[DistrictIndicatorItem]] = {}
        for ident in district_identifiers:
            raw = _match_district(ident)
            if raw and raw["code"] not in [d.code for d in matched]:
                matched.append(DistrictOverviewItem(**raw))
                indicators_map[raw["code"]] = DistrictIntelligenceService.get_district_indicators(raw["code"])

        # Summary comparisons
        project_sum = {
            "districts_compared": len(matched),
            "highest_progress_district": max(matched, key=lambda x: x.development_progress_pct).name if matched else None,
            "lowest_delayed_projects": min(matched, key=lambda x: x.delayed_projects_count).name if matched else None,
        }

        return DistrictComparisonResponse(
            districts=matched,
            indicators=indicators_map,
            project_summary=project_sum,
            is_demo_data=True,
        )

    @staticmethod
    def compare_divisions() -> DivisionComparisonResponse:
        return DivisionComparisonResponse(
            divisions=[DivisionDetail(**div) for div in _DIVISIONS_STORE],
            is_demo_data=True,
        )

    @staticmethod
    def get_projects(
        district_code: Optional[str] = None,
        division: Optional[str] = None,
        department: Optional[str] = None,
        category: Optional[str] = None,
        status: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 10,
    ) -> ProjectListResponse:
        filtered = list(_PROJECTS_STORE)

        if district_code and district_code.upper() != "ALL":
            raw = _match_district(district_code)
            if raw:
                filtered = [p for p in filtered if p["district_code"].lower() == raw["code"].lower()]

        if division and division.upper() != "ALL":
            filtered = [p for p in filtered if p["division"].lower() == division.lower()]

        if department and department.upper() != "ALL":
            filtered = [
                p for p in filtered
                if department.lower() in p["department"].lower() or p["department_code"].lower() == department.lower()
            ]

        if category and category.upper() != "ALL":
            filtered = [p for p in filtered if p["project_category"].upper() == category.upper()]

        if status and status.upper() != "ALL":
            filtered = [p for p in filtered if p["status"].upper() == status.upper()]

        if search:
            q = search.lower()
            filtered = [
                p for p in filtered
                if q in p["title"].lower()
                or q in p["project_id"].lower()
                or q in p["district_name"].lower()
            ]

        total_count = len(_PROJECTS_STORE)
        filtered_count = len(filtered)
        total_pages = max(1, math.ceil(filtered_count / page_size))
        start_idx = (page - 1) * page_size
        paginated = filtered[start_idx : start_idx + page_size]

        return ProjectListResponse(
            total=total_count,
            filtered=filtered_count,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            projects=[DistrictProjectItem(**p) for p in paginated],
        )

    @staticmethod
    def get_project(project_id: str) -> Optional[DistrictProjectItem]:
        for p in _PROJECTS_STORE:
            if p["project_id"].lower() == project_id.lower():
                return DistrictProjectItem(**p)
        return None

    @staticmethod
    def create_project(req: ProjectCreateRequest) -> DistrictProjectItem:
        raw_dist = _match_district(req.district_code)
        dist_name = raw_dist["name"] if raw_dist else req.district_code
        div_name = raw_dist["division"] if raw_dist else "Patna"
        code = raw_dist["code"] if raw_dist else req.district_code

        pid = f"PRJ-{code[3:] if len(code) > 3 else 'DST'}-{len(_PROJECTS_STORE) + 1:03d}"
        new_proj = {
            "project_id": pid,
            "title": req.title,
            "district_code": code,
            "district_name": dist_name,
            "division": div_name,
            "department": req.department,
            "department_code": req.department_code,
            "project_category": req.project_category,
            "description": req.description,
            "start_date": req.start_date,
            "target_completion_date": req.target_completion_date,
            "revised_completion_date": None,
            "sanctioned_budget_cr": req.sanctioned_budget_cr,
            "expenditure_cr": 0.0,
            "progress_pct": req.progress_pct,
            "status": req.status,
            "risk_level": req.risk_level,
            "nodal_officer": req.nodal_officer,
            "is_demo": True,
        }
        _PROJECTS_STORE.insert(0, new_proj)
        return DistrictProjectItem(**new_proj)

    @staticmethod
    def update_project(project_id: str, req: ProjectUpdateRequest) -> Optional[DistrictProjectItem]:
        raw = next((p for p in _PROJECTS_STORE if p["project_id"].lower() == project_id.lower()), None)
        if not raw:
            return None
        data = req.model_dump(exclude_unset=True)
        for k, v in data.items():
            if v is not None:
                raw[k] = v
        return DistrictProjectItem(**raw)

    @staticmethod
    def get_insights(district_code_or_name: Optional[str] = None, severity: Optional[str] = None) -> List[DistrictInsightItem]:
        items = list(_INSIGHTS_STORE)
        if district_code_or_name and district_code_or_name.upper() != "ALL":
            raw = _match_district(district_code_or_name)
            if raw:
                code = raw["code"]
                items = [ins for ins in items if ins["district_code"].lower() == code.lower()]
        if severity and severity.upper() != "ALL":
            items = [ins for ins in items if ins["severity"].upper() == severity.upper()]
        return [DistrictInsightItem(**ins) for ins in items]

    @staticmethod
    def get_geo_data() -> Dict[str, Any]:
        """Provides spatial metadata and centroids for Bihar's 38 districts."""
        features = []
        for d in _DISTRICTS_STORE:
            features.append({
                "type": "Feature",
                "properties": {
                    "code": d["code"],
                    "name": d["name"],
                    "division": d["division"],
                    "composite_rank": d["composite_rank"],
                    "composite_score": d["composite_kpi_score"],
                    "performance_status": d["performance_status"],
                    "active_projects": d.get("active_projects_count", 0),
                    "active_grievances": d.get("active_grievances", 0),
                    "alert_count": d.get("alert_count", 0),
                },
                "geometry": {
                    "type": "Point",
                    "coordinates": [d["lng"], d["lat"]],
                },
            })

        return {
            "type": "FeatureCollection",
            "state": "Bihar",
            "total_districts": len(_DISTRICTS_STORE),
            "features": features,
            "disclaimer": "Centroid coordinates for Bihar administrative districts. Official Survey of India boundary layers can be attached dynamically.",
        }

    @staticmethod
    def export_csv(division: Optional[str] = None, status: Optional[str] = None) -> str:
        res = DistrictIntelligenceService.get_districts(
            division=division,
            status=status,
            page=1,
            page_size=100,
        )

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "District Code",
            "District Name",
            "Division",
            "Headquarters",
            "Composite KPI Score",
            "Composite Rank",
            "Performance Status",
            "Development Progress %",
            "Active Grievances",
            "Pending Commitments",
            "Critical Alerts",
            "Active Projects",
            "Data Mode",
        ])

        for d in res.districts:
            writer.writerow([
                d.code,
                d.name,
                d.division,
                d.headquarters,
                d.composite_kpi_score,
                d.composite_rank,
                d.performance_status,
                d.development_progress_pct,
                d.active_grievances,
                d.pending_announcements,
                d.critical_alerts_count,
                d.active_projects_count,
                "DEMO DATA",
            ])

        output.seek(0)
        return output.getvalue()
