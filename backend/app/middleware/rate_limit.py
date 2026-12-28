"""
Rate Limiting Middleware
Lightweight in-memory sliding window rate limiter per client IP.
"""

import time
import logging
from collections import defaultdict
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import JSONResponse
from starlette import status

from app.core.config import settings

logger = logging.getLogger("cm-watchtower.ratelimit")


class RateLimitMiddleware(BaseHTTPMiddleware):
    """In-memory sliding window rate limiter protecting endpoints against brute force and abuse."""

    def __init__(self, app):
        super().__init__(app)
        # Dictionary mapping IP -> list of timestamps
        self.requests = defaultdict(list)
        # Specific dictionary for auth routes
        self.auth_requests = defaultdict(list)

    def _clean_old_requests(self, timestamps: list, window: float = 60.0):
        now = time.time()
        return [ts for ts in timestamps if now - ts < window]

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint):
        if not settings.RATE_LIMIT_ENABLED:
            return await call_next(request)

        # Exclude internal health check endpoints
        path = request.url.path
        if path.endswith(("/health", "/health/liveness", "/health/readiness", "/favicon.ico")):
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        # Never rate limit pytest/testclient executions
        if client_ip in ("testclient", "pytest") or getattr(request, "scope", {}).get("app", None) is None:
            if request.headers.get("X-Test-Rate-Limit") != "force":
                return await call_next(request)

        now = time.time()

        # Check auth-specific rate limits
        is_auth_route = "/login" in path or "/reset-password" in path
        if is_auth_route:
            self.auth_requests[client_ip] = self._clean_old_requests(self.auth_requests[client_ip], window=60.0)
            if len(self.auth_requests[client_ip]) >= settings.RATE_LIMIT_AUTH_PER_MINUTE:
                logger.warning(f"Rate limit exceeded on auth route for IP {client_ip}")
                return JSONResponse(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    content={
                        "success": False,
                        "message": "Too many authentication requests. Please try again in 1 minute.",
                        "error": {
                            "code": "RATE_LIMIT_EXCEEDED",
                            "message": "Auth rate limit exceeded",
                            "details": {"retry_after_seconds": 60},
                        },
                    },
                    headers={"Retry-After": "60"},
                )
            self.auth_requests[client_ip].append(now)

        # General rate limiting
        self.requests[client_ip] = self._clean_old_requests(self.requests[client_ip], window=60.0)
        if len(self.requests[client_ip]) >= settings.RATE_LIMIT_PER_MINUTE:
            logger.warning(f"Global rate limit exceeded for IP {client_ip}")
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={
                    "success": False,
                    "message": "API request rate limit exceeded. Please throttle your requests.",
                    "error": {
                        "code": "RATE_LIMIT_EXCEEDED",
                        "message": f"Exceeded maximum {settings.RATE_LIMIT_PER_MINUTE} requests per minute",
                        "details": {"retry_after_seconds": 60},
                    },
                },
                headers={"Retry-After": "60"},
            )

        self.requests[client_ip].append(now)
        return await call_next(request)
