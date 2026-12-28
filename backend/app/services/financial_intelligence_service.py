import csv
import io
from datetime import date, datetime, timedelta
from typing import Optional, List, Dict, Any

from app.schemas.financial_intelligence import (
    FinancialOverviewKpis,
    FinancialRecordItem,
    FinancialRecordCreateRequest,
    FinancialRecordUpdateRequest,
    FinancialRecordListResponse,
    BudgetAllocationItem,
    FundReleaseItem,
    FundReleaseCreateRequest,
    SchemeFinancialItem,
    PhysicalVsFinancialItem,
    FinancialRiskItem,
    FinancialRiskUpdateRequest,
    FinancialAlertItem,
    FinancialDataSourceItem,
    DistrictFinancialItem,
    DepartmentFinancialSummaryItem,
    FinancialAnalyticsResponse,
    FinancialReportItem,
)
from app.repositories.financial_intelligence_data import (
    SEED_FINANCIAL_DATA_SOURCES,
    SEED_FINANCIAL_RECORDS,
    SEED_BUDGET_ALLOCATIONS,
    SEED_FUND_RELEASES,
    SEED_SCHEME_FINANCIALS,
    SEED_FINANCIAL_RISKS,
    SEED_FINANCIAL_ALERTS,
    SEED_DISTRICT_FINANCIALS,
    SEED_MONTHLY_TREND,
    SEED_QUARTERLY_TREND,
)


class FinancialIntelligenceService:
    def __init__(self):
        # In-memory working copies for rich interactive features & safe mutations
        self._sources = [dict(s) for s in SEED_FINANCIAL_DATA_SOURCES]
        self._records = [dict(r) for r in SEED_FINANCIAL_RECORDS]
        self._allocations = [dict(a) for a in SEED_BUDGET_ALLOCATIONS]
        self._releases = [dict(rel) for rel in SEED_FUND_RELEASES]
        self._schemes = [dict(sch) for sch in SEED_SCHEME_FINANCIALS]
        self._risks = [dict(rk) for r in SEED_FINANCIAL_RISKS for rk in [r]]
        self._alerts = [dict(alt) for a in SEED_FINANCIAL_ALERTS for alt in [a]]
        self._districts = [dict(d) for d in SEED_DISTRICT_FINANCIALS]
        self._monthly = [dict(m) for m in SEED_MONTHLY_TREND]
        self._quarterly = [dict(q) for q in SEED_QUARTERLY_TREND]

    def get_overview_kpis(self) -> FinancialOverviewKpis:
        total_allocation = 278725.72  # State Consolidated Budget in INR Crores
        total_released = 206450.00
        total_expenditure = 172380.50

        # Safe zero-division handling
        utilization = (total_expenditure / total_allocation * 100) if total_allocation > 0 else 0.0
        release_ratio = (total_released / total_allocation * 100) if total_allocation > 0 else 0.0
        exp_vs_rel = (total_expenditure / total_released * 100) if total_released > 0 else 0.0
        remaining_budget = max(0.0, total_allocation - total_expenditure)
        unreleased_funds = max(0.0, total_allocation - total_released)

        critical_risks = sum(1 for r in self._risks if r["risk_severity"] == "CRITICAL" and r["status"] in ("New", "Under Review"))
        active_alerts = sum(1 for a in self._alerts if a["status"] == "ACTIVE")

        return FinancialOverviewKpis(
            total_budget_allocation_cr=round(total_allocation, 2),
            total_funds_released_cr=round(total_released, 2),
            total_expenditure_cr=round(total_expenditure, 2),
            budget_utilization_pct=round(utilization, 1),
            release_ratio_pct=round(release_ratio, 1),
            expenditure_vs_release_pct=round(exp_vs_rel, 1),
            remaining_budget_cr=round(remaining_budget, 2),
            unreleased_funds_cr=round(unreleased_funds, 2),
            schemes_monitored_count=len(self._schemes),
            departments_monitored_count=44,
            critical_risks_count=critical_risks,
            active_alerts_count=active_alerts,
            last_synced=datetime.now().isoformat(),
            is_demo_data=True,
        )

    def get_records(
        self,
        financial_year: Optional[str] = None,
        department: Optional[str] = None,
        scheme: Optional[str] = None,
        district: Optional[str] = None,
        verification_status: Optional[str] = None,
        reporting_period: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> FinancialRecordListResponse:
        filtered = list(self._records)

        if financial_year:
            filtered = [r for r in filtered if r["financial_year"] == financial_year]
        if department:
            d_lower = department.strip().lower()
            filtered = [r for r in filtered if d_lower in r["department_name"].lower() or d_lower == r["department_code"].lower()]
        if scheme:
            s_lower = scheme.strip().lower()
            filtered = [r for r in filtered if r.get("scheme_name") and s_lower in r["scheme_name"].lower()]
        if district:
            dist_lower = district.strip().lower()
            filtered = [r for r in filtered if r.get("district_name") and (dist_lower in r["district_name"].lower() or dist_lower == (r.get("district_code") or "").lower())]
        if verification_status:
            filtered = [r for r in filtered if r["verification_status"].lower() == verification_status.strip().lower()]
        if reporting_period:
            filtered = [r for r in filtered if r["reporting_period"].lower() == reporting_period.strip().lower()]
        if search:
            q = search.strip().lower()
            filtered = [
                r for r in filtered
                if q in r["record_id"].lower()
                or q in r["department_name"].lower()
                or q in (r.get("scheme_name") or "").lower()
                or q in r["budget_head"].lower()
                or q in (r.get("district_name") or "").lower()
            ]

        total = len(filtered)
        start = (page - 1) * page_size
        end = start + page_size
        items = [FinancialRecordItem(**item) for item in filtered[start:end]]
        total_pages = (total + page_size - 1) // page_size if page_size > 0 else 1

        return FinancialRecordListResponse(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_record(self, record_id: str) -> Optional[FinancialRecordItem]:
        rec = next((r for r in self._records if r["record_id"].lower() == record_id.lower()), None)
        return FinancialRecordItem(**rec) if rec else None

    def create_record(self, req: FinancialRecordCreateRequest) -> FinancialRecordItem:
        new_id = len(self._records) + 1
        rec_id = f"FIN-{req.financial_year[:4]}-{new_id:03d}"
        now_iso = datetime.now().isoformat()
        remaining = max(0.0, req.budget_allocation_cr - req.expenditure_cr)

        record = {
            "id": new_id,
            "record_id": rec_id,
            "financial_year": req.financial_year,
            "department_code": req.department_code,
            "department_name": req.department_name,
            "scheme_id": req.scheme_id,
            "scheme_name": req.scheme_name,
            "budget_head": req.budget_head,
            "budget_allocation_cr": req.budget_allocation_cr,
            "funds_released_cr": req.funds_released_cr,
            "expenditure_cr": req.expenditure_cr,
            "remaining_balance_cr": remaining,
            "release_date": req.release_date or date.today().isoformat(),
            "reporting_period": req.reporting_period,
            "district_code": req.district_code,
            "district_name": req.district_name,
            "source_of_data": req.source_of_data or "Comprehensive Financial Management System (CFMS)",
            "verification_status": req.verification_status or "Verified",
            "remarks": req.remarks,
            "is_demo": True,
            "created_at": now_iso,
            "updated_at": now_iso,
        }
        self._records.insert(0, record)
        return FinancialRecordItem(**record)

    def update_record(self, record_id: str, req: FinancialRecordUpdateRequest) -> Optional[FinancialRecordItem]:
        rec = next((r for r in self._records if r["record_id"].lower() == record_id.lower()), None)
        if not rec:
            return None

        update_dict = req.model_dump(exclude_unset=True) if hasattr(req, "model_dump") else req.dict(exclude_unset=True)
        for field, value in update_dict.items():
            if value is not None:
                rec[field] = value

        rec["remaining_balance_cr"] = max(0.0, rec["budget_allocation_cr"] - rec["expenditure_cr"])
        rec["updated_at"] = datetime.now().isoformat()
        return FinancialRecordItem(**rec)

    def export_records_csv(self) -> str:
        output = io.StringIO()
        fieldnames = [
            "record_id",
            "financial_year",
            "department_code",
            "department_name",
            "scheme_name",
            "budget_head",
            "budget_allocation_cr",
            "funds_released_cr",
            "expenditure_cr",
            "remaining_balance_cr",
            "release_date",
            "reporting_period",
            "district_name",
            "verification_status",
            "source_of_data",
        ]
        writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        for r in self._records:
            writer.writerow(r)
        return output.getvalue()

    # Budget Allocations
    def get_budget_allocations(self, fy: Optional[str] = None, department: Optional[str] = None) -> List[BudgetAllocationItem]:
        allocs = list(self._allocations)
        if fy:
            allocs = [a for a in allocs if a["financial_year"] == fy]
        if department:
            d_lower = department.strip().lower()
            allocs = [a for a in allocs if d_lower in a["department_name"].lower() or d_lower == a["department_code"].lower()]
        return [BudgetAllocationItem(**a) for a in allocs]

    # Fund Releases
    def get_fund_releases(
        self,
        financial_year: Optional[str] = None,
        department: Optional[str] = None,
        status: Optional[str] = None,
    ) -> List[FundReleaseItem]:
        releases = list(self._releases)
        if financial_year:
            releases = [r for r in releases if r["financial_year"] == financial_year]
        if department:
            d_lower = department.strip().lower()
            releases = [r for r in releases if d_lower in r["department_name"].lower() or d_lower == r["department_code"].lower()]
        if status:
            releases = [r for r in releases if r["status"].lower() == status.strip().lower()]
        return [FundReleaseItem(**r) for r in releases]

    def create_fund_release(self, req: FundReleaseCreateRequest) -> FundReleaseItem:
        new_id = len(self._releases) + 1
        rel_id = f"REL-{req.financial_year[:4]}-{new_id:03d}"
        pending = max(0.0, req.allocated_amount_cr - req.released_amount_cr)

        record = {
            "id": new_id,
            "release_id": rel_id,
            "financial_year": req.financial_year,
            "department_code": req.department_code,
            "department_name": req.department_name,
            "scheme_id": req.scheme_id,
            "scheme_name": req.scheme_name,
            "sanction_order_number": req.sanction_order_number,
            "allocated_amount_cr": req.allocated_amount_cr,
            "released_amount_cr": req.released_amount_cr,
            "pending_release_cr": pending,
            "release_date": req.release_date,
            "release_stage": req.release_stage,
            "status": req.status,
            "days_delayed": req.days_delayed,
            "delay_reason": req.delay_reason,
            "is_demo": True,
        }
        self._releases.insert(0, record)
        return FundReleaseItem(**record)

    # Schemes & Physical vs Financial
    def get_scheme_financials(
        self,
        department: Optional[str] = None,
        category: Optional[str] = None,
        risk_status: Optional[str] = None,
    ) -> List[SchemeFinancialItem]:
        schemes = list(self._schemes)
        if department:
            d_lower = department.strip().lower()
            schemes = [s for s in schemes if d_lower in s["department_name"].lower() or d_lower == s["department_code"].lower()]
        if category:
            schemes = [s for s in schemes if category.lower() in s["scheme_category"].lower()]
        if risk_status:
            schemes = [s for s in schemes if s["financial_risk_status"].upper() == risk_status.strip().upper()]
        return [SchemeFinancialItem(**s) for s in schemes]

    def get_scheme_detail(self, scheme_id: str) -> Optional[SchemeFinancialItem]:
        sch = next((s for s in self._schemes if s["scheme_id"].lower() == scheme_id.lower()), None)
        return SchemeFinancialItem(**sch) if sch else None

    def get_physical_vs_financial_comparison(
        self,
        department: Optional[str] = None,
        mismatch_signal: Optional[str] = None,
    ) -> List[PhysicalVsFinancialItem]:
        results = []
        for s in self._schemes:
            if department and department.strip().lower() not in s["department_name"].lower():
                continue
            phys = s.get("physical_progress_pct") or s["financial_progress_pct"]
            variance = round(s["financial_progress_pct"] - phys, 1)

            # Signal classification
            sig = s.get("mismatch_signal") or "ALIGNED"
            if mismatch_signal and sig.lower() != mismatch_signal.strip().lower():
                continue

            results.append(
                PhysicalVsFinancialItem(
                    scheme_id=s["scheme_id"],
                    scheme_name=s["scheme_name"],
                    department_name=s["department_name"],
                    financial_expenditure_pct=s["financial_progress_pct"],
                    physical_progress_pct=phys,
                    variance_pct=variance,
                    mismatch_signal=sig,
                    completion_status="In Progress" if s["financial_progress_pct"] < 90 else "Near Completion",
                    reporting_period=s["reporting_period"],
                    district_name="Statewide (Multiple Districts)",
                )
            )
        return results

    # Districts & Departments
    def get_district_financials(self, division: Optional[str] = None) -> List[DistrictFinancialItem]:
        districts = list(self._districts)
        if division:
            div_lower = division.strip().lower()
            districts = [d for d in districts if d["division"].lower() == div_lower]
        return [DistrictFinancialItem(**d) for d in districts]

    def get_department_financials(self) -> List[DepartmentFinancialSummaryItem]:
        # Roll up department data
        dept_map = {}
        for a in self._allocations:
            code = a["department_code"]
            if code not in dept_map:
                dept_map[code] = {
                    "department_code": code,
                    "department_name": a["department_name"],
                    "total_budget_cr": a["revised_allocation_cr"],
                    "funds_released_cr": 0.0,
                    "expenditure_cr": 0.0,
                    "active_schemes_count": 0,
                    "active_risks_count": 0,
                    "performance_grade": "A" if a["revised_allocation_cr"] > 10000 else "B",
                }

        for r in self._records:
            code = r["department_code"]
            if code in dept_map:
                dept_map[code]["funds_released_cr"] += r["funds_released_cr"]
                dept_map[code]["expenditure_cr"] += r["expenditure_cr"]
                dept_map[code]["active_schemes_count"] += 1

        for rk in self._risks:
            code = rk["department_code"]
            if code in dept_map and rk["status"] in ("New", "Under Review"):
                dept_map[code]["active_risks_count"] += 1

        summaries = []
        for d in dept_map.values():
            util = (d["expenditure_cr"] / d["total_budget_cr"] * 100) if d["total_budget_cr"] > 0 else 0.0
            rem = max(0.0, d["total_budget_cr"] - d["expenditure_cr"])
            summaries.append(
                DepartmentFinancialSummaryItem(
                    department_code=d["department_code"],
                    department_name=d["department_name"],
                    total_budget_cr=round(d["total_budget_cr"], 2),
                    funds_released_cr=round(d["funds_released_cr"], 2),
                    expenditure_cr=round(d["expenditure_cr"], 2),
                    utilization_pct=round(util, 1),
                    remaining_balance_cr=round(rem, 2),
                    active_schemes_count=max(1, d["active_schemes_count"]),
                    active_risks_count=d["active_risks_count"],
                    performance_grade=d["performance_grade"],
                )
            )
        summaries.sort(key=lambda x: x.total_budget_cr, reverse=True)
        return summaries

    # Risks & Alerts
    def get_financial_risks(
        self,
        status: Optional[str] = None,
        severity: Optional[str] = None,
        department: Optional[str] = None,
    ) -> List[FinancialRiskItem]:
        risks = list(self._risks)
        if status:
            risks = [r for r in risks if r["status"].lower() == status.strip().lower()]
        if severity:
            risks = [r for r in risks if r["risk_severity"].upper() == severity.strip().upper()]
        if department:
            d_lower = department.strip().lower()
            risks = [r for r in risks if d_lower in r["department_name"].lower() or d_lower == r["department_code"].lower()]
        return [FinancialRiskItem(**r) for r in risks]

    def update_financial_risk(self, risk_id: str, req: FinancialRiskUpdateRequest) -> Optional[FinancialRiskItem]:
        risk = next((r for r in self._risks if r["risk_id"].lower() == risk_id.lower()), None)
        if not risk:
            return None
        risk["status"] = req.status
        risk["review_notes"] = req.review_notes
        if req.assigned_reviewer:
            risk["assigned_reviewer"] = req.assigned_reviewer
        return FinancialRiskItem(**risk)

    def get_financial_alerts(
        self,
        status: Optional[str] = None,
        severity: Optional[str] = None,
    ) -> List[FinancialAlertItem]:
        alerts = list(self._alerts)
        if status:
            alerts = [a for a in alerts if a["status"].lower() == status.strip().lower()]
        if severity:
            alerts = [a for a in alerts if a["severity"].upper() == severity.strip().upper()]
        return [FinancialAlertItem(**a) for a in alerts]

    def update_alert_status(self, alert_id: str, status: str, action: Optional[str] = None) -> Optional[FinancialAlertItem]:
        alert = next((a for a in self._alerts if a["alert_id"].lower() == alert_id.lower()), None)
        if not alert:
            return None
        alert["status"] = status
        if action:
            alert["action_required"] = f"{alert['action_required']} | Review Action: {action}"
        return FinancialAlertItem(**alert)

    # Data Sources
    def get_data_sources(self) -> List[FinancialDataSourceItem]:
        return [FinancialDataSourceItem(**s) for s in self._sources]

    # Analytics for Visualizations
    def get_analytics(self) -> FinancialAnalyticsResponse:
        kpis = self.get_overview_kpis()

        # Department spending comparison
        dept_spending = []
        for a in self._allocations:
            dept_spending.append({
                "department": a["department_name"][:16],
                "allocation_cr": a["revised_allocation_cr"],
                "expenditure_cr": round(a["revised_allocation_cr"] * 0.65, 1),
            })

        # Utilization distribution
        util_dist = [
            {"tier": "> 80% (High)", "count": 12},
            {"tier": "60% - 80% (Optimal)", "count": 22},
            {"tier": "40% - 60% (Moderate)", "count": 7},
            {"tier": "< 40% (Lagging)", "count": 3},
        ]

        # Growth trends
        growth_trends = [
            {"year": "2022-23", "budget_cr": 237691.0, "expenditure_cr": 198420.0},
            {"year": "2023-24", "budget_cr": 261885.0, "expenditure_cr": 224500.0},
            {"year": "2024-25", "budget_cr": 278725.7, "expenditure_cr": 242100.0},
            {"year": "2025-26", "budget_cr": 296400.0, "expenditure_cr": 172380.5},
        ]

        return FinancialAnalyticsResponse(
            kpis=kpis,
            monthly_trend=self._monthly,
            quarterly_trend=self._quarterly,
            department_spending=dept_spending,
            utilization_distribution=util_dist,
            growth_trends=growth_trends,
        )

    # Reports
    def get_reports(
        self,
        template_type: Optional[str] = None,
        financial_year: Optional[str] = None,
        department: Optional[str] = None,
        district: Optional[str] = None,
    ) -> List[FinancialReportItem]:
        templates = [
            {
                "report_id": "REP-FIN-001",
                "template_type": "Executive Financial Summary",
                "title": "Bihar State Annual Budget Outlay & Utilization Executive Digest",
                "financial_year": financial_year or "2025-26",
                "generated_at": datetime.now().isoformat(),
                "records_count": len(self._records),
                "total_budget_cr": 278725.72,
                "total_expenditure_cr": 172380.50,
                "avg_utilization_pct": 61.8,
                "generated_by": "Chief Minister Finance Monitoring Cell",
            },
            {
                "report_id": "REP-FIN-002",
                "template_type": "Departmental Financial Report",
                "title": "Comprehensive 44-Department Budget & Capex Absorption Audit",
                "financial_year": financial_year or "2025-26",
                "generated_at": datetime.now().isoformat(),
                "records_count": 44,
                "total_budget_cr": 248600.00,
                "total_expenditure_cr": 164200.00,
                "avg_utilization_pct": 66.0,
                "generated_by": "Directorate of Treasuries / Finance Department",
            },
            {
                "report_id": "REP-FIN-003",
                "template_type": "Scheme Financial Report",
                "title": "Saat Nischay-2 & Flagship Scheme Expenditure Velocity Audit",
                "financial_year": financial_year or "2025-26",
                "generated_at": datetime.now().isoformat(),
                "records_count": len(self._schemes),
                "total_budget_cr": 21800.00,
                "total_expenditure_cr": 14201.00,
                "avg_utilization_pct": 65.1,
                "generated_by": "State Planning Board Monitoring Cell",
            },
            {
                "report_id": "REP-FIN-004",
                "template_type": "District Financial Report",
                "title": "38-District Decentralized Fund Utilization & Deficit Matrix",
                "financial_year": financial_year or "2025-26",
                "generated_at": datetime.now().isoformat(),
                "records_count": 38,
                "total_budget_cr": 224500.00,
                "total_expenditure_cr": 143800.00,
                "avg_utilization_pct": 64.0,
                "generated_by": "Divisional Commissioners Coordination Desk",
            },
            {
                "report_id": "REP-FIN-005",
                "template_type": "Budget Utilization Report",
                "title": "Treasury Burn-Rate & Q3 Expenditure Absorption Trajectory",
                "financial_year": financial_year or "2025-26",
                "generated_at": datetime.now().isoformat(),
                "records_count": len(self._allocations),
                "total_budget_cr": 125600.00,
                "total_expenditure_cr": 81640.00,
                "avg_utilization_pct": 65.0,
                "generated_by": "CFMS Automated Reporting Engine",
            },
            {
                "report_id": "REP-FIN-006",
                "template_type": "Fund Release Report",
                "title": "Installment Tranche Sanction & Pending Release Audit",
                "financial_year": financial_year or "2025-26",
                "generated_at": datetime.now().isoformat(),
                "records_count": len(self._releases),
                "total_budget_cr": 11350.00,
                "total_expenditure_cr": 8350.00,
                "avg_utilization_pct": 73.5,
                "generated_by": "Finance Department Expenditure Section",
            },
            {
                "report_id": "REP-FIN-007",
                "template_type": "Financial Risk Report",
                "title": "Rule-Engine Detected Expenditure Bottlenecks & Critical Risks",
                "financial_year": financial_year or "2025-26",
                "generated_at": datetime.now().isoformat(),
                "records_count": len(self._risks),
                "total_budget_cr": 5850.00,
                "total_expenditure_cr": 1824.00,
                "avg_utilization_pct": 31.2,
                "generated_by": "State Internal Financial Risk Surveillance Net",
            },
            {
                "report_id": "REP-FIN-008",
                "template_type": "Financial vs Physical Progress Report",
                "title": "Physical Milestone Synchronization & Measurement Variance Audit",
                "financial_year": financial_year or "2025-26",
                "generated_at": datetime.now().isoformat(),
                "records_count": len(self._schemes),
                "total_budget_cr": 21800.00,
                "total_expenditure_cr": 14201.00,
                "avg_utilization_pct": 65.1,
                "generated_by": "Chief Minister Projects Monitoring Unit (PMU)",
            },
        ]

        if template_type:
            templates = [t for t in templates if template_type.lower() in t["template_type"].lower()]
        return [FinancialReportItem(**t) for t in templates]


financial_intelligence_service = FinancialIntelligenceService()
