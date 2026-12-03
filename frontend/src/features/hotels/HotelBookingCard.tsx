"use client";

import React from "react";
import Link from "next/link";
import { Building2, Calendar, MapPin, Receipt, Eye } from "lucide-react";
import { HotelBookingResponseDto } from "@/types";

interface HotelBookingCardProps {
  booking: HotelBookingResponseDto;
}

function formatINR(val: number) {
  return `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function HotelBookingCard({ booking }: HotelBookingCardProps) {
  const statusStyles: Record<string, string> = {
    CONFIRMED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    PENDING_PAYMENT: "bg-amber-50 text-amber-700 border-amber-200",
    FAILED: "bg-red-50 text-red-700 border-red-200",
    CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono font-semibold text-slate-500">
              {booking.bookingReference}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                statusStyles[booking.bookingStatus] ||
                "bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              {booking.bookingStatus.replace(/_/g, " ")}
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
              Payment: {booking.paymentStatus}
            </span>
          </div>

          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
            {booking.hotelName}
          </h3>

          <p className="text-xs text-slate-500 flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {booking.hotelLocality}, {booking.hotelCity}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {booking.checkIn} → {booking.checkOut} ({booking.nights}N ·{" "}
              {booking.roomCount}R · {booking.adultCount + booking.childCount}{" "}
              Guests)
            </span>
          </p>

          <p className="text-xs font-medium text-slate-700">
            Room: {booking.roomName} ({booking.mealPlan})
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500">Amount Paid</p>
          <p className="text-xl font-bold text-slate-900">
            {formatINR(booking.totalAmount)}
          </p>
          <p className="text-[11px] text-slate-400">
            {booking.paymentMethod || "Pending"}
          </p>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-600">
        <strong>Property Cancellation Policy:</strong>{" "}
        {booking.cancellationPolicy}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <span className="text-xs text-slate-500">
          Primary Guest: {booking.contactName}
        </span>

        <div className="flex items-center gap-2">
          <Link
            href={`/hotels/confirmation/${booking.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Eye className="w-3.5 h-3.5" />
            View Details
          </Link>
          <Link
            href={`/hotels/confirmation/${booking.id}#invoice`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Receipt className="w-3.5 h-3.5" />
            Invoice
          </Link>
        </div>
      </div>
    </div>
  );
}
