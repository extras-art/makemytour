"use client";

import React from "react";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { RoomTypeDto } from "@/types";
import RoomPriceBreakdown from "./RoomPriceBreakdown";
import RoomQuantitySelector from "./RoomQuantitySelector";

interface SelectedRoomSummaryProps {
  room: RoomTypeDto;
  baseRoom: RoomTypeDto;
  nights: number;
  roomCount: number;
  adults: number;
  childrenCount: number;
  validating?: boolean;
  validationError?: string | null;
  onQuantityChange: (nextCount: number) => void;
  onContinue: () => void;
}

export default function SelectedRoomSummary({
  room,
  baseRoom,
  nights,
  roomCount,
  adults,
  childrenCount,
  validating,
  validationError,
  onQuantityChange,
  onContinue,
}: SelectedRoomSummaryProps) {
  const capacityOk =
    adults <= room.maxAdults * roomCount &&
    adults + childrenCount <= (room.maxAdults + room.maxChildren) * roomCount;

  const isUpgraded = room.id !== baseRoom.id;
  const canProceed = room.bookable && capacityOk && !validating && !validationError;

  return (
    <div className="bg-white border-2 border-blue-600 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Selected Room
            </span>
            {isUpgraded && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                Upgraded from {baseRoom.roomName}
              </span>
            )}
          </div>
          <h3 className="text-lg font-extrabold text-slate-900">
            {room.roomName}
          </h3>
          <p className="text-xs text-slate-600">
            {room.roomCategory} · {room.bedConfiguration} · {room.roomSizeSqft}{" "}
            sq ft · {room.roomView} · {room.mealPlan}
          </p>
        </div>

        <RoomQuantitySelector
          value={roomCount}
          maxAvailable={room.availableRoomsForStay}
          disabled={validating}
          onChange={onQuantityChange}
        />
      </div>

      {!capacityOk && (
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          Selected guest count ({adults} adults, {childrenCount} children)
          exceeds capacity for {roomCount} room(s) of this type. Increase room
          quantity or select a larger room.
        </p>
      )}

      {validationError && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          {validationError}
        </p>
      )}

      <RoomPriceBreakdown room={room} nights={nights} roomCount={roomCount} />

      <div className="flex justify-end">
        <button
          type="button"
          disabled={!canProceed}
          onClick={onContinue}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors"
        >
          Continue to Guest Details
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
