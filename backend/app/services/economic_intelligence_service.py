"""Service layer for Economic & Investment Intelligence Module (Phase 7).
Handles business logic, pipeline calculations, sector and district aggregation,
employment analytics, bottleneck workflows, and reporting.
"""

from datetime import datetime, timezone, date
from typing import Dict, Any, List, Optional
import csv
import io

from app.schemas.economic_intelligence import (
    EconomicOverviewKpis,
    InvestmentProposalItem,
    InvestmentProposalCreateRequest,
    InvestmentProposalUpdateRequest,
    InvestmentMilestoneItem,
    InvestmentMilestoneCreateRequest,
    IndustrialInfrastructureItem,
    InvestmentBottleneckItem,
    InvestmentBottleneckCreateRequest,
    InvestmentBottleneckUpdateRequest,
    InvestmentOpportunityItem,
    InvestmentDetailResponse,
    InvestmentListResponse,
    SectorSummaryItem,
    DistrictInvestmentItem,
    EmploymentIntelligenceResponse,
)
from app.repositories.economic_intelligence_data import (
    SEED_INVESTMENTS,
    SEED_MILESTONES,
    SEED_INFRASTRUCTURE,
    SEED_BOTTLENECKS,
    SEED_OPPORTUNITIES,
)
from app.repositories.demo_data import DEMO_DISTRICTS


class EconomicIntelligenceService:
    """Service providing state economic and industrial investment intelligence."""

    _runtime_investments: List[Dict[str, Any]] = list(SEED_INVESTMENTS)
    _runtime_milestones: List[Dict[str, Any]] = list(SEED_MILESTONES)
    _runtime_bottlenecks: List[Dict[str, Any]] = list(SEED_BOTTLENECKS)

    @classmethod
    def get_overview_kpis(cls) -> EconomicOverviewKpis:
        """Calculate high-level executive economic and investment indicators."""
        invs = cls._runtime_investments

        total_proposals = len(invs)
        total_proposed = sum(i["investment_proposed_cr"] for i in invs)
        approved = sum(i["investment_approved_cr"] for i in invs)
        realized = sum(i["investment_realized_cr"] for i in invs)
        realization_rate = round((realized / approved * 100), 1) if approved > 0 else 0.0

        under_implementation = sum(
            i["investment_approved_cr"]
            for i in invs
            if i["pipeline_stage"] in ("IMPLEMENTATION", "INFRASTRUCTURE_READY", "SITE_IDENTIFIED")
        )
        projects_active = sum(
            1 for i in invs if i["pipeline_stage"] in ("IMPLEMENTATION", "INFRASTRUCTURE_READY", "SITE_IDENTIFIED")
        )
        projects_completed = sum(1 for i in invs if i["pipeline_stage"] == "OPERATIONAL" or i["project_status"] == "COMPLETED")
        projects_delayed = sum(1 for i in invs if i["project_status"] == "DELAYED")

        estimated_emp = sum(i["expected_employment"] for i in invs)
        actual_emp = sum(i["actual_employment"] for i in invs)
        emp_rate = round((actual_emp / estimated_emp * 100), 1) if estimated_emp > 0 else 0.0

        districts_count = len(set(i["district_code"] for i in invs))
        sectors_count = len(set(i["sector"] for i in invs))

        return EconomicOverviewKpis(
            total_investment_proposals=total_proposals,
            total_proposed_investment_cr=round(total_proposed, 1),
            approved_investment_cr=round(approved, 1),
            under_implementation_cr=round(under_implementation, 1),
            realized_investment_cr=round(realized, 1),
            realization_rate_pct=realization_rate,
            projects_under_implementation=projects_active,
            completed_investment_projects=projects_completed,
            delayed_projects=projects_delayed,
            estimated_employment=estimated_emp,
            actual_employment_generated=actual_emp,
            employment_realization_rate_pct=emp_rate,
            districts_receiving_investments=districts_count,
            sectors_receiving_investments=sectors_count,
            last_synced=datetime.now(timezone.utc).isoformat(),
            is_demo_data=True,
        )

    @classmethod
    def get_investments(
        cls,
        sector: Optional[str] = None,
        district_code: Optional[str] = None,
        pipeline_stage: Optional[str] = None,
        project_status: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 10,
    ) -> InvestmentListResponse:
        """Search, filter, and paginate investment pipeline proposals."""
        filtered = list(cls._runtime_investments)

        if sector and sector.upper() != "ALL":
            filtered = [i for i in filtered if i["sector"].upper() == sector.strip().upper()]

        if district_code and district_code.upper() != "ALL":
            filtered = [i for i in filtered if i["district_code"].upper() == district_code.strip().upper()]

        if pipeline_stage and pipeline_stage.upper() != "ALL":
            filtered = [i for i in filtered if i["pipeline_stage"].upper() == pipeline_stage.strip().upper()]

        if project_status and project_status.upper() != "ALL":
            filtered = [i for i in filtered if i["project_status"].upper() == project_status.strip().upper()]

        if search:
            q = search.lower().strip()
            filtered = [
                i
                for i in filtered
                if q in i["project_name"].lower()
                or q in i["investor_name"].lower()
                or q in i["investment_id"].lower()
                or q in i["district_name"].lower()
                or q in i["project_location"].lower()
            ]

        total = len(cls._runtime_investments)
        filtered_count = len(filtered)
        total_pages = max(1, (filtered_count + page_size - 1) // page_size)

        start = (page - 1) * page_size
        end = start + page_size
        items = [InvestmentProposalItem(**i) for i in filtered[start:end]]

        return InvestmentListResponse(
            total=total,
            filtered=filtered_count,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            investments=items,
        )

    @classmethod
    def get_investment(cls, investment_id: str) -> Optional[InvestmentProposalItem]:
        """Fetch single investment item by ID."""
        norm_id = investment_id.strip().upper()
        match = next((i for i in cls._runtime_investments if i["investment_id"].upper() == norm_id), None)
        if not match:
            return None
        return InvestmentProposalItem(**match)

    @classmethod
    def get_investment_detail(cls, investment_id: str) -> Optional[InvestmentDetailResponse]:
        """Fetch full investment detail with milestones, bottlenecks, and timeline."""
        inv = cls.get_investment(investment_id)
        if not inv:
            return None

        norm_id = inv.investment_id.upper()
        milestones = [
            InvestmentMilestoneItem(**m)
            for m in cls._runtime_milestones
            if m["investment_id"].upper() == norm_id
        ]
        bottlenecks = [
            InvestmentBottleneckItem(**b)
            for b in cls._runtime_bottlenecks
            if b["investment_id"].upper() == norm_id
        ]

        # Generate realistic chronological audit timeline
        timeline = [
            {
                "event": "Proposal Logged",
                "date": inv.proposal_date,
                "actor": inv.investor_name,
                "status": "COMPLETED",
                "notes": f"Proposal submitted via SIPB Single Window Portal for ₹{inv.investment_proposed_cr} Cr.",
            }
        ]
        if inv.approval_date:
            timeline.append({
                "event": "SIPB Clearance Issued",
                "date": inv.approval_date,
                "actor": "State Investment Promotion Board (SIPB)",
                "status": "COMPLETED",
                "notes": f"In-principle approval granted for ₹{inv.investment_approved_cr} Cr under Bihar Industrial Policy.",
            })
        if inv.progress_pct > 0:
            timeline.append({
                "event": "Physical Implementation Started",
                "date": "2024-01-15",
                "actor": "Project Contractor & DIC",
                "status": "IN_PROGRESS",
                "notes": f"Ground-level construction reached {inv.progress_pct}% physical completion.",
            })
        if inv.actual_completion_date:
            timeline.append({
                "event": "Commercial Operations Commenced",
                "date": inv.actual_completion_date,
                "actor": inv.investor_name,
                "status": "COMPLETED",
                "notes": f"Unit fully commissioned with {inv.actual_employment} verified employees.",
            })

        alerts: List[Dict[str, Any]] = []
        if inv.project_status == "DELAYED":
            alerts.append({
                "severity": "CRITICAL",
                "title": f"Milestone Slippage on {inv.project_name}",
                "description": "Project progress lagging expected milestone timeline. Statutory clearance pending.",
                "action": "Convene Special Empowered Committee review under ACS Industries.",
            })
        elif inv.project_status == "AT_RISK":
            alerts.append({
                "severity": "WARNING",
                "title": "Pollution Consent Pending",
                "description": "State Pollution Control Board Consent to Operate (CTO) application overdue.",
                "action": "Urgent liaison with Member Secretary BSPCB.",
            })

        return InvestmentDetailResponse(
            investment=inv,
            milestones=milestones,
            bottlenecks=bottlenecks,
            timeline=timeline,
            alerts=alerts,
            is_demo_data=True,
        )

    @classmethod
    def create_investment(cls, payload: InvestmentProposalCreateRequest) -> InvestmentProposalItem:
        """Create and register a new investment proposal."""
        new_id = f"INV-2026-{len(cls._runtime_investments) + 1:03d}"
        today_str = date.today().isoformat()

        record: Dict[str, Any] = {
            "id": len(cls._runtime_investments) + 1,
            "investment_id": new_id,
            "project_name": payload.project_name,
            "investor_name": payload.investor_name,
            "investor_category": payload.investor_category,
            "sector": payload.sector,
            "subsector": payload.subsector,
            "district_code": payload.district_code,
            "district_name": payload.district_name,
            "division": payload.division,
            "project_location": payload.project_location,
            "investment_proposed_cr": payload.investment_proposed_cr,
            "investment_approved_cr": payload.investment_approved_cr or payload.investment_proposed_cr,
            "investment_realized_cr": 0.0,
            "expected_employment": payload.expected_employment,
            "actual_employment": 0,
            "proposal_date": today_str,
            "approval_date": today_str if payload.pipeline_stage == "APPROVED" else None,
            "expected_completion_date": None,
            "actual_completion_date": None,
            "pipeline_stage": payload.pipeline_stage,
            "project_status": "ON_TRACK",
            "progress_pct": 0.0,
            "responsible_department_code": payload.responsible_department_code,
            "responsible_officer": payload.responsible_officer,
            "sipb_clearance_number": f"SIPB-2026-{new_id}",
            "data_source": "SIPB Single Window Portal Bihar",
            "verification_status": "PROVISIONAL",
            "notes": payload.notes,
            "is_demo": True,
        }

        cls._runtime_investments.append(record)
        return InvestmentProposalItem(**record)

    @classmethod
    def update_investment(cls, investment_id: str, payload: InvestmentProposalUpdateRequest) -> Optional[InvestmentProposalItem]:
        """Update existing investment proposal progress or stage."""
        norm_id = investment_id.strip().upper()
        for idx, item in enumerate(cls._runtime_investments):
            if item["investment_id"].upper() == norm_id:
                if payload.pipeline_stage is not None:
                    item["pipeline_stage"] = payload.pipeline_stage
                if payload.project_status is not None:
                    item["project_status"] = payload.project_status
                if payload.progress_pct is not None:
                    item["progress_pct"] = payload.progress_pct
                if payload.investment_realized_cr is not None:
                    item["investment_realized_cr"] = payload.investment_realized_cr
                if payload.actual_employment is not None:
                    item["actual_employment"] = payload.actual_employment
                if payload.actual_completion_date is not None:
                    item["actual_completion_date"] = payload.actual_completion_date
                if payload.notes is not None:
                    item["notes"] = payload.notes

                cls._runtime_investments[idx] = item
                return InvestmentProposalItem(**item)
        return None

    @classmethod
    def get_investment_milestones(cls, investment_id: str) -> List[InvestmentMilestoneItem]:
        """Fetch milestones for an investment."""
        norm_id = investment_id.strip().upper()
        items = [m for m in cls._runtime_milestones if m["investment_id"].upper() == norm_id]
        return [InvestmentMilestoneItem(**m) for m in items]

    @classmethod
    def create_investment_milestone(cls, investment_id: str, payload: InvestmentMilestoneCreateRequest) -> InvestmentMilestoneItem:
        """Create a new milestone for an investment."""
        norm_id = investment_id.strip().upper()
        new_ms_id = f"MS-{norm_id}-{len(cls._runtime_milestones) + 1:02d}"

        record: Dict[str, Any] = {
            "id": len(cls._runtime_milestones) + 1,
            "milestone_id": new_ms_id,
            "investment_id": norm_id,
            "milestone_name": payload.milestone_name,
            "description": payload.description,
            "planned_completion_date": payload.planned_completion_date,
            "actual_completion_date": None,
            "progress_pct": payload.progress_pct,
            "status": payload.status,
            "responsible_agency": payload.responsible_agency,
            "remarks": payload.remarks,
        }
        cls._runtime_milestones.append(record)
        return InvestmentMilestoneItem(**record)

    @classmethod
    def get_sectors(cls) -> List[SectorSummaryItem]:
        """Aggregate investment pipeline metrics by industry sector."""
        invs = cls._runtime_investments
        sectors_set = sorted(list(set(i["sector"] for i in invs)))

        results: List[SectorSummaryItem] = []
        for sec in sectors_set:
            sec_invs = [i for i in invs if i["sector"] == sec]
            proposed = sum(i["investment_proposed_cr"] for i in sec_invs)
            approved = sum(i["investment_approved_cr"] for i in sec_invs)
            realized = sum(i["investment_realized_cr"] for i in sec_invs)
            emp_exp = sum(i["expected_employment"] for i in sec_invs)
            emp_act = sum(i["actual_employment"] for i in sec_invs)
            active = sum(1 for i in sec_invs if i["pipeline_stage"] in ("IMPLEMENTATION", "INFRASTRUCTURE_READY", "SITE_IDENTIFIED"))
            completed = sum(1 for i in sec_invs if i["pipeline_stage"] == "OPERATIONAL" or i["project_status"] == "COMPLETED")
            delayed = sum(1 for i in sec_invs if i["project_status"] == "DELAYED")
            top_districts = list(set(i["district_name"] for i in sec_invs))[:3]

            results.append(SectorSummaryItem(
                sector_name=sec,
                proposal_count=len(sec_invs),
                proposed_cr=round(proposed, 1),
                approved_cr=round(approved, 1),
                realized_cr=round(realized, 1),
                active_projects=active,
                completed_projects=completed,
                delayed_projects=delayed,
                employment_potential=emp_exp,
                employment_realized=emp_act,
                top_districts=top_districts,
            ))
        return results

    @classmethod
    def get_districts(cls) -> List[DistrictInvestmentItem]:
        """Aggregate investment telemetry across all 38 Bihar districts (Phase 5 integration)."""
        invs = cls._runtime_investments
        results: List[DistrictInvestmentItem] = []

        for dist in DEMO_DISTRICTS:
            d_code = dist["code"]
            dist_invs = [i for i in invs if i["district_code"].upper() == d_code.upper()]

            if dist_invs:
                proposed = sum(i["investment_proposed_cr"] for i in dist_invs)
                approved = sum(i["investment_approved_cr"] for i in dist_invs)
                realized = sum(i["investment_realized_cr"] for i in dist_invs)
                active = sum(1 for i in dist_invs if i["pipeline_stage"] in ("IMPLEMENTATION", "INFRASTRUCTURE_READY", "SITE_IDENTIFIED"))
                delayed = sum(1 for i in dist_invs if i["project_status"] == "DELAYED")
                emp_exp = sum(i["expected_employment"] for i in dist_invs)
                emp_act = sum(i["actual_employment"] for i in dist_invs)
                primary_sec = dist_invs[0]["sector"]
                count = len(dist_invs)
            else:
                # Deterministic synthetic background for districts without mega projects
                base_val = (dist["id"] * 17) % 65 + 10
                count = 1 if base_val > 40 else 0
                proposed = float(base_val) if count > 0 else 0.0
                approved = float(base_val * 0.9) if count > 0 else 0.0
                realized = float(base_val * 0.4) if count > 0 else 0.0
                active = 1 if count > 0 else 0
                delayed = 0
                emp_exp = base_val * 8 if count > 0 else 0
                emp_act = base_val * 3 if count > 0 else 0
                primary_sec = "Agro-Processing & MSME" if count > 0 else "None"

            results.append(DistrictInvestmentItem(
                district_code=dist["code"],
                district_name=dist["name"],
                division=dist["division"],
                total_proposals=count,
                proposed_cr=round(proposed, 1),
                approved_cr=round(approved, 1),
                realized_cr=round(realized, 1),
                active_projects=active,
                delayed_projects=delayed,
                employment_potential=emp_exp,
                employment_realized=emp_act,
                primary_sector=primary_sec,
            ))
        return results

    @classmethod
    def get_infrastructure(cls, infra_type: Optional[str] = None, district_code: Optional[str] = None) -> List[IndustrialInfrastructureItem]:
        """Fetch industrial zones, parks, and growth centres."""
        filtered = list(SEED_INFRASTRUCTURE)
        if infra_type and infra_type.upper() != "ALL":
            filtered = [i for i in filtered if i["infra_type"].upper() == infra_type.strip().upper()]
        if district_code and district_code.upper() != "ALL":
            filtered = [i for i in filtered if i["district_code"].upper() == district_code.strip().upper()]
        return [IndustrialInfrastructureItem(**i) for i in filtered]

    @classmethod
    def get_employment(cls) -> EmploymentIntelligenceResponse:
        """Fetch committed vs realized employment statistics."""
        invs = cls._runtime_investments

        total_committed = sum(i["expected_employment"] for i in invs)
        total_realized = sum(i["actual_employment"] for i in invs)
        gap = max(0, total_committed - total_realized)
        rate = round((total_realized / total_committed * 100), 1) if total_committed > 0 else 0.0

        # By Sector
        sectors_set = sorted(list(set(i["sector"] for i in invs)))
        sec_emp = []
        for s in sectors_set:
            s_invs = [i for i in invs if i["sector"] == s]
            comm = sum(i["expected_employment"] for i in s_invs)
            real = sum(i["actual_employment"] for i in s_invs)
            sec_emp.append({
                "sector": s,
                "committed": comm,
                "realized": real,
                "realization_rate_pct": round(real / comm * 100, 1) if comm > 0 else 0.0,
            })

        # By District
        dist_set = sorted(list(set(i["district_name"] for i in invs)))
        dist_emp = []
        for d in dist_set:
            d_invs = [i for i in invs if i["district_name"] == d]
            comm = sum(i["expected_employment"] for i in d_invs)
            real = sum(i["actual_employment"] for i in d_invs)
            dist_emp.append({
                "district": d,
                "committed": comm,
                "realized": real,
                "realization_rate_pct": round(real / comm * 100, 1) if comm > 0 else 0.0,
            })

        return EmploymentIntelligenceResponse(
            total_committed_employment=total_committed,
            total_realized_employment=total_realized,
            realization_gap=gap,
            realization_rate_pct=rate,
            sector_employment=sec_emp,
            district_employment=dist_emp,
            is_demo_data=True,
        )

    @classmethod
    def get_bottlenecks(cls, status: Optional[str] = None, severity: Optional[str] = None, district_code: Optional[str] = None) -> List[InvestmentBottleneckItem]:
        """Fetch regulatory and physical bottlenecks."""
        filtered = list(cls._runtime_bottlenecks)
        if status and status.upper() != "ALL":
            filtered = [b for b in filtered if b["status"].upper() == status.strip().upper()]
        if severity and severity.upper() != "ALL":
            filtered = [b for b in filtered if b["severity"].upper() == severity.strip().upper()]
        if district_code and district_code.upper() != "ALL":
            filtered = [b for b in filtered if b["district_code"].upper() == district_code.strip().upper()]
        return [InvestmentBottleneckItem(**b) for b in filtered]

    @classmethod
    def create_bottleneck(cls, payload: InvestmentBottleneckCreateRequest) -> InvestmentBottleneckItem:
        """Log a new investment bottleneck."""
        new_bnk_id = f"INV-BNK-{len(cls._runtime_bottlenecks) + 1:02d}"
        today_str = date.today().isoformat()

        record: Dict[str, Any] = {
            "id": len(cls._runtime_bottlenecks) + 1,
            "bottleneck_id": new_bnk_id,
            "investment_id": payload.investment_id,
            "project_name": payload.project_name,
            "district_code": payload.district_code,
            "department_code": payload.department_code,
            "category": payload.category,
            "description": payload.description,
            "severity": payload.severity,
            "identified_date": today_str,
            "expected_resolution_date": payload.expected_resolution_date,
            "resolved_date": None,
            "status": "OPEN",
            "resolution_notes": None,
            "triggering_rule": payload.triggering_rule,
            "is_demo": True,
        }
        cls._runtime_bottlenecks.append(record)
        return InvestmentBottleneckItem(**record)

    @classmethod
    def update_bottleneck(cls, bottleneck_id: str, payload: InvestmentBottleneckUpdateRequest) -> Optional[InvestmentBottleneckItem]:
        """Update or resolve an investment bottleneck."""
        norm_id = bottleneck_id.strip().upper()
        for idx, item in enumerate(cls._runtime_bottlenecks):
            if item["bottleneck_id"].upper() == norm_id:
                if payload.status is not None:
                    item["status"] = payload.status
                if payload.resolved_date is not None:
                    item["resolved_date"] = payload.resolved_date
                if payload.resolution_notes is not None:
                    item["resolution_notes"] = payload.resolution_notes

                cls._runtime_bottlenecks[idx] = item
                return InvestmentBottleneckItem(**item)
        return None

    @classmethod
    def get_opportunities(cls, sector: Optional[str] = None, district_code: Optional[str] = None) -> List[InvestmentOpportunityItem]:
        """Fetch rule-based industrial growth opportunities."""
        filtered = list(SEED_OPPORTUNITIES)
        if sector and sector.upper() != "ALL":
            filtered = [o for o in filtered if o["sector"].upper() == sector.strip().upper()]
        if district_code and district_code.upper() != "ALL":
            filtered = [o for o in filtered if o.get("district_code", "").upper() == district_code.strip().upper()]
        return [InvestmentOpportunityItem(**o) for o in filtered]

    @classmethod
    def get_reports(cls, report_type: str = "OVERVIEW", sector: Optional[str] = None, district_code: Optional[str] = None) -> Dict[str, Any]:
        """Generate structured investment report metadata."""
        kpis = cls.get_overview_kpis()
        invs = cls.get_investments(sector=sector, district_code=district_code, page_size=100).investments

        return {
            "report_type": report_type,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "scope": {
                "sector": sector or "All Sectors",
                "district": district_code or "All 38 Districts",
            },
            "summary": kpis.model_dump(),
            "total_records": len(invs),
            "export_available": True,
            "data_mode": "DEMO DATA / PROVISIONAL",
        }

    @classmethod
    def export_csv(cls) -> str:
        """Stream CSV export of all investment proposals and projects."""
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "Investment ID",
            "Project Name",
            "Investor Name",
            "Category",
            "Sector",
            "District",
            "Division",
            "Location",
            "Proposed Investment (Cr)",
            "Approved Investment (Cr)",
            "Realized Investment (Cr)",
            "Expected Employment",
            "Actual Employment",
            "Pipeline Stage",
            "Project Status",
            "Progress %",
            "Responsible Department",
            "Clearance Number",
            "Data Mode",
        ])

        for inv in cls._runtime_investments:
            writer.writerow([
                inv["investment_id"],
                inv["project_name"],
                inv["investor_name"],
                inv["investor_category"],
                inv["sector"],
                inv["district_name"],
                inv["division"],
                inv["project_location"],
                inv["investment_proposed_cr"],
                inv["investment_approved_cr"],
                inv["investment_realized_cr"],
                inv["expected_employment"],
                inv["actual_employment"],
                inv["pipeline_stage"],
                inv["project_status"],
                inv["progress_pct"],
                inv["responsible_department_code"],
                inv.get("sipb_clearance_number", "N/A"),
                "DEMO DATA / PROVISIONAL",
            ])

        return output.getvalue()
