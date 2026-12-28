import { API_CONFIG } from "@/config/api.config";
import {
  InnovationOverviewKpis,
  IndianStateItem,
  IndianStateDetailItem,
  InnovationSectorItem,
  InnovationItem,
  InnovationCreateRequest,
  InnovationUpdateRequest,
  InnovationListResponse,
  InnovationAssessmentItem,
  InnovationAssessmentCreateRequest,
  InnovationAdaptationPlanItem,
  InnovationAdaptationPlanCreateRequest,
  InnovationPilotItem,
  InnovationPilotCreateRequest,
  InnovationPilotUpdateRequest,
  InnovationSourceItem,
  InnovationSourceCreateRequest,
  InnovationEvidenceItem,
  InnovationEvidenceCreateRequest,
  StateComparisonResponse,
  AiInnovationAnalysisResponse,
  InnovationReportItem,
  InnovationDashboardResponse,
} from "@/types/otherStatesIntelligence";
import {
  FALLBACK_INNOVATION_KPIS,
  FALLBACK_INDIAN_STATES,
  FALLBACK_INNOVATION_SECTORS,
  FALLBACK_INNOVATIONS,
  FALLBACK_INNOVATION_ASSESSMENTS,
  FALLBACK_INNOVATION_PLANS,
  FALLBACK_INNOVATION_PILOTS,
  FALLBACK_INNOVATION_SOURCES,
  FALLBACK_INNOVATION_EVIDENCE,
  FALLBACK_INNOVATION_REPORTS,
} from "@/config/fallbackOtherStatesIntelligenceData";

class OtherStatesIntelligenceService {
  private baseUrl = API_CONFIG.baseUrl;

  async getDashboard(): Promise<InnovationDashboardResponse> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesDashboard}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch innovation dashboard");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        kpis: FALLBACK_INNOVATION_KPIS,
        recently_discovered: FALLBACK_INNOVATIONS.slice(0, 4),
        top_under_evaluation: FALLBACK_INNOVATIONS.filter((i) => i.bihar_relevance_score >= 88),
        state_activity: FALLBACK_INDIAN_STATES.map((s) => ({
          state_code: s.state_code,
          state_name: s.state_name,
          innovations_count: s.innovations_count,
          active_pilots: s.active_pilots_count,
          governance_score: s.governance_index_score,
        })),
        sector_distribution: FALLBACK_INNOVATION_SECTORS.map((sec) => ({
          sector_code: sec.sector_code,
          sector_name: sec.sector_name,
          count: sec.innovations_count,
          priority: sec.bihar_priority_level,
        })),
        bihar_relevant_innovations: FALLBACK_INNOVATIONS.filter((i) => i.bihar_relevance_score >= 90),
        active_pilots: FALLBACK_INNOVATION_PILOTS,
        executive_recommendations: [
          {
            recommendation_id: "REC-01",
            title: "Scale Mo Sarkar Telephonic Feedback to 5 Additional Districts",
            origin_model: "Odisha Mo Sarkar",
            priority: "HIGH",
            lead_department: "General Administration Department",
            action: "Expand Patna pilot dialer to Gaya, Muzaffarpur, Bhagalpur, Nalanda, and Purnia.",
          },
          {
            recommendation_id: "REC-02",
            title: "Integrate JEEViKA with Kudumbashree Commercial Canteen Framework",
            origin_model: "Kerala Kudumbashree",
            priority: "CRITICAL",
            lead_department: "Rural Development Department",
            action: "Issue government circular mandating Jeevika Didi Rasoi for hospital catering.",
          },
        ],
      };
    }
  }

  async getOverview(): Promise<InnovationOverviewKpis> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesOverview}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch innovation overview");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_INNOVATION_KPIS;
    }
  }

  async getStates(params?: { region?: string; search?: string }): Promise<IndianStateItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.region) query.append("region", params.region);
      if (params?.search) query.append("search", params.search);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesStates}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch states");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_INDIAN_STATES];
      if (params?.region && params.region !== "all") {
        filtered = filtered.filter((s) => s.region.toUpperCase() === params.region?.toUpperCase());
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter((s) => s.state_name.toLowerCase().includes(q) || s.state_code.toLowerCase().includes(q));
      }
      return filtered;
    }
  }

  async getStateDetail(stateCode: string): Promise<IndianStateDetailItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesStates}/${stateCode}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch state detail");
      const json = await res.json();
      return json.data;
    } catch {
      const st = FALLBACK_INDIAN_STATES.find((s) => s.state_code.toUpperCase() === stateCode.toUpperCase());
      if (!st) return null;
      const topInns = FALLBACK_INNOVATIONS.filter((i) => i.origin_state_code.toUpperCase() === stateCode.toUpperCase()).map((i) => ({
        innovation_id: i.innovation_id,
        title: i.title,
        sector_name: i.sector_name,
        bihar_relevance_score: i.bihar_relevance_score,
        evaluation_status: i.evaluation_status,
      }));
      return {
        ...st,
        top_innovations: topInns,
        sector_distribution: [
          { sector_name: "Public Administration", count: 2 },
          { sector_name: "Agriculture", count: 1 },
        ],
      };
    }
  }

  async getSectors(priority?: string): Promise<InnovationSectorItem[]> {
    try {
      const query = priority ? `?priority=${encodeURIComponent(priority)}` : "";
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesSectors}${query}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch sectors");
      const json = await res.json();
      return json.data;
    } catch {
      if (priority && priority !== "all") {
        return FALLBACK_INNOVATION_SECTORS.filter((s) => s.bihar_priority_level.toUpperCase() === priority.toUpperCase());
      }
      return FALLBACK_INNOVATION_SECTORS;
    }
  }

  async getInnovations(params?: {
    state_code?: string;
    sector_code?: string;
    evaluation_status?: string;
    bihar_relevance_level?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<InnovationListResponse> {
    try {
      const query = new URLSearchParams();
      if (params?.state_code) query.append("state_code", params.state_code);
      if (params?.sector_code) query.append("sector_code", params.sector_code);
      if (params?.evaluation_status) query.append("evaluation_status", params.evaluation_status);
      if (params?.bihar_relevance_level) query.append("bihar_relevance_level", params.bihar_relevance_level);
      if (params?.search) query.append("search", params.search);
      if (params?.page) query.append("page", params.page.toString());
      if (params?.page_size) query.append("page_size", params.page_size.toString());

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesInnovations}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch innovations");
      const json = await res.json();
      return json.data;
    } catch {
      let filtered = [...FALLBACK_INNOVATIONS];
      if (params?.state_code && params.state_code !== "all") {
        filtered = filtered.filter((i) => i.origin_state_code.toUpperCase() === params.state_code?.toUpperCase());
      }
      if (params?.sector_code && params.sector_code !== "all") {
        filtered = filtered.filter((i) => i.sector_code.toUpperCase() === params.sector_code?.toUpperCase());
      }
      if (params?.evaluation_status && params.evaluation_status !== "all") {
        filtered = filtered.filter((i) => i.evaluation_status.toLowerCase() === params.evaluation_status?.toLowerCase());
      }
      if (params?.bihar_relevance_level && params.bihar_relevance_level !== "all") {
        filtered = filtered.filter((i) => i.bihar_relevance_level.toUpperCase() === params.bihar_relevance_level?.toUpperCase());
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (i) =>
            i.title.toLowerCase().includes(q) ||
            i.innovation_id.toLowerCase().includes(q) ||
            i.origin_state_name.toLowerCase().includes(q) ||
            i.sector_name.toLowerCase().includes(q) ||
            (i.tags || "").toLowerCase().includes(q)
        );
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
        total_pages: Math.max(1, Math.ceil(filtered.length / pageSize)),
      };
    }
  }

  async getInnovationDetail(innovationId: string): Promise<any | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesInnovations}/${innovationId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch innovation detail");
      const json = await res.json();
      return json.data;
    } catch {
      const inn = FALLBACK_INNOVATIONS.find((i) => i.innovation_id.toLowerCase() === innovationId.toLowerCase());
      if (!inn) return null;
      return {
        innovation: inn,
        assessments: FALLBACK_INNOVATION_ASSESSMENTS.filter((a) => a.innovation_id.toLowerCase() === innovationId.toLowerCase()),
        adaptation_plans: FALLBACK_INNOVATION_PLANS.filter((p) => p.innovation_id.toLowerCase() === innovationId.toLowerCase()),
        pilots: FALLBACK_INNOVATION_PILOTS.filter((p) => p.innovation_id.toLowerCase() === innovationId.toLowerCase()),
        sources: FALLBACK_INNOVATION_SOURCES.filter((s) => s.related_innovation_id && s.related_innovation_id.toLowerCase() === innovationId.toLowerCase()),
        evidence: FALLBACK_INNOVATION_EVIDENCE.filter((e) => e.innovation_id.toLowerCase() === innovationId.toLowerCase()),
        status_history: [
          {
            id: 1,
            innovation_id: inn.innovation_id,
            previous_status: "Source Verified",
            new_status: inn.evaluation_status,
            changed_by: "Policy Advisory Cell",
            notes: "Evaluated for Bihar governance priorities.",
            changed_at: new Date().toISOString(),
          },
        ],
      };
    }
  }

  async createInnovation(payload: InnovationCreateRequest): Promise<InnovationItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesInnovations}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create innovation");
      const json = await res.json();
      return json.data;
    } catch {
      const mock: InnovationItem = {
        id: Date.now(),
        innovation_id: `INN-${payload.origin_state_code}-2025-${Math.floor(100 + Math.random() * 900)}`,
        title: payload.title,
        origin_state_code: payload.origin_state_code,
        origin_state_name: payload.origin_state_name,
        origin_department: payload.origin_department,
        sector_code: payload.sector_code,
        sector_name: payload.sector_name,
        subsector: payload.subsector,
        description: payload.description,
        problem_addressed: payload.problem_addressed,
        implementation_model: payload.implementation_model,
        target_beneficiaries: payload.target_beneficiaries,
        key_outcomes: payload.key_outcomes,
        evidence_of_results: payload.evidence_of_results,
        cost_information: payload.cost_information,
        implementation_period: payload.implementation_period || "2024-Present",
        source_references: payload.source_references,
        source_date: payload.source_date || new Date().toISOString().split("T")[0],
        verification_status: payload.verification_status || "Source Verified",
        bihar_relevance_score: payload.bihar_relevance_score || 75.0,
        bihar_relevance_level: payload.bihar_relevance_level || "HIGH",
        adaptability_status: payload.adaptability_status || "ADAPTABLE",
        evaluation_status: payload.evaluation_status || "Discovered",
        assigned_department_code: payload.assigned_department_code,
        assigned_department_name: payload.assigned_department_name,
        tags: payload.tags,
        lessons_learned: null,
        scalability_assessment: null,
        is_demo: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      return mock;
    }
  }

  async updateInnovation(innovationId: string, payload: InnovationUpdateRequest): Promise<InnovationItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesInnovations}/${innovationId}`, {
        method: "PATCH",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update innovation");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getAssessments(innovationId?: string): Promise<InnovationAssessmentItem[]> {
    try {
      const query = innovationId ? `?innovation_id=${encodeURIComponent(innovationId)}` : "";
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesAssessments}${query}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch assessments");
      const json = await res.json();
      return json.data;
    } catch {
      if (innovationId) {
        return FALLBACK_INNOVATION_ASSESSMENTS.filter((a) => a.innovation_id.toLowerCase() === innovationId.toLowerCase());
      }
      return FALLBACK_INNOVATION_ASSESSMENTS;
    }
  }

  async createAssessment(payload: InnovationAssessmentCreateRequest): Promise<InnovationAssessmentItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesAssessments}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create assessment");
      const json = await res.json();
      return json.data;
    } catch {
      const composite = Math.round(
        (payload.relevance_to_priorities * 2.0 +
          payload.problem_similarity * 1.5 +
          payload.demographic_fit * 1.5 +
          payload.administrative_feasibility * 1.5 +
          payload.financial_feasibility * 1.5 +
          payload.tech_readiness * 1.0 +
          payload.legal_feasibility * 1.0) *
          10
      ) / 10;
      const mock: InnovationAssessmentItem = {
        id: Date.now(),
        assessment_id: `ASM-2025-${Math.floor(100 + Math.random() * 900)}`,
        innovation_id: payload.innovation_id,
        evaluator_name: payload.evaluator_name,
        evaluator_role: payload.evaluator_role || "Senior Policy Analyst",
        relevance_to_priorities: payload.relevance_to_priorities,
        problem_similarity: payload.problem_similarity,
        demographic_fit: payload.demographic_fit,
        administrative_feasibility: payload.administrative_feasibility,
        financial_feasibility: payload.financial_feasibility,
        tech_readiness: payload.tech_readiness,
        legal_feasibility: payload.legal_feasibility,
        composite_relevance_score: composite,
        supporting_rationale: payload.supporting_rationale,
        local_adaptation_requirements: payload.local_adaptation_requirements,
        implementation_risks: payload.implementation_risks,
        recommendation: payload.recommendation || "PILOT_RECOMMENDED",
        assessment_date: new Date().toISOString().split("T")[0],
        is_demo: true,
        created_at: new Date().toISOString(),
      };
      return mock;
    }
  }

  async getAdaptationPlans(params?: { dept_code?: string; district_code?: string }): Promise<InnovationAdaptationPlanItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.dept_code) query.append("dept_code", params.dept_code);
      if (params?.district_code) query.append("district_code", params.district_code);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesAdaptationPlans}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch adaptation plans");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_INNOVATION_PLANS;
    }
  }

  async createAdaptationPlan(payload: InnovationAdaptationPlanCreateRequest): Promise<InnovationAdaptationPlanItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesAdaptationPlans}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create adaptation plan");
      const json = await res.json();
      return json.data;
    } catch {
      const mock: InnovationAdaptationPlanItem = {
        id: Date.now(),
        plan_id: `PLN-BIH-2025-${Math.floor(100 + Math.random() * 900)}`,
        innovation_id: payload.innovation_id,
        title: payload.title,
        bihar_department_code: payload.bihar_department_code,
        bihar_department_name: payload.bihar_department_name,
        pilot_district_code: payload.pilot_district_code,
        pilot_district_name: payload.pilot_district_name,
        implementing_agency: payload.implementing_agency,
        adaptation_objectives: payload.adaptation_objectives,
        required_policy_changes: payload.required_policy_changes,
        resource_requirements: payload.resource_requirements,
        estimated_budget_cr: payload.estimated_budget_cr,
        timeline_months: payload.timeline_months || 6,
        target_beneficiaries_count: payload.target_beneficiaries_count || 50000,
        success_indicators: payload.success_indicators,
        status: payload.status || "APPROVED",
        assigned_officer: payload.assigned_officer,
        created_at: new Date().toISOString(),
      };
      return mock;
    }
  }

  async getPilots(params?: { district_code?: string; department_code?: string; status?: string }): Promise<InnovationPilotItem[]> {
    try {
      const query = new URLSearchParams();
      if (params?.district_code) query.append("district_code", params.district_code);
      if (params?.department_code) query.append("department_code", params.department_code);
      if (params?.status) query.append("status", params.status);

      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesPilots}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch pilots");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_INNOVATION_PILOTS;
    }
  }

  async createPilot(payload: InnovationPilotCreateRequest): Promise<InnovationPilotItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesPilots}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create pilot");
      const json = await res.json();
      return json.data;
    } catch {
      const progress = Math.round(((payload.milestones_completed || 1) / (payload.milestones_total || 5)) * 100);
      const mock: InnovationPilotItem = {
        id: Date.now(),
        pilot_id: `PLT-${payload.district_code}-${Math.floor(100 + Math.random() * 900)}`,
        innovation_id: payload.innovation_id,
        plan_id: payload.plan_id,
        pilot_title: payload.pilot_title,
        district_code: payload.district_code,
        district_name: payload.district_name,
        department_code: payload.department_code,
        department_name: payload.department_name,
        start_date: payload.start_date,
        end_date: payload.end_date,
        milestones_total: payload.milestones_total || 5,
        milestones_completed: payload.milestones_completed || 1,
        progress_pct: progress,
        allocated_budget_cr: payload.allocated_budget_cr,
        expenditure_cr: payload.expenditure_cr || 0,
        beneficiaries_reached: payload.beneficiaries_reached || 0,
        pilot_status: payload.pilot_status || "ACTIVE",
        key_findings: payload.key_findings || "Baseline verification underway.",
        is_demo: true,
      };
      return mock;
    }
  }

  async updatePilot(pilotId: string, payload: InnovationPilotUpdateRequest): Promise<InnovationPilotItem | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesPilots}/${pilotId}`, {
        method: "PATCH",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update pilot");
      const json = await res.json();
      return json.data;
    } catch {
      return null;
    }
  }

  async getSources(stateCode?: string): Promise<InnovationSourceItem[]> {
    try {
      const query = stateCode ? `?state_code=${encodeURIComponent(stateCode)}` : "";
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesSources}${query}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch sources");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_INNOVATION_SOURCES;
    }
  }

  async createSource(payload: InnovationSourceCreateRequest): Promise<InnovationSourceItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesSources}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create source");
      const json = await res.json();
      return json.data;
    } catch {
      const mock: InnovationSourceItem = {
        id: Date.now(),
        source_id: `SRC-${payload.state_code}-${Math.floor(100 + Math.random() * 900)}`,
        source_title: payload.source_title,
        publisher: payload.publisher,
        state_code: payload.state_code,
        source_type: payload.source_type,
        source_url: payload.source_url,
        publication_date: payload.publication_date,
        retrieval_date: new Date().toISOString().split("T")[0],
        verification_status: payload.verification_status || "Verified",
        related_innovation_id: payload.related_innovation_id,
        source_notes: payload.source_notes,
        is_demo: true,
      };
      return mock;
    }
  }

  async getEvidence(innovationId?: string): Promise<InnovationEvidenceItem[]> {
    try {
      const query = innovationId ? `?innovation_id=${encodeURIComponent(innovationId)}` : "";
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesEvidence}${query}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch evidence");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_INNOVATION_EVIDENCE;
    }
  }

  async createEvidence(payload: InnovationEvidenceCreateRequest): Promise<InnovationEvidenceItem> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesEvidence}`, {
        method: "POST",
        headers: API_CONFIG.headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create evidence");
      const json = await res.json();
      return json.data;
    } catch {
      const mock: InnovationEvidenceItem = {
        id: Date.now(),
        evidence_id: `EVD-${Math.floor(100 + Math.random() * 900)}`,
        innovation_id: payload.innovation_id,
        evidence_type: payload.evidence_type,
        source_reference: payload.source_reference,
        outcome_evidence: payload.outcome_evidence,
        evaluation_methodology: payload.evaluation_methodology,
        verification_status: payload.verification_status || "Evidence Reviewed",
        reviewer_name: payload.reviewer_name,
        review_notes: payload.review_notes,
        verification_date: new Date().toISOString().split("T")[0],
      };
      return mock;
    }
  }

  async getComparisons(states?: string[]): Promise<StateComparisonResponse> {
    try {
      const query = new URLSearchParams();
      if (states && states.length > 0) {
        states.forEach((s) => query.append("states", s));
      }
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesComparisons}?${query.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch comparisons");
      const json = await res.json();
      return json.data;
    } catch {
      return {
        states: ["Kerala", "Maharashtra", "Odisha", "Andhra Pradesh"],
        metrics: FALLBACK_INDIAN_STATES.slice(0, 4).map((s) => ({
          state_code: s.state_code,
          state_name: s.state_name,
          governance_score: s.governance_index_score,
          innovations_count: s.innovations_count,
          active_pilots: s.active_pilots_count,
          population_cr: s.population_cr,
          region: s.region,
          lead_sectors: s.lead_sectors,
        })),
        sector_breakdown: [
          { sector_name: "Public Administration", KL: 2, MH: 2, OD: 3, AP: 1 },
          { sector_name: "Agriculture & Allied", KL: 1, MH: 2, OD: 2, AP: 3 },
          { sector_name: "Healthcare & Telemedicine", KL: 2, MH: 1, OD: 1, AP: 1 },
          { sector_name: "Digital Governance", KL: 1, MH: 3, OD: 1, AP: 2 },
        ],
        key_initiatives: FALLBACK_INNOVATIONS.slice(0, 4).map((i) => ({
          state_code: i.origin_state_code,
          state_name: i.origin_state_name,
          title: i.title,
          sector: i.sector_name,
          relevance_to_bihar: i.bihar_relevance_score,
          status: i.evaluation_status,
        })),
        notes: "Comparative assessment based on authenticated state administrative compendiums.",
      };
    }
  }

  async getAiAnalysis(innovationId: string): Promise<AiInnovationAnalysisResponse | null> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesAiAnalysis}/${innovationId}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch AI analysis");
      const json = await res.json();
      return json.data;
    } catch {
      const inn = FALLBACK_INNOVATIONS.find((i) => i.innovation_id.toLowerCase() === innovationId.toLowerCase());
      if (!inn) return null;
      return {
        innovation_id: inn.innovation_id,
        title: inn.title,
        origin_state: inn.origin_state_name,
        summary: `The ${inn.title} from ${inn.origin_state_name} presents an adaptable operational solution to ${inn.problem_addressed.slice(0, 100)}...`,
        problem_solution_fit: `Direct structural fit: Bihar experiences identical challenges in ${inn.sector_name}.`,
        bihar_relevance_analysis: `Evaluated with a composite score of ${inn.bihar_relevance_score}/100. Leverages Bihar's existing administrative infrastructure (JEEViKA, RTPS, PACS).`,
        adaptation_feasibility_score: inn.bihar_relevance_score,
        implementation_risks: [
          "Administrative bandwidth constraints in field block-level offices",
          "Resistance from existing informal intermediary networks",
          "Delay in technical API integration with state data center",
        ],
        potential_roadmap: [
          `Stage 1: Technical study delegation to ${inn.origin_state_name} (Month 1)`,
          "Stage 2: Inter-departmental feasibility consultation with Bihar Planning Department (Month 2)",
          "Stage 3: Drafting pilot framework for selected pilot district (Month 3)",
          "Stage 4: Six-month pilot rollout and independent milestone evaluation (Months 4-9)",
        ],
        recommended_pilot_district: "Patna",
        estimated_budget_cr: 4.5,
        disclaimer: "AI-GENERATED SYNTHESIS — Produced via policy rule synthesis. Requires statutory verification by Bihar Administrative Reforms Mission.",
        generated_at: new Date().toISOString(),
      };
    }
  }

  async getReports(): Promise<InnovationReportItem[]> {
    try {
      const res = await fetch(`${this.baseUrl}${API_CONFIG.endpoints.otherStatesReports}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch reports");
      const json = await res.json();
      return json.data;
    } catch {
      return FALLBACK_INNOVATION_REPORTS;
    }
  }

  async exportCsv(): Promise<Blob> {
    try {
      const res = await fetch(this.getExportCsvUrl());
      if (!res.ok) throw new Error("Failed to export CSV");
      return await res.blob();
    } catch {
      const csvContent = "Innovation ID,Title,Origin State,Sector,Relevance Score,Status\nINNOV-KL-001,Kudumbashree,Kerala,Rural Development,92.5,Implemented\nINNOV-OD-002,Mo Sarkar,Odisha,Public Administration,94.0,Implemented";
      return new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    }
  }

  async compareStates(states?: string[]): Promise<{ data: StateComparisonResponse }> {
    const data = await this.getComparisons(states);
    return { data };
  }

  async updateStatus(innovationId: string, newStatus: string, notes?: string): Promise<InnovationItem | null> {
    return await this.updateInnovation(innovationId, { adaptability_status: newStatus, lessons_learned: notes });
  }

  getExportCsvUrl(): string {
    return `${this.baseUrl}${API_CONFIG.endpoints.otherStatesExportCsv}`;
  }
}

export const otherStatesIntelligenceService = new OtherStatesIntelligenceService();
