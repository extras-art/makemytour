"use client";

import React from "react";
import { Info, TrendingUp, TrendingDown } from "lucide-react";
import { PriceBreakdownDto } from "@/types";

export default function PriceTransparencyCard({ breakdown }: { breakdown: PriceBreakdownDto }) {
  const isUp = breakdown.dynamicAdjustment > 0;
  const isDown = breakdown.dynamicAdjustment < 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-lg bg-blue-50 text-blue-600">
            <Info className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">Why this price?</h3>
            <p className="text-xs text-slate-500">
              Transparent breakdown of backend dynamic pricing factors ({breakdown.cabinClass.replace("_", " ")})
            </p>
          </div>
        </div>

        {breakdown.priceChangePercent !== 0 && (
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
              isUp
                ? "bg-amber-50 text-amber-800 border-amber-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            <span>
              {isUp ? `+${breakdown.priceChangePercent}%` : `${breakdown.priceChangePercent}%`}
            </span>
          </span>
        )}
      </div>

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between py-2 border-b border-slate-100">
          <span className="text-slate-600">Base Fare</span>
          <span className="font-semibold text-slate-900">
            ₹{Number(breakdown.baseFare).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </span>
        </div>

        {breakdown.factors.map((f, idx) => (
          <div key={idx} className="flex items-center justify-between py-1.5 text-xs">
            <div>
              <p className="font-semibold text-slate-800">{f.label}</p>
              <p className="text-slate-500">{f.reason}</p>
            </div>
            <span
              className={`font-bold ${
                f.adjustmentPercent > 0
                  ? "text-amber-700"
                  : f.adjustmentPercent < 0
                  ? "text-emerald-700"
                  : "text-slate-600"
              }`}
            >
              {f.adjustmentPercent > 0 ? `+${f.adjustmentPercent}%` : `${f.adjustmentPercent}%`}
            </span>
          </div>
        ))}

        <div className="flex items-center justify-between pt-3 border-t border-slate-200">
          <div>
            <p className="font-bold text-slate-900">Current Dynamic Fare</p>
            <p className="text-[11px] text-slate-400">
              Bounded between ₹{Number(breakdown.minBoundaryFare).toLocaleString("en-IN")} – ₹
              {Number(breakdown.maxBoundaryFare).toLocaleString("en-IN")}
            </p>
          </div>
          <span className="text-lg font-extrabold text-blue-600">
            ₹{Number(breakdown.currentFare).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>
    </div>
  );
}
