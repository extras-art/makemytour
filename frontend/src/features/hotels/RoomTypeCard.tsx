"use client";

import React from "react";
import { Users, BedDouble, Coffee, CheckCircle2 } from "lucide-react";
import { RoomTypeDto } from "@/types";
import HotelImageWithFallback from "./HotelImageWithFallback";

interface RoomTypeCardProps {
  room: RoomTypeDto;
  nights: number;
  requestedRooms: number;
  adults: number;
  childrenCount: number;
  cancellationPolicy: string;
  onSelect: (room: RoomTypeDto) => void;
}

function formatINR(val: number) {
  return `₹${Math.round(Number(val || 0)).toLocaleString("en-IN")}`;
}

export default function RoomTypeCard({
  room,
  nights,
  requestedRooms,
  adults,
  childrenCount,
  cancellationPolicy,
  onSelect,
}: RoomTypeCardProps) {
  const capacityOk =
    adults <= room.maxAdults * requestedRooms &&
    adults + childrenCount <= (room.maxAdults + room.maxChildren) * requestedRooms;

  const canBook = room.bookable && capacityOk;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
      <div className="md:col-span-3 h-40 rounded-xl overflow-hidden bg-slate-100">
        <HotelImageWithFallback
          src={room.imageUrl}
          alt={room.roomName}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="md:col-span-6 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-lg font-bold text-slate-900">{room.roomName}</h3>
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
              room.bookable
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {room.bookable
              ? `${room.availableRoomsForStay} room(s) available`
              : "Sold out for selected dates"}
          </span>
        </div>

        <p className="text-xs text-slate-600">{room.description}</p>

        <div className="flex flex-wrap gap-3 text-xs text-slate-700 pt-1">
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-blue-600" />
            Max {room.maxAdults} Adults, {room.maxChildren} Children / room
          </span>
          <span className="inline-flex items-center gap-1">
            <BedDouble className="w-3.5 h-3.5 text-blue-600" />
            {room.bedConfiguration}
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
            <Coffee className="w-3.5 h-3.5" />
            {room.mealPlan}
          </span>
        </div>

        <p className="text-[11px] text-slate-500 flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          {cancellationPolicy}
        </p>

        {!capacityOk && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
            Selected guest count ({adults} adults, {childrenCount} children)
            exceeds capacity for {requestedRooms} room(s). Increase rooms or
            choose a larger suite.
          </p>
        )}
      </div>

      <div className="md:col-span-3 md:border-l border-slate-100 md:pl-4 flex flex-col items-start md:items-end text-left md:text-right space-y-1">
        {room.effectivePricePerNight < room.pricePerNight && (
          <p className="text-xs text-slate-400 line-through">
            {formatINR(room.pricePerNight)}
          </p>
        )}
        <p className="text-2xl font-extrabold text-slate-900">
          {formatINR(room.effectivePricePerNight)}
        </p>
        <p className="text-[11px] text-slate-500">
          + {formatINR(room.taxesPerNight)} taxes / night
        </p>
        <p className="text-xs font-semibold text-slate-700">
          Total ({nights}N × {requestedRooms}R): {formatINR(room.totalStayPrice)}
        </p>

        <button
          type="button"
          disabled={!canBook}
          onClick={() => onSelect(room)}
          className="mt-2 w-full md:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold transition-colors"
        >
          Select Room
        </button>
      </div>
    </div>
  );
}
