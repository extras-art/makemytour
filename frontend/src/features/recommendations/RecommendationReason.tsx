"use client";

import React, { useState } from "react";
import { Info } from "lucide-react";

interface RecommendationReasonProps {
  reason: string;
}

export default function RecommendationReason({
  reason,
}: RecommendationReasonProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline"
      >
        <Info className="w-3.5 h-3.5" />
        Why recommended?
      </button>

      {open && (
        <div className="absolute left-0 bottom-full mb-2 z-30 w-64 bg-slate-900 text-white text-xs rounded-xl p-3 shadow-lg">
          <p className="leading-relaxed">{reason}</p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-1.5 text-[10px] text-blue-300 hover:underline font-semibold"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
