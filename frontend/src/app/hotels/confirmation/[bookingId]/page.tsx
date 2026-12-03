"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import {
  fetchHotelBooking,
  fetchHotelInvoice,
} from "@/services/hotelBookingService";
import { HotelBookingResponseDto, HotelInvoiceDto } from "@/types";
import HotelBookingConfirmation from "@/features/hotels/HotelBookingConfirmation";
import HotelInvoice from "@/features/hotels/HotelInvoice";

export default function HotelConfirmationPage() {
  const params = useParams<{ bookingId: string }>();
  const bookingId = Number(params?.bookingId);

  const [booking, setBooking] = useState<HotelBookingResponseDto | null>(null);
  const [invoice, setInvoice] = useState<HotelInvoiceDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId || Number.isNaN(bookingId)) {
      setError("Invalid hotel booking ID.");
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all([fetchHotelBooking(bookingId), fetchHotelInvoice(bookingId)])
      .then(([b, inv]) => {
        if (!active) return;
        setBooking(b);
        setInvoice(inv);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message ||
              "Unable to load hotel booking confirmation."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [bookingId]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <Link
          href="/hotels"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Browse More Hotels
        </Link>
        <Link
          href="/my-trips"
          className="text-sm font-semibold text-slate-700 hover:text-blue-600"
        >
          Go to My Trips →
        </Link>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          Loading hotel confirmation & invoice...
        </div>
      ) : error || !booking ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {error || "Booking not found."}
        </div>
      ) : (
        <>
          <HotelBookingConfirmation
            booking={booking}
            onPrintInvoice={() => window.print()}
          />
          {invoice && (
            <div id="invoice">
              <HotelInvoice invoice={invoice} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
