"""
Phase 17: Production Structured Logging & Correlation ID Context
Provides JSON/Text formatted logs with automatic credential and PII sanitization.
"""

import logging
import json
import re
from datetime import datetime, timezone
from contextvars import ContextVar
from typing import Any, Dict, Optional

# Context variable for request correlation ID
correlation_id_ctx: ContextVar[Optional[str]] = ContextVar("correlation_id", default=None)

# Patterns for sanitization
SENSITIVE_KEYS = {
    "password", "secret", "token", "access_token", "refresh_token",
    "authorization", "api_key", "cookie", "aadhaar", "hash", "private_key"
}
RE_AADHAAR = re.compile(r"\b\d{4}[ -]?\d{4}[ -]?\d{4}\b")


def sanitize_dict(data: Any) -> Any:
    """Recursively mask sensitive values in dictionaries and lists."""
    if isinstance(data, dict):
        sanitized = {}
        for k, v in data.items():
            if any(sensitive in k.lower() for sensitive in SENSITIVE_KEYS):
                sanitized[k] = "[REDACTED]"
            else:
                sanitized[k] = sanitize_dict(v)
        return sanitized
    elif isinstance(data, list):
        return [sanitize_dict(item) for item in data]
    elif isinstance(data, str):
        # Mask potential 12-digit Aadhaar patterns
        return RE_AADHAAR.sub("XXXX-XXXX-[REDACTED]", data)
    return data


class StructuredJsonFormatter(logging.Formatter):
    """Outputs log records as single-line structured JSON for log aggregators (ELK, Datadog, CloudWatch)."""

    def format(self, record: logging.LogRecord) -> str:
        log_obj: Dict[str, Any] = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "correlation_id": correlation_id_ctx.get() or "none",
            "module": record.module,
            "line": record.lineno,
            "function": record.funcName,
        }

        # Include exception details if present
        if record.exc_info:
            log_obj["exception"] = self.formatException(record.exc_info)

        # Include extra attributes attached to record
        if hasattr(record, "extra_data") and isinstance(record.extra_data, dict):
            log_obj["data"] = sanitize_dict(record.extra_data)

        return json.dumps(log_obj, ensure_ascii=False)


class StandardTextFormatter(logging.Formatter):
    """Human-readable text log formatter with correlation ID for local development."""

    def format(self, record: logging.LogRecord) -> str:
        corr_id = correlation_id_ctx.get() or "-"
        timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        msg = record.getMessage()
        res = f"[{timestamp}] [{record.levelname:^7}] [req:{corr_id[:8] if corr_id != '-' else '-'}] {record.name}: {msg}"
        if record.exc_info:
            res += f"\n{self.formatException(record.exc_info)}"
        return res


def setup_logging(environment: str = "development", log_level: str = "INFO", log_format: str = "json") -> logging.Logger:
    """Configures centralized logging system according to environment."""
    root_logger = logging.getLogger()
    numeric_level = getattr(logging, log_level.upper(), logging.INFO)
    root_logger.setLevel(numeric_level)

    # Clear existing handlers
    root_logger.handlers.clear()

    handler = logging.StreamHandler()
    if environment.lower() == "production" or log_format.lower() == "json":
        handler.setFormatter(StructuredJsonFormatter())
    else:
        handler.setFormatter(StandardTextFormatter())

    root_logger.addHandler(handler)

    logger = logging.getLogger("cm-watchtower")
    logger.setLevel(numeric_level)
    return logger
