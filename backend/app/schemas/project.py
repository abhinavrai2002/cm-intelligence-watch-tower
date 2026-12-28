from typing import Optional, List
from datetime import datetime, date
from pydantic import BaseModel, Field


class ProjectDetail(BaseModel):
    id: int
    project_code: str
    title: str
    department_code: str
    department_name: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    sanctioned_cost_cr: float
    expenditure_cr: float
    physical_progress_pct: float
    financial_progress_pct: float
    target_completion_date: Optional[date] = None
    status: str  # ON_TRACK, DELAYED, CRITICAL, COMPLETED
    description: Optional[str] = None


class AnnouncementDetail(BaseModel):
    id: int
    announcement_id: str
    title: str
    announced_date: date
    forum: str
    department_code: str
    department_name: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    status: str  # FULFILLED, IN_PROGRESS, NOT_STARTED, STALLED
    action_taken_summary: Optional[str] = None


class GrievanceDetail(BaseModel):
    id: int
    ticket_number: str
    source_portal: str
    department_code: str
    department_name: Optional[str] = None
    district_code: str
    district_name: Optional[str] = None
    subject: str
    details: Optional[str] = None
    registered_date: date
    due_date: Optional[date] = None
    status: str  # RESOLVED, PENDING, ESCALATED, REJECTED
    is_escalated: bool = False


class DirectiveDetail(BaseModel):
    id: int
    directive_no: str
    title: str
    issued_date: date
    compliance_deadline: Optional[date] = None
    assigned_department_code: str
    assigned_department_name: Optional[str] = None
    priority: str  # CRITICAL, HIGH, MEDIUM
    compliance_status: str  # COMPLIED, UNDER_COMPLIANCE, OVERDUE
    action_taken_report: Optional[str] = None
