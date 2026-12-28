import math
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any

from app.schemas.national_ranking import (
    NationalIndexKpiSummary,
    NationalIndexItem,
    NationalIndexHistoryPoint,
    NationalIndexIndicatorItem,
    StateComparisonItem,
    NationalIndexComparisonResponse,
    ImprovementOpportunityItem,
    NationalRankingInsightItem,
    AssessmentCalendarItem,
    DepartmentRankingMappingItem,
    SourceVerificationItem,
    NationalRankingListResponse,
    NationalRankingSummaryResponse,
    NationalIndexDetailResponse,
)
from app.repositories.national_ranking_data import (
    DEMO_NATIONAL_INDICES,
    DEMO_INDEX_HISTORIES,
    DEMO_INDEX_INDICATORS,
    DEMO_STATE_COMPARISONS,
    DEMO_IMPROVEMENT_OPPORTUNITIES,
    DEMO_RANKING_INSIGHTS,
    DEMO_ASSESSMENT_CALENDAR,
    DEMO_DEPARTMENT_MAPPINGS,
    DEMO_SOURCES,
)


from app.services.live_national_ranking_engine import live_national_ranking_engine


class NationalRankingService:
    @staticmethod
    def get_summary() -> NationalRankingSummaryResponse:
        return live_national_ranking_engine.get_summary()

    @staticmethod
    def get_indices(
        category: Optional[str] = None,
        publisher: Optional[str] = None,
        year: Optional[str] = None,
        trend: Optional[str] = None,
        verification_status: Optional[str] = None,
        search: Optional[str] = None,
        sort_by: str = "rank",
        sort_order: str = "asc",
        page: int = 1,
        page_size: int = 10,
    ) -> NationalRankingListResponse:
        return live_national_ranking_engine.get_indices(
            category=category,
            publisher=publisher,
            year=year,
            trend=trend,
            verification_status=verification_status,
            search=search,
            sort_by=sort_by,
            sort_order=sort_order,
            page=page,
            page_size=page_size,
        )

    @staticmethod
    def get_categories() -> List[str]:
        cats = sorted(list(set(item["category"] for item in DEMO_NATIONAL_INDICES)))
        return cats

    @staticmethod
    def get_publishers() -> List[str]:
        pubs = sorted(list(set(item["publisher"] for item in DEMO_NATIONAL_INDICES)))
        return pubs

    @staticmethod
    def get_years() -> List[str]:
        yrs = sorted(list(set(item["assessment_year"] for item in DEMO_NATIONAL_INDICES)), reverse=True)
        return yrs

    @staticmethod
    def get_index_detail(index_id: str) -> Optional[NationalIndexDetailResponse]:
        return live_national_ranking_engine.get_index_detail(index_id)

    @staticmethod
    def get_index_history(index_id: str) -> List[NationalIndexHistoryPoint]:
        raw_list = DEMO_INDEX_HISTORIES.get(index_id.upper(), [])
        if not raw_list:
            # Check lowercase/case-insensitive
            for k, v in DEMO_INDEX_HISTORIES.items():
                if k.lower() == index_id.lower():
                    raw_list = v
                    break
        return [NationalIndexHistoryPoint(**h) for h in raw_list]

    @staticmethod
    def get_index_indicators(index_id: str, status_filter: Optional[str] = None) -> List[NationalIndexIndicatorItem]:
        raw_list = DEMO_INDEX_INDICATORS.get(index_id.upper(), [])
        if not raw_list:
            for k, v in DEMO_INDEX_INDICATORS.items():
                if k.lower() == index_id.lower():
                    raw_list = v
                    break
        
        if status_filter and status_filter.upper() != "ALL":
            raw_list = [i for i in raw_list if i.get("performance_status", "").upper() == status_filter.upper()]

        return [NationalIndexIndicatorItem(**ind) for ind in raw_list]

    @staticmethod
    def get_index_states(index_id: str) -> NationalIndexComparisonResponse:
        idx_data = next((item for item in DEMO_NATIONAL_INDICES if item["index_id"].lower() == index_id.lower()), None)
        index_name = idx_data["name"] if idx_data else index_id
        year = idx_data["assessment_year"] if idx_data else "2024-25"
        scale = idx_data["score_scale"] if idx_data else "0-100"

        raw_states = DEMO_STATE_COMPARISONS.get(index_id.upper(), [])
        if not raw_states:
            for k, v in DEMO_STATE_COMPARISONS.items():
                if k.lower() == index_id.lower():
                    raw_states = v
                    break

        if not raw_states:
            # Fallback peer state comparison from default SDG index
            raw_states = DEMO_STATE_COMPARISONS["NAT-SDG-01"]

        states_items = [StateComparisonItem(**st) for st in raw_states]
        top_state = min(states_items, key=lambda s: s.rank).state_name if states_items else None

        return NationalIndexComparisonResponse(
            index_id=index_id,
            index_name=index_name,
            assessment_year=year,
            score_scale=scale,
            is_comparable=True,
            comparability_notes="Directly comparable under uniform central methodology.",
            states=states_items,
            national_benchmark_score=next((s.score for s in states_items if s.state_code == "IN"), None),
            top_performer=top_state,
        )

    @staticmethod
    def compare_states(index_id: str, state_codes: Optional[List[str]] = None) -> NationalIndexComparisonResponse:
        resp = NationalRankingService.get_index_states(index_id)
        if state_codes and len(state_codes) > 0:
            codes_upper = [c.upper() for c in state_codes]
            resp.states = [st for st in resp.states if st.state_code.upper() in codes_upper or st.is_bihar]
        return resp

    @staticmethod
    def get_opportunities(
        severity: Optional[str] = None,
        opportunity_type: Optional[str] = None
    ) -> List[ImprovementOpportunityItem]:
        items = list(DEMO_IMPROVEMENT_OPPORTUNITIES)
        if severity and severity.upper() != "ALL":
            items = [opp for opp in items if opp["severity"].upper() == severity.upper()]
        if opportunity_type and opportunity_type.upper() != "ALL":
            items = [opp for opp in items if opp["opportunity_type"].upper() == opportunity_type.upper()]
        return [ImprovementOpportunityItem(**opp) for opp in items]

    @staticmethod
    def get_insights(
        severity: Optional[str] = None,
        insight_type: Optional[str] = None
    ) -> List[NationalRankingInsightItem]:
        items = list(DEMO_RANKING_INSIGHTS)
        if severity and severity.upper() != "ALL":
            items = [ins for ins in items if ins["severity"].upper() == severity.upper()]
        if insight_type and insight_type.upper() != "ALL":
            items = [ins for ins in items if ins["insight_type"].upper() == insight_type.upper()]
        return [NationalRankingInsightItem(**ins) for ins in items]

    @staticmethod
    def get_calendar(
        department: Optional[str] = None,
        status: Optional[str] = None
    ) -> List[AssessmentCalendarItem]:
        items = list(DEMO_ASSESSMENT_CALENDAR)
        if department and department.upper() != "ALL":
            items = [c for c in items if department.lower() in c["responsible_department"].lower()]
        if status and status.upper() != "ALL":
            items = [c for c in items if c["preparation_status"].upper() == status.upper()]
        return [AssessmentCalendarItem(**c) for c in items]

    @staticmethod
    def get_department_mappings() -> List[DepartmentRankingMappingItem]:
        return [DepartmentRankingMappingItem(**item) for item in DEMO_DEPARTMENT_MAPPINGS]

    @staticmethod
    def get_sources(verification_status: Optional[str] = None) -> List[SourceVerificationItem]:
        items = list(DEMO_SOURCES)
        if verification_status and verification_status.upper() != "ALL":
            items = [s for s in items if s["verification_status"].upper() == verification_status.upper()]
        return [SourceVerificationItem(**s) for s in items]
