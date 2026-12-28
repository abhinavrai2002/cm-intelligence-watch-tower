from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = "healthy"
    service: str = "cm-intelligence-watchtower-api"
    version: str = "1.0.0-phase17"
    environment: str = "development"
    data_mode: str = "DEMO_MODE"
    database_connected: bool = False
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class LivenessResponse(BaseModel):
    status: str = "alive"
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    version: str = "1.0.0-phase17"


class ServiceComponentHealth(BaseModel):
    status: str  # OPERATIONAL, DEGRADED, UNAVAILABLE, SIMULATED
    latency_ms: Optional[float] = None
    message: str
    details: Optional[Dict[str, Any]] = None


class ReadinessResponse(BaseModel):
    status: str  # ready, degraded, not_ready
    is_ready: bool
    database: ServiceComponentHealth
    cache: ServiceComponentHealth
    storage: ServiceComponentHealth
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class DetailedHealthResponse(BaseModel):
    status: str  # healthy, degraded, unhealthy
    platform_name: str
    version: str
    environment: str
    uptime_seconds: float
    data_source_mode: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    components: Dict[str, ServiceComponentHealth]
    metrics: Dict[str, Any]


class SystemInfoResponse(BaseModel):
    platform_name: str
    focus_state: str
    system_version: str
    api_version: str
    environment: str
    active_intelligence_modules_count: int
    total_districts: int
    total_departments: int
    data_classification: str
    demo_mode: bool
    notice: str
    capabilities: List[str]
    services_status: Dict[str, str]
