"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Printer, Plane, AlertCircle } from "lucide-react";
import FlightsTabShell from "@/components/layout/FlightsTabShell";
import { fetchBookingInvoice } from "@/services/bookingService";
import { InvoiceDto } from "@/types";
import { formatDate, formatTime } from "@/lib/formatters";

export default function BookingConfirmationPage() {
  const params = useParams<{ bookingId: string }>();
  const bookingId = Number(params?.bookingId);

  const [invoice, setInvoice] = useState<InvoiceDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId || isNaN(bookingId)) {
      setError("Invalid booking ID.");
      setLoading(false);
      return;
    }
    fetchBookingInvoice(bookingId)
      .then(setInvoice)
      .catch((err) => {
        setError(err?.response?.data?.message || "Unable to load booking invoice.");
      })
      .finally(() => setLoading(false));
  }, [bookingId]);

  return (
    <FlightsTabShell>
      <div className="max-w-3xl mx-auto space-y-6">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            Loading booking confirmation and invoice...
          </div>
        ) : error || !invoice ? (
          <div className="bg-white rounded-xl border border-red-200 p-8 text-center text-sm text-red-700 flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error || "Invoice unavailable."}</span>
          </div>
        ) : (
          <>
            {/* Confirmation Banner (hidden when printing) */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 print:hidden">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
                <div>
                  <h2 className="text-lg font-bold text-emerald-900">Booking Confirmed!</h2>
                  <p className="text-xs text-emerald-800">
                    Booking Reference: <strong>{invoice.bookingReference}</strong> • Payment{" "}
                    <strong>{invoice.paymentStatus}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save Invoice PDF</span>
              </button>
            </div>

            {/* Printable Invoice */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 bg-blue-600 text-white rounded-lg">
                    <Plane className="w-5 h-5" />
                  </span>
                  <div>
                    <h1 className="text-xl font-extrabold text-slate-900">
                      MakeMy<span className="text-blue-600">Tour</span>
                    </h1>
                    <p className="text-xs text-slate-500">Tax Invoice &amp; E-Ticket Receipt</p>
                  </div>
                </div>
                <div className="text-right text-xs space-y-0.5">
                  <p className="font-bold text-slate-900">Invoice: {invoice.invoiceNumber}</p>
                  <p className="text-slate-600">Booking Ref: {invoice.bookingReference}</p>
                  <p className="text-slate-500">Date: {formatDate(invoice.invoiceDate)}</p>
                </div>
              </div>

              {/* Flight & Route Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <p className="text-slate-400 font-semibold uppercase text-[10px]">Flight</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">
                    {invoice.airline} ({invoice.flightNumber})
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    Cabin: {invoice.cabinClass.replace("_", " ")}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-slate-400 font-semibold uppercase text-[10px]">Schedule</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">
                    {invoice.origin} → {invoice.destination}
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    {formatDate(invoice.departureTime)} • {formatTime(invoice.departureTime)} –{" "}
                    {formatTime(invoice.arrivalTime)}
                  </p>
                </div>
              </div>

              {/* Passengers */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Passengers
                </h3>
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs">
                  {invoice.passengers.map((p, idx) => (
                    <div key={idx} className="px-4 py-2.5 flex justify-between">
                      <span className="font-semibold text-slate-800">
                        {idx + 1}. {p.fullName}
                        {p.seatNumber && (
                          <span className="ml-2 px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[11px] font-bold">
                            Seat {p.seatNumber}
                          </span>
                        )}
                      </span>
                      <span className="text-slate-500">
                        {p.age} yrs • {p.gender}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 mt-2">
                  Contact: {invoice.contactEmail} • {invoice.contactPhone}
                </p>
              </div>

              {/* Fare & Tax Breakdown */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Fare &amp; Payment Breakdown
                </h3>
                <div className="space-y-2 text-xs border-t border-slate-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Base Airfare</span>
                    <span className="font-semibold text-slate-900">
                      ₹{Number(invoice.baseFare).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Dynamic Pricing Adjustment</span>
                    <span className="font-semibold text-slate-900">
                      {invoice.dynamicAdjustment >= 0 ? "+" : "-"}₹
                      {Math.abs(Number(invoice.dynamicAdjustment)).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  {invoice.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Coupon Discount ({invoice.couponCode})</span>
                      <span>
                        -₹
                        {Number(invoice.discountAmount).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-600">Passenger Service Fee</span>
                    <span className="font-semibold text-slate-900">
                      ₹
                      {Number(invoice.passengerServiceFee).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Convenience Fee</span>
                    <span className="font-semibold text-slate-900">
                      ₹
                      {Number(invoice.convenienceFee).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">GST (Applicable Charges)</span>
                    <span className="font-semibold text-slate-900">
                      ₹{Number(invoice.taxes).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  {Number(invoice.seatChargesTotal || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Seat Selection Charges</span>
                      <span className="font-semibold text-slate-900">
                        ₹{Number(invoice.seatChargesTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-extrabold text-slate-900">
                    <span>Total Paid ({invoice.paymentMethod})</span>
                    <span className="text-blue-600">
                      ₹{Number(invoice.totalPaid).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Payment Reference: {invoice.paymentReference} • Status: {invoice.paymentStatus}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <Link href="/flights" className="text-xs font-semibold text-blue-600 hover:underline">
                Search Another Flight
              </Link>
              <Link
                href={`/flights/status?flightNumber=${encodeURIComponent(invoice.flightNumber)}`}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Track Live Status for {invoice.flightNumber}
              </Link>
            </div>
          </>
        )}
      </div>
    </FlightsTabShell>
  );
}
