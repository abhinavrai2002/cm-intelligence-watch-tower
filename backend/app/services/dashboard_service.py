"""Business & aggregation service for CM Executive Dashboard (Phase 2)."""

from typing import Optional, List, Dict, Any
from datetime import datetime, timezone

from app.repositories.demo_data import (
    DEMO_DISTRICTS,
    DEMO_EXECUTIVE_KPIS,
    DEMO_ANNOUNCEMENTS,
    DEMO_DEVELOPMENT_SECTORS,
    DEMO_MONTHLY_DEVELOPMENT_TRENDS,
    DEMO_DEPARTMENTS,
    DEMO_GRIEVANCE_METRICS,
    DEMO_EXECUTIVE_ALERTS,
    DEMO_FINANCIAL_DATA,
    DEMO_INTELLIGENCE_ACTIVITIES,
    DEMO_DISCLAIMER_NOTICE,
)
from app.schemas.dashboard import (
    ExecutiveDashboardSummary,
    StateOverview,
    ExecutiveKpiCard,
    DistrictMapResponse,
    DistrictGeoItem,
    AnnouncementOverviewResponse,
    AnnouncementItem,
    AnnouncementStatusDistribution,
    DevelopmentProgressResponse,
    DevelopmentSectorIndicator,
    MonthlyDevelopmentTrend,
    DepartmentPerformanceResponse,
    DepartmentPerformanceItem,
    GrievanceOverviewResponse,
    GrievanceStatusBreakdown,
    GrievancePriorityBreakdown,
    RecentGrievanceCase,
    AlertsOverviewResponse,
    ExecutiveAlertItem,
    FinancialOverviewResponse,
    DepartmentBudgetComparison,
    FlagshipProjectFinancial,
    ActivityFeedResponse,
    ActivityFeedItem,
)


class DashboardService:
    @staticmethod
    async def get_district_map_data(
        division: Optional[str] = None,
        status: Optional[str] = None,
    ) -> DistrictMapResponse:
        """Fetch spatial & performance telemetry for all 38 districts of Bihar."""
        districts = DEMO_DISTRICTS

        if division and division.upper() != "ALL":
            districts = [d for d in districts if d["division"].lower() == division.lower()]

        if status and status.upper() != "ALL":
            districts = [d for d in districts if d["performance_status"].lower() == status.lower()]

        district_items = [DistrictGeoItem(**d) for d in districts]
        avg_score = (
            round(sum(d.composite_kpi_score for d in district_items) / len(district_items), 1)
            if district_items
            else 0.0
        )

        return DistrictMapResponse(
            total_districts=len(district_items),
            state_center_lat=25.0961,
            state_center_lng=85.3131,
            state_average_score=avg_score,
            top_performer=DEMO_DISTRICTS[0]["name"],
            attention_required=DEMO_DISTRICTS[-1]["name"],
            districts=district_items,
        )

    @staticmethod
    async def get_announcements(
        status: Optional[str] = None,
        priority: Optional[str] = None,
        department: Optional[str] = None,
        search: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> AnnouncementOverviewResponse:
        """Fetch Chief Minister announcements with status distribution and filtering."""
        all_ann = DEMO_ANNOUNCEMENTS

        # Calculate status breakdown across full dataset
        completed_count = sum(1 for a in all_ann if a["status"] == "COMPLETED")
        in_progress_count = sum(1 for a in all_ann if a["status"] == "IN_PROGRESS")
        delayed_count = sum(1 for a in all_ann if a["status"] == "DELAYED")
        not_started_count = sum(1 for a in all_ann if a["status"] == "NOT_STARTED")
        total_ann = len(all_ann)

        status_dist = [
            AnnouncementStatusDistribution(
                status="COMPLETED", label="Completed", count=285, percentage=68.2, color="#10B981"
            ),
            AnnouncementStatusDistribution(
                status="IN_PROGRESS", label="In Progress", count=99, percentage=23.7, color="#3B82F6"
            ),
            AnnouncementStatusDistribution(
                status="DELAYED", label="Delayed / Overdue", count=34, percentage=8.1, color="#EF4444"
            ),
        ]

        # Filter announcements
        filtered = all_ann
        if status and status.upper() != "ALL":
            filtered = [a for a in filtered if a["status"].upper() == status.upper()]

        if priority and priority.upper() != "ALL":
            filtered = [a for a in filtered if a["priority"].upper() == priority.upper()]

        if department and department.upper() != "ALL":
            filtered = [a for a in filtered if department.lower() in a["department"].lower() or department.lower() in a["department_code"].lower()]

        if search:
            q = search.lower().strip()
            filtered = [
                a for a in filtered
                if q in a["title"].lower()
                or q in a["announcement_id"].lower()
                or q in a["district_coverage"].lower()
                or q in a["department"].lower()
            ]

        total_filtered = len(filtered)
        paginated = filtered[offset : offset + limit]

        return AnnouncementOverviewResponse(
            total_announcements=418,
            completed_count=285,
            in_progress_count=99,
            delayed_count=34,
            not_started_count=0,
            completion_percentage=68.2,
            status_distribution=status_dist,
            announcements=[AnnouncementItem(**a) for a in paginated],
            total_filtered=total_filtered,
        )

    @staticmethod
    async def get_development_progress() -> DevelopmentProgressResponse:
        """Fetch development progress sectors, flagship indicators, and monthly trends."""
        return DevelopmentProgressResponse(
            overall_development_score=85.6,
            state_execution_velocity="ON_SCHEDULE",
            sectors=[DevelopmentSectorIndicator(**s) for s in DEMO_DEVELOPMENT_SECTORS],
            monthly_trends=[MonthlyDevelopmentTrend(**m) for m in DEMO_MONTHLY_DEVELOPMENT_TRENDS],
        )

    @staticmethod
    async def get_department_performance(
        status: Optional[str] = None,
        search: Optional[str] = None,
        sort_by: Optional[str] = "score",
    ) -> DepartmentPerformanceResponse:
        """Fetch departmental performance metrics with filtering and sorting."""
        depts = DEMO_DEPARTMENTS

        if status and status.upper() != "ALL":
            depts = [d for d in depts if d["status"].upper() == status.upper()]

        if search:
            q = search.lower().strip()
            depts = [
                d for d in depts
                if q in d["department_name"].lower()
                or q in d["department_code"].lower()
                or (d.get("minister_in_charge") and q in d["minister_in_charge"].lower())
            ]

        # Sorting
        if sort_by == "spend":
            depts = sorted(depts, key=lambda x: x["utilization_rate_pct"], reverse=True)
        elif sort_by == "delayed":
            depts = sorted(depts, key=lambda x: x["delayed_tasks"], reverse=True)
        else:
            depts = sorted(depts, key=lambda x: x["performance_score"], reverse=True)

        items = [DepartmentPerformanceItem(**d) for d in depts]
        avg_completion = (
            round(sum(d.completion_rate_pct for d in items) / len(items), 1) if items else 0.0
        )
        high_perf = sum(1 for d in items if d.performance_grade in ["A+", "A"])
        attention = sum(1 for d in items if d.performance_grade in ["C", "D"])

        return DepartmentPerformanceResponse(
            total_departments=len(items),
            average_completion_rate_pct=avg_completion,
            high_performing_count=high_perf,
            attention_required_count=attention,
            departments=items,
        )

    @staticmethod
    async def get_grievances() -> GrievanceOverviewResponse:
        """Fetch public grievances overview metrics and sanitized case stream."""
        metrics = DEMO_GRIEVANCE_METRICS
        return GrievanceOverviewResponse(
            total_grievances=metrics["total_grievances"],
            resolved_grievances=metrics["resolved_grievances"],
            pending_grievances=metrics["pending_grievances"],
            escalated_grievances=metrics["escalated_grievances"],
            sla_overdue_grievances=metrics["sla_overdue_grievances"],
            resolution_rate_pct=metrics["resolution_rate_pct"],
            average_resolution_days=metrics["average_resolution_days"],
            status_breakdown=[GrievanceStatusBreakdown(**s) for s in metrics["status_breakdown"]],
            priority_breakdown=[GrievancePriorityBreakdown(**p) for p in metrics["priority_breakdown"]],
            recent_cases=[RecentGrievanceCase(**c) for c in metrics["recent_cases"]],
        )

    @staticmethod
    async def get_alerts(
        priority: Optional[str] = None,
        alert_type: Optional[str] = None,
    ) -> AlertsOverviewResponse:
        """Fetch prioritized executive alerts."""
        alerts = DEMO_EXECUTIVE_ALERTS

        if priority and priority.upper() != "ALL":
            alerts = [a for a in alerts if a["priority"].upper() == priority.upper()]

        if alert_type and alert_type.upper() != "ALL":
            alerts = [a for a in alerts if a["alert_type"].upper() == alert_type.upper()]

        alert_items = [ExecutiveAlertItem(**a) for a in alerts]
        crit_count = sum(1 for a in alert_items if a.priority == "CRITICAL")
        high_count = sum(1 for a in alert_items if a.priority == "HIGH")
        med_count = sum(1 for a in alert_items if a.priority == "MEDIUM")

        return AlertsOverviewResponse(
            total_alerts=len(alert_items),
            critical_alerts_count=crit_count,
            high_alerts_count=high_count,
            medium_alerts_count=med_count,
            alerts=alert_items,
        )

    @staticmethod
    async def get_financial_overview() -> FinancialOverviewResponse:
        """Fetch financial intelligence overview and comparisons."""
        fin = DEMO_FINANCIAL_DATA
        return FinancialOverviewResponse(
            total_budget_allocated_cr=fin["total_budget_allocated_cr"],
            total_expenditure_cr=fin["total_expenditure_cr"],
            utilization_percentage=fin["utilization_percentage"],
            pending_utilization_cr=fin["pending_utilization_cr"],
            capital_outlay_cr=fin["capital_outlay_cr"],
            capital_outlay_pct=fin["capital_outlay_pct"],
            revenue_expenditure_cr=fin["revenue_expenditure_cr"],
            fiscal_deficit_pct_gsdp=fin["fiscal_deficit_pct_gsdp"],
            frbm_target_pct=fin["frbm_target_pct"],
            department_comparisons=[
                DepartmentBudgetComparison(**d) for d in fin["department_comparisons"]
            ],
            flagship_projects=[
                FlagshipProjectFinancial(**p) for p in fin["flagship_projects"]
            ],
        )

    @staticmethod
    async def get_activity_feed(
        activity_type: Optional[str] = None,
        limit: int = 20,
    ) -> ActivityFeedResponse:
        """Fetch recent cross-module intelligence activity feed."""
        activities = DEMO_INTELLIGENCE_ACTIVITIES

        if activity_type and activity_type.upper() != "ALL":
            activities = [
                a for a in activities if a["activity_type"].upper() == activity_type.upper()
            ]

        items = [ActivityFeedItem(**a) for a in activities[:limit]]
        return ActivityFeedResponse(
            total_activities=len(items),
            activities=items,
        )

    @staticmethod
    async def get_dashboard_summary() -> ExecutiveDashboardSummary:
        """Aggregate the full Executive CM Dashboard Summary."""
        kpis = [ExecutiveKpiCard(**k) for k in DEMO_EXECUTIVE_KPIS]
        districts_map = await DashboardService.get_district_map_data()
        announcements = await DashboardService.get_announcements(limit=10)
        development = await DashboardService.get_development_progress()
        depts = await DashboardService.get_department_performance()
        grievances = await DashboardService.get_grievances()
        alerts = await DashboardService.get_alerts()
        financial = await DashboardService.get_financial_overview()
        feed = await DashboardService.get_activity_feed()

        state_overview = StateOverview(
            state_name="Bihar",
            chief_minister="Chief Minister of Bihar",
            governance_model="Seven Resolves (Saat Nischay) & Mission 500 Days",
            total_districts=38,
            total_divisions=9,
            total_departments=44,
            last_synced_at=datetime.now(timezone.utc),
            data_mode="DEMO_MODE",
            disclaimer=DEMO_DISCLAIMER_NOTICE,
        )

        return ExecutiveDashboardSummary(
            state_overview=state_overview,
            kpi_cards=kpis,
            district_map_summary=districts_map,
            announcement_summary=announcements,
            development_progress=development,
            department_performance=depts,
            grievance_overview=grievances,
            alerts_overview=alerts,
            financial_overview=financial,
            activity_feed=feed,
            last_updated=datetime.now(timezone.utc),
            is_demo_data=True,
        )
