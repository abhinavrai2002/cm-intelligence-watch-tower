export interface IntelligenceModule {
  id: string;
  code: string;
  title: string;
  short_title: string;
  description: string;
  icon_name: string;
  route: string;
  category: string;
  status: "AVAILABLE" | "IN_DEVELOPMENT" | "PLANNED";
  phase: number;
  badge?: string;
  data_source_summary?: string;
  kpi_highlights?: string[];
}

export interface ModuleListResponse {
  total_modules: number;
  active_in_phase: number;
  modules: IntelligenceModule[];
}
