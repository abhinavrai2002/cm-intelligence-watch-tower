from typing import Optional, List
from pydantic import BaseModel, Field


class IntelligenceModule(BaseModel):
    id: str
    code: str
    title: str
    short_title: str
    description: str
    icon_name: str
    route: str
    category: str
    status: str  # "AVAILABLE", "IN_DEVELOPMENT", "PLANNED"
    phase: int
    badge: Optional[str] = None
    data_source_summary: Optional[str] = "Integrated Government Data Systems"
    kpi_highlights: List[str] = Field(default_factory=list)


class ModuleListResponse(BaseModel):
    total_modules: int
    active_in_phase: int
    modules: List[IntelligenceModule]
