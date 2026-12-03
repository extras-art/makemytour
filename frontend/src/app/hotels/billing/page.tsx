"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Loader2, AlertCircle, Building2, Calendar } from "lucide-react";
import { RootState } from "@/store/store";
import { setHotelCouponCode } from "@/store/hotelBookingSlice";
import { fetchHotelCoupons } from "@/services/hotelService";
import {
  createHotelBookingApi,
  previewHotelBooking,
  simulateHotelPaymentApi,
} from "@/services/hotelBookingService";
import { HotelCouponDto, HotelFareSummaryDto } from "@/types";
import HotelFareSummary from "@/features/hotels/HotelFareSummary";
import HotelCouponInput from "@/features/hotels/HotelCouponInput";
import HotelPaymentForm from "@/features/hotels/HotelPaymentForm";

export default function HotelBillingPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const draft = useSelector((s: RootState) => s.hotelBooking);

  const [summary, setSummary] = useState<HotelFareSummaryDto | null>(null);
  const [coupons, setCoupons] = useState<HotelCouponDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPreview = useCallback(
    async (couponOverride?: string | null) => {
      if (!draft.hotelId || !draft.roomTypeId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await previewHotelBooking({
          hotelId: draft.hotelId,
          roomTypeId: draft.roomTypeId,
          checkIn: draft.checkIn,
          checkOut: draft.checkOut,
          roomCount: draft.roomCount,
          adultCount: draft.adultCount,
          childCount: draft.childCount,
          couponCode:
            couponOverride !== undefined ? couponOverride : draft.couponCode,
        });
        setSummary(res);
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || "Failed to calculate hotel fare.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [
      draft.hotelId,
      draft.roomTypeId,
      draft.checkIn,
      draft.checkOut,
      draft.roomCount,
      draft.adultCount,
      draft.childCount,
      draft.couponCode,
    ]
  );

  useEffect(() => {
    if (!draft.hotelId || !draft.roomTypeId) {
      setLoading(false);
      return;
    }
    loadPreview();
    fetchHotelCoupons().then(setCoupons).catch(() => {});
  }, [draft.hotelId, draft.roomTypeId, loadPreview]);

  if (!draft.hotelId || !draft.roomTypeId || !draft.contactEmail) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">
          Hotel booking details incomplete
        </h1>
        <p className="text-sm text-slate-600">
          Please select a hotel room and enter guest details first.
        </p>
        <Link
          href="/hotels"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
        >
          Back to Hotels
        </Link>
      </div>
    );
  }

  const handleApplyCoupon = async (code: string | null) => {
    const res = await previewHotelBooking({
      hotelId: draft.hotelId!,
      roomTypeId: draft.roomTypeId!,
      checkIn: draft.checkIn,
      checkOut: draft.checkOut,
      roomCount: draft.roomCount,
      adultCount: draft.adultCount,
      childCount: draft.childCount,
      couponCode: code,
    });
    setSummary(res);
    dispatch(setHotelCouponCode(res.couponCode));
  };

  const handlePay = async (payInput: {
    paymentMethod: "UPI" | "CARD" | "NET_BANKING";
    outcome: "SUCCESS" | "FAILED" | "CANCELLED";
  }) => {
    setError(null);
    try {
      const booking = await createHotelBookingApi({
        hotelId: draft.hotelId!,
        roomTypeId: draft.roomTypeId!,
        checkIn: draft.checkIn,
        checkOut: draft.checkOut,
        roomCount: draft.roomCount,
        adultCount: draft.adultCount,
        childCount: draft.childCount,
        couponCode: summary?.couponCode ?? draft.couponCode,
        contactName: draft.contactName,
        contactEmail: draft.contactEmail,
        contactPhone: draft.contactPhone,
        specialRequests: draft.specialRequests || undefined,
        upgradedFromRoomName: draft.upgradedFromRoomName || undefined,
        preferenceSnapshot: draft.preferenceSnapshot || undefined,
        guests: draft.guests,
      });

      const paid = await simulateHotelPaymentApi(booking.id, payInput);
      router.push(`/hotels/confirmation/${paid.id}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Payment simulation failed.";
      setError(msg);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <Link
        href="/hotels/guest-details"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Guest Details
      </Link>

      <h1 className="text-2xl font-extrabold text-slate-900">
        Review & Complete Hotel Payment
      </h1>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {loading && !summary ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          Preparing hotel fare summary...
        </div>
      ) : summary ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Booking & Guest Summary */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    {summary.hotelName}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {summary.hotelAddress}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    summary.available
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {summary.available
                    ? `${summary.availableRooms} room(s) available`
                    : "Sold out"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs">
                <div>
                  <p className="text-slate-400 font-semibold uppercase">
                    Check-In
                  </p>
                  <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    {summary.checkIn}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-semibold uppercase">
                    Check-Out
                  </p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {summary.checkOut}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-semibold uppercase">Stay</p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {summary.nights} Night(s) · {summary.roomCount} Room(s)
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-semibold uppercase">
                    Guests
                  </p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {summary.adultCount}A
                    {summary.childCount > 0 ? `, ${summary.childCount}C` : ""}
                  </p>
                </div>
              </div>

              <div className="text-xs space-y-1 text-slate-700">
                <p>
                  <strong>Room Type:</strong> {summary.roomName} (
                  {summary.mealPlan})
                </p>
                <p>
                  <strong>Primary Contact:</strong> {draft.contactName} ·{" "}
                  {draft.contactEmail} · {draft.contactPhone}
                </p>
                {draft.specialRequests && (
                  <p>
                    <strong>Special Requests:</strong> {draft.specialRequests}
                  </p>
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600">
                <strong>Cancellation Policy:</strong>{" "}
                {summary.cancellationPolicy}
              </div>
            </div>

            <HotelCouponInput
              coupons={coupons}
              appliedCode={summary.couponCode}
              onApply={handleApplyCoupon}
            />
          </div>

          {/* RIGHT: Fare Breakdown & Payment */}
          <div className="lg:col-span-5 space-y-5">
            <HotelFareSummary summary={summary} />
            <HotelPaymentForm
              totalAmount={summary.totalAmount}
              disabled={!summary.available}
              onPay={handlePay}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
