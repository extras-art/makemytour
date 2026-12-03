"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { SeatDto } from "@/types";
import SeatPriceTooltip from "./SeatPriceTooltip";

interface SeatProps {
  seat: SeatDto;
  isSelectedByMe: boolean;
  assignedPassengerNumber?: number | null;
  onClick: (seat: SeatDto) => void;
}

export default function Seat({
  seat,
  isSelectedByMe,
  assignedPassengerNumber,
  onClick,
}: SeatProps) {
  const [hovered, setHovered] = useState(false);

  const isOccupied = seat.status === "OCCUPIED" || seat.status === "HELD";
  const isBlocked = seat.status === "BLOCKED";
  const isAvailable = seat.status === "AVAILABLE";
  const isPaid = Number(seat.price) > 0;

  let colorClass =
    "bg-sky-200 hover:bg-sky-300 border-sky-300 text-sky-950 cursor-pointer";
  if (isSelectedByMe) {
    colorClass =
      "bg-emerald-500 hover:bg-emerald-600 border-emerald-600 text-white cursor-pointer shadow-sm";
  } else if (isBlocked) {
    colorClass =
      "bg-slate-600 border-slate-700 text-slate-300 cursor-not-allowed";
  } else if (isOccupied) {
    colorClass =
      "bg-slate-100 border-slate-300 text-slate-400 cursor-not-allowed";
  } else if (isPaid) {
    colorClass =
      "bg-violet-200 hover:bg-violet-300 border-violet-300 text-violet-950 cursor-pointer";
  }

  const prefRing =
    isAvailable && !isSelectedByMe && seat.matchesPreference
      ? "ring-2 ring-amber-400 ring-offset-1"
      : "";

  const exitBorder = seat.exitRow ? "border-b-2 border-b-slate-800" : "";

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={() => onClick(seat)}
        aria-label={`Seat ${seat.seatNumber} ${seat.seatCategory} ${
          isSelectedByMe ? "Selected" : seat.status
        } ${Number(seat.price) === 0 ? "Free" : `₹${seat.price}`}`}
        className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg border text-[10px] font-bold flex flex-col items-center justify-center transition-all select-none ${colorClass} ${prefRing} ${exitBorder}`}
      >
        {/* Exit row red corner triangle */}
        {seat.exitRow && (
          <span className="absolute top-0 right-0 w-0 h-0 border-t-[8px] border-t-red-600 border-l-[8px] border-l-transparent rounded-tr-md" />
        )}

        {isOccupied || isBlocked ? (
          <X className="w-4 h-4 opacity-70" />
        ) : isSelectedByMe && assignedPassengerNumber ? (
          <span className="leading-tight">
            P{assignedPassengerNumber}
            <span className="block text-[8px] opacity-90">{seat.seatNumber}</span>
          </span>
        ) : (
          <span className="leading-tight">
            {seat.seatNumber}
            {Number(seat.price) === 0 && (
              <span className="block text-[8px] font-normal opacity-80">₹0</span>
            )}
          </span>
        )}
      </button>

      {hovered && <SeatPriceTooltip seat={seat} />}
    </div>
  );
}
