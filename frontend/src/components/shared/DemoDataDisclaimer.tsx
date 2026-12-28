import React, { useState } from "react";
import { AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoDataDisclaimerProps {
  isOfflineFallback?: boolean;
  errorMessage?: string | null;
  className?: string;
}

export function DemoDataDisclaimer({
  isOfflineFallback = false,
  errorMessage,
  className,
}: DemoDataDisclaimerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  if (isOfflineFallback) {
    return (
      <div
        className={cn(
          "rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-start justify-between shadow-xs",
          className
        )}
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <span className="font-semibold text-amber-950">
              OFFLINE DEMONSTRATION MODE ACTIVE:
            </span>{" "}
            <span>
              The Next.js frontend cannot reach the FastAPI backend at{" "}
              <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-[11px]">
                {process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1"}
              </code>
              . Displaying simulated offline demonstration data for UI evaluation.
            </span>
            {errorMessage && (
              <p className="mt-1 text-[11px] text-amber-800 font-mono">
                Reason: {errorMessage}
              </p>
            )}
            <p className="mt-1 text-[11px] text-amber-700">
              Start backend server with:{" "}
              <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">
                uvicorn app.main:app --reload
              </code>
            </p>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-amber-700 hover:text-amber-900 p-0.5 rounded shrink-0 ml-2"
          aria-label="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-md border border-blue-200 bg-blue-50/70 px-4 py-2 text-xs text-blue-900 flex items-center justify-between shadow-xs",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <Info className="w-4 h-4 text-blue-600 shrink-0" />
        <div>
          <span className="font-semibold text-blue-950">
            PHASE 1 ARCHITECTURE DEMONSTRATION:
          </span>{" "}
          <span>
            Connected to Watchtower FastAPI. Data served via structured repository
            models for Phase 1 verification. Not official live government records.
          </span>
        </div>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-blue-600 hover:text-blue-900 p-0.5 rounded shrink-0 ml-2"
        aria-label="Dismiss banner"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
