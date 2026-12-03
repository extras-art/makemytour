"use client";

import React from "react";
import { ArrowUpDown } from "lucide-react";

interface HotelSortProps {
  sortBy: string;
  onChange: (nextSort: string) => void;
  totalCount: number;
}

const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating_desc", label: "Guest Rating" },
  { value: "star_desc", label: "Star Rating" },
];

export default function HotelSort({
  sortBy,
  onChange,
  totalCount,
}: HotelSortProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm font-bold text-slate-900">
        {totalCount} {totalCount === 1 ? "Property" : "Properties"} Found
      </p>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
          <ArrowUpDown className="w-3.5 h-3.5" />
          Sort by:
        </span>
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              sortBy === opt.value
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
