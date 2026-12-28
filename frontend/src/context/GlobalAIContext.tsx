"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AIIntelligenceService,
  AIMessage,
  AIConversation,
  AIPageContextSummary,
  AIActionProposal,
  AIReportDraft,
} from "@/services/aiIntelligenceService";
import { VoiceService } from "@/services/voiceService";

interface GlobalAIContextType {
  isOpen: boolean;
  isMinimized: boolean;
  isFullScreen: boolean;
  toggleOpen: () => void;
  toggleMinimize: () => void;
  toggleFullScreen: () => void;
  close: () => void;
  openWithPrompt: (promptText: string) => void;

  messages: AIMessage[];
  sending: boolean;
  activeConversationId: string | null;
  conversations: AIConversation[];
  pageContextSummary: AIPageContextSummary | null;
  selectedDistrict: string | null;
  selectedDepartment: string | null;
  setSelectedDistrict: (district: string | null) => void;
  setSelectedDepartment: (dept: string | null) => void;

  // Voice Assistance
  isListening: boolean;
  isSpeaking: boolean;
  speakingMessageId: string | null;
  voiceEnabled: boolean;
  voiceLanguage: "hi-IN" | "en-IN";
  autoSendOnSilence: boolean;
  handsFreeMode: boolean;
  toggleVoiceEnabled: () => void;
  toggleAutoSendOnSilence: () => void;
  toggleHandsFreeMode: () => void;
  setVoiceLanguage: (lang: "hi-IN" | "en-IN") => void;
  startVoiceInput: (
    onTranscript: (text: string, isFinal: boolean) => void,
    onAutoSend?: (finalText: string) => void
  ) => boolean;
  stopVoiceInput: () => void;
  speakMessage: (messageId: string, text: string) => void;
  stopSpeaking: () => void;

  sendMessage: (text: string) => Promise<void>;
  newChat: () => Promise<void>;
  selectConversation: (conversationId: string) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  confirmAction: (proposalId: string, confirmed: boolean) => Promise<void>;
  submitFeedback: (
    messageId: string,
    rating: "THUMBS_UP" | "THUMBS_DOWN",
    text?: string
  ) => Promise<void>;
}

const DEFAULT_PAGE_CONTEXT: AIPageContextSummary = {
  route: "/",
  context_title: "Executive Control Room | Bihar Watchtower",
  context_badge: "🏛️ समग्र बिहार अभिशासन (38 जिले)",
  executive_summary:
    "Real-time governance telemetry across 38 districts, 44 secretariats, 512 announcements, and ₹2.76 Lakh Cr state outlay. 329 projects on track, 78 delayed, and 12 districts on flood alert.",
  suggested_prompts: [
    "इस डैशबोर्ड में क्या-क्या फीचर्स हैं? (Explain all features)",
    "डैशबोर्ड के प्रमुख बटन्स और उनके कार्य बताएं (Button functions)",
    "शीर्ष 5 विलंबित योजनाओं एवं विभागों की सूची दिखाएं",
    "बाढ़ प्रभावित 12 जिलों में राहत कार्यों की अद्यतन स्थिति",
    "राज्य बजट (₹2.76L Cr) और वित्तीय स्थिति का विवरण",
    "Draft Daily Executive Briefing dossier for Chief Minister",
  ],
  relevant_kpis: {
    total_districts: 38,
    active_projects: 428,
    delayed_projects: 78,
  },
};

const GlobalAIContext = createContext<GlobalAIContextType | undefined>(undefined);

export function GlobalAIProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [sending, setSending] = useState(false);

  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [pageContextSummary, setPageContextSummary] = useState<AIPageContextSummary | null>(DEFAULT_PAGE_CONTEXT);

  // Voice Assistance States - Default to Google Assistant Auto Mode
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true); // Default to True for automatic narration
  const [voiceLanguage, setVoiceLanguage] = useState<"hi-IN" | "en-IN">("hi-IN");
  const [autoSendOnSilence, setAutoSendOnSilence] = useState(true); // Auto-send on silence detection
  const [handsFreeMode, setHandsFreeMode] = useState(true); // Google Assistant continuous mode

  const toggleVoiceEnabled = () => {
    setVoiceEnabled((v) => {
      const next = !v;
      if (!next) {
        VoiceService.stopSpeaking();
        setIsSpeaking(false);
        setSpeakingMessageId(null);
      }
      return next;
    });
  };

  const toggleAutoSendOnSilence = () => {
    setAutoSendOnSilence((v) => !v);
  };

  const toggleHandsFreeMode = () => {
    setHandsFreeMode((v) => !v);
  };

  const startVoiceInput = (
    onTranscript: (text: string, isFinal: boolean) => void,
    onAutoSend?: (finalText: string) => void
  ) => {
    // If speaking, stop speaking immediately so mic doesn't hear assistant output
    if (isSpeaking) {
      VoiceService.stopSpeaking();
      setIsSpeaking(false);
      setSpeakingMessageId(null);
    }

    const started = VoiceService.startListening({
      lang: voiceLanguage,
      autoSendOnSilence: autoSendOnSilence,
      silenceDelayMs: 1200,
      onResult: (text, isFinal) => {
        onTranscript(text, isFinal);
      },
      onAutoSend: (finalText) => {
        setIsListening(false);
        if (onAutoSend) {
          onAutoSend(finalText);
        } else {
          sendMessage(finalText);
        }
      },
      onError: (err) => {
        console.warn("Voice input error:", err);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
    if (started) {
      setIsListening(true);
    }
    return started;
  };

  const stopVoiceInput = () => {
    VoiceService.stopListening();
    setIsListening(false);
  };

  const speakMessage = (messageId: string, text: string) => {
    if (speakingMessageId === messageId && isSpeaking) {
      VoiceService.stopSpeaking();
      setIsSpeaking(false);
      setSpeakingMessageId(null);
      return;
    }

    VoiceService.stopSpeaking();
    setSpeakingMessageId(messageId);
    setIsSpeaking(true);

    const spoken = VoiceService.speak(text, {
      lang: voiceLanguage,
      onStart: () => {
        setIsSpeaking(true);
        setSpeakingMessageId(messageId);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setSpeakingMessageId(null);

        // Google Assistant Continuous Dialogue: Trigger follow-up listening event if hands-free is enabled
        if (handsFreeMode) {
          setTimeout(() => {
            if (typeof window !== "undefined") {
              window.dispatchEvent(new CustomEvent("ai-assistant-auto-listen"));
            }
          }, 800);
        }
      },
      onError: (err) => {
        console.warn("Speech synthesis error / headless audio mock:", err);
        // Fallback realistic narration timer for environments without audio playback
        setTimeout(() => {
          setIsSpeaking(false);
          setSpeakingMessageId(null);
          if (handsFreeMode) {
            window.dispatchEvent(new CustomEvent("ai-assistant-auto-listen"));
          }
        }, 3000);
      },
    });

    if (!spoken) {
      setTimeout(() => {
        setIsSpeaking(false);
        setSpeakingMessageId(null);
      }, 2500);
    }
  };

  const stopSpeaking = () => {
    VoiceService.stopSpeaking();
    setIsSpeaking(false);
    setSpeakingMessageId(null);
  };

  // 1. Fetch Page Context Summary when route or filters change
  const fetchContextSummary = useCallback(async () => {
    try {
      const res = await AIIntelligenceService.getPageContextSummary({
        route: pathname || "/",
        selected_district: selectedDistrict || undefined,
        selected_department: selectedDepartment || undefined,
      });
      if (res.data) {
        setPageContextSummary(res.data);
      }
    } catch (err) {
      console.warn("Failed to load page context summary for copilot:", err);
    }
  }, [pathname, selectedDistrict, selectedDepartment]);

  useEffect(() => {
    fetchContextSummary();
  }, [fetchContextSummary]);

  // 2. Load Conversations list once on mount
  const loadConversations = useCallback(async () => {
    try {
      const res = await AIIntelligenceService.listConversations();
      if (res.data && res.data.length > 0) {
        setConversations(res.data);
      }
    } catch (err) {
      console.warn("Failed to load AI conversations:", err);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // 3. Select / Open Conversation
  const selectConversation = async (conversationId: string) => {
    try {
      setActiveConversationId(conversationId);
      const res = await AIIntelligenceService.getConversation(conversationId);
      if (res.data && res.data.messages) {
        setMessages(res.data.messages);
      }
    } catch (err) {
      console.warn("Failed to load conversation detail:", err);
    }
  };

  // 4. Start New Chat Session
  const newChat = async () => {
    try {
      const res = await AIIntelligenceService.createConversation(
        "Executive Query",
        "HINDI_ENGLISH"
      );
      if (res.data) {
        const newConv = res.data;
        setConversations((prev) => [newConv, ...prev]);
        setActiveConversationId(newConv.conversation_id);
        setMessages([
          {
            message_id: "WELCOME",
            conversation_id: newConv.conversation_id,
            role: "assistant",
            content:
              "नमस्ते! मैं आपका **CM Intelligence Copilot** हूँ। मैं बिहार के सभी 38 जिलों, 44 विभागों, 512 घोषणाओं एवं वित्तीय टेलीमेट्री पर आधारित सटीक उत्तर दे सकता हूँ। आप इस पेज या किसी भी नीति के विषय में प्रश्न पूछ सकते हैं।",
            created_at: new Date().toISOString(),
          },
        ]);
      }
    } catch {
      setActiveConversationId(null);
      setMessages([]);
    }
  };

  // 5. Send Message with Page Route Context
  const sendMessage = async (text: string) => {
    if (!text.trim() || sending) return;

    const userMsgId = `USER-${Date.now()}`;
    const userMsg: AIMessage = {
      message_id: userMsgId,
      conversation_id: activeConversationId || "ACTIVE",
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await AIIntelligenceService.chat({
        conversation_id: activeConversationId || undefined,
        message: text,
        language_preference: "HINDI_ENGLISH",
        page_context: {
          route: pathname || "/",
          selected_district: selectedDistrict || undefined,
          selected_department: selectedDepartment || undefined,
          user_role: "ADMIN",
        },
      });

      if (res.data) {
        const data = res.data;
        if (!activeConversationId && data.conversation_id) {
          setActiveConversationId(data.conversation_id);
          loadConversations();
        }

        const assistantMsg: AIMessage = {
          message_id: data.message_id,
          conversation_id: data.conversation_id,
          role: "assistant",
          content: data.content,
          tokens_used: data.tokens_used,
          model_used: data.model,
          provider_used: data.provider,
          sources: data.sources,
          tools_executed: data.tools_executed,
          created_at: new Date().toISOString(),
          action_proposal: data.action_proposal,
          report_draft: data.report_draft,
        };

        setMessages((prev) => [...prev, assistantMsg]);

        // Auto-speak if voice mode is enabled
        if (voiceEnabled) {
          speakMessage(data.message_id, data.content);
        }

        // If action proposal is immediate navigation (requires_confirmation is false), execute it
        if (
          data.action_proposal &&
          data.action_proposal.action_type === "NAVIGATE" &&
          !data.action_proposal.requires_confirmation
        ) {
          const target = data.action_proposal.target_module;
          if (target && target !== pathname) {
            setTimeout(() => {
              router.push(target);
            }, 800);
          }
        }
      }
    } catch (err: unknown) {
      console.error("Chat error:", err);
      const errMsg: AIMessage = {
        message_id: `ERR-${Date.now()}`,
        conversation_id: activeConversationId || "ERR",
        role: "assistant",
        content:
          "⚠️ **सिस्टम त्रुटि:** AI इंजन से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।",
        is_error: true,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setSending(false);
    }
  };

  // 6. Confirm or Cancel Consequential Action
  const confirmAction = async (proposalId: string, confirmed: boolean) => {
    try {
      const res = await AIIntelligenceService.confirmAction({
        proposal_id: proposalId,
        confirmed,
      });

      if (res.data) {
        // Update proposal in messages
        setMessages((prev) =>
          prev.map((m) => {
            if (m.action_proposal && m.action_proposal.proposal_id === proposalId) {
              return {
                ...m,
                action_proposal: {
                  ...m.action_proposal,
                  status: res.data?.status || (confirmed ? "EXECUTED" : "CANCELLED"),
                },
              };
            }
            return m;
          })
        );

        // Append system acknowledgment message
        const confirmMsg: AIMessage = {
          message_id: `SYS-${Date.now()}`,
          conversation_id: activeConversationId || "ACTIVE",
          role: "assistant",
          content: confirmed
            ? `✅ **कार्यवाही संपन्न:** ${res.data.message}`
            : `❌ **कार्यवाही रद्द:** निर्देश निरस्त कर दिया गया।`,
          created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, confirmMsg]);
      }
    } catch (err) {
      console.warn("Failed to confirm action proposal:", err);
    }
  };

  // 7. Submit Feedback on a message
  const submitFeedback = async (
    messageId: string,
    rating: "THUMBS_UP" | "THUMBS_DOWN",
    text?: string
  ) => {
    try {
      await AIIntelligenceService.submitFeedback({
        message_id: messageId,
        conversation_id: activeConversationId || "UNKNOWN",
        rating,
        feedback_text: text,
        is_accurate: rating === "THUMBS_UP",
      });
    } catch (err) {
      console.warn("Failed to submit feedback:", err);
    }
  };

  // 8. Delete Conversation
  const deleteConversation = async (conversationId: string) => {
    try {
      await AIIntelligenceService.deleteConversation(conversationId);
      setConversations((prev) => prev.filter((c) => c.conversation_id !== conversationId));
      if (activeConversationId === conversationId) {
        newChat();
      }
    } catch (err) {
      console.warn("Failed to delete conversation:", err);
    }
  };

  // 9. Open with prefilled prompt
  const openWithPrompt = (promptText: string) => {
    setIsOpen(true);
    setIsMinimized(false);
    sendMessage(promptText);
  };

  return (
    <GlobalAIContext.Provider
      value={{
        isOpen,
        isMinimized,
        isFullScreen,
        toggleOpen: () => {
          setIsOpen((v) => !v);
          setIsMinimized(false);
          if (!activeConversationId && messages.length === 0) {
            newChat();
          }
        },
        toggleMinimize: () => setIsMinimized((v) => !v),
        toggleFullScreen: () => setIsFullScreen((v) => !v),
        close: () => setIsOpen(false),
        openWithPrompt,

        messages,
        sending,
        activeConversationId,
        conversations,
        pageContextSummary,
        selectedDistrict,
        selectedDepartment,
        setSelectedDistrict,
        setSelectedDepartment,

        // Voice Assistance
        isListening,
        isSpeaking,
        speakingMessageId,
        voiceEnabled,
        voiceLanguage,
        autoSendOnSilence,
        handsFreeMode,
        toggleVoiceEnabled,
        toggleAutoSendOnSilence,
        toggleHandsFreeMode,
        setVoiceLanguage,
        startVoiceInput,
        stopVoiceInput,
        speakMessage,
        stopSpeaking,

        sendMessage,
        newChat,
        selectConversation,
        deleteConversation,
        confirmAction,
        submitFeedback,
      }}
    >
      {children}
    </GlobalAIContext.Provider>
  );
}

export function useGlobalAI() {
  const ctx = useContext(GlobalAIContext);
  if (!ctx) {
    throw new Error("useGlobalAI must be used within a GlobalAIProvider");
  }
  return ctx;
}
