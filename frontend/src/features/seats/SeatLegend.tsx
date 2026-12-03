"use client";

import React from "react";
import { X } from "lucide-react";

export default function SeatLegend() {
  const items = [
    {
      label: "Available Standard (₹0)",
      box: "bg-sky-200 border-sky-300",
    },
    {
      label: "Extra Charge / Cabin Seat",
      box: "bg-violet-200 border-violet-300",
    },
    {
      label: "Selected by You",
      box: "bg-emerald-500 border-emerald-600",
    },
    {
      label: "Occupied / Held",
      box: "bg-slate-100 border-slate-300",
      icon: <X className="w-3 h-3 text-slate-400" />,
    },
    {
      label: "Blocked / Unavailable",
      box: "bg-slate-600 border-slate-700",
      icon: <X className="w-3 h-3 text-slate-300" />,
    },
    {
      label: "Exit Row (Extra Legroom)",
      box: "bg-sky-100 border-slate-300 border-b-2 border-b-slate-800 relative",
      exit: true,
    },
    {
      label: "Matches Saved Preference",
      box: "bg-sky-200 border-sky-300 ring-2 ring-amber-400",
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 shadow-xs">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
        Seat Map Legend
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-1 gap-2.5 text-xs text-slate-700">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2.5">
            <span
              className={`w-5 h-5 rounded-md border shrink-0 flex items-center justify-center ${item.box}`}
            >
              {item.icon}
              {item.exit && (
                <span className="absolute top-0 right-0 w-0 h-0 border-t-[6px] border-t-red-600 border-l-[6px] border-l-transparent rounded-tr-sm" />
              )}
            </span>
            <span className="font-medium">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
