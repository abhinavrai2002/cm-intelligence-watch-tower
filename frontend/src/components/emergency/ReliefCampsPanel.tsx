"use client";

import React, { useState } from "react";
import {
  EmergencyReliefCampItem,
  EmergencyReliefCampCreateRequest,
} from "@/types/emergencyIntelligence";
import {
  Tent,
  PlusCircle,
  Users,
  Utensils,
  Droplets,
  HeartPulse,
  Phone,
  MapPin,
  CheckCircle,
} from "lucide-react";

interface ReliefCampsPanelProps {
  camps: EmergencyReliefCampItem[];
  onCreateCamp: (payload: EmergencyReliefCampCreateRequest) => Promise<void>;
  onUpdateCamp: (campId: string, updates: Partial<EmergencyReliefCampItem>) => Promise<void>;
}

export const ReliefCampsPanel: React.FC<ReliefCampsPanelProps> = ({
  camps,
  onCreateCamp,
  onUpdateCamp,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [campName, setCampName] = useState("");
  const [distCode, setDistCode] = useState("SUP");
  const [distName, setDistName] = useState("Supaul");
  const [blockName, setBlockName] = useState("");
  const [location, setLocation] = useState("");
  const [campType, setCampType] = useState("Government School Building");
  const [incharge, setIncharge] = useState("");
  const [phone, setPhone] = useState("");
  const [capacity, setCapacity] = useState(500);
  const [submitting, setSubmitting] = useState(false);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campName || !incharge || !location) return;
    setSubmitting(true);
    try {
      await onCreateCamp({
        camp_name: campName,
        district_code: distCode,
        district_name: distName,
        block_name: blockName || undefined,
        location,
        camp_type: campType,
        camp_incharge: incharge,
        contact_number: phone || undefined,
        capacity: Number(capacity),
        current_occupancy: 0,
        medical_facility_available: true,
        food_supply_status: "Sufficient",
        drinking_water_status: "Available",
        sanitation_units_count: 12,
      });
      setShowModal(false);
      setCampName("");
      setIncharge("");
      setLocation("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Tent className="w-4 h-4 text-cyan-400" />
            Relief Camps & Emergency Shelter Operations
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Shelter occupancy tracking, community kitchens, clean water provisioning, and medical aid posts
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-600/20 transition self-start md:self-auto"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          Commission Relief Camp
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {camps.map((camp) => {
          const occupancyPct = Math.round((camp.current_occupancy / (camp.capacity || 1)) * 100);
          return (
            <div
              key={camp.camp_id}
              className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[11px] font-bold text-cyan-400">{camp.camp_id}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                        {camp.camp_type}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-100">{camp.camp_name}</h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {camp.operating_status}
                  </span>
                </div>

                {/* Occupancy Progress */}
                <div className="space-y-1 mb-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      Occupancy:{" "}
                      <span className="text-white font-mono font-bold">
                        {camp.current_occupancy.toLocaleString()}
                      </span>{" "}
                      / {camp.capacity.toLocaleString()} Capacity
                    </span>
                    <span className="font-mono text-cyan-400 font-bold">{occupancyPct}% Full</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        occupancyPct > 90
                          ? "bg-rose-500"
                          : occupancyPct > 70
                          ? "bg-amber-500"
                          : "bg-cyan-500"
                      }`}
                      style={{ width: `${Math.min(100, occupancyPct)}%` }}
                    />
                  </div>
                </div>

                {/* Telemetry Status Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs mb-3">
                  <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <div className="line-clamp-1">
                      <span className="text-[9px] text-slate-400 block uppercase">Food Supply</span>
                      <span className="font-semibold text-slate-200 text-[11px]">{camp.food_supply_status}</span>
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <div className="line-clamp-1">
                      <span className="text-[9px] text-slate-400 block uppercase">Water</span>
                      <span className="font-semibold text-slate-200 text-[11px]">{camp.drinking_water_status}</span>
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center gap-1.5">
                    <HeartPulse className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <div className="line-clamp-1">
                      <span className="text-[9px] text-slate-400 block uppercase">Medical Aid</span>
                      <span className="font-semibold text-emerald-400 text-[11px]">
                        {camp.medical_facility_available ? "Active Post" : "No"}
                      </span>
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <div className="line-clamp-1">
                      <span className="text-[9px] text-slate-400 block uppercase">Toilets</span>
                      <span className="font-semibold text-slate-200 text-[11px]">{camp.sanitation_units_count} Units</span>
                    </div>
                  </div>
                </div>

                {camp.special_care_units && (
                  <div className="text-[11px] text-slate-400 mb-2">
                    <span className="text-slate-500 font-medium">Special Care:</span> {camp.special_care_units}
                  </div>
                )}
              </div>

              {/* In-charge footer */}
              <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  {camp.location}, {camp.district_name}
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px] text-cyan-400">
                  <Phone className="w-3 h-3 text-slate-500" />
                  {camp.contact_number || "0612-2217359"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Camp Creation Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-2xl p-5 shadow-2xl">
            <h3 className="text-sm font-bold text-white mb-3">Commission Disaster Relief Shelter</h3>
            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Camp / Shelter Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nirmali Government High School Relief Camp"
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">District</label>
                  <input
                    type="text"
                    required
                    value={distName}
                    onChange={(e) => setDistName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Block / Town</label>
                  <input
                    type="text"
                    placeholder="e.g. Nirmali"
                    value={blockName}
                    onChange={(e) => setBlockName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Camp In-Charge Officer *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Block Development Officer"
                    value={incharge}
                    onChange={(e) => setIncharge(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Max Capacity (Persons)</label>
                  <input
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Specific Campus Location *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nirmali Main Market Ward 3"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 text-white font-semibold"
                >
                  {submitting ? "Commissioning..." : "Activate Shelter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
