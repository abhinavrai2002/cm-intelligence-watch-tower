from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field


class DepartmentBase(BaseModel):
    code: str
    name: str
    minister_in_charge: Optional[str] = None
    additional_chief_secretary: Optional[str] = None
    budget_allocated_cr: float = Field(default=0.0, ge=0.0)
    budget_utilized_cr: float = Field(default=0.0, ge=0.0)
    utilization_percentage: float = Field(default=0.0, ge=0.0, le=100.0)
    active_schemes_count: int = Field(default=0, ge=0)
    performance_score: float = Field(default=0.0, ge=0.0, le=100.0)
    performance_grade: str = "B"  # "A+", "A", "B", "C", "D"


class DepartmentDetail(DepartmentBase):
    id: int
    critical_alerts_count: int = 0
    pending_grievances_count: int = 0
    delayed_projects_count: int = 0
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class DepartmentListResponse(BaseModel):
    total_departments: int
    total_budget_allocated_cr: float
    total_budget_utilized_cr: float
    overall_utilization_percentage: float
    departments: List[DepartmentDetail]
