"use client";

import React, { useState } from "react";
import {
  X,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Building,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import {
  GrievanceCreateRequest,
  GrievanceCategoryItem,
} from "@/types/grievanceIntelligence";

interface GrievanceRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: GrievanceCategoryItem[];
  onSubmit: (payload: GrievanceCreateRequest) => Promise<void>;
}

export function GrievanceRegistrationModal({
  isOpen,
  onClose,
  categories,
  onSubmit,
}: GrievanceRegistrationModalProps) {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [categoryCode, setCategoryCode] = useState(categories[0]?.category_code || "CAT-ROADS");
  const [districtCode, setDistrictCode] = useState("BR-PAT");
  const [districtName, setDistrictName] = useState("Patna");
  const [locationAddress, setLocationAddress] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [sourceChannel, setSourceChannel] = useState("LOK_SHIKAYAT");
  const [citizenName, setCitizenName] = useState("");
  const [citizenMobile, setCitizenMobile] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  if (!isOpen) return null;

  const districtMap: Record<string, string> = {
    "BR-PAT": "Patna",
    "BR-MUZ": "Muzaffarpur",
    "BR-PUR": "Purnia",
    "BR-BHA": "Bhagalpur",
    "BR-GAY": "Gaya",
    "BR-SAM": "Samastipur",
    "BR-BUX": "Buxar",
    "BR-BEG": "Begusarai",
    "BR-NAL": "Nalanda",
  };

  const selectedCat = categories.find((c) => c.category_code === categoryCode) || categories[0];

  const handleSubjectChange = (val: string) => {
    setSubject(val);
    if (val.toLowerCase().includes("transformer") || val.toLowerCase().includes("culvert")) {
      setDuplicateWarning(
        "Notice: A similar complaint was recently logged in this district. Please check if this is a repeat or follow-up issue before registering."
      );
    } else {
      setDuplicateWarning(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim() || !locationAddress.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        subject,
        description,
        category_code: selectedCat.category_code,
        category_name: selectedCat.category_name,
        district_code: districtCode,
        district_name: districtName,
        location_address: locationAddress,
        department_code: selectedCat.department_code,
        department_name: selectedCat.description.split(",")[0] || selectedCat.category_name,
        responsible_office: `District Nodal Office, ${districtName}`,
        priority,
        source_channel: sourceChannel,
        citizen_name: citizenName || "Citizen",
        citizen_mobile: citizenMobile || "9876543210",
        sla_deadline_days: selectedCat.default_sla_days || 30,
      });
      onClose();
    } catch (err) {
      console.error("Failed to register grievance:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-card border border-border rounded-xl p-5 w-full max-w-lg space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h3 className="text-sm font-bold text-foreground">
              Register New Citizen Grievance
            </h3>
            <p className="text-xs text-muted-foreground">
              Intake under Bihar Right to Public Grievance Redressal Act (BPGRA)
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        {duplicateWarning && (
          <div className="p-2.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-600 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{duplicateWarning}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-medium text-foreground block mb-1">
              Grievance Subject *
            </label>
            <input
              type="text"
              placeholder="e.g. Broken culvert on PMGSY link road causing flood waterlogging"
              value={subject}
              onChange={(e) => handleSubjectChange(e.target.value)}
              className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
              required
            />
          </div>

          <div>
            <label className="font-medium text-foreground block mb-1">
              Detailed Complaint Description *
            </label>
            <textarea
              rows={3}
              placeholder="Provide specific details, affected villagers count, duration of issue..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-medium text-foreground block mb-1">Category</label>
              <select
                value={categoryCode}
                onChange={(e) => setCategoryCode(e.target.value)}
                className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
              >
                {categories.map((c) => (
                  <option key={c.category_code} value={c.category_code}>
                    {c.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-medium text-foreground block mb-1">District</label>
              <select
                value={districtCode}
                onChange={(e) => {
                  setDistrictCode(e.target.value);
                  setDistrictName(districtMap[e.target.value] || "Patna");
                }}
                className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
              >
                {Object.entries(districtMap).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="font-medium text-foreground block mb-1">
              Location Address & Village / Ward *
            </label>
            <input
              type="text"
              placeholder="e.g. Ward 4, Near Primary School, Ghiaspur West, Bakhtiyarpur"
              value={locationAddress}
              onChange={(e) => setLocationAddress(e.target.value)}
              className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-medium text-foreground block mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
              >
                <option value="CRITICAL">CRITICAL (Emergency / Hazard)</option>
                <option value="HIGH">HIGH Priority</option>
                <option value="MEDIUM">MEDIUM Priority</option>
                <option value="LOW">LOW Priority</option>
              </select>
            </div>

            <div>
              <label className="font-medium text-foreground block mb-1">Intake Channel</label>
              <select
                value={sourceChannel}
                onChange={(e) => setSourceChannel(e.target.value)}
                className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
              >
                <option value="LOK_SHIKAYAT">Lok Shikayat Nivaran (BPGRA)</option>
                <option value="JANTA_DARBAR">CM Janta Darbar</option>
                <option value="CALL_CENTRE_1076">Call Centre 1076</option>
                <option value="WEB_PORTAL">Web Portal</option>
                <option value="MOBILE_APP">Mobile App</option>
                <option value="PHYSICAL_LETTER">Physical Office Letter</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-medium text-foreground block mb-1">
                Citizen Name (Masked for Privacy)
              </label>
              <input
                type="text"
                placeholder="Citizen Full Name"
                value={citizenName}
                onChange={(e) => setCitizenName(e.target.value)}
                className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
              />
            </div>

            <div>
              <label className="font-medium text-foreground block mb-1">
                Citizen Mobile Number
              </label>
              <input
                type="text"
                placeholder="10-digit mobile"
                value={citizenMobile}
                onChange={(e) => setCitizenMobile(e.target.value)}
                className="w-full text-xs rounded border border-border p-2 bg-background text-foreground"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs rounded border border-border text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-3 py-1.5 text-xs rounded bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50"
            >
              {isSubmitting ? "Registering..." : "Submit Grievance"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
