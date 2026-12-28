/**
 * Phase 13 & 18: AI Intelligence Service
 * Frontend client for conversational governance reasoning, page context engine,
 * action proposal confirmation, source transparency, and user feedback.
 */

import { apiFetch } from "./apiClient";
import { ApiResponse } from "@/types";

export interface AISourceReference {
  module: string;
  record_id: string;
  title: string;
  url?: string;
  verification_status?: string;
  reporting_period?: string;
  snippet?: string;
}

export interface AIActionProposal {
  proposal_id: string;
  action_type: "NAVIGATE" | "OPEN_RECORD" | "CREATE_DIRECTIVE" | "DRAFT_REPORT" | "APPLY_FILTER" | "ESCALATE";
  target_module: string;
  parameters: Record<string, any>;
  explanation: string;
  status: "PENDING" | "EXECUTED" | "CANCELLED" | "REJECTED";
  requires_confirmation: boolean;
}

export interface AIReportDraft {
  report_type: string;
  title: string;
  executive_summary: string;
  key_indicators: Array<{ label: string; value: string }>;
  major_developments: string[];
  risks: string[];
  recommendations: string[];
  reporting_period?: string;
  sources: string[];
}

export interface AIMessage {
  message_id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  tokens_used?: number;
  model_used?: string;
  provider_used?: string;
  sources?: AISourceReference[];
  tools_executed?: string[];
  is_error?: boolean;
  created_at: string;
  action_proposal?: AIActionProposal;
  report_draft?: AIReportDraft;
}

export interface AIConversation {
  conversation_id: string;
  user_id: string;
  title: string;
  language_preference: string;
  is_pinned: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  messages_count?: number;
  latest_message?: string;
}

export interface AIConversationDetail extends AIConversation {
  messages: AIMessage[];
}

export interface AIPageContext {
  route: string;
  title?: string;
  selected_district?: string;
  selected_department?: string;
  selected_record_id?: string;
  current_filters?: Record<string, any>;
  reporting_period?: string;
  fiscal_year?: string;
  user_role?: string;
}

export interface AIChatRequest {
  conversation_id?: string;
  message: string;
  language_preference?: "HINDI" | "ENGLISH" | "HINDI_ENGLISH";
  context_filters?: Record<string, any>;
  page_context?: AIPageContext;
  stream?: boolean;
}

export interface AIChatResponse {
  conversation_id: string;
  message_id: string;
  role: string;
  content: string;
  sources: AISourceReference[];
  tools_executed: string[];
  tokens_used: number;
  provider: string;
  model: string;
  latency_ms: number;
  suggested_followups: string[];
  context_badge?: string;
  action_proposal?: AIActionProposal;
  report_draft?: AIReportDraft;
}

export interface AIPageContextSummary {
  route: string;
  context_title: string;
  context_badge: string;
  executive_summary: string;
  suggested_prompts: string[];
  relevant_kpis: Record<string, any>;
}

export interface AIActionConfirmResponse {
  proposal_id: string;
  status: "EXECUTED" | "CANCELLED" | "REJECTED";
  executed_action: string;
  message: string;
  result_data?: Record<string, any>;
}

export interface AIFeedbackItem {
  feedback_id: string;
  message_id: string;
  conversation_id: string;
  rating: "THUMBS_UP" | "THUMBS_DOWN" | string;
  feedback_text?: string;
  is_accurate?: boolean;
  created_at: string;
}

export class AIIntelligenceService {
  /**
   * Execute chat reasoning with active page context
   */
  static async chat(req: AIChatRequest): Promise<ApiResponse<AIChatResponse>> {
    return apiFetch<AIChatResponse>("/ai/chat", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  /**
   * List executive conversations
   */
  static async listConversations(userId = "admin-cm-office"): Promise<ApiResponse<AIConversation[]>> {
    return apiFetch<AIConversation[]>(`/ai/conversations?user_id=${encodeURIComponent(userId)}`);
  }

  /**
   * Create new conversation
   */
  static async createConversation(
    title = "New Executive Query",
    languagePreference = "HINDI_ENGLISH"
  ): Promise<ApiResponse<AIConversation>> {
    return apiFetch<AIConversation>("/ai/conversations", {
      method: "POST",
      body: JSON.stringify({ title, language_preference: languagePreference }),
    });
  }

  /**
   * Get full conversation detail
   */
  static async getConversation(conversationId: string): Promise<ApiResponse<AIConversationDetail>> {
    return apiFetch<AIConversationDetail>(`/ai/conversations/${conversationId}`);
  }

  /**
   * Update conversation (rename, pin, archive)
   */
  static async updateConversation(
    conversationId: string,
    updates: { title?: string; is_pinned?: boolean; is_archived?: boolean }
  ): Promise<ApiResponse<AIConversation>> {
    return apiFetch<AIConversation>(`/ai/conversations/${conversationId}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
  }

  /**
   * Delete conversation
   */
  static async deleteConversation(conversationId: string): Promise<ApiResponse<{ success: boolean }>> {
    return apiFetch<{ success: boolean }>(`/ai/conversations/${conversationId}`, {
      method: "DELETE",
    });
  }

  /**
   * Get active page context summary and curated prompts
   */
  static async getPageContextSummary(params: {
    route: string;
    selected_district?: string;
    selected_department?: string;
  }): Promise<ApiResponse<AIPageContextSummary>> {
    return apiFetch<AIPageContextSummary>("/ai/chat/context-summary", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  /**
   * Confirm or cancel an action proposal (Directive, Report, Navigation)
   */
  static async confirmAction(params: {
    proposal_id: string;
    confirmed: boolean;
    user_id?: string;
    modified_parameters?: Record<string, any>;
  }): Promise<ApiResponse<AIActionConfirmResponse>> {
    return apiFetch<AIActionConfirmResponse>("/ai/actions/confirm", {
      method: "POST",
      body: JSON.stringify({
        proposal_id: params.proposal_id,
        confirmed: params.confirmed,
        user_id: params.user_id || "admin-cm-office",
        modified_parameters: params.modified_parameters,
      }),
    });
  }

  /**
   * Submit response rating and feedback
   */
  static async submitFeedback(params: {
    message_id: string;
    conversation_id: string;
    rating: "THUMBS_UP" | "THUMBS_DOWN";
    feedback_text?: string;
    is_accurate?: boolean;
  }): Promise<ApiResponse<AIFeedbackItem>> {
    return apiFetch<AIFeedbackItem>("/ai/feedback", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }
}
