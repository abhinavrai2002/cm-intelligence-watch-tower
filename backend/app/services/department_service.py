from typing import Optional, List
from app.repositories.demo_data import DEMO_DEPARTMENTS
from app.schemas.department import DepartmentDetail, DepartmentListResponse


class DepartmentService:
    @staticmethod
    async def get_departments(
        grade: Optional[str] = None,
        search: Optional[str] = None,
    ) -> DepartmentListResponse:
        """Fetch departments with optional grade filtering and search."""
        depts_data = DEMO_DEPARTMENTS

        if grade:
            depts_data = [d for d in depts_data if d["performance_grade"].lower() == grade.lower()]

        if search:
            query = search.lower().strip()
            depts_data = [
                d for d in depts_data
                if query in d["name"].lower()
                or query in d["code"].lower()
                or (d.get("minister_in_charge") and query in d["minister_in_charge"].lower())
            ]

        dept_details = [DepartmentDetail(**d) for d in depts_data]
        total_allocated = sum(d.budget_allocated_cr for d in dept_details)
        total_utilized = sum(d.budget_utilized_cr for d in dept_details)
        overall_util = round((total_utilized / total_allocated) * 100, 1) if total_allocated > 0 else 0.0

        return DepartmentListResponse(
            total_departments=len(dept_details),
            total_budget_allocated_cr=round(total_allocated, 2),
            total_budget_utilized_cr=round(total_utilized, 2),
            overall_utilization_percentage=overall_util,
            departments=dept_details,
        )

    @staticmethod
    async def get_department_by_code(code: str) -> Optional[DepartmentDetail]:
        """Fetch specific department by code."""
        code_upper = code.upper().strip()
        for d in DEMO_DEPARTMENTS:
            if d["code"].upper() == code_upper:
                return DepartmentDetail(**d)
        return None
