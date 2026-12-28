export interface MediaOverviewKpis {
  total_monitored_articles: number;
  articles_today: number;
  articles_this_week: number;
  articles_this_month: number;
  active_public_issues: number;
  emerging_issues: number;
  escalating_issues: number;
  critical_issues: number;
  issues_requiring_response: number;
  issues_with_documented_response: number;
  districts_with_active_issues: number;
  departments_associated_count: number;
  unreviewed_claims_count: number;
  healthy_sources_count: number;
  last_synced: string;
  is_demo_data: boolean;
}

export interface MediaArticleItem {
  id: number;
  article_id: string;
  headline: string;
  summary: string;
  content?: string | null;
  source_id?: string | null;
  source_name: string;
  source_type: string;
  source_url?: string | null;
  publication_date: string;
  publication_time?: string | null;
  ingestion_date: string;
  language: string;
  news_category: string;
  district_code: string;
  district_name: string;
  division: string;
  department_code?: string | null;
  department_name?: string | null;
  related_public_issue_id?: string | null;
  related_announcement_id?: string | null;
  related_grievance_id?: string | null;
  related_project_id?: string | null;
  sentiment: string; // Positive, Neutral, Negative, Mixed, Unknown
  severity: string;  // LOW, MODERATE, HIGH, CRITICAL
  verification_status: string; // Unreviewed, Under Review, Verified, Partially Verified, Unverified, Contradicted by Evidence
  tags?: string | null;
  processing_status: string;
  ingestion_method: string;
  is_demo: boolean;
}

export interface MediaArticleCreateRequest {
  headline: string;
  summary: string;
  content?: string;
  source_name: string;
  source_type: string;
  source_url?: string;
  publication_date?: string;
  language?: string;
  news_category: string;
  district_code: string;
  district_name: string;
  division?: string;
  department_code?: string;
  department_name?: string;
  related_public_issue_id?: string;
  sentiment?: string;
  severity?: string;
  tags?: string;
  ingestion_method?: string;
}

export interface MediaSourceItem {
  id: number;
  source_id: string;
  source_name: string;
  source_url?: string | null;
  source_type: string;
  language: string;
  coverage_region: string;
  district_coverage?: string | null;
  status: string;
  collection_method: string;
  last_successful_collection?: string | null;
  last_collection_attempt?: string | null;
  collection_status: string;
  articles_collected_count: number;
  notes?: string | null;
}

export interface MediaSourceCreateRequest {
  source_name: string;
  source_url?: string;
  source_type?: string;
  language?: string;
  coverage_region?: string;
  collection_method?: string;
  notes?: string;
}

export interface PublicIssueItem {
  id: number;
  issue_id: string;
  issue_title: string;
  issue_description: string;
  issue_category: string;
  issue_subcategory?: string | null;
  district_code: string;
  district_name: string;
  division: string;
  related_location?: string | null;
  department_code: string;
  department_name: string;
  issue_origin: string;
  first_identified_date: string;
  last_updated_date: string;
  status: string; // Newly Identified, Under Review, Verified, Monitoring, Escalating, Response Required, Response in Progress, Resolved, Closed
  severity: string;
  priority_score: number;
  issue_trend: string;
  is_emerging: boolean;
  emerging_reason?: string | null;
  articles_count: number;
  unique_sources_count: number;
  districts_affected_count: number;
  related_grievance_ids?: string | null;
  related_announcement_ids?: string | null;
  related_project_ids?: string | null;
  response_status: string;
  verification_status: string;
  evidence_sources?: string | null;
  review_notes?: string | null;
  cluster_id?: string | null;
  is_demo: boolean;
}

export interface PublicIssueCreateRequest {
  issue_title: string;
  issue_description: string;
  issue_category: string;
  issue_subcategory?: string;
  district_code: string;
  district_name: string;
  division?: string;
  related_location?: string;
  department_code: string;
  department_name: string;
  severity?: string;
  issue_origin?: string;
  related_article_id?: string;
  related_grievance_id?: string;
  related_announcement_id?: string;
}

export interface PublicIssueStatusRequest {
  status: string;
  remarks: string;
  action_by?: string;
  severity?: string;
}

export interface IssueClusterItem {
  id: number;
  cluster_id: string;
  cluster_title: string;
  category: string;
  district_name: string;
  article_count: number;
  sources_count: number;
  first_detected_date: string;
  latest_article_date: string;
  status: string;
  severity: string;
  similarity_keywords?: string | null;
  government_response_status: string;
}

export interface GovernmentResponseItem {
  id: number;
  response_id: string;
  related_issue_id: string;
  related_article_id?: string | null;
  department_code: string;
  department_name: string;
  response_description: string;
  response_type: string;
  response_date: string;
  response_source: string;
  response_url?: string | null;
  response_status: string;
  action_type: string;
  evidence?: string | null;
  verification_status: string;
  reviewer?: string | null;
  remarks?: string | null;
}

export interface GovernmentResponseCreateRequest {
  related_issue_id: string;
  related_article_id?: string;
  department_code: string;
  department_name: string;
  response_description: string;
  response_type?: string;
  action_type?: string;
  response_source?: string;
  response_url?: string;
  evidence?: string;
  remarks?: string;
}

export interface ClaimVerificationItem {
  id: number;
  verification_id: string;
  article_id?: string | null;
  issue_id?: string | null;
  claim_text: string;
  claim_source: string;
  review_status: string;
  evidence_text?: string | null;
  evidence_source?: string | null;
  reviewer_name?: string | null;
  review_date: string;
  review_notes?: string | null;
  contradictory_points?: string | null;
  is_demo: boolean;
}

export interface ClaimVerificationCreateRequest {
  article_id?: string;
  issue_id?: string;
  claim_text: string;
  claim_source: string;
  review_status?: string;
  evidence_text?: string;
  evidence_source?: string;
  reviewer_name?: string;
  review_notes?: string;
  contradictory_points?: string;
}

export interface MediaAlertItem {
  id: number;
  alert_id: string;
  alert_type: string;
  title: string;
  description: string;
  related_issue_id?: string | null;
  district_code?: string | null;
  district_name?: string | null;
  department_code?: string | null;
  department_name?: string | null;
  severity: string;
  reason: string;
  alert_timestamp: string;
  status: string;
  review_notes?: string | null;
  assigned_role?: string | null;
}

export interface MediaTimelineItem {
  id: number;
  issue_id: string;
  event_type: string;
  from_status?: string | null;
  to_status?: string | null;
  action_by: string;
  remarks: string;
  event_date: string;
}

export interface DistrictMediaItem {
  district_code: string;
  district_name: string;
  division: string;
  total_articles: number;
  active_issues: number;
  emerging_issues: number;
  critical_issues: number;
  grievance_linked_issues: number;
  response_rate_pct: number;
  top_category: string;
}

export interface DepartmentMediaItem {
  department_code: string;
  department_name: string;
  total_articles: number;
  active_issues: number;
  critical_issues: number;
  responses_documented: number;
  verified_resolutions: number;
  response_rate_pct: number;
  top_recurring_issue: string;
}

export interface NarrativeThemeItem {
  narrative_id: string;
  theme_title: string;
  category: string;
  articles_count: number;
  districts_count: number;
  sentiment_breakdown: Record<string, number>;
  trend: string;
  sample_headlines: string[];
}

export interface IssueCategoryItem {
  category_code: string;
  category_name: string;
  description: string;
  default_severity: string;
  is_active: boolean;
}

export interface MediaDetailResponse {
  article: MediaArticleItem;
  related_issue?: PublicIssueItem | null;
  timeline: MediaTimelineItem[];
  verifications: ClaimVerificationItem[];
  responses: GovernmentResponseItem[];
}

export interface PublicIssueDetailResponse {
  issue: PublicIssueItem;
  related_articles: MediaArticleItem[];
  timeline: MediaTimelineItem[];
  responses: GovernmentResponseItem[];
  verifications: ClaimVerificationItem[];
}

export interface MediaArticleListResponse {
  items: MediaArticleItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface PublicIssueListResponse {
  items: PublicIssueItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface TrendingTopicItem {
  id: number;
  rank: number;
  title: string;
  english_title: string;
  category: string;
  mention_volume: string;
  velocity: string;
  sentiment: "POSITIVE" | "NEUTRAL" | "CRITICAL";
  sentiment_score: number;
  platform: string;
  trending_status: "RISING" | "VIRAL" | "PEAKING" | "STABLE" | "BREAKING";
  href: string;
  department?: string | null;
  district?: string | null;
  summary?: string | null;
  source_url?: string | null;
  pub_time?: string | null;
  platform_type?: string | null;
  platform_icon?: string | null;
  is_breaking?: boolean;
}

export interface TrendingTopicsResponse {
  items: TrendingTopicItem[];
  total: number;
  current_cycle_slot: string;
  last_updated: string;
  next_update_due: string;
  cycle_hours: number;
  sentiment_breakdown: {
    Positive: number;
    Neutral: number;
    Critical: number;
  };
  headline?: string;
  platforms_monitored?: string[];
  active_sources_count?: number;
}

