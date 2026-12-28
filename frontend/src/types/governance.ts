export interface Project {
  id: number;
  project_code: string;
  title: string;
  department_code: string;
  department_name?: string;
  district_code?: string;
  district_name?: string;
  sanctioned_cost_cr: number;
  expenditure_cr: number;
  physical_progress_pct: number;
  financial_progress_pct: number;
  target_completion_date?: string;
  status: "ON_TRACK" | "DELAYED" | "CRITICAL" | "COMPLETED";
  description?: string;
}

export interface Announcement {
  id: number;
  announcement_id: string;
  title: string;
  announced_date: string;
  forum: string;
  department_code: string;
  department_name?: string;
  district_code?: string;
  district_name?: string;
  status: "FULFILLED" | "IN_PROGRESS" | "NOT_STARTED" | "STALLED";
  action_taken_summary?: string;
}

export interface Grievance {
  id: number;
  ticket_number: string;
  source_portal: string;
  department_code: string;
  department_name?: string;
  district_code: string;
  district_name?: string;
  subject: string;
  details?: string;
  registered_date: string;
  due_date?: string;
  status: "RESOLVED" | "PENDING" | "ESCALATED" | "REJECTED";
  is_escalated: boolean;
}

export interface Directive {
  id: number;
  directive_no: string;
  title: string;
  issued_date: string;
  compliance_deadline?: string;
  assigned_department_code: string;
  assigned_department_name?: string;
  priority: "CRITICAL" | "HIGH" | "MEDIUM";
  compliance_status: "COMPLIED" | "UNDER_COMPLIANCE" | "OVERDUE";
  action_taken_report?: string;
}

export interface Report {
  id: string;
  title: string;
  category: string;
  frequency: "DAILY" | "WEEKLY" | "MONTHLY" | "SPECIAL";
  last_generated_at: string;
  file_size_mb: number;
  download_url?: string;
}
