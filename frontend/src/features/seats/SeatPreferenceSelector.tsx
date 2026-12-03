"use client";

import React, { useState } from "react";
import { Sparkles, Check } from "lucide-react";

interface SeatPreferenceSelectorProps {
  isAuthenticated: boolean;
  preference: string;
  onSave: (pref: string) => Promise<void>;
}

const OPTIONS = [
  { value: "NONE", label: "No Preference" },
  { value: "WINDOW", label: "Window" },
  { value: "AISLE", label: "Aisle" },
  { value: "EXTRA_LEGROOM", label: "Extra Legroom" },
];

export default function SeatPreferenceSelector({
  isAuthenticated,
  preference,
  onSave,
}: SeatPreferenceSelectorProps) {
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  if (!isAuthenticated) {
    return null;
  }

  const handleChange = async (next: string) => {
    setSaving(true);
    setSavedToast(false);
    try {
      await onSave(next);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          Saved Seat Preference
        </h3>
        {savedToast && (
          <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-0.5">
            <Check className="w-3 h-3" />
            Saved
          </span>
        )}
      </div>

      <p className="text-[11px] text-slate-500">
        Matching available seats are highlighted in amber as a suggestion only.
      </p>

      <div className="grid grid-cols-2 gap-1.5">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            disabled={saving}
            onClick={() => handleChange(opt.value)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              preference === opt.value
                ? "border-amber-400 bg-amber-50 text-amber-900"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
