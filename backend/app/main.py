import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import settings
from app.core.logging import setup_logging
from app.middleware import (
    CorrelationMiddleware,
    SecurityHeadersMiddleware,
    RateLimitMiddleware,
)
from app.api.router import api_router
from app.schemas.common import ApiErrorResponse, ErrorDetail, ResponseMetadata

# Setup production-grade structured logging
logger = setup_logging(
    environment=settings.ENVIRONMENT,
    log_level=settings.LOG_LEVEL,
    log_format=settings.LOG_FORMAT,
)


import asyncio
from app.services.live_announcement_engine import live_bihar_announcement_engine
from app.services.live_national_ranking_engine import live_national_ranking_engine
from app.services.live_law_and_order_engine import live_law_and_order_engine


async def _periodic_announcement_auto_sync():
    """Background autonomous task that periodically scans for new declarations."""
    logger.info("Starting background announcement auto-sync worker (interval: 60s)...")
    await asyncio.sleep(5)  # initial wait after startup
    while True:
        try:
            res = live_bihar_announcement_engine.auto_sync_new_announcements()
            count = res.get("new_announcements_count", 0)
            if count > 0:
                logger.info(
                    f"Autonomous Ingestion Worker: Added {count} new announcements. Total: {res.get('total_announcements')}"
                )
        except Exception as e:
            logger.error(f"Error in background announcement auto-sync worker: {e}")
        await asyncio.sleep(60)


async def _periodic_national_ranking_auto_sync():
    """Background autonomous task that periodically sweeps central ministry ranking portals."""
    logger.info("Starting background national ranking auto-sync worker (interval: 60s)...")
    await asyncio.sleep(8)  # staggered initial wait after startup
    while True:
        try:
            res = live_national_ranking_engine.auto_sync_live_rankings()
            logger.info(f"National Ranking Live Sync: {res.get('message')}")
        except Exception as e:
            logger.error(f"Error in national ranking auto-sync worker: {e}")
        await asyncio.sleep(60)


async def _periodic_law_and_order_auto_sync():
    """Background autonomous task that periodically generates real-time Dial-112 field telemetry."""
    logger.info("Starting background Law & Order telemetry auto-sync worker (interval: 60s)...")
    await asyncio.sleep(6)  # initial wait after startup
    while True:
        try:
            telemetry_res = live_law_and_order_engine.trigger_tick()
            latest_ev = telemetry_res.recent_events[0] if telemetry_res.recent_events else None
            logger.info(
                f"Law & Order Auto-Sync: Tick completed | Active Patrols: {telemetry_res.active_patrol_vehicles} | Avg Response: {telemetry_res.avg_police_response_min}m"
            )
        except Exception as e:
            logger.error(f"Error in Law & Order auto-sync worker: {e}")
        await asyncio.sleep(60)


async def _periodic_breaking_news_auto_sync():
    """Background autonomous task that periodically refreshes Bihar Live Breaking News."""
    logger.info("Starting background Bihar Live Breaking News auto-sync worker (interval: 60s)...")
    await asyncio.sleep(5)
    while True:
        try:
            from app.services.live_trending_engine import live_bihar_trending_engine
            res = live_bihar_trending_engine.get_live_breaking_news(force_refresh=True)
            logger.info(f"Bihar Live News Auto-Sync: Refreshed {len(res.items)} breaking news items at {res.last_updated}")
        except Exception as e:
            logger.error(f"Error in breaking news auto-sync worker: {e}")
        await asyncio.sleep(60)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing CM Intelligence Watchtower API...")
    logger.info(f"Environment: {settings.ENVIRONMENT} | Version: {settings.VERSION}")
    logger.info(f"Data Source Mode: {settings.DATA_SOURCE_MODE}")
    logger.info(f"Interactive OpenAPI Documentation: /docs | ReDoc: /redoc")
    announcement_task = asyncio.create_task(_periodic_announcement_auto_sync())
    ranking_task = asyncio.create_task(_periodic_national_ranking_auto_sync())
    law_and_order_task = asyncio.create_task(_periodic_law_and_order_auto_sync())
    news_task = asyncio.create_task(_periodic_breaking_news_auto_sync())
    yield
    announcement_task.cancel()
    ranking_task.cancel()
    law_and_order_task.cancel()
    news_task.cancel()
    try:
        await asyncio.gather(announcement_task, ranking_task, law_and_order_task, news_task, return_exceptions=True)
    except asyncio.CancelledError:
        pass
    logger.info("Shutting down CM Intelligence Watchtower API...")



app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.PROJECT_DESCRIPTION,
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs" if settings.ENVIRONMENT != "production" or settings.DEBUG else None,
    redoc_url="/redoc" if settings.ENVIRONMENT != "production" or settings.DEBUG else None,
    openapi_url="/api/v1/openapi.json",
)

# Hardened Middlewares (applied in reverse order of addition)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(CorrelationMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["Content-Type", "Authorization", "X-Correlation-ID", "X-Request-ID", "X-Response-Time-Ms"],
)


# Consistent error handling: HTTP exceptions
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    logger.warning(f"HTTP {exc.status_code} on {request.url.path}: {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content=ApiErrorResponse(
            success=False,
            message=str(exc.detail),
            error=ErrorDetail(
                code=f"HTTP_{exc.status_code}",
                message=str(exc.detail),
                details={"path": request.url.path},
            ),
            metadata=ResponseMetadata(),
        ).model_dump(mode="json"),
    )


# Consistent error handling: Request validation errors
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    logger.warning(f"Validation error on {request.url.path}: {exc.errors()}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=ApiErrorResponse(
            success=False,
            message="Request validation failed",
            error=ErrorDetail(
                code="VALIDATION_ERROR",
                message="One or more fields failed validation requirements",
                details=exc.errors(),
            ),
            metadata=ResponseMetadata(),
        ).model_dump(mode="json"),
    )


# Consistent error handling: Generic unhandled exceptions
@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.url.path}: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=ApiErrorResponse(
            success=False,
            message="An internal server error occurred in Watchtower API service",
            error=ErrorDetail(
                code="INTERNAL_SERVER_ERROR",
                message=str(exc) if settings.DEBUG else "Internal server error",
                details={"path": request.url.path},
            ),
            metadata=ResponseMetadata(),
        ).model_dump(mode="json"),
    )


# Mount v1 API router
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/", include_in_schema=False)
async def root_redirect():
    return {
        "platform": settings.PLATFORM_NAME,
        "state": settings.STATE_FOCUS,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "docs": "/docs" if settings.ENVIRONMENT != "production" or settings.DEBUG else "disabled",
        "health": f"{settings.API_V1_STR}/health",
        "liveness": f"{settings.API_V1_STR}/health/liveness",
        "readiness": f"{settings.API_V1_STR}/health/readiness",
        "detailed_health": f"{settings.API_V1_STR}/health/details",
        "api_v1": settings.API_V1_STR,
    }
