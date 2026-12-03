"use client";

import React from "react";
import { SeatDto } from "@/types";

interface SeatPriceTooltipProps {
  seat: SeatDto;
}

export default function SeatPriceTooltip({ seat }: SeatPriceTooltipProps) {
  return (
    <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 w-44 bg-slate-900 text-white rounded-xl p-2.5 text-[11px] shadow-xl">
      <div className="flex items-center justify-between font-bold">
        <span>Seat {seat.seatNumber}</span>
        <span className="text-emerald-300">
          {Number(seat.price) === 0
            ? "Free"
            : `₹${Number(seat.price).toLocaleString("en-IN")}`}
        </span>
      </div>
      <p className="text-slate-300 mt-0.5">
        {seat.cabinClass.replace(/_/g, " ")} ·{" "}
        {seat.seatCategory.replace(/_/g, " ")}
      </p>
      <p className="text-slate-400">Position: {seat.positionType}</p>
      {seat.exitRow && (
        <p className="text-amber-300 font-semibold mt-0.5">
          Emergency Exit Row (Extra Legroom)
        </p>
      )}
      {seat.nonReclining && (
        <p className="text-slate-400">Non-reclining seat</p>
      )}
      {seat.status !== "AVAILABLE" && !seat.heldByCurrentSession && (
        <p className="text-red-300 font-semibold mt-0.5">
          {seat.status === "HELD"
            ? "Temporarily held by another traveller"
            : `Status: ${seat.status}`}
        </p>
      )}
    </div>
  );
}
