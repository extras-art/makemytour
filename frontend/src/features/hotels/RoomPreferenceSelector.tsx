"use client";

import React, { useState, useEffect } from "react";
import { SlidersHorizontal, Check, Loader2 } from "lucide-react";
import { RoomPreferenceDto } from "@/types";
import { saveRoomPreferences } from "@/services/hotelService";

interface RoomPreferenceSelectorProps {
  isAuthenticated: boolean;
  preference: RoomPreferenceDto | null;
  onUpdated: (pref: RoomPreferenceDto) => void;
}

const CATEGORIES = ["NONE", "STANDARD", "DELUXE", "PREMIUM", "SUITE", "FAMILY"];
const BEDS = ["NONE", "SINGLE", "DOUBLE", "TWIN", "KING"];
const VIEWS = ["NONE", "CITY", "SEA", "MOUNTAIN", "GARDEN"];
const AMENITY_OPTIONS = [
  "Free Wi-Fi",
  "Balcony",
  "Complimentary Breakfast",
  "Swimming Pool Access",
];

export default function RoomPreferenceSelector({
  isAuthenticated,
  preference,
  onUpdated,
}: RoomPreferenceSelectorProps) {
  const [open, setOpen] = useState(false);
  const [cat, setCat] = useState(preference?.preferredCategory || "NONE");
  const [bed, setBed] = useState(preference?.preferredBedConfig || "NONE");
  const [view, setView] = useState(preference?.preferredView || "NONE");
  const [amenities, setAmenities] = useState<string[]>(
    preference?.preferredAmenities || []
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (preference) {
      setCat(preference.preferredCategory || "NONE");
      setBed(preference.preferredBedConfig || "NONE");
      setView(preference.preferredView || "NONE");
      setAmenities(preference.preferredAmenities || []);
    }
  }, [preference]);

  if (!isAuthenticated) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-600 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-400" />
          Sign in to save your preferred room category, bed type, and view for
          future hotel bookings.
        </span>
      </div>
    );
  }

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg(null);
    try {
      const updated = await saveRoomPreferences({
        preferredCategory: cat,
        preferredBedConfig: bed,
        preferredView: view,
        preferredAmenities: amenities,
      });
      onUpdated(updated);
      setSavedMsg("Preferences saved");
    } finally {
      setSaving(false);
    }
  };

  const hasSaved =
    preference &&
    (preference.preferredCategory !== "NONE" ||
      preference.preferredBedConfig !== "NONE" ||
      preference.preferredView !== "NONE" ||
      (preference.preferredAmenities?.length || 0) > 0);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-xs">
          <SlidersHorizontal className="w-4 h-4 text-blue-600" />
          <span className="font-bold text-slate-900">
            Saved Room Preferences
          </span>
          {hasSaved ? (
            <span className="text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
              Suggested on matching rooms
            </span>
          ) : (
            <span className="text-[11px] text-slate-500">
              Optional — never auto-selects rooms
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          {open ? "Hide Preferences" : hasSaved ? "Edit Preferences" : "Set Preferences"}
        </button>
      </div>

      {open && (
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1 block">
              <span className="font-semibold text-slate-700">
                Preferred Category
              </span>
              <select
                value={cat}
                onChange={(e) => setCat(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c === "NONE" ? "No Preference" : c}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="font-semibold text-slate-700">
                Bed Configuration
              </span>
              <select
                value={bed}
                onChange={(e) => setBed(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                {BEDS.map((b) => (
                  <option key={b} value={b}>
                    {b === "NONE" ? "No Preference" : b}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="font-semibold text-slate-700">
                Preferred View
              </span>
              <select
                value={view}
                onChange={(e) => setView(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                {VIEWS.map((v) => (
                  <option key={v} value={v}>
                    {v === "NONE" ? "No Preference" : `${v} View`}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 block">
              Preferred Amenities
            </span>
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((item) => {
                const active = amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              Save Preferences
            </button>
            {savedMsg && (
              <span className="text-xs font-semibold text-emerald-700">
                {savedMsg}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
