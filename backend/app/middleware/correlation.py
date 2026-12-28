"""
Correlation ID & Request Timing Middleware
Tracks requests through the entire platform call graph and records latency.
"""

import time
import uuid
import logging
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import Response

from app.core.logging import correlation_id_ctx

logger = logging.getLogger("cm-watchtower.request")


class CorrelationMiddleware(BaseHTTPMiddleware):
    """Assigns or extracts correlation and request IDs for end-to-end tracing."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        # Extract or generate correlation ID
        correlation_id = (
            request.headers.get("X-Correlation-ID")
            or request.headers.get("X-Request-ID")
            or f"bih-{uuid.uuid4().hex[:12]}"
        )
        token = correlation_id_ctx.set(correlation_id)

        start_time = time.perf_counter()
        client_ip = request.client.host if request.client else "unknown"

        try:
            response = await call_next(request)
            duration_ms = round((time.perf_counter() - start_time) * 1000, 2)

            # Attach tracing headers to outgoing response
            response.headers["X-Correlation-ID"] = correlation_id
            response.headers["X-Request-ID"] = correlation_id
            response.headers["X-Response-Time-Ms"] = str(duration_ms)

            # Skip verbose logging for health checks
            if not request.url.path.endswith(("/health", "/health/liveness")):
                logger.info(
                    f"{request.method} {request.url.path} -> {response.status_code} ({duration_ms}ms) [client: {client_ip}]"
                )

            return response
        except Exception as exc:
            duration_ms = round((time.perf_counter() - start_time) * 1000, 2)
            logger.error(
                f"{request.method} {request.url.path} FAILED after {duration_ms}ms: {exc}",
                exc_info=True,
            )
            raise
        finally:
            correlation_id_ctx.reset(token)
