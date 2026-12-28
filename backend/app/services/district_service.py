from typing import Optional, List
from app.repositories.demo_data import DEMO_DISTRICTS, DEMO_DIVISIONS
from app.schemas.district import DistrictDetail, DivisionSummary, DistrictListResponse


class DistrictService:
    @staticmethod
    async def get_districts(
        division: Optional[str] = None,
        status: Optional[str] = None,
        search: Optional[str] = None,
    ) -> DistrictListResponse:
        """Fetch all 38 districts with optional division/status filtering and search."""
        districts_data = DEMO_DISTRICTS

        if division:
            districts_data = [d for d in districts_data if d["division"].lower() == division.lower()]

        if status:
            districts_data = [d for d in districts_data if d["status"].lower() == status.lower()]

        if search:
            query = search.lower().strip()
            districts_data = [
                d for d in districts_data
                if query in d["name"].lower()
                or query in d["code"].lower()
                or query in d["division"].lower()
                or query in d["headquarters"].lower()
            ]

        # Convert to Pydantic models
        district_details = [DistrictDetail(**d) for d in districts_data]
        divisions = [DivisionSummary(**div) for div in DEMO_DIVISIONS]

        return DistrictListResponse(
            total_districts=len(district_details),
            total_divisions=len(divisions),
            divisions=divisions,
            districts=district_details,
        )

    @staticmethod
    async def get_district_by_code(code: str) -> Optional[DistrictDetail]:
        """Fetch specific district by code."""
        code_upper = code.upper().strip()
        for d in DEMO_DISTRICTS:
            if d["code"].upper() == code_upper or d["name"].lower() == code.lower():
                return DistrictDetail(**d)
        return None
