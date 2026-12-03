"use client";

import React, { useState, useRef, useEffect } from "react";
import { MapPin, ChevronDown } from "lucide-react";
import { AirportOption } from "@/types";

interface Props {
  label: string;
  value: string;
  options: AirportOption[];
  placeholder?: string;
  onChange: (value: string) => void;
}

export default function CityAirportSelect({
  label,
  value,
  options,
  placeholder = "City or airport code",
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const matchedOption = options.find(
    (o) =>
      o.city.toLowerCase() === value.trim().toLowerCase() ||
      o.code.toLowerCase() === value.trim().toLowerCase()
  );

  const filtered = options.filter((o) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return o.city.toLowerCase().includes(q) || o.code.toLowerCase().includes(q);
  });

  return (
    <div ref={containerRef} className="relative">
      <div
        onClick={() => setOpen(true)}
        className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:border-blue-400 cursor-pointer transition-colors"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase text-slate-400 flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {label}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </div>
        <p className="text-base font-bold text-slate-900 mt-1 truncate">
          {value || <span className="text-slate-400 font-normal">{placeholder}</span>}
        </p>
        <p className="text-[11px] text-slate-500 truncate">
          {matchedOption ? `${matchedOption.code} • ${matchedOption.city}` : "Select city or code"}
        </p>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl z-40 overflow-hidden">
          <div className="p-2 border-b border-slate-100">
            <input
              type="text"
              autoFocus
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search city or code (e.g., BOM, Delhi)..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="max-h-52 overflow-y-auto divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <div className="p-3 text-xs text-slate-500 text-center">
                No matching cities found.
              </div>
            ) : (
              filtered.map((opt) => (
                <button
                  key={`${opt.code}-${opt.city}`}
                  type="button"
                  onClick={() => {
                    onChange(opt.city);
                    setFilter("");
                    setOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-blue-50 flex items-center justify-between text-xs transition-colors"
                >
                  <span className="font-semibold text-slate-900">{opt.city}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold text-[10px]">
                    {opt.code}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
