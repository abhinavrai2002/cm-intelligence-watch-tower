export interface DepartmentDetail {
  id: number;
  code: string;
  name: string;
  minister_in_charge?: string;
  additional_chief_secretary?: string;
  budget_allocated_cr: number;
  budget_utilized_cr: number;
  utilization_percentage: number;
  active_schemes_count: number;
  performance_score: number;
  performance_grade: string;
  critical_alerts_count: number;
  pending_grievances_count: number;
  delayed_projects_count: number;
}

export interface DepartmentListResponse {
  total_departments: number;
  total_budget_allocated_cr: number;
  total_budget_utilized_cr: number;
  overall_utilization_percentage: number;
  departments: DepartmentDetail[];
}
