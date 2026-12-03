"use client";

import React from "react";
import { Star } from "lucide-react";
import { RatingSummaryDto } from "@/types";

interface ReviewRatingSummaryProps {
  summary: RatingSummaryDto;
  activeRatingFilter?: number;
  onFilterRating?: (rating: number | undefined) => void;
}

export default function ReviewRatingSummary({
  summary,
  activeRatingFilter,
  onFilterRating,
}: ReviewRatingSummaryProps) {
  const total = summary.totalReviews || 0;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
      <div className="sm:col-span-4 text-center sm:border-r border-slate-200 sm:pr-4">
        <div className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-blue-600 text-white text-3xl font-extrabold">
          {Number(summary.averageRating || 0).toFixed(1)}
        </div>
        <div className="flex items-center justify-center gap-1 mt-2">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              className={`w-4 h-4 ${
                s <= Math.round(summary.averageRating)
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300"
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-slate-600 mt-1 font-medium">
          Based on {total} {total === 1 ? "review" : "reviews"}
        </p>
      </div>

      <div className="sm:col-span-8 space-y-2">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = summary.distribution?.[String(star)] ?? 0;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const selected = activeRatingFilter === star;

          return (
            <button
              key={star}
              type="button"
              onClick={() =>
                onFilterRating &&
                onFilterRating(selected ? undefined : star)
              }
              className={`w-full flex items-center gap-2.5 text-xs rounded-lg px-2 py-1 transition-colors ${
                selected ? "bg-blue-50 ring-1 ring-blue-300" : "hover:bg-white"
              }`}
            >
              <span className="w-12 text-left font-semibold text-slate-700 flex items-center gap-1">
                {star}
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              </span>
              <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-10 text-right text-slate-500 font-medium">
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
