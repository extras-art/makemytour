"use client";

import React from "react";
import { HotelInvoiceDto } from "@/types";

interface HotelInvoiceProps {
  invoice: HotelInvoiceDto;
}

function formatINR(val: number) {
  return `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function HotelInvoice({ invoice }: HotelInvoiceProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xl font-extrabold text-blue-700">
            MakeMyTour Hotel Tax Invoice
          </p>
          <p className="text-xs text-slate-500">
            Invoice No: <span className="font-mono font-bold">{invoice.invoiceNumber}</span>
          </p>
        </div>
        <div className="text-right text-xs text-slate-600">
          <p>
            Booking Ref:{" "}
            <span className="font-mono font-bold text-slate-900">
              {invoice.bookingReference}
            </span>
          </p>
          <p>Date: {invoice.invoiceDate?.slice(0, 10)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="space-y-1">
          <p className="font-bold uppercase text-slate-400">Property Details</p>
          <p className="text-sm font-bold text-slate-900">{invoice.hotelName}</p>
          <p className="text-slate-600">{invoice.hotelAddress}</p>
          <p className="text-slate-700">
            {invoice.roomName}
            {invoice.roomCategory ? ` (${invoice.roomCategory})` : ""} (
            {invoice.mealPlan})
          </p>
          {(invoice.bedConfiguration || invoice.roomView) && (
            <p className="text-slate-500">
              {invoice.bedConfiguration}
              {invoice.roomView ? ` · ${invoice.roomView}` : ""}
            </p>
          )}
          {invoice.upgradedFromRoomName && (
            <p className="text-blue-700 font-medium">
              Upgraded from {invoice.upgradedFromRoomName}
            </p>
          )}
        </div>
        <div className="space-y-1 sm:text-right">
          <p className="font-bold uppercase text-slate-400">Billed To</p>
          <p className="text-sm font-bold text-slate-900">
            {invoice.contactName}
          </p>
          <p className="text-slate-600">{invoice.contactEmail}</p>
          <p className="text-slate-600">{invoice.contactPhone}</p>
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
            <tr>
              <th className="py-2.5 px-4">Description</th>
              <th className="py-2.5 px-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="py-2.5 px-4">
                Room Charges ({formatINR(invoice.pricePerNight)} ×{" "}
                {invoice.nights} nights × {invoice.roomCount} room(s))
              </td>
              <td className="py-2.5 px-4 text-right font-medium">
                {formatINR(invoice.baseAmount)}
              </td>
            </tr>
            {invoice.propertyDiscountAmount > 0 && (
              <tr className="text-emerald-700">
                <td className="py-2.5 px-4">Property Offer Discount</td>
                <td className="py-2.5 px-4 text-right">
                  -{formatINR(invoice.propertyDiscountAmount)}
                </td>
              </tr>
            )}
            {invoice.couponDiscountAmount > 0 && (
              <tr className="text-emerald-700">
                <td className="py-2.5 px-4">
                  Coupon Discount ({invoice.couponCode})
                </td>
                <td className="py-2.5 px-4 text-right">
                  -{formatINR(invoice.couponDiscountAmount)}
                </td>
              </tr>
            )}
            <tr>
              <td className="py-2.5 px-4">Hotel GST</td>
              <td className="py-2.5 px-4 text-right">
                {formatINR(invoice.taxAmount)}
              </td>
            </tr>
            <tr>
              <td className="py-2.5 px-4">Platform & Service Fee</td>
              <td className="py-2.5 px-4 text-right">
                {formatINR(invoice.serviceFee)}
              </td>
            </tr>
            <tr className="bg-slate-50 font-extrabold text-sm text-slate-900">
              <td className="py-3 px-4">
                Total ({invoice.paymentMethod} · {invoice.paymentStatus} ·{" "}
                {invoice.paymentReference})
              </td>
              <td className="py-3 px-4 text-right">
                {formatINR(invoice.totalPaid)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-slate-500">
        <strong>Cancellation Policy:</strong> {invoice.cancellationPolicy}
      </p>
    </div>
  );
}
