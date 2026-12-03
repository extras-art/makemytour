"use client";

import React from "react";
import { CheckCircle2, AlertCircle, Printer, Calendar, MapPin } from "lucide-react";
import { HotelBookingResponseDto } from "@/types";

interface HotelBookingConfirmationProps {
  booking: HotelBookingResponseDto;
  onPrintInvoice: () => void;
}

function formatINR(val: number) {
  return `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function HotelBookingConfirmation({
  booking,
  onPrintInvoice,
}: HotelBookingConfirmationProps) {
  const confirmed =
    booking.bookingStatus === "CONFIRMED" &&
    booking.paymentStatus === "SUCCESS";

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 print:hidden">
      <div
        className={`p-4 rounded-xl border flex items-start gap-3 ${
          confirmed
            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
            : "bg-red-50 border-red-200 text-red-900"
        }`}
      >
        {confirmed ? (
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
        ) : (
          <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
        )}
        <div>
          <h1 className="text-lg font-extrabold">
            {confirmed
              ? "Hotel Booking Confirmed!"
              : `Booking Status: ${booking.bookingStatus}`}
          </h1>
          <p className="text-xs mt-0.5">
            Booking Ref:{" "}
            <span className="font-mono font-bold">
              {booking.bookingReference}
            </span>{" "}
            · Payment: <strong>{booking.paymentStatus}</strong>
            {booking.paymentReference
              ? ` (${booking.paymentReference})`
              : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase text-slate-400">Property</p>
          <p className="text-base font-bold text-slate-900">
            {booking.hotelName}
          </p>
          <p className="text-xs text-slate-600 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            {booking.hotelAddress}
          </p>
          <p className="text-xs text-slate-700 font-semibold pt-1">
            {booking.roomName}
            {booking.roomCategory ? ` (${booking.roomCategory})` : ""} ·{" "}
            {booking.mealPlan}
          </p>
          {(booking.bedConfiguration || booking.roomView) && (
            <p className="text-[11px] text-slate-500">
              {booking.bedConfiguration}
              {booking.roomView ? ` · ${booking.roomView}` : ""}
              {booking.roomSizeSqft ? ` · ${booking.roomSizeSqft} sq ft` : ""}
            </p>
          )}
          {booking.upgradedFromRoomName && (
            <p className="text-[11px] text-blue-700 font-medium">
              Upgraded from {booking.upgradedFromRoomName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase text-slate-400">
            Stay & Payment
          </p>
          <p className="text-xs text-slate-700 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            {booking.checkIn} ({booking.checkInTime}) → {booking.checkOut} (
            {booking.checkOutTime})
          </p>
          <p className="text-xs text-slate-600">
            {booking.nights} Night(s) · {booking.roomCount} Room(s) ·{" "}
            {booking.adultCount} Adult(s)
            {booking.childCount > 0 ? `, ${booking.childCount} Child(ren)` : ""}
          </p>
          <p className="text-base font-extrabold text-slate-900 pt-1">
            Total Paid: {formatINR(booking.totalAmount)}
          </p>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600">
        <strong>Cancellation Policy:</strong> {booking.cancellationPolicy}
      </div>

      <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-slate-100">
        <div className="text-xs text-slate-500">
          Primary Guest: <strong>{booking.contactName}</strong> (
          {booking.contactEmail})
        </div>
        <button
          type="button"
          onClick={onPrintInvoice}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
        >
          <Printer className="w-4 h-4" />
          Print / Save Invoice PDF
        </button>
      </div>
    </div>
  );
}
