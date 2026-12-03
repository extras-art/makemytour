"use client";

import React from "react";
import { Receipt } from "lucide-react";
import { HotelFareSummaryDto } from "@/types";

interface HotelFareSummaryProps {
  summary: HotelFareSummaryDto;
}

function formatINR(val: number) {
  return `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function HotelFareSummary({ summary }: HotelFareSummaryProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
      <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5 pb-2 border-b border-slate-100">
        <Receipt className="w-4 h-4 text-blue-600" />
        Hotel Fare Breakdown
      </h3>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>
            Room Rate ({formatINR(summary.pricePerNight)} × {summary.nights}N ×{" "}
            {summary.roomCount}R)
          </span>
          <span className="font-medium text-slate-900">
            {formatINR(summary.baseAmount)}
          </span>
        </div>

        {summary.propertyDiscountAmount > 0 && (
          <div className="flex justify-between text-emerald-700">
            <span>Property Offer Discount</span>
            <span>-{formatINR(summary.propertyDiscountAmount)}</span>
          </div>
        )}

        {summary.couponDiscountAmount > 0 && (
          <div className="flex justify-between text-emerald-700">
            <span>Coupon Discount ({summary.couponCode})</span>
            <span>-{formatINR(summary.couponDiscountAmount)}</span>
          </div>
        )}

        <div className="flex justify-between text-slate-600">
          <span>Hotel GST ({summary.taxRatePercent}%)</span>
          <span>{formatINR(summary.taxAmount)}</span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Platform & Service Fee</span>
          <span>{formatINR(summary.serviceFee)}</span>
        </div>

        <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-extrabold text-slate-900">
          <span>Total Payable</span>
          <span className="text-blue-700">{formatINR(summary.totalAmount)}</span>
        </div>
      </div>
    </div>
  );
}
