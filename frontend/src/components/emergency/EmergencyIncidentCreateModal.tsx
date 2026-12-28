"use client";

import React, { useState } from "react";
import { EmergencyIncidentCreateRequest } from "@/types/emergencyIntelligence";
import { X, PlusCircle, AlertTriangle } from "lucide-react";

interface EmergencyIncidentCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: EmergencyIncidentCreateRequest) => Promise<void>;
}

const BIHAR_DISTRICTS = [
  { code: "PAT", name: "Patna", div: "Patna" },
  { code: "NAL", name: "Nalanda", div: "Patna" },
  { code: "BHO", name: "Bhojpur", div: "Patna" },
  { code: "BUX", name: "Buxar", div: "Patna" },
  { code: "ROH", name: "Rohtas", div: "Patna" },
  { code: "KAI", name: "Kaimur", div: "Patna" },
  { code: "GAY", name: "Gaya", div: "Magadh" },
  { code: "NAW", name: "Nawada", div: "Magadh" },
  { code: "AUR", name: "Aurangabad", div: "Magadh" },
  { code: "JEH", name: "Jehanabad", div: "Magadh" },
  { code: "ARW", name: "Arwal", div: "Magadh" },
  { code: "MUZ", name: "Muzaffarpur", div: "Tirhut" },
  { code: "WCH", name: "Pashchim Champaran", div: "Tirhut" },
  { code: "ECH", name: "Purbi Champaran", div: "Tirhut" },
  { code: "SIT", name: "Sitamarhi", div: "Tirhut" },
  { code: "SHE", name: "Sheohar", div: "Tirhut" },
  { code: "VAI", name: "Vaishali", div: "Tirhut" },
  { code: "DAR", name: "Darbhanga", div: "Darbhanga" },
  { code: "MDB", name: "Madhubani", div: "Darbhanga" },
  { code: "SAM", name: "Samastipur", div: "Darbhanga" },
  { code: "SAR", name: "Saran", div: "Saran" },
  { code: "SIW", name: "Siwan", div: "Saran" },
  { code: "GOP", name: "Gopalganj", div: "Saran" },
  { code: "BGP", name: "Bhagalpur", div: "Bhagalpur" },
  { code: "BAN", name: "Banka", div: "Bhagalpur" },
  { code: "MUN", name: "Munger", div: "Munger" },
  { code: "BEG", name: "Begusarai", div: "Munger" },
  { code: "KHA", name: "Khagaria", div: "Munger" },
  { code: "JAM", name: "Jamui", div: "Munger" },
  { code: "LAK", name: "Lakhisarai", div: "Munger" },
  { code: "SHK", name: "Sheikhpura", div: "Munger" },
  { code: "PUR", name: "Purnia", div: "Purnia" },
  { code: "KAT", name: "Katihar", div: "Purnia" },
  { code: "KIS", name: "Kishanganj", div: "Purnia" },
  { code: "ARI", name: "Araria", div: "Purnia" },
  { code: "SAH", name: "Saharsa", div: "Kosi" },
  { code: "SUP", name: "Supaul", div: "Kosi" },
  { code: "MAD", name: "Madhepura", div: "Kosi" },
];

export const EmergencyIncidentCreateModal: React.FC<EmergencyIncidentCreateModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState("");
  const [incidentType, setIncidentType] = useState("FLOOD");
  const [severity, setSeverity] = useState("HIGH");
  const [districtCode, setDistrictCode] = useState("SUP");
  const [blockName, setBlockName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [affected, setAffected] = useState<number | "">("");
  const [displaced, setDisplaced] = useState<number | "">("");
  const [infra, setInfra] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location) return;

    const matchedDist = BIHAR_DISTRICTS.find((d) => d.code === districtCode);
    setSubmitting(true);
    try {
      await onSubmit({
        title,
        incident_type: incidentType,
        incident_category: incidentType === "INDUSTRIAL_ACCIDENT" ? "INDUSTRIAL_HAZARD" : "NATURAL_DISASTER",
        description,
        severity,
        district_code: districtCode,
        district_name: matchedDist?.name || "Supaul",
        division: matchedDist?.div || "Kosi",
        block_name: blockName || undefined,
        location,
        population_affected: affected ? Number(affected) : undefined,
        people_displaced: displaced ? Number(displaced) : undefined,
        casualties_count: 0,
        infrastructure_affected: infra || undefined,
        source: "State Emergency Operations Centre (SEOC Intake)",
        reporting_authority: `District Magistrate ${matchedDist?.name || "Supaul"}`,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl flex flex-col shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <PlusCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Log Emergency Incident</h3>
              <p className="text-[11px] text-slate-400">Register incident for immediate dispatch and SEOC telemetry</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Incident Headline / Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. सुपौल बीरपुर कोसी दियारा जलभराव"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Hazard Type *</label>
              <select
                value={incidentType}
                onChange={(e) => setIncidentType(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="FLOOD">Riverine & Flash Flood</option>
                <option value="LANDSLIDE">Embankment Scour (Kataan)</option>
                <option value="HEATWAVE">Severe Heatwave / Loo</option>
                <option value="LIGHTNING">Indravajra Lightning Strike</option>
                <option value="STORM">Squall / Kalbaisakhi Storm</option>
                <option value="FIRE">Rural & Urban Fire</option>
                <option value="INDUSTRIAL_ACCIDENT">Industrial Hazard</option>
                <option value="PUBLIC_SAFETY_EMERGENCY">Public Safety Emergency</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Severity Tier *</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="CRITICAL">Critical (Immediate Mobilization)</option>
                <option value="HIGH">High (Urgent Response)</option>
                <option value="MODERATE">Moderate</option>
                <option value="LOW">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">District *</label>
              <select
                value={districtCode}
                onChange={(e) => setDistrictCode(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500"
              >
                {BIHAR_DISTRICTS.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.name} ({d.div} Div)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Block / Sub-Division</label>
              <input
                type="text"
                placeholder="e.g. Nirmali & Basantpur"
                value={blockName}
                onChange={(e) => setBlockName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Specific Location / Embankment Km *</label>
              <input
                type="text"
                required
                placeholder="e.g. Left Embankment km 42 to km 56"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Field Situation Description *</label>
            <textarea
              required
              rows={3}
              placeholder="Detail flood discharge rate, water ingress, villages surrounded, or preliminary threat to life and property..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Affected Population (Est.)</label>
              <input
                type="number"
                placeholder="e.g. 4000"
                value={affected}
                onChange={(e) => setAffected(e.target.value ? Number(e.target.value) : "")}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Displaced Persons (Est.)</label>
              <input
                type="number"
                placeholder="e.g. 1200"
                value={displaced}
                onChange={(e) => setDisplaced(e.target.value ? Number(e.target.value) : "")}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Infrastructure Affected</label>
              <input
                type="text"
                placeholder="e.g. Rural road submerged"
                value={infra}
                onChange={(e) => setInfra(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !title || !description || !location}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/20 transition disabled:opacity-40"
            >
              {submitting ? "Logging Incident..." : "Dispatch to Watchtower"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
