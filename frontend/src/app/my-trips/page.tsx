"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Plane,
  Calendar,
  AlertCircle,
  Loader2,
  RefreshCw,
  ArrowRight,
  Receipt,
  XCircle,
  Building2,
} from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { BookingResponseDto, HotelBookingResponseDto, RefundDto } from "@/types";
import { fetchMyBookings, fetchMyRefunds, fetchRefundById } from "@/services/refundService";
import { fetchMyHotelBookings } from "@/services/hotelBookingService";
import { subscribeSse } from "@/lib/sseClient";
import CancellationModal from "@/features/refunds/CancellationModal";
import RefundStatusTracker from "@/features/refunds/RefundStatusTracker";
import HotelBookingCard from "@/features/hotels/HotelBookingCard";

function formatINR(amount: number) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDateTime(val: string) {
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function BookingStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    CONFIRMED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    PARTIALLY_CANCELLED: "bg-amber-50 text-amber-700 border-amber-200",
    CANCELLED: "bg-red-50 text-red-700 border-red-200",
    PAYMENT_FAILED: "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
        styles[status] || "bg-slate-100 text-slate-700 border-slate-200"
      }`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

export default function MyTripsPage() {
  const { user, token } = useSelector((s: RootState) => s.auth);
  const isAuthenticated = Boolean(user && token);
  const [bookings, setBookings] = useState<BookingResponseDto[]>([]);
  const [hotelBookings, setHotelBookings] = useState<HotelBookingResponseDto[]>([]);
  const [refunds, setRefunds] = useState<RefundDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"bookings" | "hotels" | "refunds">("bookings");
  const [cancelTarget, setCancelTarget] = useState<BookingResponseDto | null>(null);
  const [expandedBookingId, setExpandedBookingId] = useState<number | null>(null);
  const reqSeqRef = useRef(0);

  const loadData = useCallback(async (silent = false) => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    const seq = ++reqSeqRef.current;
    if (!silent) setLoading(true);
    setError(null);
    try {
      const [b, h, r] = await Promise.all([
        fetchMyBookings(),
        fetchMyHotelBookings(),
        fetchMyRefunds(),
      ]);
      if (seq !== reqSeqRef.current) return;
      setBookings(b);
      setHotelBookings(h);
      setRefunds(r);
    } catch (err: unknown) {
      if (seq !== reqSeqRef.current) return;
      if (!silent) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data
            ?.message || "Could not load your trips and refunds.";
        setError(msg);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  useEffect(() => {
    if (!isAuthenticated || !token) return;
    const unsubscribe = subscribeSse({
      path: "/api/refunds/events",
      token,
      onEvent: async (eventName, data) => {
        if (eventName !== "REFUND_STATUS_UPDATED") return;
        const refundId = Number(data.refundId);
        if (!Number.isNaN(refundId) && refundId > 0) {
          try {
            const [updatedRefund, latestBookings] = await Promise.all([
              fetchRefundById(refundId),
              fetchMyBookings(),
            ]);
            setRefunds((prev) => {
              const exists = prev.some((r) => r.id === updatedRefund.id);
              return exists
                ? prev.map((r) => (r.id === updatedRefund.id ? updatedRefund : r))
                : [updatedRefund, ...prev];
            });
            setBookings(latestBookings);
            return;
          } catch {
            // Fall through to full silent refresh
          }
        }
        loadData(true);
      },
      onReconnect: () => {
        loadData(true);
      },
    });
    return unsubscribe;
  }, [isAuthenticated, token, loadData]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
          <Briefcase className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Sign in to view My Trips
        </h1>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Access your confirmed flight bookings, request full or partial
          cancellations, and track your refunds in real time.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            Go to Home & Sign In
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Trips & Refunds</h1>
          <p className="text-sm text-slate-500">
            Signed in as {user?.name} ({user?.email})
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/flights/status#tracked"
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Tracked Flight Status
          </Link>
          <button
            onClick={() => loadData(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
        <button
          onClick={() => setActiveTab("bookings")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "bookings"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Flight Bookings ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab("hotels")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "hotels"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Hotel Bookings ({hotelBookings.length})
        </button>
        <button
          onClick={() => setActiveTab("refunds")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "refunds"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Refund Tracker ({refunds.length})
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading your trips...
        </div>
      ) : activeTab === "bookings" ? (
        bookings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <Plane className="w-10 h-10 text-slate-300 mx-auto" />
            <h2 className="text-lg font-semibold text-slate-800">
              No bookings found
            </h2>
            <p className="text-sm text-slate-500">
              Book a flight to manage your itinerary and refunds here.
            </p>
            <Link
              href="/flights"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Search Flights
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => {
              const bookingRefunds = refunds.filter((r) => r.bookingId === b.id);
              const hasActivePassenger = (b.passengers || []).some(
                (p) => (p.passengerStatus || "ACTIVE") === "ACTIVE"
              );
              const isDeparted = new Date(b.scheduledDeparture) <= new Date();
              const canCancel =
                (b.bookingStatus === "CONFIRMED" ||
                  b.bookingStatus === "PARTIALLY_CANCELLED") &&
                (b.paymentStatus === "SUCCESS" || b.paymentStatus === "PAID") &&
                hasActivePassenger &&
                !isDeparted;

              return (
                <div
                  key={b.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-semibold text-slate-500">
                          {b.bookingReference}
                        </span>
                        <BookingStatusBadge status={b.bookingStatus} />
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                          {b.cabinClass}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {b.originCity} ({b.originCode}) → {b.destinationCity} (
                        {b.destinationCode})
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-3 flex-wrap">
                        <span>
                          {b.airline} · {b.flightNumber}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          Departure: {formatDateTime(b.scheduledDeparture)}
                        </span>
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-slate-500">Total Paid</p>
                      <p className="text-xl font-bold text-slate-900">
                        {formatINR(b.totalPayable)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {b.paymentMethod || "Card"} · {b.paymentStatus}
                      </p>
                    </div>
                  </div>

                  {/* Passengers */}
                  <div className="flex flex-wrap gap-2">
                    {(b.passengers || []).map((p, i) => (
                      <div
                        key={p.id ?? i}
                        className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-2 ${
                          p.passengerStatus === "CANCELLED"
                            ? "bg-red-50/70 border-red-200 text-red-700 line-through"
                            : "bg-slate-50 border-slate-200 text-slate-700"
                        }`}
                      >
                        <span className="font-medium">{p.fullName}</span>
                        <span className="text-[10px] uppercase font-semibold">
                          ({p.passengerStatus || "ACTIVE"})
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <div className="text-xs text-slate-500">
                      Booked on {formatDateTime(b.createdAt)}
                      {isDeparted &&
                        b.bookingStatus === "CONFIRMED" &&
                        " · Flight already departed"}
                    </div>

                    <div className="flex items-center gap-2.5">
                      {bookingRefunds.length > 0 && (
                        <button
                          onClick={() =>
                            setExpandedBookingId(
                              expandedBookingId === b.id ? null : b.id
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          {expandedBookingId === b.id
                            ? "Hide Refund Details"
                            : `View Refund Details (${bookingRefunds.length})`}
                        </button>
                      )}

                      {canCancel && (
                        <button
                          onClick={() => setCancelTarget(b)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>

                  {expandedBookingId === b.id && bookingRefunds.length > 0 && (
                    <div className="space-y-3 pt-2">
                      {bookingRefunds.map((rf) => (
                        <RefundStatusTracker key={rf.id} refund={rf} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : activeTab === "hotels" ? (
        hotelBookings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h2 className="text-lg font-semibold text-slate-800">
              No hotel bookings found
            </h2>
            <p className="text-sm text-slate-500">
              Explore hotels and resorts across India to book your stay.
            </p>
            <Link
              href="/hotels"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Browse Hotels
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {hotelBookings.map((hb) => (
              <HotelBookingCard key={hb.id} booking={hb} />
            ))}
          </div>
        )
      ) : refunds.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-2">
          <Receipt className="w-10 h-10 text-slate-300 mx-auto" />
          <h2 className="text-lg font-semibold text-slate-800">
            No refunds requested yet
          </h2>
          <p className="text-sm text-slate-500">
            Cancelled bookings and their live refund progress will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {refunds.map((rf) => (
            <RefundStatusTracker key={rf.id} refund={rf} />
          ))}
        </div>
      )}

      {cancelTarget && (
        <CancellationModal
          booking={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onCancelled={() => {
            loadData();
          }}
        />
      )}
    </div>
  );
}
