from typing import Optional
from fastapi import APIRouter, HTTPException, Query, status
from app.schemas.common import ApiResponse
from app.schemas.department import DepartmentListResponse, DepartmentDetail
from app.services.department_service import DepartmentService

router = APIRouter()


@router.get(
    "/departments",
    response_model=ApiResponse[DepartmentListResponse],
    status_code=status.HTTP_200_OK,
    summary="List Government Departments",
    description="Returns state departments with budget allocation, expenditure, utilization rates, and performance grades.",
)
async def list_departments(
    grade: Optional[str] = Query(None, description="Filter departments by performance grade (A+, A, B, C)"),
    search: Optional[str] = Query(None, description="Search by department name, code, or minister"),
) -> ApiResponse[DepartmentListResponse]:
    result = await DepartmentService.get_departments(grade=grade, search=search)
    return ApiResponse(
        success=True,
        message=f"Retrieved {result.total_departments} government departments",
        data=result,
    )


@router.get(
    "/departments/{code}",
    response_model=ApiResponse[DepartmentDetail],
    status_code=status.HTTP_200_OK,
    summary="Get Department Detail",
    description="Retrieve specific department intelligence scorecard, scheme counts, and budget utilization.",
)
async def get_department(code: str) -> ApiResponse[DepartmentDetail]:
    department = await DepartmentService.get_department_by_code(code)
    if not department:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Department with code '{code}' not found",
        )
    return ApiResponse(
        success=True,
        message=f"Department profile for {department.name} retrieved successfully",
        data=department,
    )
