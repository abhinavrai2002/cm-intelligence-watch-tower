export interface GovtEventItem {
  id: string;
  title_hi: string;
  title_en: string;
  category: string;
  category_label_hi: string;
  event_date: string;
  event_time: string;
  days_remaining: number;
  countdown_label: string;
  venue: string;
  district: string;
  lead_department: string;
  lead_department_code: string;
  presided_by: string;
  status: "CONFIRMED" | "PREPARATIONS_UNDERWAY" | "SCHEDULED" | "UPCOMING";
  status_label_hi: string;
  agenda_points: string[];
  expected_attendees: string;
  key_initiatives: string[];
  priority_level: "CRITICAL" | "HIGH" | "STANDARD";
  is_cm_event: boolean;
  coordinating_officer: string;
  livestream_available: boolean;
}

export interface GovtEventsSummary {
  total_upcoming_events: number;
  cm_events_count: number;
  confirmed_events_count: number;
  this_week_events_count: number;
  this_month_events_count: number;
  participating_departments_count: number;
  covered_districts_count: number;
  categories_breakdown: Record<string, number>;
  last_updated: string;
}

export interface GovtEventsListResponse {
  total: number;
  filtered: number;
  categories: string[];
  districts: string[];
  events: GovtEventItem[];
  summary: GovtEventsSummary;
}
