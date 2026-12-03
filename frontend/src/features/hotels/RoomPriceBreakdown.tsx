"use client";

import React from "react";
import { RoomTypeDto } from "@/types";

interface RoomPriceBreakdownProps {
  room: RoomTypeDto;
  nights: number;
  roomCount: number;
}

function formatINR(val: number) {
  return `₹${Math.round(Number(val || 0)).toLocaleString("en-IN")}`;
}

export default function RoomPriceBreakdown({
  room,
  nights,
  roomCount,
}: RoomPriceBreakdownProps) {
  const baseStay = Number(
    room.baseStayAmount ?? room.effectivePricePerNight * nights * roomCount
  );
  const taxes = Number(
    room.taxesForStay ?? room.taxesPerNight * nights * roomCount
  );
  const serviceFee = Number(room.serviceFee ?? 399);
  const total = Number(room.totalStayPrice ?? baseStay + taxes + serviceFee);

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs space-y-1.5">
      <p className="font-bold text-slate-900 text-xs mb-2">
        Transparent Price Breakdown
      </p>
      <div className="flex justify-between text-slate-700">
        <span>{room.roomName}</span>
        <span className="font-semibold">
          {formatINR(room.effectivePricePerNight)} / night
        </span>
      </div>
      <div className="flex justify-between text-slate-600">
        <span>Number of nights</span>
        <span>{nights}</span>
      </div>
      <div className="flex justify-between text-slate-600">
        <span>Room quantity</span>
        <span>{roomCount}</span>
      </div>
      <div className="flex justify-between text-slate-700 pt-1 border-t border-slate-200">
        <span>Room subtotal</span>
        <span className="font-semibold">{formatINR(baseStay)}</span>
      </div>
      <div className="flex justify-between text-slate-600">
        <span>Applicable GST</span>
        <span>{formatINR(taxes)}</span>
      </div>
      <div className="flex justify-between text-slate-600">
        <span>Existing service fee</span>
        <span>{formatINR(serviceFee)}</span>
      </div>
      <div className="flex justify-between text-slate-900 font-extrabold text-sm pt-1.5 border-t border-slate-200">
        <span>Final payable amount</span>
        <span className="text-blue-700">{formatINR(total)}</span>
      </div>
    </div>
  );
}
