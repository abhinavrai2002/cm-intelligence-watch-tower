from typing import Optional
from fastapi import APIRouter, HTTPException, Query, status
from app.schemas.common import ApiResponse
from app.schemas.district import DistrictListResponse, DistrictDetail
from app.services.district_service import DistrictService

router = APIRouter()


@router.get(
    "/districts",
    response_model=ApiResponse[DistrictListResponse],
    status_code=status.HTTP_200_OK,
    summary="List All Districts of Bihar",
    description="Returns all 38 districts grouped by 9 administrative divisions with composite scores and rankings.",
)
async def list_districts(
    division: Optional[str] = Query(None, description="Filter districts by administrative division"),
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status (e.g. EXCELLENT, NORMAL, NEEDS_ATTENTION)"),
    search: Optional[str] = Query(None, description="Search by district name, code, or headquarters"),
) -> ApiResponse[DistrictListResponse]:
    result = await DistrictService.get_districts(
        division=division,
        status=status_filter,
        search=search,
    )
    return ApiResponse(
        success=True,
        message=f"Retrieved {result.total_districts} districts across {result.total_divisions} divisions",
        data=result,
    )


@router.get(
    "/districts/{code}",
    response_model=ApiResponse[DistrictDetail],
    status_code=status.HTTP_200_OK,
    summary="Get District Detail",
    description="Retrieve specific district profile, KPIs, active projects count, and composite performance metrics.",
)
async def get_district(code: str) -> ApiResponse[DistrictDetail]:
    district = await DistrictService.get_district_by_code(code)
    if not district:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"District with code or name '{code}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"District profile for {district.name} retrieved successfully",
        data=district,
    )
