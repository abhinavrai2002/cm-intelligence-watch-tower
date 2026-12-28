from typing import Generic, TypeVar, Optional, Any, List
from datetime import datetime, timezone
from pydantic import BaseModel, Field

T = TypeVar("T")


class ResponseMetadata(BaseModel):
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    version: str = "1.0.0-phase1"
    environment: str = "development"
    data_mode: str = "DEMO_MODE"
    notice: Optional[str] = (
        "Phase 1 Demonstration Architecture. Metrics are simulated for platform validation."
    )


class ApiResponse(BaseModel, Generic[T]):
    success: bool = True
    message: str = "Operation completed successfully"
    data: T
    metadata: ResponseMetadata = Field(default_factory=ResponseMetadata)


class ErrorDetail(BaseModel):
    code: str
    message: str
    details: Optional[Any] = None


class ApiErrorResponse(BaseModel):
    success: bool = False
    message: str
    error: ErrorDetail
    metadata: ResponseMetadata = Field(default_factory=ResponseMetadata)
