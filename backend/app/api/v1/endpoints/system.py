from fastapi import APIRouter, status
from app.core.config import settings
from app.schemas.common import ApiResponse
from app.schemas.system import SystemInfoResponse
from app.repositories.demo_data import DEMO_DISTRICTS, DEMO_DEPARTMENTS, DEMO_INTELLIGENCE_MODULES

router = APIRouter()


@router.get(
    "/system/info",
    response_model=ApiResponse[SystemInfoResponse],
    status_code=status.HTTP_200_OK,
    summary="Platform System Information",
    description="Provides administrative metadata, active module counts, and platform specifications.",
)
async def get_system_info() -> ApiResponse[SystemInfoResponse]:
    system_info = SystemInfoResponse(
        platform_name=settings.PLATFORM_NAME,
        focus_state=settings.STATE_FOCUS,
        system_version=settings.VERSION,
        api_version=settings.API_V1_STR,
        environment=settings.ENVIRONMENT,
        active_intelligence_modules_count=len(DEMO_INTELLIGENCE_MODULES),
        total_districts=len(DEMO_DISTRICTS),
        total_departments=len(DEMO_DEPARTMENTS),
        data_classification="CONFIDENTIAL - EXECUTIVE USE ONLY (DEMO STUB)",
        demo_mode=True,
        notice=settings.DEMO_DATA_NOTICE,
        capabilities=[
            "Executive Overview Analytics",
            "Multi-Department Scheme Monitoring",
            "38-District Composite Index Scoring",
            "Public Grievance Escalation Telemetry",
            "CM Directive Compliance Tracking",
            "Early Warning Disaster Alerts",
            "Modular Decoupled Full-Stack Architecture",
        ],
        services_status={
            "api_gateway": "ONLINE",
            "data_pipeline": "DEMO_STUB",
            "database_cluster": "PREPARED",
            "intelligence_engine": "PHASE_1_FOUNDATION",
        },
    )
    return ApiResponse(
        success=True,
        message="System information retrieved successfully",
        data=system_info,
    )
