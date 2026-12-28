"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Watchtower Page Error]:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5 text-center">
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            Platform Service Interruption
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            The requested intelligence view encountered an unhandled exception.
            Platform logs have captured this incident.
          </p>
          {error.message && (
            <div className="p-2.5 rounded bg-slate-50 border border-slate-200 text-left font-mono text-[11px] text-slate-700 break-all max-h-32 overflow-y-auto">
              {error.message}
            </div>
          )}
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button variant="primary" size="sm" onClick={() => reset()}>
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Reload View
          </Button>
          <Link href="/">
            <Button variant="outline" size="sm">
              <Home className="w-3.5 h-3.5 mr-1.5" />
              Return to Overview
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
