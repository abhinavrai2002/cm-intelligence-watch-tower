"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[Watchtower ErrorBoundary Caught]:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 rounded-xl border border-rose-200 bg-rose-50/50 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-rose-100 text-rose-700 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-rose-900">
                {this.props.fallbackTitle || "Module Component Failed"}
              </h3>
              <p className="text-xs text-rose-700 leading-relaxed">
                {this.props.fallbackMessage ||
                  "An unexpected runtime error occurred within this interface component. Other modules remain unaffected."}
              </p>
              {this.state.error && (
                <p className="text-[11px] font-mono text-rose-800 bg-rose-100/70 p-2 rounded mt-2 break-all">
                  {this.state.error.message}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={this.handleReset}
              className="text-xs bg-white text-rose-900 hover:bg-rose-50 border-rose-200"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Retry Module
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
