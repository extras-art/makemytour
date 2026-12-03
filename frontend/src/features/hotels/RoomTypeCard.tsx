"use client";

import React from "react";
import {
  Users,
  BedDouble,
  Coffee,
  CheckCircle2,
  Maximize,
  Eye,
  Images,
  Sparkles,
} from "lucide-react";
import { RoomTypeDto } from "@/types";
import HotelImageWithFallback from "./HotelImageWithFallback";
import RoomAvailabilityBadge from "./RoomAvailabilityBadge";
import RoomAmenities from "./RoomAmenities";

interface RoomTypeCardProps {
  room: RoomTypeDto;
  nights: number;
  requestedRooms: number;
  adults: number;
  childrenCount: number;
  cancellationPolicy: string;
  selected?: boolean;
  preferenceMatched?: boolean;
  upgradeDiffPerNight?: number | null;
  onPreview: (room: RoomTypeDto) => void;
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
  selected,
  preferenceMatched,
  upgradeDiffPerNight,
  onPreview,
  onSelect,
}: RoomTypeCardProps) {
  const capacityOk =
    adults <= room.maxAdults * requestedRooms &&
    adults + childrenCount <=
      (room.maxAdults + room.maxChildren) * requestedRooms;

  const canBook = room.bookable && capacityOk;

  return (
    <div
      className={`bg-white rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center transition-all ${
        selected
          ? "border-2 border-blue-600 ring-2 ring-blue-100"
          : "border border-slate-200 hover:border-slate-300"
      }`}
    >
      {/* Image + Preview Trigger */}
      <div className="md:col-span-3 space-y-2">
        <div
          onClick={() => onPreview(room)}
          className="relative h-40 rounded-xl overflow-hidden bg-slate-100 cursor-pointer group"
        >
          <HotelImageWithFallback
            src={room.imageUrl}
            alt={room.roomName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900/75 text-white text-[11px] font-semibold">
            <Images className="w-3 h-3" />
            3D Preview
          </span>
        </div>
        <button
          type="button"
          onClick={() => onPreview(room)}
          className="w-full text-center text-xs font-semibold text-blue-600 hover:underline"
        >
          Preview Room & Gallery
        </button>
      </div>

      {/* Room Specs & Amenities */}
      <div className="md:col-span-6 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700">
              {room.roomCategory || "STANDARD"}
            </span>
            <h3 className="text-lg font-bold text-slate-900">
              {room.roomName}
            </h3>
            {preferenceMatched && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Sparkles className="w-3 h-3" />
                Matches Preference
              </span>
            )}
          </div>
          <RoomAvailabilityBadge
            availableRooms={room.availableRoomsForStay}
            requestedRooms={requestedRooms}
            bookable={room.bookable}
          />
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
          <span className="inline-flex items-center gap-1">
            <Maximize className="w-3.5 h-3.5 text-blue-600" />
            {room.roomSizeSqft || 280} sq ft
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-blue-600" />
            {room.roomView || "City View"}
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
            <Coffee className="w-3.5 h-3.5" />
            {room.mealPlan}
          </span>
        </div>

        <RoomAmenities amenities={room.amenities || []} initialLimit={4} />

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

      {/* Pricing & Select */}
      <div className="md:col-span-3 md:border-l border-slate-100 md:pl-4 flex flex-col items-start md:items-end text-left md:text-right space-y-1">
        {upgradeDiffPerNight != null && upgradeDiffPerNight > 0 && (
          <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
            +{formatINR(upgradeDiffPerNight)}/night upgrade
          </span>
        )}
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
          Total ({nights}N × {requestedRooms}R):{" "}
          {formatINR(room.totalStayPrice)}
        </p>

        <button
          type="button"
          disabled={!canBook}
          onClick={() => onSelect(room)}
          className={`mt-2 w-full md:w-auto px-5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            selected
              ? "bg-emerald-600 hover:bg-emerald-700 text-white"
              : "bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white"
          }`}
        >
          {selected ? "Selected" : "Select Room"}
        </button>
      </div>
    </div>
  );
}
