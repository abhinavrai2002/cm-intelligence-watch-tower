import { API_CONFIG } from "@/config/api.config";
import {
  MediaOverviewKpis,
  MediaArticleItem,
  MediaArticleCreateRequest,
  MediaSourceItem,
  MediaSourceCreateRequest,
  PublicIssueItem,
  PublicIssueCreateRequest,
  PublicIssueStatusRequest,
  IssueClusterItem,
  GovernmentResponseItem,
  GovernmentResponseCreateRequest,
  ClaimVerificationItem,
  ClaimVerificationCreateRequest,
  MediaAlertItem,
  DistrictMediaItem,
  DepartmentMediaItem,
  NarrativeThemeItem,
  IssueCategoryItem,
  MediaDetailResponse,
  PublicIssueDetailResponse,
  MediaArticleListResponse,
  PublicIssueListResponse,
  TrendingTopicsResponse,
} from "@/types/mediaIntelligence";
import {
  FALLBACK_MEDIA_OVERVIEW_KPIS,
  FALLBACK_MEDIA_SOURCES,
  FALLBACK_MEDIA_ARTICLES,
  FALLBACK_PUBLIC_ISSUES,
  FALLBACK_ISSUE_CLUSTERS,
  FALLBACK_GOVERNMENT_RESPONSES,
  FALLBACK_CLAIM_VERIFICATIONS,
  FALLBACK_MEDIA_ALERTS,
  FALLBACK_DISTRICT_MEDIA,
  FALLBACK_DEPARTMENT_MEDIA,
  FALLBACK_NARRATIVES,
  FALLBACK_CATEGORIES,
  FALLBACK_TRENDING_TOPICS,
} from "@/config/fallbackMediaIntelligenceData";

class MediaIntelligenceService {
  private baseUrl = API_CONFIG.baseUrl;

  async getTrendingTopics(forceRefresh: boolean = false): Promise<TrendingTopicsResponse> {
    try {
      const url = `${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceTrending}${
        forceRefresh ? "?refresh=true" : ""
      }`;
      const res = await fetch(url, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch trending topics");
      const json = await res.json();
      return json.data;
    } catch {
      // Dynamic fallback based on current 4-hour cycle
      const now = new Date();
      const slotHours = 4;
      const slotIdx = Math.floor(now.getHours() / slotHours);
      const slotStart = new Date(now);
      slotStart.setHours(slotIdx * slotHours, 0, 0, 0);
      const slotEnd = new Date(slotStart);
      slotEnd.setHours(slotEnd.getHours() + slotHours);

      return {
        ...FALLBACK_TRENDING_TOPICS,
        last_updated:
          slotStart.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) +
          " IST",
        next_update_due:
          slotEnd.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) +
          " IST",
        current_cycle_slot: `${slotStart.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        })}, ${slotStart.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        })} - ${slotEnd.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        })} IST`,
      };
    }
  }

  async getOverview(): Promise<MediaOverviewKpis> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceOverview}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch media overview");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_MEDIA_OVERVIEW_KPIS;
    }
  }

  async getAnalytics(): Promise<any> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceAnalytics}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch media analytics");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        kpis: FALLBACK_MEDIA_OVERVIEW_KPIS,
        coverage_trend: [
          { date: "18 Nov", articles: 42, issues: 3 },
          { date: "19 Nov", articles: 48, issues: 4 },
          { date: "20 Nov", articles: 55, issues: 5 },
          { date: "21 Nov", articles: 50, issues: 3 },
          { date: "22 Nov", articles: 62, issues: 6 },
          { date: "23 Nov", articles: 78, issues: 7 },
          { date: "24 Nov", articles: 94, issues: 8 },
        ],
        severity_distribution: [
          { name: "CRITICAL", value: 1, color: "#ef4444" },
          { name: "HIGH", value: 4, color: "#f97316" },
          { name: "MODERATE", value: 3, color: "#eab308" },
          { name: "LOW", value: 2, color: "#22c55e" },
        ],
        source_type_distribution: [
          { type: "Newspaper", count: 1607 },
          { type: "Digital News", count: 735 },
          { type: "Government Media", count: 726 },
          { type: "News Agency", count: 185 },
          { type: "TV News", count: 142 },
        ],
        sentiment_summary: {
          methodology: "Transparent Rule-Based Keyword & Editorial Tagging",
          total_evaluated_articles: 10,
          sentiment_distribution: { Positive: 2, Neutral: 2, Negative: 6 },
          sentiment_percentages: { Positive: 20.0, Neutral: 20.0, Negative: 60.0 },
        },
        top_districts: FALLBACK_DISTRICT_MEDIA.slice(0, 5),
        top_departments: FALLBACK_DEPARTMENT_MEDIA.slice(0, 5),
      };
    }
  }

  async getAlerts(status?: string): Promise<MediaAlertItem[]> {
    try {
      const url = new URL(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceAlerts}`);
      if (status) url.searchParams.set("status", status);
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch alerts");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_MEDIA_ALERTS;
    }
  }

  async updateAlertStatus(alertId: string, status: string, notes?: string): Promise<MediaAlertItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceAlerts}/${alertId}/status`, {
        method: "PUT",
        headers: API_CONFIG.headers,
        body: JSON.stringify({ status, review_notes: notes }),
      });
      if (!res.ok) throw new Error("Failed to update alert");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getArticles(params?: {
    district?: string;
    department?: string;
    category?: string;
    source?: string;
    language?: string;
    sentiment?: string;
    severity?: string;
    verification_status?: string;
    related_issue_id?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<MediaArticleListResponse> {
    try {
      const url = new URL(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceArticles}`);
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== "") {
            url.searchParams.set(k, String(v));
          }
        });
      }
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch articles");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_MEDIA_ARTICLES];
      if (params?.district) {
        filtered = filtered.filter((a) => a.district_code === params.district);
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (a) =>
            a.headline.toLowerCase().includes(q) ||
            a.summary.toLowerCase().includes(q) ||
            a.district_name.toLowerCase().includes(q)
        );
      }
      return {
        items: filtered,
        total: filtered.length,
        page: params?.page || 1,
        page_size: params?.page_size || 10,
        total_pages: 1,
      };
    }
  }

  async createArticle(data: MediaArticleCreateRequest): Promise<MediaArticleItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceArticles}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create article");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getArticle(articleId: string): Promise<MediaDetailResponse | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceArticles}/${articleId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch article detail");
      const json = await res.json();
      return json.data;
    } catch {
      const art = FALLBACK_MEDIA_ARTICLES.find((a) => a.article_id === articleId) || FALLBACK_MEDIA_ARTICLES[0];
      return {
        article: art,
        related_issue: FALLBACK_PUBLIC_ISSUES[0],
        timeline: [],
        verifications: FALLBACK_CLAIM_VERIFICATIONS,
        responses: FALLBACK_GOVERNMENT_RESPONSES,
      };
    }
  }

  async getSources(): Promise<MediaSourceItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceSources}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch sources");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_MEDIA_SOURCES;
    }
  }

  async createSource(data: MediaSourceCreateRequest): Promise<MediaSourceItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceSources}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create source");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async collectSource(sourceId: string): Promise<{ success: boolean; message: string }> {
    try {
      const res = await fetch(
        `${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceSources}/${sourceId}/collect`,
        {
          method: "POST",
          headers: API_CONFIG.headers,
        }
      );
      if (!res.ok) throw new Error("Failed to collect source");
      const json = await res.json();
      return json.data;
    } catch {
      return { success: true, message: "Probe completed (simulated fallback response)." };
    }
  }

  async getIssues(params?: {
    category?: string;
    district?: string;
    department?: string;
    status?: string;
    severity?: string;
    is_emerging?: boolean;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<PublicIssueListResponse> {
    try {
      const url = new URL(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceIssues}`);
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== "") {
            url.searchParams.set(k, String(v));
          }
        });
      }
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch issues");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_PUBLIC_ISSUES];
      if (params?.district) {
        filtered = filtered.filter((i) => i.district_code === params.district);
      }
      if (params?.status) {
        filtered = filtered.filter((i) => i.status === params.status);
      }
      if (params?.is_emerging !== undefined) {
        filtered = filtered.filter((i) => i.is_emerging === params.is_emerging);
      }
      return {
        items: filtered,
        total: filtered.length,
        page: params?.page || 1,
        page_size: params?.page_size || 10,
        total_pages: 1,
      };
    }
  }

  async createIssue(data: PublicIssueCreateRequest): Promise<PublicIssueItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceIssues}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create issue");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getIssue(issueId: string): Promise<PublicIssueDetailResponse | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceIssues}/${issueId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch issue detail");
      const json = await res.json();
      return json.data;
    } catch {
      const iss = FALLBACK_PUBLIC_ISSUES.find((i) => i.issue_id === issueId) || FALLBACK_PUBLIC_ISSUES[0];
      return {
        issue: iss,
        related_articles: FALLBACK_MEDIA_ARTICLES.filter((a) => a.related_public_issue_id === issueId),
        timeline: [],
        responses: FALLBACK_GOVERNMENT_RESPONSES.filter((r) => r.related_issue_id === issueId),
        verifications: FALLBACK_CLAIM_VERIFICATIONS.filter((v) => v.issue_id === issueId),
      };
    }
  }

  async updateIssueStatus(issueId: string, data: PublicIssueStatusRequest): Promise<PublicIssueItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceIssues}/${issueId}/status`, {
        method: "PUT",
        headers: API_CONFIG.headers,
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update issue status");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getClusters(): Promise<IssueClusterItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceClusters}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch clusters");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_ISSUE_CLUSTERS;
    }
  }

  async getEmergingIssues(): Promise<PublicIssueItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceEmergingIssues}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch emerging issues");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_PUBLIC_ISSUES.filter((i) => i.is_emerging);
    }
  }

  async getEmergingRules(): Promise<any[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceEmergingRules}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch emerging rules");
      const json = await res.json();
      return json.data;
    } catch {
      return [
        {
          rule_id: "RULE-VOL-01",
          name: "Rapid Article Volume Surge",
          condition: "Article volume in 48-hour observation window > 200% above 14-day rolling baseline",
          weight: 35,
          status: "ACTIVE",
        },
        {
          rule_id: "RULE-SRC-02",
          name: "Multi-Source Independent Reporting",
          condition: "Unique media sources >= 3 distinct reporting channels covering common geo-keywords",
          weight: 25,
          status: "ACTIVE",
        },
      ];
    }
  }

  async getDistrictAnalytics(): Promise<DistrictMediaItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceDistricts}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch district media analytics");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_DISTRICT_MEDIA;
    }
  }

  async getDepartmentAnalytics(): Promise<DepartmentMediaItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceDepartments}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch department media analytics");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_DEPARTMENT_MEDIA;
    }
  }

  async getNarratives(): Promise<NarrativeThemeItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceNarratives}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch narratives");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_NARRATIVES;
    }
  }

  async getSentiment(): Promise<any> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceSentiment}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch sentiment");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        methodology: "Transparent Rule-Based Keyword & Editorial Tagging",
        total_evaluated_articles: 10,
        sentiment_distribution: { Positive: 2, Neutral: 2, Negative: 6 },
        sentiment_percentages: { Positive: 20.0, Neutral: 20.0, Negative: 60.0 },
      };
    }
  }

  async getResponses(issueId?: string): Promise<GovernmentResponseItem[]> {
    try {
      const url = new URL(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceResponses}`);
      if (issueId) url.searchParams.set("issue_id", issueId);
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch responses");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_GOVERNMENT_RESPONSES;
    }
  }

  async createResponse(data: GovernmentResponseCreateRequest): Promise<GovernmentResponseItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceResponses}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to log response");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getVerifications(issueId?: string): Promise<ClaimVerificationItem[]> {
    try {
      const url = new URL(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceVerification}`);
      if (issueId) url.searchParams.set("issue_id", issueId);
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch verifications");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_CLAIM_VERIFICATIONS;
    }
  }

  async createVerification(data: ClaimVerificationCreateRequest): Promise<ClaimVerificationItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceVerification}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create verification");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getCategories(): Promise<IssueCategoryItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceCategories}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch categories");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_CATEGORIES;
    }
  }

  async getReports(dateFrom?: string, dateTo?: string): Promise<any> {
    try {
      const url = new URL(`${this.baseUrl}${API_CONFIG.endpoints.mediaIntelligenceReports}`);
      if (dateFrom) url.searchParams.set("date_from", dateFrom);
      if (dateTo) url.searchParams.set("date_to", dateTo);
      const res = await fetch(url.toString(), { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch media report");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        report_title: "Bihar Governance Intelligence Platform — Media & Public Issue Executive Brief",
        reporting_period: "Last 30 Days to Today",
        kpi_overview: FALLBACK_MEDIA_OVERVIEW_KPIS,
        top_emerging_issues: FALLBACK_PUBLIC_ISSUES.filter((i) => i.is_emerging),
        critical_issues: FALLBACK_PUBLIC_ISSUES.filter((i) => i.severity === "CRITICAL"),
        top_districts_by_workload: FALLBACK_DISTRICT_MEDIA.slice(0, 5),
        top_departments_by_workload: FALLBACK_DEPARTMENT_MEDIA.slice(0, 5),
        data_classification: "PROVISIONAL / DEMO DATA (IPRD & Media Surveillance Cell)",
      };
    }
  }
}

export const mediaIntelligenceService = new MediaIntelligenceService();
