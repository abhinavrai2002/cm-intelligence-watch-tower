export interface DistrictDetail {
  id: number;
  code: string;
  name: string;
  division: string;
  headquarters: string;
  area_sq_km?: number;
  population_approx?: number;
  composite_kpi_score: number;
  composite_rank: number;
  status: "EXCELLENT" | "NORMAL" | "NEEDS_ATTENTION" | "CRITICAL";
  critical_alerts_count: number;
  active_projects_count: number;
  grievances_resolution_rate: number;
  budget_spend_rate: number;
}

export interface DivisionSummary {
  division_name: string;
  headquarters: string;
  district_count: number;
  districts: string[];
  average_kpi_score: number;
}

export interface DistrictListResponse {
  total_districts: number;
  total_divisions: number;
  divisions: DivisionSummary[];
  districts: DistrictDetail[];
}
