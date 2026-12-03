"use client";

import React from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PassengerInput } from "@/types";

interface SelectedSeatSummaryProps {
  passengers: PassengerInput[];
  onContinue: () => void;
  onSkip: () => void;
  validating?: boolean;
}

export default function SelectedSeatSummary({
  passengers,
  onContinue,
  onSkip,
  validating = false,
}: SelectedSeatSummaryProps) {
  const assigned = passengers.filter((p) => Boolean(p.seatNumber));
  const totalSeatCharges = assigned.reduce(
    (sum, p) => sum + Number(p.seatCharge || 0),
    0
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">
          Selected Seats Summary
        </h3>
        <span className="text-xs font-semibold text-slate-500">
          {assigned.length} / {passengers.length} assigned
        </span>
      </div>

      {assigned.length === 0 ? (
        <p className="text-xs text-slate-500">
          No seats selected yet. You may select seats on the map or skip to let
          the airline assign seats later.
        </p>
      ) : (
        <div className="space-y-1.5 text-xs">
          {assigned.map((p, i) => (
            <div
              key={i}
              className="flex items-center justify-between text-slate-700"
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {p.fullName} → <strong>{p.seatNumber}</strong>
              </span>
              <span className="font-semibold">
                {Number(p.seatCharge || 0) === 0
                  ? "₹0"
                  : `₹${Number(p.seatCharge).toLocaleString("en-IN")}`}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-extrabold text-slate-900">
        <span>Total Seat Charges</span>
        <span className="text-blue-700">
          ₹{totalSeatCharges.toLocaleString("en-IN")}
        </span>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          disabled={validating}
          onClick={onContinue}
          className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          {validating ? "Validating Seats..." : "Continue to Billing"}
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          disabled={validating}
          onClick={onSkip}
          className="w-full py-2 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
        >
          Skip Seat Selection (Assign Later)
        </button>
      </div>
    </div>
  );
}
