export interface NationalIndexKpiSummary {
  total_tracked_indices: number;
  bihar_average_rank: number;
  indices_improving: number;
  indices_declining: number;
  indices_attention_required: number;
  upcoming_assessments_count: number;
  top_performing_index: string;
  lowest_performing_index: string;
  last_updated: string;
  is_demo_data: boolean;
}

export interface NationalIndexItem {
  index_id: string;
  name: string;
  short_name: string;
  category: string;
  publisher: string;
  assessment_year: string;
  publication_date?: string;
  bihar_rank: number;
  total_states: number;
  bihar_score: number;
  score_scale: string;
  ranking_direction: string;
  previous_rank?: number;
  previous_score?: number;
  rank_change: number;
  score_change: number;
  trend: "IMPROVING" | "DECLINING" | "STABLE" | "NEW";
  assessment_status: "PUBLISHED" | "UPCOMING" | "UNDER_ASSESSMENT" | "HISTORICAL";
  verification_status: "VERIFIED" | "PENDING_VERIFICATION" | "UNVERIFIED" | "DEMO_DATA";
  data_source: string;
  source_url?: string;
  lead_department: string;
  lead_department_code: string;
  supporting_departments: string[];
  description?: string;
  performance_summary?: string;
  weak_indicators_count: number;
  strong_indicators_count: number;
  is_demo: boolean;
  is_live_updated?: boolean;
  live_update_badge?: string;
  live_movement_text?: string;
  last_synced_at?: string;
}

export interface LiveRankingShiftAlert {
  id: string;
  index_id: string;
  title_hi: string;
  title_en: string;
  movement: string;
  score_delta: string;
  badge_color: string;
  source: string;
  timestamp: string;
  lead_dept: string;
}

export interface LiveRankingTelemetryResponse {
  is_automated: boolean;
  auto_sync_interval_seconds: number;
  last_sync_timestamp: string;
  total_tracked_indices: number;
  live_shift_alerts: LiveRankingShiftAlert[];
  connected_portals: string[];
  average_state_rank: number;
  improving_indices_count: number;
  priority_interventions_count: number;
  total_live_updates_count: number;
}

export interface NationalIndexHistoryPoint {
  year: string;
  rank: number;
  total_states: number;
  score: number;
  national_average?: number;
  top_state?: string;
  top_score?: number;
  is_demo: boolean;
}

export interface NationalIndexIndicatorItem {
  indicator_code: string;
  index_id: string;
  indicator_name: string;
  category: string;
  weight_pct: number;
  bihar_score: number;
  benchmark_score: number;
  unit: string;
  indicator_rank?: number;
  previous_score?: number;
  trend: "IMPROVING" | "DECLINING" | "STABLE";
  performance_status: "STRONG" | "WEAK" | "NORMAL";
  responsible_department: string;
  department_code: string;
  potential_intervention?: string;
  is_demo: boolean;
}

export interface StateComparisonItem {
  state_code: string;
  state_name: string;
  rank: number;
  score: number;
  is_bihar: boolean;
  rank_difference_vs_bihar: number;
  score_difference_vs_bihar: number;
}

export interface NationalIndexComparisonResponse {
  index_id: string;
  index_name: string;
  assessment_year: string;
  score_scale: string;
  is_comparable: boolean;
  comparability_notes?: string;
  states: StateComparisonItem[];
  national_benchmark_score?: number;
  top_performer?: string;
}

export interface ImprovementOpportunityItem {
  id: string;
  index_id: string;
  index_name: string;
  opportunity_type: "RANK_DECLINE" | "NEAR_THRESHOLD" | "WEAK_INDICATOR" | "UPCOMING_ASSESSMENT" | "STAGNANT";
  title: string;
  current_position: string;
  target_position: string;
  gap_description: string;
  primary_department: string;
  department_code: string;
  potential_impact: string;
  recommended_action: string;
  rule_trigger: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  is_rule_based: boolean;
  is_demo: boolean;
}

export interface NationalRankingInsightItem {
  insight_code: string;
  insight_type: "DETERIORATION" | "IMPROVEMENT" | "SCORE_DECLINE" | "UPCOMING_ASSESSMENT" | "WEAK_INDICATOR" | "FRESHNESS_WARNING";
  title: string;
  description: string;
  severity: "CRITICAL" | "WARNING" | "OPPORTUNITY" | "INFO";
  related_index_id?: string;
  related_index_name?: string;
  related_department?: string;
  data_source: string;
  generated_date: string;
  action_label?: string;
  action_route?: string;
  is_rules_based: boolean;
  is_demo: boolean;
}

export interface AssessmentCalendarItem {
  index_id: string;
  index_name: string;
  publisher: string;
  expected_period: string;
  expected_date?: string;
  responsible_department: string;
  preparation_status: "ON_SCHEDULE" | "PREPARATION_UNDERWAY" | "DELAYED_SUBMISSION" | "COMPLETED";
  data_collection_status: "IN_PROGRESS" | "NOT_STARTED" | "DATA_SUBMITTED";
  last_assessment_year: string;
  notes?: string;
  is_estimated_date: boolean;
  is_demo: boolean;
}

export interface DepartmentRankingMappingItem {
  department_code: string;
  department_name: string;
  total_associated_indices: number;
  total_indicators_monitored: number;
  lead_indices: string[];
  supporting_indices: string[];
  is_provisional: boolean;
}

export interface SourceVerificationItem {
  source_id: string;
  organization: string;
  title: string;
  source_url?: string;
  publication_date: string;
  data_collection_period: string;
  verification_status: "VERIFIED" | "PENDING_VERIFICATION" | "UNVERIFIED" | "DEMO_DATA";
  verified_by?: string;
  indices_covered: string[];
  notes?: string;
}

export interface NationalRankingListResponse {
  total: number;
  filtered: number;
  page: number;
  page_size: number;
  total_pages: number;
  indices: NationalIndexItem[];
}

export interface NationalRankingSummaryResponse {
  kpi_summary: NationalIndexKpiSummary;
  top_improving: NationalIndexItem[];
  priority_attention: NationalIndexItem[];
  upcoming_assessments: AssessmentCalendarItem[];
  recent_insights: NationalRankingInsightItem[];
  last_updated: string;
  is_demo_data: boolean;
}

export interface NationalIndexDetailResponse {
  index: NationalIndexItem;
  history: NationalIndexHistoryPoint[];
  indicators: NationalIndexIndicatorItem[];
  peer_states: StateComparisonItem[];
  opportunities: ImprovementOpportunityItem[];
  calendar_entry?: AssessmentCalendarItem;
  is_demo_data: boolean;
}
