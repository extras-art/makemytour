"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Tag,
  Lock,
  AlertTriangle,
  CreditCard,
  Smartphone,
  Landmark,
  AlertCircle,
} from "lucide-react";
import FlightsTabShell from "@/components/layout/FlightsTabShell";
import { RootState } from "@/store/store";
import { setCouponCode, setLockCode } from "@/store/bookingSlice";
import {
  createBookingApi,
  fetchActiveCoupons,
  previewBookingFare,
  simulateBookingPaymentApi,
} from "@/services/bookingService";
import { CouponDto, FareSummaryDto } from "@/types";
import { formatTime } from "@/lib/formatters";
import { subscribeSse } from "@/lib/sseClient";

export default function BillingPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const draft = useSelector((s: RootState) => s.booking);

  const [summary, setSummary] = useState<FareSummaryDto | null>(null);
  const [coupons, setCoupons] = useState<CouponDto[]>([]);
  const [couponInput, setCouponInput] = useState(draft.couponCode || "");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD" | "NET_BANKING">("UPI");
  const [simOutcome, setSimOutcome] = useState<"SUCCESS" | "FAILED" | "CANCELLED">("SUCCESS");
  const [lockWarning, setLockWarning] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const seatIds = draft.passengers
    .map((p) => p.seatId)
    .filter((id): id is number => Boolean(id));

  const loadPreview = useCallback(
    async (couponToApply?: string | null, lockToUse?: string | null) => {
      if (!draft.flightId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await previewBookingFare({
          flightId: draft.flightId,
          cabinClass: draft.cabinClass,
          passengerCount: draft.passengerCount,
          lockCode: lockToUse !== undefined ? lockToUse : draft.lockCode,
          couponCode: couponToApply !== undefined ? couponToApply : draft.couponCode,
          seatIds,
        });
        setSummary(res);
      } catch (err: any) {
        const msg = err?.response?.data?.message || "Failed to load fare summary.";
        // If price freeze expired, clear it and retrieve latest fare with a clear warning
        if (msg.toLowerCase().includes("freeze") && msg.toLowerCase().includes("expired")) {
          setLockWarning("Your price freeze has expired. Displaying the latest available fare.");
          dispatch(setLockCode(null));
          try {
            const fresh = await previewBookingFare({
              flightId: draft.flightId,
              cabinClass: draft.cabinClass,
              passengerCount: draft.passengerCount,
              lockCode: null,
              couponCode: couponToApply !== undefined ? couponToApply : draft.couponCode,
              seatIds,
            });
            setSummary(fresh);
          } catch (innerErr: any) {
            setError(innerErr?.response?.data?.message || "Unable to calculate fare.");
          }
        } else {
          setError(msg);
        }
      } finally {
        setLoading(false);
      }
    },
    [draft.flightId, draft.cabinClass, draft.passengerCount, draft.lockCode, draft.couponCode, seatIds.join(","), dispatch]
  );

  useEffect(() => {
    if (!draft.flightId) {
      setLoading(false);
      return;
    }
    loadPreview();
    fetchActiveCoupons().then(setCoupons).catch(() => {});
    const unsubscribe = subscribeSse({
      path: "/api/pricing/events",
      onEvent: (eventName) => {
        if (eventName === "PRICING_UPDATED") {
          loadPreview();
        }
      },
      onReconnect: () => {
        loadPreview();
      },
    });
    return unsubscribe;
  }, [draft.flightId, loadPreview]);

  if (!draft.flightId || !draft.contactEmail) {
    return (
      <FlightsTabShell>
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center max-w-lg mx-auto">
          <p className="text-sm font-bold text-slate-900">Booking details incomplete</p>
          <p className="text-xs text-slate-500 mt-1">
            Please select a flight and enter passenger details first.
          </p>
          <Link
            href="/flights"
            className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
          >
            Search Flights
          </Link>
        </div>
      </FlightsTabShell>
    );
  }

  const handleApplyCoupon = async (code: string) => {
    setCouponInput(code);
    dispatch(setCouponCode(code || null));
    await loadPreview(code || null);
  };

  const handlePayNow = async () => {
    if (!summary) return;
    setError(null);
    setPaying(true);
    try {
      const created = await createBookingApi({
        flightId: draft.flightId!,
        cabinClass: draft.cabinClass,
        lockCode: summary.priceFreezeApplied ? summary.lockCode : null,
        couponCode: summary.couponCode,
        contactEmail: draft.contactEmail,
        contactPhone: draft.contactPhone,
        passengers: draft.passengers,
      });

      const paid = await simulateBookingPaymentApi(created.id, {
        paymentMethod,
        outcome: simOutcome,
      });

      if (paid.bookingStatus !== "CONFIRMED") {
        setError(
          `Simulated payment ${paid.paymentStatus?.toLowerCase()}. No seats were deducted and no charge was made.`
        );
        return;
      }

      router.push(`/flights/confirmation/${paid.id}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Booking or payment failed.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <FlightsTabShell>
      <div className="space-y-6">
        <Link
          href="/flights/passenger-details"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Passenger Details</span>
        </Link>

        {lockWarning && (
          <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{lockWarning}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Passengers, Coupons, Demo Payment */}
          <div className="lg:col-span-7 space-y-6">
            {/* Passenger & Contact Review */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Passenger &amp; Contact Summary</h2>
                <Link
                  href="/flights/passenger-details"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Edit
                </Link>
              </div>
              <div className="space-y-2 text-xs">
                {draft.passengers.map((p, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    <span className="font-semibold text-slate-800">
                      {idx + 1}. {p.fullName}
                    </span>
                    <span className="text-slate-500">
                      {p.age} yrs • {p.gender}
                    </span>
                  </div>
                ))}
              </div>
              <div className="text-xs text-slate-600 flex flex-wrap gap-4 pt-1">
                <span>
                  Email: <strong className="text-slate-800">{draft.contactEmail}</strong>
                </span>
                <span>
                  Mobile: <strong className="text-slate-800">{draft.contactPhone}</strong>
                </span>
              </div>
            </div>

            {/* Coupons & Offers */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900">Coupons &amp; Offers</h2>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code (e.g., MMTFIRST)"
                  className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() => handleApplyCoupon(couponInput)}
                  className="px-4 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  Apply
                </button>
                {summary?.couponCode && (
                  <button
                    type="button"
                    onClick={() => handleApplyCoupon("")}
                    className="px-3 h-10 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Remove
                  </button>
                )}
              </div>

              {coupons.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {coupons.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        summary?.couponCode === c.code
                          ? "border-blue-600 bg-blue-50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-xs font-bold text-blue-700">{c.code}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                        {c.description}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Simulated Payment */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Demo Payment Method (Simulated)
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                  No real charge
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: "UPI" as const, label: "UPI (Simulated)", icon: Smartphone },
                  { id: "CARD" as const, label: "Credit / Debit Card", icon: CreditCard },
                  { id: "NET_BANKING" as const, label: "Net Banking", icon: Landmark },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`p-3.5 rounded-xl border text-left flex items-center gap-2.5 text-xs font-semibold transition-colors ${
                        paymentMethod === opt.id
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-700">
                  Demo Payment Outcome (for testing):
                </span>
                <div className="flex items-center gap-3">
                  {(["SUCCESS", "FAILED", "CANCELLED"] as const).map((o) => (
                    <label key={o} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="simOutcome"
                        checked={simOutcome === o}
                        onChange={() => setSimOutcome(o)}
                        className="accent-blue-600"
                      />
                      <span className="font-semibold text-slate-700">{o}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Fare Breakdown & Pay Now */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4 sticky top-20">
              {loading || !summary ? (
                <p className="text-xs text-slate-500">Calculating fare breakdown...</p>
              ) : (
                <>
                  <div className="pb-4 border-b border-slate-100">
                    <p className="text-xs font-semibold text-blue-600 uppercase">
                      {summary.airline} • {summary.flightNumber}
                    </p>
                    <p className="text-base font-bold text-slate-900 mt-0.5">
                      {summary.originCity} ({summary.originCode}) → {summary.destinationCity} (
                      {summary.destinationCode})
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatTime(summary.scheduledDeparture)} –{" "}
                      {formatTime(summary.scheduledArrival)} • {summary.passengerCount}{" "}
                      {summary.passengerCount === 1 ? "traveller" : "travellers"}
                    </p>
                  </div>

                  {summary.priceFreezeApplied && (
                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>
                        Price Freeze active: locked at ₹
                        {Number(summary.lockedUnitFare).toLocaleString("en-IN")} / traveller
                      </span>
                    </div>
                  )}

                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        Base Airfare ({summary.passengerCount} × ₹
                        {Number(summary.baseFareUnit).toLocaleString("en-IN")})
                      </span>
                      <span className="font-semibold text-slate-900">
                        ₹{Number(summary.baseFareTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-600">Dynamic Pricing Adjustment</span>
                      <span
                        className={`font-semibold ${
                          summary.dynamicAdjustmentTotal > 0
                            ? "text-amber-700"
                            : summary.dynamicAdjustmentTotal < 0
                            ? "text-emerald-700"
                            : "text-slate-700"
                        }`}
                      >
                        {summary.dynamicAdjustmentTotal >= 0 ? "+" : "-"}₹
                        {Math.abs(Number(summary.dynamicAdjustmentTotal)).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>

                    <div className="flex justify-between pt-2 border-t border-slate-100 font-semibold">
                      <span className="text-slate-800">Airfare Subtotal</span>
                      <span className="text-slate-900">
                        ₹{Number(summary.subtotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    {summary.discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Coupon Discount ({summary.couponCode})</span>
                        <span>
                          -₹{Number(summary.discountAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <span className="text-slate-600">Passenger Service Fee</span>
                      <span className="font-semibold text-slate-900">
                        ₹
                        {Number(summary.passengerServiceFee).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-600">Convenience Fee</span>
                      <span className="font-semibold text-slate-900">
                        ₹
                        {Number(summary.convenienceFee).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        GST ({summary.gstRatePercent}% on taxable fare &amp; fee)
                      </span>
                      <span className="font-semibold text-slate-900">
                        ₹{Number(summary.gstAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    {Number(summary.seatChargesTotal || 0) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-slate-600">Seat Selection Charges</span>
                        <span className="font-semibold text-slate-900">
                          ₹{Number(summary.seatChargesTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-extrabold text-slate-900">
                      <span>Total Payable</span>
                      <span className="text-blue-600">
                        ₹{Number(summary.totalPayable).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={paying}
                    onClick={handlePayNow}
                    className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors disabled:opacity-60"
                  >
                    {paying
                      ? "Processing Simulated Payment..."
                      : `Pay Now (₹${Number(summary.totalPayable).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })})`}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </FlightsTabShell>
  );
}
