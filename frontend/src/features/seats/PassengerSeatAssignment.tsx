"use client";

import React from "react";
import { User, X } from "lucide-react";
import { PassengerInput } from "@/types";

interface PassengerSeatAssignmentProps {
  passengers: PassengerInput[];
  activePassengerIndex: number;
  onSelectPassenger: (idx: number) => void;
  onClearSeat: (idx: number) => void;
}

export default function PassengerSeatAssignment({
  passengers,
  activePassengerIndex,
  onSelectPassenger,
  onClearSeat,
}: PassengerSeatAssignmentProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
      <div>
        <h3 className="text-sm font-bold text-slate-900">
          Passenger Seat Assignment
        </h3>
        <p className="text-[11px] text-slate-500">
          Click a passenger below, then click an available seat on the aircraft
          map.
        </p>
      </div>

      <div className="space-y-2">
        {passengers.map((p, idx) => {
          const isActive = idx === activePassengerIndex;
          return (
            <div
              key={idx}
              onClick={() => onSelectPassenger(idx)}
              className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-2 ${
                isActive
                  ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-300"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-400 shrink-0" />
                    {p.fullName || `Passenger ${idx + 1}`}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {p.seatNumber
                      ? `Seat ${p.seatNumber} (${(p.seatCategory || "STANDARD").replace(/_/g, " ")})`
                      : "No seat selected"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {p.seatNumber ? (
                  <>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      {Number(p.seatCharge || 0) === 0
                        ? "Free"
                        : `₹${Number(p.seatCharge).toLocaleString("en-IN")}`}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClearSeat(idx);
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50"
                      title="Remove assigned seat"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <span className="text-[11px] font-semibold text-blue-600">
                    {isActive ? "Selecting..." : "Select"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
