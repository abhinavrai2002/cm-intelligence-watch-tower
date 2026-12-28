from datetime import datetime
from typing import List, Optional, Dict, Any
from app.repositories.other_states_intelligence_data import (
    SEED_INDIAN_STATES,
    SEED_INNOVATION_SECTORS,
    SEED_INNOVATIONS,
    SEED_INNOVATION_ASSESSMENTS,
    SEED_INNOVATION_ADAPTATION_PLANS,
    SEED_INNOVATION_PILOTS,
    SEED_INNOVATION_SOURCES,
    SEED_INNOVATION_EVIDENCE,
    SEED_INNOVATION_REPORTS,
)
from app.schemas.other_states_intelligence import (
    InnovationOverviewKpis,
    IndianStateItem,
    IndianStateDetailItem,
    InnovationSectorItem,
    InnovationItem,
    InnovationCreateRequest,
    InnovationUpdateRequest,
    InnovationListResponse,
    InnovationAssessmentItem,
    InnovationAssessmentCreateRequest,
    InnovationAdaptationPlanItem,
    InnovationAdaptationPlanCreateRequest,
    InnovationPilotItem,
    InnovationPilotCreateRequest,
    InnovationPilotUpdateRequest,
    InnovationSourceItem,
    InnovationSourceCreateRequest,
    InnovationEvidenceItem,
    InnovationEvidenceCreateRequest,
    InnovationStatusHistoryItem,
    StateComparisonResponse,
    AiInnovationAnalysisResponse,
    InnovationReportItem,
    InnovationDashboardResponse,
)


class OtherStatesIntelligenceService:
    def __init__(self):
        self.states = [dict(s) for s in SEED_INDIAN_STATES]
        self.sectors = [dict(sec) for sec in SEED_INNOVATION_SECTORS]
        self.innovations = [dict(inn) for inn in SEED_INNOVATIONS]
        self.assessments = [dict(asm) for asm in SEED_INNOVATION_ASSESSMENTS]
        self.plans = [dict(p) for p in SEED_INNOVATION_ADAPTATION_PLANS]
        self.pilots = [dict(plt) for plt in SEED_INNOVATION_PILOTS]
        self.sources = [dict(src) for src in SEED_INNOVATION_SOURCES]
        self.evidence = [dict(ev) for ev in SEED_INNOVATION_EVIDENCE]
        self.status_history = [
            {
                "id": 1,
                "innovation_id": "INN-OD-2023-002",
                "previous_status": "Adaptation Recommended",
                "new_status": "Pilot in Progress",
                "changed_by": "Chief Secretary Bihar",
                "notes": "Approved for 4-month pilot in Patna District with RTPS integration.",
                "changed_at": "2024-11-20T10:00:00Z",
            },
            {
                "id": 2,
                "innovation_id": "INN-AP-2023-003",
                "previous_status": "Under Evaluation",
                "new_status": "Pilot Approved",
                "changed_by": "Development Commissioner",
                "notes": "Approved for Nalanda Krishi Seva Kendra pilot across 25 PACS.",
                "changed_at": "2024-12-15T14:30:00Z",
            },
        ]
        self.reports = [dict(r) for r in SEED_INNOVATION_REPORTS]

    def get_dashboard_summary(self) -> InnovationDashboardResponse:
        total_tracked = len(self.innovations)
        states_covered = len(set(i["origin_state_code"] for i in self.innovations))
        under_eval = len([i for i in self.innovations if "Evaluation" in i["evaluation_status"]])
        adaptable = len([i for i in self.innovations if i["adaptability_status"] == "ADAPTABLE"])
        in_pilot = len([i for i in self.innovations if "Pilot" in i["evaluation_status"]])
        implemented = len([i for i in self.innovations if "Implemented" in i["evaluation_status"]])
        high_rel = len([i for i in self.innovations if i["bihar_relevance_score"] >= 85.0])

        kpis = InnovationOverviewKpis(
            innovations_tracked_count=total_tracked,
            states_covered_count=states_covered,
            under_evaluation_count=under_eval,
            adaptable_count=adaptable,
            in_pilot_count=in_pilot,
            implemented_count=implemented,
            recently_added_count=min(4, total_tracked),
            high_bihar_relevance_count=high_rel,
            last_synced=datetime.utcnow().strftime("%Y-%m-%d"),
            is_demo_data=True,
        )

        recently_discovered = [InnovationItem(**i) for i in sorted(self.innovations, key=lambda x: x["created_at"], reverse=True)[:4]]
        top_under_eval = [InnovationItem(**i) for i in sorted(self.innovations, key=lambda x: x["bihar_relevance_score"], reverse=True)[:4]]

        state_activity = []
        for s in self.states[:8]:
            count = len([i for i in self.innovations if i["origin_state_code"] == s["state_code"]])
            state_activity.append({
                "state_code": s["state_code"],
                "state_name": s["state_name"],
                "innovations_count": count or s["innovations_count"],
                "active_pilots": s["active_pilots_count"],
                "governance_score": s["governance_index_score"],
            })

        sector_dist = []
        for sec in self.sectors:
            count = len([i for i in self.innovations if i["sector_code"] == sec["sector_code"]])
            sector_dist.append({
                "sector_code": sec["sector_code"],
                "sector_name": sec["sector_name"],
                "count": count or sec["innovations_count"],
                "priority": sec["bihar_priority_level"],
            })

        bihar_rel = [InnovationItem(**i) for i in self.innovations if i["bihar_relevance_score"] >= 88.0]
        active_pilots = [InnovationPilotItem(**p) for p in self.pilots]

        executive_recommendations = [
            {
                "recommendation_id": "REC-01",
                "title": "Scale Mo Sarkar Telephonic Feedback to 5 Additional Districts",
                "origin_model": "Odisha Mo Sarkar",
                "priority": "HIGH",
                "lead_department": "General Administration Department",
                "action": "Expand Patna pilot dialer to Gaya, Muzaffarpur, Bhagalpur, Nalanda, and Purnia based on 84% citizen satisfaction.",
            },
            {
                "recommendation_id": "REC-02",
                "title": "Integrate JEEViKA with Kudumbashree Commercial Canteen Framework",
                "origin_model": "Kerala Kudumbashree",
                "priority": "CRITICAL",
                "lead_department": "Rural Development Department",
                "action": "Issue government circular mandating Jeevika Didi Rasoi as primary caterer for all district and sub-divisional hospitals.",
            },
            {
                "recommendation_id": "REC-03",
                "title": "PACS Krishi Seva Kendra Expansion in Flood-Prone North Bihar",
                "origin_model": "AP Rythu Bharosa Kendras",
                "priority": "MEDIUM",
                "lead_department": "Agriculture & Cooperative Departments",
                "action": "Introduce QR-coded seed distribution in Samastipur and Saharsa to prevent spurious seeds post-monsoon.",
            },
        ]

        return InnovationDashboardResponse(
            kpis=kpis,
            recently_discovered=recently_discovered,
            top_under_evaluation=top_under_eval,
            state_activity=state_activity,
            sector_distribution=sector_dist,
            bihar_relevant_innovations=bihar_rel,
            active_pilots=active_pilots,
            executive_recommendations=executive_recommendations,
        )

    def get_states(self, region: Optional[str] = None, search: Optional[str] = None) -> List[IndianStateItem]:
        filtered = self.states
        if region and region != "all":
            filtered = [s for s in filtered if s["region"].upper() == region.upper()]
        if search:
            q = search.lower()
            filtered = [s for s in filtered if q in s["state_name"].lower() or q in s["state_code"].lower() or q in s["capital"].lower()]
        return [IndianStateItem(**s) for s in filtered]

    def get_state_detail(self, state_code: str) -> Optional[IndianStateDetailItem]:
        st = next((s for s in self.states if s["state_code"].upper() == state_code.upper()), None)
        if not st:
            return None
        top_inns = [i for i in self.innovations if i["origin_state_code"].upper() == state_code.upper()]
        sectors = [
            {"sector_name": sec["sector_name"], "count": len([i for i in top_inns if i["sector_code"] == sec["sector_code"]])}
            for sec in self.sectors if any(i["sector_code"] == sec["sector_code"] for i in top_inns)
        ]
        return IndianStateDetailItem(
            **st,
            top_innovations=top_inns,
            sector_distribution=sectors,
        )

    def get_sectors(self, priority: Optional[str] = None) -> List[InnovationSectorItem]:
        filtered = self.sectors
        if priority and priority != "all":
            filtered = [s for s in filtered if s["bihar_priority_level"].upper() == priority.upper()]
        return [InnovationSectorItem(**s) for s in filtered]

    def get_innovations(
        self,
        state_code: Optional[str] = None,
        sector_code: Optional[str] = None,
        evaluation_status: Optional[str] = None,
        bihar_relevance_level: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> InnovationListResponse:
        filtered = self.innovations
        if state_code and state_code != "all":
            filtered = [i for i in filtered if i["origin_state_code"].upper() == state_code.upper()]
        if sector_code and sector_code != "all":
            filtered = [i for i in filtered if i["sector_code"].upper() == sector_code.upper()]
        if evaluation_status and evaluation_status != "all":
            filtered = [i for i in filtered if i["evaluation_status"].lower() == evaluation_status.lower()]
        if bihar_relevance_level and bihar_relevance_level != "all":
            filtered = [i for i in filtered if i["bihar_relevance_level"].upper() == bihar_relevance_level.upper()]
        if search:
            q = search.lower()
            filtered = [
                i for i in filtered
                if q in i["title"].lower()
                or q in i["innovation_id"].lower()
                or q in i["origin_state_name"].lower()
                or q in i["sector_name"].lower()
                or q in i["description"].lower()
                or (i.get("tags") and q in i["tags"].lower())
            ]

        total = len(filtered)
        start = (page - 1) * page_size
        items = filtered[start:start + page_size]
        total_pages = max(1, (total + page_size - 1) // page_size)

        return InnovationListResponse(
            items=[InnovationItem(**i) for i in items],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def get_innovation_detail(self, innovation_id: str) -> Optional[Dict[str, Any]]:
        inn = next((i for i in self.innovations if i["innovation_id"].lower() == innovation_id.lower()), None)
        if not inn:
            return None
        assessments = [a for a in self.assessments if a["innovation_id"].lower() == innovation_id.lower()]
        plans = [p for p in self.plans if p["innovation_id"].lower() == innovation_id.lower()]
        pilots = [p for p in self.pilots if p["innovation_id"].lower() == innovation_id.lower()]
        sources = [s for s in self.sources if s.get("related_innovation_id") and s["related_innovation_id"].lower() == innovation_id.lower()]
        evidence = [e for e in self.evidence if e["innovation_id"].lower() == innovation_id.lower()]
        history = [h for h in self.status_history if h["innovation_id"].lower() == innovation_id.lower()]

        return {
            "innovation": InnovationItem(**inn),
            "assessments": [InnovationAssessmentItem(**a) for a in assessments],
            "adaptation_plans": [InnovationAdaptationPlanItem(**p) for p in plans],
            "pilots": [InnovationPilotItem(**plt) for plt in pilots],
            "sources": [InnovationSourceItem(**src) for src in sources],
            "evidence": [InnovationEvidenceItem(**ev) for ev in evidence],
            "status_history": [InnovationStatusHistoryItem(**h) for h in history],
        }

    def create_innovation(self, payload: InnovationCreateRequest) -> InnovationItem:
        new_id = f"INN-{payload.origin_state_code}-{datetime.utcnow().year}-{len(self.innovations) + 1:03d}"
        now = datetime.utcnow().isoformat() + "Z"

        record = {
            "id": len(self.innovations) + 1,
            "innovation_id": new_id,
            "title": payload.title,
            "origin_state_code": payload.origin_state_code.upper(),
            "origin_state_name": payload.origin_state_name,
            "origin_department": payload.origin_department,
            "sector_code": payload.sector_code.upper(),
            "sector_name": payload.sector_name,
            "subsector": payload.subsector,
            "description": payload.description,
            "problem_addressed": payload.problem_addressed,
            "implementation_model": payload.implementation_model,
            "target_beneficiaries": payload.target_beneficiaries,
            "key_outcomes": payload.key_outcomes,
            "evidence_of_results": payload.evidence_of_results,
            "cost_information": payload.cost_information,
            "implementation_period": payload.implementation_period or "2024-Present",
            "source_references": payload.source_references,
            "source_date": payload.source_date or datetime.utcnow().strftime("%Y-%m-%d"),
            "verification_status": payload.verification_status or "Source Verified",
            "bihar_relevance_score": payload.bihar_relevance_score or 75.0,
            "bihar_relevance_level": payload.bihar_relevance_level or "HIGH",
            "adaptability_status": payload.adaptability_status or "ADAPTABLE",
            "evaluation_status": payload.evaluation_status or "Discovered",
            "assigned_department_code": payload.assigned_department_code,
            "assigned_department_name": payload.assigned_department_name,
            "tags": payload.tags,
            "lessons_learned": None,
            "scalability_assessment": None,
            "is_demo": True,
            "created_at": now,
            "updated_at": now,
        }
        self.innovations.insert(0, record)
        return InnovationItem(**record)

    def update_innovation(self, innovation_id: str, payload: InnovationUpdateRequest) -> Optional[InnovationItem]:
        inn = next((i for i in self.innovations if i["innovation_id"].lower() == innovation_id.lower()), None)
        if not inn:
            return None

        prev_status = inn["evaluation_status"]
        if payload.title is not None:
            inn["title"] = payload.title
        if payload.evaluation_status is not None:
            inn["evaluation_status"] = payload.evaluation_status
            if payload.evaluation_status != prev_status:
                self.status_history.insert(0, {
                    "id": len(self.status_history) + 1,
                    "innovation_id": inn["innovation_id"],
                    "previous_status": prev_status,
                    "new_status": payload.evaluation_status,
                    "changed_by": "Executive Reviewer",
                    "notes": f"Status updated to {payload.evaluation_status}",
                    "changed_at": datetime.utcnow().isoformat() + "Z",
                })
        if payload.adaptability_status is not None:
            inn["adaptability_status"] = payload.adaptability_status
        if payload.assigned_department_code is not None:
            inn["assigned_department_code"] = payload.assigned_department_code
        if payload.assigned_department_name is not None:
            inn["assigned_department_name"] = payload.assigned_department_name
        if payload.bihar_relevance_score is not None:
            inn["bihar_relevance_score"] = payload.bihar_relevance_score
        if payload.bihar_relevance_level is not None:
            inn["bihar_relevance_level"] = payload.bihar_relevance_level
        if payload.verification_status is not None:
            inn["verification_status"] = payload.verification_status
        if payload.lessons_learned is not None:
            inn["lessons_learned"] = payload.lessons_learned
        if payload.scalability_assessment is not None:
            inn["scalability_assessment"] = payload.scalability_assessment
        if payload.tags is not None:
            inn["tags"] = payload.tags

        inn["updated_at"] = datetime.utcnow().isoformat() + "Z"
        return InnovationItem(**inn)

    def export_innovations_csv(self) -> str:
        headers = [
            "Innovation ID",
            "Title",
            "Origin State",
            "Department",
            "Sector",
            "Bihar Relevance Score",
            "Relevance Level",
            "Adaptability Status",
            "Evaluation Status",
            "Verification Status",
            "Target Beneficiaries",
            "Key Outcomes",
            "Source References",
        ]
        rows = [",".join([f'"{h}"' for h in headers])]
        for i in self.innovations:
            row = [
                i["innovation_id"],
                i["title"].replace('"', '""'),
                i["origin_state_name"],
                i["origin_department"].replace('"', '""'),
                i["sector_name"],
                str(i["bihar_relevance_score"]),
                i["bihar_relevance_level"],
                i["adaptability_status"],
                i["evaluation_status"],
                i["verification_status"],
                i["target_beneficiaries"].replace('"', '""'),
                i["key_outcomes"].replace('"', '""'),
                i["source_references"].replace('"', '""'),
            ]
            rows.append(",".join([f'"{c}"' for c in row]))
        return "\n".join(rows)

    def get_assessments(self, innovation_id: Optional[str] = None) -> List[InnovationAssessmentItem]:
        filtered = self.assessments
        if innovation_id:
            filtered = [a for a in filtered if a["innovation_id"].lower() == innovation_id.lower()]
        return [InnovationAssessmentItem(**a) for a in filtered]

    def create_assessment(self, payload: InnovationAssessmentCreateRequest) -> InnovationAssessmentItem:
        # Weighted composite score formula (0 - 100)
        # Weights: priorities 20%, problem 15%, demographic 15%, admin 15%, financial 15%, tech 10%, legal 10%
        composite = (
            payload.relevance_to_priorities * 2.0
            + payload.problem_similarity * 1.5
            + payload.demographic_fit * 1.5
            + payload.administrative_feasibility * 1.5
            + payload.financial_feasibility * 1.5
            + payload.tech_readiness * 1.0
            + payload.legal_feasibility * 1.0
        )
        composite = round(min(100.0, max(0.0, composite)), 1)

        level = "CRITICAL" if composite >= 90.0 else "HIGH" if composite >= 75.0 else "MODERATE" if composite >= 60.0 else "LOW"
        new_id = f"ASM-{datetime.utcnow().year}-{len(self.assessments) + 1:03d}"

        record = {
            "id": len(self.assessments) + 1,
            "assessment_id": new_id,
            "innovation_id": payload.innovation_id,
            "evaluator_name": payload.evaluator_name,
            "evaluator_role": payload.evaluator_role or "Senior Policy Analyst",
            "relevance_to_priorities": payload.relevance_to_priorities,
            "problem_similarity": payload.problem_similarity,
            "demographic_fit": payload.demographic_fit,
            "administrative_feasibility": payload.administrative_feasibility,
            "financial_feasibility": payload.financial_feasibility,
            "tech_readiness": payload.tech_readiness,
            "legal_feasibility": payload.legal_feasibility,
            "composite_relevance_score": composite,
            "supporting_rationale": payload.supporting_rationale,
            "local_adaptation_requirements": payload.local_adaptation_requirements,
            "implementation_risks": payload.implementation_risks,
            "recommendation": payload.recommendation or "PILOT_RECOMMENDED",
            "assessment_date": datetime.utcnow().strftime("%Y-%m-%d"),
            "is_demo": True,
            "created_at": datetime.utcnow().isoformat() + "Z",
        }
        self.assessments.insert(0, record)

        # Update innovation's relevance score and recommendation
        inn = next((i for i in self.innovations if i["innovation_id"].lower() == payload.innovation_id.lower()), None)
        if inn:
            inn["bihar_relevance_score"] = composite
            inn["bihar_relevance_level"] = level
            if payload.recommendation == "PILOT_RECOMMENDED" and inn["evaluation_status"] in ["Discovered", "Source Verified", "Under Evaluation"]:
                inn["evaluation_status"] = "Adaptation Recommended"

        return InnovationAssessmentItem(**record)

    def get_adaptation_plans(self, dept_code: Optional[str] = None, district_code: Optional[str] = None) -> List[InnovationAdaptationPlanItem]:
        filtered = self.plans
        if dept_code and dept_code != "all":
            filtered = [p for p in filtered if p["bihar_department_code"].upper() == dept_code.upper()]
        if district_code and district_code != "all":
            filtered = [p for p in filtered if p["pilot_district_code"].upper() == district_code.upper()]
        return [InnovationAdaptationPlanItem(**p) for p in filtered]

    def create_adaptation_plan(self, payload: InnovationAdaptationPlanCreateRequest) -> InnovationAdaptationPlanItem:
        new_id = f"PLN-BIH-{datetime.utcnow().year}-{len(self.plans) + 1:03d}"
        record = {
            "id": len(self.plans) + 1,
            "plan_id": new_id,
            "innovation_id": payload.innovation_id,
            "title": payload.title,
            "bihar_department_code": payload.bihar_department_code.upper(),
            "bihar_department_name": payload.bihar_department_name,
            "pilot_district_code": payload.pilot_district_code.upper(),
            "pilot_district_name": payload.pilot_district_name,
            "implementing_agency": payload.implementing_agency,
            "adaptation_objectives": payload.adaptation_objectives,
            "required_policy_changes": payload.required_policy_changes,
            "resource_requirements": payload.resource_requirements,
            "estimated_budget_cr": payload.estimated_budget_cr,
            "timeline_months": payload.timeline_months,
            "target_beneficiaries_count": payload.target_beneficiaries_count,
            "success_indicators": payload.success_indicators,
            "status": payload.status or "APPROVED",
            "assigned_officer": payload.assigned_officer,
            "created_at": datetime.utcnow().isoformat() + "Z",
        }
        self.plans.insert(0, record)

        # Update innovation status
        inn = next((i for i in self.innovations if i["innovation_id"].lower() == payload.innovation_id.lower()), None)
        if inn:
            inn["evaluation_status"] = "Pilot Approved"
            inn["assigned_department_code"] = payload.bihar_department_code
            inn["assigned_department_name"] = payload.bihar_department_name

        return InnovationAdaptationPlanItem(**record)

    def get_pilots(self, district_code: Optional[str] = None, department_code: Optional[str] = None, status: Optional[str] = None) -> List[InnovationPilotItem]:
        filtered = self.pilots
        if district_code and district_code != "all":
            filtered = [p for p in filtered if p["district_code"].upper() == district_code.upper()]
        if department_code and department_code != "all":
            filtered = [p for p in filtered if p["department_code"].upper() == department_code.upper()]
        if status and status != "all":
            filtered = [p for p in filtered if p["pilot_status"].upper() == status.upper()]
        return [InnovationPilotItem(**p) for p in filtered]

    def create_pilot(self, payload: InnovationPilotCreateRequest) -> InnovationPilotItem:
        new_id = f"PLT-{payload.district_code}-{len(self.pilots) + 1:03d}"
        progress = round((payload.milestones_completed / max(1, payload.milestones_total)) * 100, 1)

        record = {
            "id": len(self.pilots) + 1,
            "pilot_id": new_id,
            "innovation_id": payload.innovation_id,
            "plan_id": payload.plan_id,
            "pilot_title": payload.pilot_title,
            "district_code": payload.district_code.upper(),
            "district_name": payload.district_name,
            "department_code": payload.department_code.upper(),
            "department_name": payload.department_name,
            "start_date": payload.start_date,
            "end_date": payload.end_date,
            "milestones_total": payload.milestones_total,
            "milestones_completed": payload.milestones_completed,
            "progress_pct": progress,
            "allocated_budget_cr": payload.allocated_budget_cr,
            "expenditure_cr": payload.expenditure_cr,
            "beneficiaries_reached": payload.beneficiaries_reached,
            "pilot_status": payload.pilot_status or "ACTIVE",
            "key_findings": payload.key_findings or "Baseline verification underway.",
            "is_demo": True,
        }
        self.pilots.insert(0, record)

        # Update innovation status to Pilot in Progress
        inn = next((i for i in self.innovations if i["innovation_id"].lower() == payload.innovation_id.lower()), None)
        if inn:
            inn["evaluation_status"] = "Pilot in Progress"

        return InnovationPilotItem(**record)

    def update_pilot(self, pilot_id: str, payload: InnovationPilotUpdateRequest) -> Optional[InnovationPilotItem]:
        plt = next((p for p in self.pilots if p["pilot_id"].lower() == pilot_id.lower()), None)
        if not plt:
            return None

        if payload.milestones_completed is not None:
            plt["milestones_completed"] = payload.milestones_completed
            plt["progress_pct"] = round((payload.milestones_completed / max(1, plt["milestones_total"])) * 100, 1)
        if payload.progress_pct is not None:
            plt["progress_pct"] = payload.progress_pct
        if payload.expenditure_cr is not None:
            plt["expenditure_cr"] = payload.expenditure_cr
        if payload.beneficiaries_reached is not None:
            plt["beneficiaries_reached"] = payload.beneficiaries_reached
        if payload.pilot_status is not None:
            plt["pilot_status"] = payload.pilot_status
        if payload.key_findings is not None:
            plt["key_findings"] = payload.key_findings

        return InnovationPilotItem(**plt)

    def get_sources(self, state_code: Optional[str] = None) -> List[InnovationSourceItem]:
        filtered = self.sources
        if state_code and state_code != "all":
            filtered = [s for s in filtered if s["state_code"].upper() == state_code.upper()]
        return [InnovationSourceItem(**s) for s in filtered]

    def create_source(self, payload: InnovationSourceCreateRequest) -> InnovationSourceItem:
        new_id = f"SRC-{payload.state_code}-{len(self.sources) + 1:03d}"
        record = {
            "id": len(self.sources) + 1,
            "source_id": new_id,
            "source_title": payload.source_title,
            "publisher": payload.publisher,
            "state_code": payload.state_code.upper(),
            "source_type": payload.source_type,
            "source_url": payload.source_url,
            "publication_date": payload.publication_date,
            "retrieval_date": datetime.utcnow().strftime("%Y-%m-%d"),
            "verification_status": payload.verification_status or "Verified",
            "related_innovation_id": payload.related_innovation_id,
            "source_notes": payload.source_notes,
            "is_demo": True,
        }
        self.sources.insert(0, record)
        return InnovationSourceItem(**record)

    def get_evidence(self, innovation_id: Optional[str] = None) -> List[InnovationEvidenceItem]:
        filtered = self.evidence
        if innovation_id:
            filtered = [e for e in filtered if e["innovation_id"].lower() == innovation_id.lower()]
        return [InnovationEvidenceItem(**e) for e in filtered]

    def create_evidence(self, payload: InnovationEvidenceCreateRequest) -> InnovationEvidenceItem:
        new_id = f"EVD-{len(self.evidence) + 1:03d}"
        record = {
            "id": len(self.evidence) + 1,
            "evidence_id": new_id,
            "innovation_id": payload.innovation_id,
            "evidence_type": payload.evidence_type,
            "source_reference": payload.source_reference,
            "outcome_evidence": payload.outcome_evidence,
            "evaluation_methodology": payload.evaluation_methodology,
            "verification_status": payload.verification_status or "Evidence Reviewed",
            "reviewer_name": payload.reviewer_name,
            "review_notes": payload.review_notes,
            "verification_date": datetime.utcnow().strftime("%Y-%m-%d"),
        }
        self.evidence.insert(0, record)
        return InnovationEvidenceItem(**record)

    def get_comparisons(self, state_codes: List[str]) -> StateComparisonResponse:
        codes = [c.upper() for c in state_codes] if state_codes else ["KL", "MH", "OD", "TS"]
        selected_states = [s for s in self.states if s["state_code"].upper() in codes]

        metrics = []
        for s in selected_states:
            inns = [i for i in self.innovations if i["origin_state_code"].upper() == s["state_code"]]
            metrics.append({
                "state_code": s["state_code"],
                "state_name": s["state_name"],
                "governance_score": s["governance_index_score"],
                "innovations_count": len(inns) or s["innovations_count"],
                "active_pilots": s["active_pilots_count"],
                "population_cr": s["population_cr"],
                "region": s["region"],
                "lead_sectors": s["lead_sectors"],
            })

        sector_breakdown = []
        for sec in self.sectors[:6]:
            row: Dict[str, Any] = {"sector_name": sec["sector_name"]}
            for s in selected_states:
                cnt = len([i for i in self.innovations if i["origin_state_code"].upper() == s["state_code"] and i["sector_code"] == sec["sector_code"]])
                row[s["state_code"]] = cnt
            sector_breakdown.append(row)

        key_initiatives = []
        for s in selected_states:
            inns = [i for i in self.innovations if i["origin_state_code"].upper() == s["state_code"]]
            for i in inns:
                key_initiatives.append({
                    "state_code": s["state_code"],
                    "state_name": s["state_name"],
                    "title": i["title"],
                    "sector": i["sector_name"],
                    "relevance_to_bihar": i["bihar_relevance_score"],
                    "status": i["evaluation_status"],
                })

        return StateComparisonResponse(
            states=[s["state_name"] for s in selected_states],
            metrics=metrics,
            sector_breakdown=sector_breakdown,
            key_initiatives=key_initiatives,
            notes="Comparative assessment based on authenticated state administrative compendiums and NITI Aayog Governance Index data.",
        )

    def get_ai_analysis(self, innovation_id: str) -> Optional[AiInnovationAnalysisResponse]:
        inn = next((i for i in self.innovations if i["innovation_id"].lower() == innovation_id.lower()), None)
        if not inn:
            return None

        # Rule-based synthesis engine producing structured analysis
        roadmap = [
            f"Stage 1: Technical study delegation to {inn['origin_state_name']} {inn['origin_department']} (Month 1)",
            "Stage 2: Inter-departmental feasibility consultation with Bihar Planning Department (Month 2)",
            f"Stage 3: Drafting pilot framework for selected pilot district (Month 3)",
            "Stage 4: Six-month pilot rollout and independent milestone evaluation (Months 4-9)",
            "Stage 5: State Cabinet submission for scale-up across remaining 37 Bihar districts (Month 10)",
        ]

        risks = [
            "Administrative bandwidth constraints in field block-level offices",
            "Resistance from existing informal intermediary networks",
            "Delay in technical API integration with state data center",
            "Last-mile digital literacy barrier among marginalized beneficiaries",
        ]

        # Recommend district based on sector
        sec = inn["sector_code"]
        rec_district = "Patna" if sec in ["DIG", "PUB", "URB"] else "Nalanda" if sec in ["AGR", "EDU"] else "Gaya" if sec in ["WCD", "SOC"] else "Purnia"
        est_budget = 4.5 if sec in ["PUB", "DIG"] else 12.0 if sec in ["AGR", "WAT"] else 6.0

        return AiInnovationAnalysisResponse(
            innovation_id=inn["innovation_id"],
            title=inn["title"],
            origin_state=inn["origin_state_name"],
            summary=f"The {inn['title']} from {inn['origin_state_name']} presents a scalable operational solution to {inn['problem_addressed'][:120]}...",
            problem_solution_fit=f"Direct structural fit: Bihar experiences identical challenges in {inn['sector_name']}, specifically regarding {inn['problem_addressed'][:80]}.",
            bihar_relevance_analysis=f"Evaluated with a composite relevance score of {inn['bihar_relevance_score']}/100. Leverages Bihar's existing administrative infrastructure (JEEViKA, RTPS, PACS) to minimize incremental overhead.",
            adaptation_feasibility_score=inn["bihar_relevance_score"],
            implementation_risks=risks,
            potential_roadmap=roadmap,
            recommended_pilot_district=rec_district,
            estimated_budget_cr=est_budget,
            disclaimer="AI-GENERATED SYNTHESIS — Produced via policy rule synthesis. Requires statutory verification by Bihar Administrative Reforms Mission.",
            generated_at=datetime.utcnow().isoformat() + "Z",
        )

    def get_reports(self) -> List[InnovationReportItem]:
        return [InnovationReportItem(**r) for r in self.reports]


other_states_intelligence_service = OtherStatesIntelligenceService()
