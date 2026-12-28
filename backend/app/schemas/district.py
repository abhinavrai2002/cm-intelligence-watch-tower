from typing import Optional, List, Dict
from datetime import datetime
from pydantic import BaseModel, Field


class DistrictBase(BaseModel):
    code: str
    name: str
    division: str
    headquarters: str
    area_sq_km: Optional[float] = None
    population_approx: Optional[int] = None
    composite_kpi_score: float = Field(default=0.0, ge=0.0, le=100.0)
    composite_rank: int = Field(default=0, ge=0)
    status: str = "NORMAL"  # "EXCELLENT", "NORMAL", "NEEDS_ATTENTION", "CRITICAL"


class DistrictDetail(DistrictBase):
    id: int
    critical_alerts_count: int = 0
    active_projects_count: int = 0
    grievances_resolution_rate: float = 0.0
    budget_spend_rate: float = 0.0
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class DivisionSummary(BaseModel):
    division_name: str
    headquarters: str
    district_count: int
    districts: List[str]
    average_kpi_score: float


class DistrictListResponse(BaseModel):
    total_districts: int
    total_divisions: int
    divisions: List[DivisionSummary]
    districts: List[DistrictDetail]
