"use client";

import React from "react";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

interface RoomAvailabilityBadgeProps {
  availableRooms: number;
  requestedRooms: number;
  bookable: boolean;
}

export default function RoomAvailabilityBadge({
  availableRooms,
  requestedRooms,
  bookable,
}: RoomAvailabilityBadgeProps) {
  if (!bookable || availableRooms <= 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        {availableRooms <= 0
          ? "Sold out for selected dates"
          : `Only ${availableRooms} left (need ${requestedRooms})`}
      </span>
    );
  }

  if (availableRooms <= 2) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        Only {availableRooms} room{availableRooms === 1 ? "" : "s"} left
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      {availableRooms} rooms available
    </span>
  );
}
