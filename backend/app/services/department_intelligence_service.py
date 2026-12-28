"""Service layer for Departmental Intelligence Module (Phase 6).
Handles business logic, metric aggregation, cross-phase integration (Phase 4 announcements,
Phase 5 district projects), rule-based bottleneck analysis, and reporting.
"""

from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
import csv
import io

from app.schemas.department_intelligence import (
    DepartmentKpiSummary,
    DepartmentOverviewItem,
    DepartmentSchemeItem,
    DepartmentIndicatorItem,
    DepartmentDependencyItem,
    DepartmentBottleneckItem,
    DepartmentAlertItem,
    DepartmentInsightItem,
    DepartmentDistrictExecutionItem,
    DepartmentProfileResponse,
    DepartmentComparisonResponse,
    DepartmentListResponse,
    SchemeListResponse,
    DepartmentDistrictExecutionResponse,
)
from app.repositories.department_intelligence_data import (
    SEED_DEPARTMENTS,
    SEED_SCHEMES,
    SEED_INDICATORS,
    SEED_DEPENDENCIES,
    SEED_BOTTLENECKS,
    SEED_ALERTS,
    SEED_INSIGHTS,
)
from app.repositories.demo_data import DEMO_DISTRICTS


class DepartmentIntelligenceService:
    """Service providing departmental governance intelligence."""

    @classmethod
    def get_summary(cls) -> DepartmentKpiSummary:
        """Calculate executive KPIs across all government departments."""
        depts = SEED_DEPARTMENTS
        schemes = SEED_SCHEMES
        alerts = SEED_ALERTS

        total_depts = len(depts)
        active_projects = sum(d.get("active_projects_count", 0) for d in depts)
        completed_projects = sum(d.get("completed_projects_count", 0) for d in depts)
        delayed_projects = sum(d.get("delayed_projects_count", 0) for d in depts)
        active_commitments = sum(d.get("active_cm_commitments_count", 0) for d in depts)
        overdue_commitments = sum(d.get("overdue_cm_commitments_count", 0) for d in depts)
        dept_alerts_count = len(alerts)
        attention_depts = sum(
            1 for d in depts if d.get("performance_status") in ("NEEDS_ATTENTION", "CRITICAL_DELAY") or d.get("critical_alerts_count", 0) > 0
        )

        return DepartmentKpiSummary(
            total_departments=total_depts,
            active_departmental_projects=active_projects,
            completed_projects=completed_projects,
            delayed_projects=delayed_projects,
            active_cm_commitments=active_commitments,
            overdue_cm_commitments=overdue_commitments,
            departmental_alerts=dept_alerts_count,
            departments_requiring_attention=attention_depts,
            last_synced=datetime.now(timezone.utc).isoformat(),
            is_demo_data=True,
        )

    @classmethod
    def get_departments(
        cls,
        category: Optional[str] = None,
        status: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 10,
    ) -> DepartmentListResponse:
        """Search, filter, and paginate government departments."""
        filtered = list(SEED_DEPARTMENTS)

        if category and category.upper() != "ALL":
            filtered = [d for d in filtered if d.get("category", "").upper() == category.upper()]

        if status and status.upper() != "ALL":
            filtered = [d for d in filtered if d.get("performance_status", "").upper() == status.upper()]

        if search:
            q = search.lower().strip()
            filtered = [
                d
                for d in filtered
                if q in d.get("name", "").lower()
                or q in d.get("code", "").lower()
                or q in d.get("short_name", "").lower()
                or q in d.get("lead_designation", "").lower()
                or q in d.get("minister_in_charge", "").lower()
            ]

        total = len(SEED_DEPARTMENTS)
        filtered_count = len(filtered)
        total_pages = max(1, (filtered_count + page_size - 1) // page_size)

        start = (page - 1) * page_size
        end = start + page_size
        items = [DepartmentOverviewItem(**d) for d in filtered[start:end]]

        return DepartmentListResponse(
            total=total,
            filtered=filtered_count,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            departments=items,
        )

    @classmethod
    def get_department(cls, department_code: str) -> Optional[DepartmentOverviewItem]:
        """Fetch basic details of a single department."""
        code_norm = department_code.strip().upper()
        match = next(
            (d for d in SEED_DEPARTMENTS if d["code"].upper() == code_norm or d["short_name"].upper() == code_norm),
            None,
        )
        if not match:
            return None
        return DepartmentOverviewItem(**match)

    @classmethod
    def get_department_indicators(cls, department_code: str) -> List[DepartmentIndicatorItem]:
        """Fetch all indicators for a department."""
        code_norm = department_code.strip().upper()
        items = [ind for ind in SEED_INDICATORS if ind["department_code"].upper() == code_norm]
        if not items:
            # Generate generic fallback indicator for department
            dept = cls.get_department(department_code)
            name = dept.name if dept else department_code
            items = [
                {
                    "indicator_id": f"IND-{code_norm}-01",
                    "indicator_name": f"{name} Scheme Saturation %",
                    "department_code": code_norm,
                    "category": "SCHEME_IMPLEMENTATION",
                    "description": f"Annual milestone achievement rate across key programs in {name}.",
                    "unit": "%",
                    "measurement_methodology": "Quarterly administrative audit",
                    "directionality": "HIGHER_IS_BETTER",
                    "target_value": 90.0,
                    "actual_value": dept.performance_score if dept else 82.0,
                    "previous_value": 78.0,
                    "benchmark_value": 85.0,
                    "achievement_pct": round(((dept.performance_score if dept else 82.0) / 90.0) * 100, 1),
                    "gap_to_target": max(0.0, 90.0 - (dept.performance_score if dept else 82.0)),
                    "trend": "IMPROVING",
                    "status": "ON_TRACK",
                    "reporting_period": "2026-Q1",
                    "reporting_frequency": "QUARTERLY",
                    "data_source": "State Administrative Dashboard",
                    "verification_status": "VERIFIED",
                    "responsible_unit": "Planning Cell",
                    "is_demo": True,
                }
            ]
        return [DepartmentIndicatorItem(**i) for i in items]

    @classmethod
    def get_department_schemes(cls, department_code: str) -> List[DepartmentSchemeItem]:
        """Fetch schemes managed by a department."""
        code_norm = department_code.strip().upper()
        items = [s for s in SEED_SCHEMES if s["department_code"].upper() == code_norm]
        return [DepartmentSchemeItem(**s) for s in items]

    @classmethod
    def get_department_announcements(cls, department_code: str) -> List[Dict[str, Any]]:
        """Fetch CM announcements assigned to this department by calling Phase 4 service."""
        try:
            from app.services.announcement_service import AnnouncementService

            dept = cls.get_department(department_code)
            dept_name = dept.name if dept else department_code
            # Query Phase 4 announcement service
            res = AnnouncementService.get_announcements(page_size=50)
            announcements = res.get("items", [])
            # Filter by department name or code
            filtered = [
                a
                for a in announcements
                if department_code.upper() in a.get("department_code", "").upper()
                or dept_name.lower() in a.get("department", "").lower()
                or a.get("department", "").lower() in dept_name.lower()
            ]
            return filtered
        except Exception:
            return []

    @classmethod
    def get_department_projects(cls, department_code: str) -> List[Dict[str, Any]]:
        """Fetch public works projects for this department by calling Phase 5 service."""
        try:
            from app.services.district_intelligence_service import DistrictIntelligenceService

            dept = cls.get_department(department_code)
            dept_name = dept.name if dept else department_code
            res = DistrictIntelligenceService.get_projects(page_size=50)
            projects = res.projects
            filtered = [
                p.model_dump()
                for p in projects
                if department_code.upper() in p.department_code.upper()
                or dept_name.lower() in p.department.lower()
                or p.department.lower() in dept_name.lower()
            ]
            return filtered
        except Exception:
            return []

    @classmethod
    def get_department_district_execution(cls, department_code: str) -> DepartmentDistrictExecutionResponse:
        """Generate district-wise performance telemetry across 38 districts for a department."""
        dept = cls.get_department(department_code)
        dept_name = dept.name if dept else department_code

        # Seed realistic district breakdown across Bihar districts
        results: List[DepartmentDistrictExecutionItem] = []
        base_score = dept.performance_score if dept else 80.0

        for idx, dist in enumerate(DEMO_DISTRICTS):
            # Deterministic variation based on district id and dept score
            variation = ((dist["id"] * 7 + 13) % 21) - 10
            achievement = min(99.0, max(60.0, base_score + (variation * 0.7)))
            status = "ON_TRACK"
            if achievement < 75.0:
                status = "NEEDS_ATTENTION"
            elif achievement >= 90.0:
                status = "EXCELLENT"

            active_proj = max(1, (dist["id"] * 3 + len(department_code)) % 8)
            delayed_proj = 1 if status == "NEEDS_ATTENTION" else 0
            completed_proj = max(1, active_proj - delayed_proj)

            item = DepartmentDistrictExecutionItem(
                district_code=dist["code"],
                district_name=dist["name"],
                division=dist["division"],
                active_projects_count=active_proj,
                completed_projects_count=completed_proj,
                delayed_projects_count=delayed_proj,
                active_schemes_count=max(2, (dist["id"] % 5) + 2),
                target_achievement_pct=round(achievement, 1),
                budget_spend_cr=round(12.5 + (dist["id"] * 2.3), 1),
                pending_tasks_count=max(2, (dist["id"] * 2) % 15),
                active_alerts_count=1 if status == "NEEDS_ATTENTION" else 0,
                status=status,
            )
            results.append(item)

        return DepartmentDistrictExecutionResponse(
            department_code=department_code.upper(),
            department_name=dept_name,
            districts=results,
            is_demo_data=True,
        )

    @classmethod
    def get_department_financial_overview(cls, department_code: str) -> Dict[str, Any]:
        """Provide financial breakdown for a department."""
        dept = cls.get_department(department_code)
        if not dept:
            allocated = 1000.0
            utilized = 800.0
            pct = 80.0
        else:
            allocated = dept.budget_allocated_cr
            utilized = dept.budget_utilized_cr
            pct = dept.utilization_percentage

        remaining = round(max(0.0, allocated - utilized), 1)

        return {
            "financial_year": "2025-26",
            "reporting_period": "2026-Q1 (Up to January 2026)",
            "budget_allocated_cr": allocated,
            "budget_utilized_cr": utilized,
            "remaining_budget_cr": remaining,
            "utilization_percentage": pct,
            "capital_expenditure_pct": 68.4,
            "revenue_expenditure_pct": 31.6,
            "quarterly_burn_rate_cr": round(utilized / 3.0, 1),
            "cfms_treasury_sync_status": "ONLINE",
            "is_demo_data": True,
            "notice": "DEMO DATA / PROVISIONAL. Integrates with Phase 11 Financial Intelligence when deployed.",
        }

    @classmethod
    def get_department_alerts(cls, department_code: str, severity: Optional[str] = None) -> List[DepartmentAlertItem]:
        """Fetch alerts for a specific department."""
        code_norm = department_code.strip().upper()
        items = [a for a in SEED_ALERTS if a["department_code"].upper() == code_norm]
        if severity and severity.upper() != "ALL":
            items = [a for a in items if a["severity"].upper() == severity.upper()]
        return [DepartmentAlertItem(**a) for a in items]

    @classmethod
    def get_department_activity_feed(cls, department_code: str) -> List[Dict[str, Any]]:
        """Fetch recent administrative activity feed for a department."""
        dept = cls.get_department(department_code)
        dept_name = dept.name if dept else department_code

        return [
            {
                "activity_id": "ACT-DEPT-01",
                "activity_type": "REVIEW_MEETING",
                "title": f"ACS chaired quarterly performance review for {dept_name}",
                "timestamp": "2026-12-08 11:30 IST",
                "actor": dept.additional_chief_secretary if dept else "ACS",
                "summary": "Reviewed 18 high-priority infrastructure packages and directed clearance of pending payments.",
            },
            {
                "activity_id": "ACT-DEPT-02",
                "activity_type": "INSPECTION",
                "title": f"Joint site inspection with District Magistrates",
                "timestamp": "2026-12-05 15:45 IST",
                "actor": "Chief Engineer",
                "summary": "Assessed physical ground milestones and addressed Right of Way bottlenecks.",
            },
            {
                "activity_id": "ACT-DEPT-03",
                "activity_type": "AUDIT_COMPLIANCE",
                "title": "AG Audit compliance report submitted to Finance Department",
                "timestamp": "2026-12-02 14:00 IST",
                "actor": "Internal Audit Cell",
                "summary": "Verified utilization certificates for 94% of sanctioned capital grants.",
            },
        ]

    @classmethod
    def get_department_profile(cls, department_code: str) -> Optional[DepartmentProfileResponse]:
        """Deep-dive profile aggregating all departmental sub-resources."""
        dept = cls.get_department(department_code)
        if not dept:
            return None

        schemes = cls.get_department_schemes(department_code)
        indicators = cls.get_department_indicators(department_code)
        projects = cls.get_department_projects(department_code)
        announcements = cls.get_department_announcements(department_code)
        financial = cls.get_department_financial_overview(department_code)
        district_exec = cls.get_department_district_execution(department_code).districts
        dependencies = [
            DepartmentDependencyItem(**d)
            for d in SEED_DEPENDENCIES
            if d["primary_department_code"].upper() == dept.code.upper()
            or d["supporting_department_code"].upper() == dept.code.upper()
        ]
        bottlenecks = [
            DepartmentBottleneckItem(**b)
            for b in SEED_BOTTLENECKS
            if b["department_code"].upper() == dept.code.upper()
        ]
        alerts = cls.get_department_alerts(department_code)
        activity = cls.get_department_activity_feed(department_code)

        return DepartmentProfileResponse(
            department=dept,
            schemes=schemes,
            indicators=indicators,
            projects=projects,
            announcements=announcements,
            financial_overview=financial,
            district_performance=district_exec,
            dependencies=dependencies,
            bottlenecks=bottlenecks,
            alerts=alerts,
            activity_feed=activity,
            is_demo_data=True,
        )

    @classmethod
    def get_all_schemes(
        cls,
        category: Optional[str] = None,
        status: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 10,
    ) -> SchemeListResponse:
        """Search, filter, and paginate government schemes."""
        filtered = list(SEED_SCHEMES)

        if category and category.upper() != "ALL":
            filtered = [s for s in filtered if s.get("scheme_category", "").upper() == category.upper()]

        if status and status.upper() != "ALL":
            filtered = [s for s in filtered if s.get("scheme_status", "").upper() == status.upper()]

        if search:
            q = search.lower().strip()
            filtered = [
                s
                for s in filtered
                if q in s.get("scheme_name", "").lower()
                or q in s.get("scheme_id", "").lower()
                or q in s.get("department_code", "").lower()
            ]

        total = len(SEED_SCHEMES)
        filtered_count = len(filtered)
        total_pages = max(1, (filtered_count + page_size - 1) // page_size)

        start = (page - 1) * page_size
        end = start + page_size
        items = [DepartmentSchemeItem(**s) for s in filtered[start:end]]

        return SchemeListResponse(
            total=total,
            filtered=filtered_count,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            schemes=items,
        )

    @classmethod
    def get_scheme(cls, scheme_id: str) -> Optional[DepartmentSchemeItem]:
        """Fetch single scheme detail."""
        match = next((s for s in SEED_SCHEMES if s["scheme_id"].upper() == scheme_id.strip().upper()), None)
        if not match:
            return None
        return DepartmentSchemeItem(**match)

    @classmethod
    def get_all_indicators(
        cls,
        category: Optional[str] = None,
        department_code: Optional[str] = None,
    ) -> List[DepartmentIndicatorItem]:
        """Fetch all performance indicators."""
        filtered = list(SEED_INDICATORS)
        if department_code and department_code.upper() != "ALL":
            filtered = [i for i in filtered if i.get("department_code", "").upper() == department_code.strip().upper()]
        if category and category.upper() != "ALL":
            filtered = [i for i in filtered if i.get("category", "").upper() == category.upper()]
        return [DepartmentIndicatorItem(**i) for i in filtered]

    @classmethod
    def get_dependencies(
        cls,
        status: Optional[str] = None,
        department_code: Optional[str] = None,
    ) -> List[DepartmentDependencyItem]:
        """Fetch interdepartmental dependencies."""
        filtered = list(SEED_DEPENDENCIES)
        if department_code and department_code.upper() != "ALL":
            code = department_code.strip().upper()
            filtered = [
                d
                for d in filtered
                if d.get("primary_department_code", "").upper() == code
                or d.get("supporting_department_code", "").upper() == code
            ]
        if status and status.upper() != "ALL":
            filtered = [d for d in filtered if d.get("status", "").upper() == status.upper()]
        return [DepartmentDependencyItem(**d) for d in filtered]

    @classmethod
    def get_bottlenecks(
        cls,
        severity: Optional[str] = None,
        department_code: Optional[str] = None,
    ) -> List[DepartmentBottleneckItem]:
        """Fetch detected governance bottlenecks."""
        filtered = list(SEED_BOTTLENECKS)
        if department_code and department_code.upper() != "ALL":
            filtered = [b for b in filtered if b.get("department_code", "").upper() == department_code.strip().upper()]
        if severity and severity.upper() != "ALL":
            filtered = [b for b in filtered if b.get("severity", "").upper() == severity.upper()]
        return [DepartmentBottleneckItem(**b) for b in filtered]

    @classmethod
    def get_alerts(
        cls,
        severity: Optional[str] = None,
        department_code: Optional[str] = None,
    ) -> List[DepartmentAlertItem]:
        """Fetch all departmental alerts."""
        filtered = list(SEED_ALERTS)
        if department_code and department_code.upper() != "ALL":
            filtered = [a for a in filtered if a.get("department_code", "").upper() == department_code.strip().upper()]
        if severity and severity.upper() != "ALL":
            filtered = [a for a in filtered if a.get("severity", "").upper() == severity.upper()]
        return [DepartmentAlertItem(**a) for a in filtered]

    @classmethod
    def get_insights(
        cls,
        severity: Optional[str] = None,
        department_code: Optional[str] = None,
    ) -> List[DepartmentInsightItem]:
        """Fetch rule-based governance insights."""
        filtered = list(SEED_INSIGHTS)
        if department_code and department_code.upper() != "ALL":
            filtered = [i for i in filtered if i.get("department_code", "").upper() == department_code.strip().upper()]
        if severity and severity.upper() != "ALL":
            filtered = [i for i in filtered if i.get("severity", "").upper() == severity.upper()]
        return [DepartmentInsightItem(**i) for i in filtered]

    @classmethod
    def compare_departments(cls, department_codes: List[str]) -> DepartmentComparisonResponse:
        """Compare multiple departments side-by-side."""
        clean_codes = [c.strip().upper() for c in department_codes if c.strip()]
        matched = [d for d in SEED_DEPARTMENTS if d["code"].upper() in clean_codes or d["short_name"].upper() in clean_codes]
        if not matched:
            matched = SEED_DEPARTMENTS[:3]

        depts_items = [DepartmentOverviewItem(**d) for d in matched]

        schemes_summary: Dict[str, Any] = {}
        financial_summary: Dict[str, Any] = {}
        indicators_comp: Dict[str, List[DepartmentIndicatorItem]] = {}

        for d in depts_items:
            schemes_summary[d.code] = {
                "active_schemes": d.active_schemes_count,
                "top_scheme": next((s["scheme_name"] for s in SEED_SCHEMES if s["department_code"] == d.code), "N/A"),
            }
            financial_summary[d.code] = {
                "allocated_cr": d.budget_allocated_cr,
                "utilized_cr": d.budget_utilized_cr,
                "utilization_pct": d.utilization_percentage,
            }
            indicators_comp[d.code] = cls.get_department_indicators(d.code)

        return DepartmentComparisonResponse(
            departments=depts_items,
            schemes_summary=schemes_summary,
            financial_summary=financial_summary,
            indicators_comparison=indicators_comp,
            is_demo_data=True,
        )

    @classmethod
    def export_csv(cls) -> str:
        """Export all departments summary to CSV."""
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "Department Code",
            "Department Name",
            "Category",
            "Performance Score",
            "Performance Grade",
            "Performance Status",
            "Budget Allocated (Cr)",
            "Budget Utilized (Cr)",
            "Utilization %",
            "Active Schemes",
            "Active Projects",
            "Delayed Projects",
            "Active CM Commitments",
            "Overdue Commitments",
            "Critical Alerts",
            "Pending Grievances",
            "Minister in Charge",
            "Lead Officer",
            "Data Mode",
        ])

        for d in SEED_DEPARTMENTS:
            writer.writerow([
                d.get("code"),
                d.get("name"),
                d.get("category"),
                d.get("performance_score"),
                d.get("performance_grade"),
                d.get("performance_status"),
                d.get("budget_allocated_cr"),
                d.get("budget_utilized_cr"),
                d.get("utilization_percentage"),
                d.get("active_schemes_count"),
                d.get("active_projects_count"),
                d.get("delayed_projects_count"),
                d.get("active_cm_commitments_count"),
                d.get("overdue_cm_commitments_count"),
                d.get("critical_alerts_count"),
                d.get("pending_grievances_count"),
                d.get("minister_in_charge"),
                d.get("additional_chief_secretary"),
                "DEMO DATA / PROVISIONAL",
            ])

        return output.getvalue()
