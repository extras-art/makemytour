"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";

interface RoomQuantitySelectorProps {
  value: number;
  maxAvailable: number;
  disabled?: boolean;
  onChange: (nextCount: number) => void;
}

export default function RoomQuantitySelector({
  value,
  maxAvailable,
  disabled,
  onChange,
}: RoomQuantitySelectorProps) {
  const max = Math.max(1, Math.min(10, maxAvailable));

  return (
    <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
      <span className="text-xs font-semibold text-slate-700">Rooms:</span>
      <button
        type="button"
        disabled={disabled || value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
        className="w-6 h-6 rounded-lg border border-slate-300 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40"
        aria-label="Decrease room quantity"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className="w-5 text-center text-xs font-bold text-slate-900">
        {value}
      </span>
      <button
        type="button"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="w-6 h-6 rounded-lg border border-slate-300 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40"
        aria-label="Increase room quantity"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
