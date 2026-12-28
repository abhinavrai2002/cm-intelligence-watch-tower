"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Send, Bot, ShieldCheck, Database, Layers } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/shared/SectionCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function AiAssistantPage() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([
    {
      role: "assistant",
      content:
        "Namaste! I am the CM Intelligence Watchtower AI Assistant. I have read-only access to state telemetry across all 38 districts, 44 departments, public grievance flows, and budget execution pace. How may I assist your executive analysis today?",
    },
  ]);

  const handleSend = () => {
    if (!query.trim()) return;

    const userMessage = { role: "user", content: query };
    const simulatedResponse = {
      role: "assistant",
      content: `[Phase 1 Demo AI Simulation] Query received: "${query}". In Phase 2, the AI assistant will execute real-time SQL and vector RAG over the Bihar State Data Centre repository. For now: Patna district is currently ranked #1 (88.5 score), while Sheohar has 3 critical alerts requiring review.`,
    };

    setMessages((prev) => [...prev, userMessage, simulatedResponse]);
    setQuery("");
  };

  const samplePrompts = [
    "Summarize the top 3 delayed road projects in Patna and Gaya",
    "Compare Health department budget burn between Q2 and Q3",
    "Which 5 districts have the highest pending grievance count?",
    "Generate a 3-bullet briefing on Kosi river flood telemetry",
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Assistant"
        description="Executive conversational reasoning agent for multi-department correlation analysis, grievance clustering, and predictive forecasting."
        breadcrumbs={[
          { label: "Overview", href: "/" },
          { label: "Executive Tools" },
          { label: "AI Assistant" },
        ]}
        statusLabel="AI Copilot Active"
        action={
          <Badge variant="saffron" className="text-xs">
            Natural Language Governance Agent
          </Badge>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chat Interface */}
        <div className="lg:col-span-2 space-y-4">
          <SectionCard
            title="Executive Conversational Desk"
            description="Secure conversational interface connected to Watchtower repositories"
            contentClassName="p-0"
          >
            {/* Chat Transcript Area */}
            <div className="p-4 space-y-4 min-h-[360px] max-h-[480px] overflow-y-auto bg-slate-50/50">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 text-xs leading-relaxed ${
                    m.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {m.role === "assistant" && (
                    <div className="w-7 h-7 rounded-full bg-navy-900 text-white flex items-center justify-center shrink-0">
                      <Sparkles className="w-3.5 h-3.5 text-saffron-400" />
                    </div>
                  )}
                  <div
                    className={`p-3.5 rounded-lg max-w-xl ${
                      m.role === "user"
                        ? "bg-navy-900 text-white"
                        : "bg-white text-slate-800 border border-slate-200/90 shadow-2xs"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-4 border-t border-slate-100 bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask a question about districts, budgets, schemes, or public grievances..."
                  className="flex-1 h-10 px-3 text-xs bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-navy-600 focus:bg-white transition-colors"
                />
                <Button variant="primary" size="md" onClick={handleSend}>
                  <Send className="w-3.5 h-3.5 mr-1.5" />
                  Ask AI
                </Button>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Right Side: Sample Prompts & Architecture Specs */}
        <div className="space-y-6">
          <SectionCard
            title="Suggested Queries"
            description="Executive question templates for quick analysis"
          >
            <div className="space-y-2">
              {samplePrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => setQuery(prompt)}
                  className="w-full text-left p-2.5 rounded-md border border-slate-200/80 bg-white hover:bg-slate-50 text-xs text-slate-700 hover:text-navy-950 transition-colors block shadow-2xs"
                >
                  "{prompt}"
                </button>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Security & Governance Guardrails"
            description="Constitutional AI controls for executive decision support"
          >
            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Zero model training on live classified state data</span>
              </div>
              <div className="flex items-start gap-2">
                <Database className="w-4 h-4 text-navy-700 mt-0.5 shrink-0" />
                <span>Verifiable source citations linking to official department files</span>
              </div>
              <div className="flex items-start gap-2">
                <Layers className="w-4 h-4 text-saffron-600 mt-0.5 shrink-0" />
                <span>Deterministic calculations for budgetary numbers (No hallucination)</span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
