"use client";

import React, { useState } from "react";
import { X, Send } from "lucide-react";
import { PublicIssueCreateRequest } from "@/types/mediaIntelligence";

interface PublicIssueCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: PublicIssueCreateRequest) => Promise<void>;
}

export const PublicIssueCreateModal: React.FC<PublicIssueCreateModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [issueTitle, setIssueTitle] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [issueCategory, setIssueCategory] = useState("INFRASTRUCTURE");
  const [districtCode, setDistrictCode] = useState("PAT");
  const [districtName, setDistrictName] = useState("Patna");
  const [departmentCode, setDepartmentCode] = useState("RCD");
  const [departmentName, setDepartmentName] = useState("Road Construction Department");
  const [relatedLocation, setRelatedLocation] = useState("");
  const [severity, setSeverity] = useState("MODERATE");
  const [issueOrigin, setIssueOrigin] = useState("MEDIA_REPORT");
  const [relatedGrievanceId, setRelatedGrievanceId] = useState("");
  const [relatedAnnouncementId, setRelatedAnnouncementId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const districtMap: Record<string, string> = {
    PAT: "Patna",
    GAY: "Gaya",
    MUZ: "Muzaffarpur",
    BHG: "Bhagalpur",
    PUR: "Purnia",
    DAR: "Darbhanga",
    NAL: "Nalanda",
    ROH: "Rohtas",
    WCH: "Pashchim Champaran",
    SAM: "Samastipur",
  };

  const departmentMap: Record<string, string> = {
    RCD: "Road Construction Department",
    HLT: "Health Department",
    REV: "Revenue and Land Reforms",
    ENG: "Energy Department",
    UDD: "Urban Development and Housing",
    AGR: "Agriculture Department",
    EDU: "Education Department",
    WRD: "Water Resources Department",
    IND: "Industries Department",
    TRM: "Tourism Department",
  };

  const handleDistrictChange = (code: string) => {
    setDistrictCode(code);
    setDistrictName(districtMap[code] || code);
  };

  const handleDepartmentChange = (code: string) => {
    setDepartmentCode(code);
    setDepartmentName(departmentMap[code] || code);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueTitle || !issueDescription) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        issue_title: issueTitle,
        issue_description: issueDescription,
        issue_category: issueCategory,
        district_code: districtCode,
        district_name: districtName,
        division: "Patna",
        department_code: departmentCode,
        department_name: departmentName,
        related_location: relatedLocation || undefined,
        severity,
        issue_origin: issueOrigin,
        related_grievance_id: relatedGrievanceId || undefined,
        related_announcement_id: relatedAnnouncementId || undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-border/70 mb-4">
          <div>
            <h3 className="text-base font-bold text-foreground">
              Create / Escalate Public Issue
            </h3>
            <p className="text-xs text-muted-foreground">
              Log a synthesized public concern for multi-department monitoring
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-foreground mb-1">
              Issue Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. पूर्णिया एक्सप्रेसवे मुआवजा विलंब..."
              value={issueTitle}
              onChange={(e) => setIssueTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block font-semibold text-foreground mb-1">
              Issue Detailed Description *
            </label>
            <textarea
              required
              rows={3}
              placeholder="Comprehensive summary of public concerns, farmer/citizen demands, and administrative context..."
              value={issueDescription}
              onChange={(e) => setIssueDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-foreground mb-1">
                Category
              </label>
              <select
                value={issueCategory}
                onChange={(e) => setIssueCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="INFRASTRUCTURE">Infrastructure</option>
                <option value="ROADS">Roads & Highways</option>
                <option value="ELECTRICITY">Electricity & Power</option>
                <option value="WATER">Water Resources</option>
                <option value="HEALTH">Healthcare</option>
                <option value="EDUCATION">Education</option>
                <option value="AGRICULTURE">Agriculture</option>
                <option value="URBAN_DEVELOPMENT">Urban Development</option>
                <option value="ECONOMIC_ISSUES">Economic Issues</option>
                <option value="GOVERNANCE">Governance</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">
                District
              </label>
              <select
                value={districtCode}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {Object.entries(districtMap).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">
                Department
              </label>
              <select
                value={departmentCode}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {Object.entries(departmentMap).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-foreground mb-1">
                Severity
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="LOW">Low</option>
                <option value="MODERATE">Moderate</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">
                Issue Origin
              </label>
              <select
                value={issueOrigin}
                onChange={(e) => setIssueOrigin(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="MEDIA_REPORT">Media Report</option>
                <option value="GRIEVANCE_SURGE">Grievance Surge</option>
                <option value="CITIZEN_REPORT">Citizen Report</option>
                <option value="SOCIAL_OBSERVATION">Social Observation</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">
                Specific Location
              </label>
              <input
                type="text"
                placeholder="e.g. Kasba Block, NH-57"
                value={relatedLocation}
                onChange={(e) => setRelatedLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-foreground mb-1">
                Related Grievance ID (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. GRV-2026-00108"
                value={relatedGrievanceId}
                onChange={(e) => setRelatedGrievanceId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block font-semibold text-foreground mb-1">
                Related CM Announcement ID (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. CM-ANN-2024-001"
                value={relatedAnnouncementId}
                onChange={(e) => setRelatedAnnouncementId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? "Creating..." : "Create Issue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
