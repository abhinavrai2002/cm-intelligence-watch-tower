import { API_CONFIG } from "@/config/api.config";
import {
  FinancialOverviewKpis,
  FinancialRecordItem,
  FinancialRecordCreateRequest,
  FinancialRecordUpdateRequest,
  FinancialRecordListResponse,
  BudgetAllocationItem,
  FundReleaseItem,
  FundReleaseCreateRequest,
  SchemeFinancialItem,
  PhysicalVsFinancialItem,
  FinancialRiskItem,
  FinancialRiskUpdateRequest,
  FinancialAlertItem,
  FinancialDataSourceItem,
  DistrictFinancialItem,
  DepartmentFinancialSummaryItem,
  FinancialAnalyticsResponse,
  FinancialReportItem,
} from "@/types/financialIntelligence";
import {
  FALLBACK_FINANCIAL_KPIS,
  FALLBACK_FINANCIAL_RECORDS,
  FALLBACK_BUDGET_ALLOCATIONS,
  FALLBACK_FUND_RELEASES,
  FALLBACK_SCHEME_FINANCIALS,
  FALLBACK_FINANCIAL_RISKS,
  FALLBACK_FINANCIAL_ALERTS,
  FALLBACK_FINANCIAL_SOURCES,
  FALLBACK_DISTRICT_FINANCIALS,
  FALLBACK_FINANCIAL_ANALYTICS,
  FALLBACK_FINANCIAL_REPORTS,
} from "@/config/fallbackFinancialIntelligenceData";

class FinancialIntelligenceService {
  private baseUrl = API_CONFIG.baseUrl;

  async getOverview(): Promise<FinancialOverviewKpis> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialOverview}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch financial overview");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_FINANCIAL_KPIS;
    }
  }

  async getAnalytics(): Promise<FinancialAnalyticsResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialAnalytics}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch financial analytics");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_FINANCIAL_ANALYTICS;
    }
  }

  async getRecords(params?: {
    financial_year?: string;
    department?: string;
    scheme?: string;
    district?: string;
    verification_status?: string;
    reporting_period?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<FinancialRecordListResponse> {
    try {
      const query = new URLSearchParams();
      if (params?.financial_year) query.append("financial_year", params.financial_year);
      if (params?.department) query.append("department", params.department);
      if (params?.scheme) query.append("scheme", params.scheme);
      if (params?.district) query.append("district", params.district);
      if (params?.verification_status) query.append("verification_status", params.verification_status);
      if (params?.reporting_period) query.append("reporting_period", params.reporting_period);
      if (params?.search) query.append("search", params.search);
      if (params?.page) query.append("page", params.page.toString());
      if (params?.page_size) query.append("page_size", params.page_size.toString());

      const url = `${this.baseUrl}${API_CONFIG.endpoints.financialRecords}?${query.toString()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch financial records");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_FINANCIAL_RECORDS];
      if (params?.financial_year) {
        filtered = filtered.filter((r) => r.financial_year === params.financial_year);
      }
      if (params?.department) {
        const dLower = params.department.toLowerCase();
        filtered = filtered.filter((r) => r.department_name.toLowerCase().includes(dLower) || r.department_code.toLowerCase() === dLower);
      }
      if (params?.scheme) {
        const sLower = params.scheme.toLowerCase();
        filtered = filtered.filter((r) => r.scheme_name && r.scheme_name.toLowerCase().includes(sLower));
      }
      if (params?.district) {
        const distLower = params.district.toLowerCase();
        filtered = filtered.filter((r) => r.district_name && r.district_name.toLowerCase().includes(distLower));
      }
      if (params?.verification_status) {
        filtered = filtered.filter((r) => r.verification_status.toLowerCase() === params.verification_status?.toLowerCase());
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter((r) => r.record_id.toLowerCase().includes(q) || r.department_name.toLowerCase().includes(q) || (r.scheme_name || "").toLowerCase().includes(q) || r.budget_head.toLowerCase().includes(q));
      }
      const page = params?.page || 1;
      const pageSize = params?.page_size || 20;
      const start = (page - 1) * pageSize;
      const items = filtered.slice(start, start + pageSize);
      return {
        items,
        total: filtered.length,
        page,
        page_size: pageSize,
        total_pages: Math.ceil(filtered.length / pageSize) || 1,
      };
    }
  }

  async getRecordDetail(recordId: string): Promise<FinancialRecordItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialRecords}/${recordId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch financial record detail");
      const json = await res.json();
      return json.data;
    } catch {
      const found = FALLBACK_FINANCIAL_RECORDS.find((r) => r.record_id.toLowerCase() === recordId.toLowerCase());
      return found || null;
    }
  }

  async createRecord(payload: FinancialRecordCreateRequest): Promise<FinancialRecordItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialRecords}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create financial record");
      const json = await res.json();
      return json.data;
    } catch {
      const mock: FinancialRecordItem = {
        id: Date.now(),
        record_id: `FIN-${payload.financial_year.slice(0, 4)}-${Math.floor(100 + Math.random() * 900)}`,
        financial_year: payload.financial_year,
        department_code: payload.department_code,
        department_name: payload.department_name,
        scheme_id: payload.scheme_id,
        scheme_name: payload.scheme_name,
        budget_head: payload.budget_head,
        budget_allocation_cr: payload.budget_allocation_cr,
        funds_released_cr: payload.funds_released_cr,
        expenditure_cr: payload.expenditure_cr,
        remaining_balance_cr: Math.max(0, payload.budget_allocation_cr - payload.expenditure_cr),
        release_date: payload.release_date || new Date().toISOString().split("T")[0],
        reporting_period: payload.reporting_period || "Q3 (Oct-Dec)",
        district_code: payload.district_code,
        district_name: payload.district_name,
        source_of_data: payload.source_of_data || "CFMS",
        verification_status: payload.verification_status || "Verified",
        remarks: payload.remarks,
        is_demo: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      return mock;
    }
  }

  async updateRecord(recordId: string, payload: FinancialRecordUpdateRequest): Promise<FinancialRecordItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialRecords}/${recordId}`, {
        method: "PATCH",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update financial record");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getBudget(params?: { financial_year?: string; department?: string }): Promise<BudgetAllocationItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.financial_year) query.append("financial_year", params.financial_year);
      if (params?.department) query.append("department", params.department);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialBudget}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch budget allocations");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_BUDGET_ALLOCATIONS;
    }
  }

  async getExpenditure(): Promise<any> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialExpenditure}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch expenditure intelligence");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        monthly_trend: FALLBACK_FINANCIAL_ANALYTICS.monthly_trend,
        quarterly_trend: FALLBACK_FINANCIAL_ANALYTICS.quarterly_trend,
        department_spending: FALLBACK_FINANCIAL_ANALYTICS.department_spending,
        utilization_distribution: FALLBACK_FINANCIAL_ANALYTICS.utilization_distribution,
      };
    }
  }

  async getFundReleases(params?: { financial_year?: string; department?: string; status?: string }): Promise<FundReleaseItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.financial_year) query.append("financial_year", params.financial_year);
      if (params?.department) query.append("department", params.department);
      if (params?.status) query.append("status", params.status);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialFundReleases}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch fund releases");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_FUND_RELEASES;
    }
  }

  async createFundRelease(payload: FundReleaseCreateRequest): Promise<FundReleaseItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialFundReleases}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create fund release");
      const json = await res.json();
      return json.data;
    } catch {
      const mock: FundReleaseItem = {
        id: Date.now(),
        release_id: `REL-2025-${Math.floor(100 + Math.random() * 900)}`,
        financial_year: payload.financial_year,
        department_code: payload.department_code,
        department_name: payload.department_name,
        scheme_id: payload.scheme_id,
        scheme_name: payload.scheme_name,
        sanction_order_number: payload.sanction_order_number,
        allocated_amount_cr: payload.allocated_amount_cr,
        released_amount_cr: payload.released_amount_cr,
        pending_release_cr: Math.max(0, payload.allocated_amount_cr - payload.released_amount_cr),
        release_date: payload.release_date,
        release_stage: payload.release_stage || "Tranche 1",
        status: payload.status || "Released",
        days_delayed: payload.days_delayed || 0,
        delay_reason: payload.delay_reason,
        is_demo: true,
      };
      return mock;
    }
  }

  async getSchemes(params?: { department?: string; category?: string; risk_status?: string }): Promise<SchemeFinancialItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.department) query.append("department", params.department);
      if (params?.category) query.append("category", params.category);
      if (params?.risk_status) query.append("risk_status", params.risk_status);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialSchemes}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch schemes");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_SCHEME_FINANCIALS;
    }
  }

  async getSchemeDetail(schemeId: string): Promise<SchemeFinancialItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialSchemes}/${schemeId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch scheme detail");
      const json = await res.json();
      return json.data;
    } catch {
      const found = FALLBACK_SCHEME_FINANCIALS.find((s) => s.scheme_id.toLowerCase() === schemeId.toLowerCase());
      return found || null;
    }
  }

  async getPhysicalVsFinancial(params?: { department?: string; mismatch_signal?: string }): Promise<PhysicalVsFinancialItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.department) query.append("department", params.department);
      if (params?.mismatch_signal) query.append("mismatch_signal", params.mismatch_signal);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialPhysicalVsFinancial}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch comparison");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_SCHEME_FINANCIALS.map((s) => ({
        scheme_id: s.scheme_id,
        scheme_name: s.scheme_name,
        department_name: s.department_name,
        financial_expenditure_pct: s.financial_progress_pct,
        physical_progress_pct: s.physical_progress_pct || s.financial_progress_pct,
        variance_pct: Math.round((s.financial_progress_pct - (s.physical_progress_pct || s.financial_progress_pct)) * 10) / 10,
        mismatch_signal: s.mismatch_signal || "ALIGNED",
        completion_status: s.financial_progress_pct >= 90 ? "Near Completion" : "In Progress",
        reporting_period: s.reporting_period,
        district_name: "Statewide",
      }));
    }
  }

  async getDistricts(division?: string): Promise<DistrictFinancialItem[]> {
    try {
      const query = division ? `?division=${encodeURIComponent(division)}` : "";
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialDistricts}${query}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch districts");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_DISTRICT_FINANCIALS;
    }
  }

  async getDepartments(): Promise<DepartmentFinancialSummaryItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialDepartments}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch departments");
      const json = await res.json();
      return json.data;
    } catch {
      return [
        { department_code: "EDU", department_name: "Education Department", total_budget_cr: 53600.0, funds_released_cr: 39500.0, expenditure_cr: 34840.0, utilization_pct: 65.0, remaining_balance_cr: 18760.0, active_schemes_count: 14, active_risks_count: 0, performance_grade: "A" },
        { department_code: "HLT", department_name: "Health Department", total_budget_cr: 18900.0, funds_released_cr: 14200.0, expenditure_cr: 12285.0, utilization_pct: 65.0, remaining_balance_cr: 6615.0, active_schemes_count: 8, active_risks_count: 0, performance_grade: "A" },
        { department_code: "RWD", department_name: "Rural Works Department", total_budget_cr: 14800.0, funds_released_cr: 11100.0, expenditure_cr: 9620.0, utilization_pct: 65.0, remaining_balance_cr: 5180.0, active_schemes_count: 6, active_risks_count: 0, performance_grade: "A" },
        { department_code: "ENG", department_name: "Energy Department", total_budget_cr: 12500.0, funds_released_cr: 9800.0, expenditure_cr: 8125.0, utilization_pct: 65.0, remaining_balance_cr: 4375.0, active_schemes_count: 5, active_risks_count: 0, performance_grade: "A" },
        { department_code: "RCD", department_name: "Road Construction Department", total_budget_cr: 11200.0, funds_released_cr: 8900.0, expenditure_cr: 7280.0, utilization_pct: 65.0, remaining_balance_cr: 3920.0, active_schemes_count: 7, active_risks_count: 0, performance_grade: "A" },
        { department_code: "SWD", department_name: "Social Welfare Department", total_budget_cr: 10400.0, funds_released_cr: 8100.0, expenditure_cr: 6760.0, utilization_pct: 65.0, remaining_balance_cr: 3640.0, active_schemes_count: 9, active_risks_count: 0, performance_grade: "B" },
        { department_code: "WRD", department_name: "Water Resources Department", total_budget_cr: 8200.0, funds_released_cr: 6100.0, expenditure_cr: 5330.0, utilization_pct: 65.0, remaining_balance_cr: 2870.0, active_schemes_count: 6, active_risks_count: 1, performance_grade: "B" },
      ];
    }
  }

  async getRisks(params?: { status?: string; severity?: string; department?: string }): Promise<FinancialRiskItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.status) query.append("status", params.status);
      if (params?.severity) query.append("severity", params.severity);
      if (params?.department) query.append("department", params.department);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialRisks}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch risks");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_FINANCIAL_RISKS;
    }
  }

  async updateRisk(riskId: string, payload: FinancialRiskUpdateRequest): Promise<FinancialRiskItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialRisks}/${riskId}`, {
        method: "PATCH",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update risk");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getAlerts(params?: { status?: string; severity?: string }): Promise<FinancialAlertItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.status) query.append("status", params.status);
      if (params?.severity) query.append("severity", params.severity);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialAlerts}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch alerts");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_FINANCIAL_ALERTS;
    }
  }

  async updateAlertStatus(alertId: string, status: string, action?: string): Promise<FinancialAlertItem | null> {
    try {
      const query = new URLSearchParams();
      query.append("status", status);
      if (action) query.append("action", action);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialAlerts}/${alertId}/status?${query.toString()}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to update alert");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getReports(params?: { template_type?: string; financial_year?: string; department?: string; district?: string }): Promise<FinancialReportItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.template_type) query.append("template_type", params.template_type);
      if (params?.financial_year) query.append("financial_year", params.financial_year);
      if (params?.department) query.append("department", params.department);
      if (params?.district) query.append("district", params.district);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialReports}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch reports");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_FINANCIAL_REPORTS;
    }
  }

  async getDataSources(): Promise<FinancialDataSourceItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.financialDataSources}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch data sources");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_FINANCIAL_SOURCES;
    }
  }

  getExportCsvUrl(): string {
    return `${this.baseUrl}${API_CONFIG.endpoints.financialExportCsv}`;
  }
}

export const financialIntelligenceService = new FinancialIntelligenceService();
