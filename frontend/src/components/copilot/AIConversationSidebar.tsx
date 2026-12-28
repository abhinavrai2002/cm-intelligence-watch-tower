"use client";

import React, { useState } from "react";
import {
  MessageSquare,
  Plus,
  Trash2,
  Pin,
  Search,
  X,
  Clock,
  Sparkles,
} from "lucide-react";
import { useGlobalAI } from "@/context/GlobalAIContext";

export function AIConversationSidebar({ onClose }: { onClose: () => void }) {
  const {
    conversations,
    activeConversationId,
    selectConversation,
    deleteConversation,
    newChat,
  } = useGlobalAI();

  const [search, setSearch] = useState("");

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-64 bg-[#0A1D37] text-white h-full flex flex-col justify-between border-r border-[#23406D] z-20">
      {/* Header */}
      <div className="p-3 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span className="text-xs font-black text-amber-200">सत्र इतिहास • Sessions</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* New Chat Button */}
      <div className="p-2 border-b border-white/5">
        <button
          onClick={() => {
            newChat();
            onClose();
          }}
          className="w-full flex items-center justify-center gap-1.5 text-xs font-bold bg-[#D34E17] hover:bg-[#B23E0E] text-white py-1.5 px-3 rounded-lg shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>नया संवाद • New Query</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="p-2 border-b border-white/5">
        <div className="relative">
          <Search className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="खोजें • Search conversations..."
            className="w-full bg-[#122A4E] text-white text-[10px] pl-6 pr-2 py-1.5 rounded border border-white/10 focus:outline-hidden focus:border-amber-300 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filtered.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-[10px]">
            कोई संवाद उपलब्ध नहीं
          </div>
        ) : (
          filtered.map((conv) => {
            const isActive = conv.conversation_id === activeConversationId;
            return (
              <div
                key={conv.conversation_id}
                onClick={() => {
                  selectConversation(conv.conversation_id);
                  onClose();
                }}
                className={`group flex items-center justify-between p-2 rounded-lg text-[10.5px] cursor-pointer transition-all ${
                  isActive
                    ? "bg-[#D34E17] text-white font-bold shadow-xs"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2 truncate flex-1 min-w-0">
                  <MessageSquare className="w-3 h-3 shrink-0" />
                  <span className="truncate">{conv.title}</span>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(conv.conversation_id);
                    }}
                    className="p-1 hover:text-rose-300"
                    title="Delete"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-2.5 border-t border-white/10 text-[9px] text-slate-400 text-center font-mono">
        CM COMMAND AI • BIHAR
      </div>
    </div>
  );
}
