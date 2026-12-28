"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900 flex items-center justify-center min-h-screen p-6">
        <div className="max-w-md w-full bg-white rounded-xl border border-rose-200 shadow-lg p-6 space-y-4 text-center">
          <h2 className="text-lg font-bold text-rose-900">
            Critical Watchtower Exception
          </h2>
          <p className="text-xs text-slate-600">
            The root platform shell failed to render. Please reload the application.
          </p>
          <button
            onClick={() => reset()}
            className="px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-semibold hover:bg-navy-800 transition-colors"
          >
            Recover Platform
          </button>
        </div>
      </body>
    </html>
  );
}
