# ==============================================================================
# CM Intelligence Watchtower — Production Backend Dockerfile
# Base: Python 3.12 Slim (Debian Bookworm)
# ==============================================================================

FROM python:3.12-slim-bookworm AS base

# Prevent Python from writing .pyc files and enable unbuffered logging
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app

WORKDIR /app

# Install system dependencies including curl for health checks
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies in a dedicated layer
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Create non-root user and directories
RUN groupadd -g 10001 watchtower && \
    useradd -u 10001 -g watchtower -s /bin/bash -m watchtower && \
    mkdir -p /app/storage /app/backups && \
    chown -R watchtower:watchtower /app

# Copy application source code and scripts
COPY --chown=watchtower:watchtower alembic.ini .
COPY --chown=watchtower:watchtower alembic ./alembic
COPY --chown=watchtower:watchtower app ./app
COPY --chown=watchtower:watchtower scripts ./scripts

USER watchtower

EXPOSE 8000

# Docker Healthcheck targeting liveness probe
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:8000/api/v1/health/liveness || exit 1

# Production Gunicorn/Uvicorn Process Manager
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4", "--proxy-headers", "--forwarded-allow-ips", "*"]
