from typing import Optional
from fastapi import APIRouter, HTTPException, Query, status
from app.schemas.common import ApiResponse
from app.schemas.module import ModuleListResponse, IntelligenceModule
from app.services.module_service import ModuleService

router = APIRouter()


@router.get(
    "/intelligence/modules",
    response_model=ApiResponse[ModuleListResponse],
    status_code=status.HTTP_200_OK,
    summary="List Intelligence Modules",
    description="Retrieves the catalog of the 10 intelligence modules and executive decision support tools.",
)
async def list_intelligence_modules(
    category: Optional[str] = Query(None, description="Filter modules by category")
) -> ApiResponse[ModuleListResponse]:
    result = await ModuleService.get_modules(category=category)
    return ApiResponse(
        success=True,
        message=f"Found {result.total_modules} intelligence modules and tools",
        data=result,
    )


@router.get(
    "/intelligence/modules/{module_id}",
    response_model=ApiResponse[IntelligenceModule],
    status_code=status.HTTP_200_OK,
    summary="Get Intelligence Module Detail",
    description="Fetch configuration and specification of a specific module by id or code.",
)
async def get_intelligence_module(module_id: str) -> ApiResponse[IntelligenceModule]:
    module = await ModuleService.get_module_by_id(module_id)
    if not module:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Intelligence module '{module_id}' not found",
        )
    return ApiResponse(
        success=True,
        message="Intelligence module details retrieved successfully",
        data=module,
    )
