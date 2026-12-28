import React from "react";
import { Badge } from "@/components/ui/Badge";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const norm = status?.toUpperCase() || "UNKNOWN";

  switch (norm) {
    case "EXCELLENT":
    case "FULFILLED":
    case "COMPLETED":
    case "RESOLVED":
    case "COMPLIED":
    case "POSITIVE":
    case "ON_TRACK":
    case "A+":
    case "A":
      return (
        <Badge variant="success" className={className}>
          {status}
        </Badge>
      );

    case "NORMAL":
    case "IN_PROGRESS":
    case "UNDER_PROCESS":
    case "UNDER_COMPLIANCE":
    case "B":
    case "NEUTRAL":
    case "AVAILABLE":
      return (
        <Badge variant="default" className={className}>
          {status}
        </Badge>
      );

    case "NEEDS_ATTENTION":
    case "WARNING":
    case "MEDIUM":
    case "C":
    case "IN_DEVELOPMENT":
      return (
        <Badge variant="warning" className={className}>
          {status}
        </Badge>
      );

    case "CRITICAL":
    case "DELAYED":
    case "HIGH":
    case "OVERDUE":
    case "ESCALATED":
    case "D":
    case "STALLED":
      return (
        <Badge variant="danger" className={className}>
          {status}
        </Badge>
      );

    case "PLANNED":
    default:
      return (
        <Badge variant="secondary" className={className}>
          {status}
        </Badge>
      );
  }
}
