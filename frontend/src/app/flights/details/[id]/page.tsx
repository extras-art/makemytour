"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { ArrowLeft, ArrowRight, Plane, Clock, AlertCircle } from "lucide-react";
import FlightsTabShell from "@/components/layout/FlightsTabShell";
import api from "@/services/api";
import { fetchPriceBreakdown, fetchPriceHistory } from "@/services/pricingService";
import { setBookingSelection } from "@/store/bookingSlice";
import {
  FlightSearchResultDto,
  PriceBreakdownDto,
  PriceFreezeDto,
  PriceHistoryResponseDto,
} from "@/types";
import { formatDate, formatDuration, formatTime } from "@/lib/formatters";
import { subscribeSse } from "@/lib/sseClient";
import PriceTransparencyCard from "@/features/pricing/PriceTransparencyCard";
import PriceHistoryChart from "@/features/pricing/PriceHistoryChart";
import PriceFreezeWidget from "@/features/pricing/PriceFreezeWidget";
import ReviewSection from "@/features/reviews/ReviewSection";

export default function FlightDetailsPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useDispatch();

  const flightId = Number(params?.id);
  const cabinClass = searchParams?.get("cabinClass") || "ECONOMY";
  const passengers = Math.max(1, Math.min(9, Number(searchParams?.get("passengers") || 1)));

  const [flight, setFlight] = useState<FlightSearchResultDto | null>(null);
  const [breakdown, setBreakdown] = useState<PriceBreakdownDto | null>(null);
  const [history, setHistory] = useState<PriceHistoryResponseDto | null>(null);
  const [days, setDays] = useState<number>(14);
  const [activeFreeze, setActiveFreeze] = useState<PriceFreezeDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reqSeqRef = useRef(0);

  const loadFlightData = useCallback(
    async (silent = false) => {
      if (!flightId || isNaN(flightId)) {
        setError("Invalid flight identifier.");
        setLoading(false);
        return;
      }
      const seq = ++reqSeqRef.current;
      if (!silent) setLoading(true);
      try {
        const [flightRes, bdRes, histRes] = await Promise.all([
          api.get<FlightSearchResultDto>(`/api/flights/${flightId}`, { params: { cabinClass } }),
          fetchPriceBreakdown(flightId, cabinClass),
          fetchPriceHistory(flightId, days, cabinClass),
        ]);
        if (seq !== reqSeqRef.current) return;
        setFlight(flightRes.data);
        setBreakdown(bdRes);
        setHistory(histRes);
      } catch (err: any) {
        if (seq !== reqSeqRef.current) return;
        if (!silent) {
          setError(err?.response?.data?.message || "Unable to load flight details.");
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [flightId, cabinClass, days]
  );

  useEffect(() => {
    loadFlightData(false);
  }, [loadFlightData]);

  useEffect(() => {
    if (!flightId || isNaN(flightId)) return;
    const unsubscribe = subscribeSse({
      path: "/api/pricing/events",
      onEvent: (eventName) => {
        if (eventName === "PRICING_UPDATED") {
          loadFlightData(true);
        }
      },
      onReconnect: () => {
        loadFlightData(true);
      },
    });
    return unsubscribe;
  }, [flightId, loadFlightData]);

  const handleLockChanged = useCallback((freeze: PriceFreezeDto | null) => {
    setActiveFreeze(freeze);
  }, []);

  const handleContinue = () => {
    if (!flight) return;
    dispatch(
      setBookingSelection({
        flightId: flight.id,
        cabinClass,
        passengerCount: passengers,
        lockCode: activeFreeze?.active ? activeFreeze.lockCode : null,
      })
    );
    router.push("/flights/passenger-details");
  };

  return (
    <FlightsTabShell>
      <div className="space-y-6">
        <Link
          href="/flights"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Flight Search</span>
        </Link>

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            Loading flight details and dynamic pricing...
          </div>
        ) : error || !flight || !breakdown ? (
          <div className="bg-white rounded-xl border border-red-200 p-8 text-center text-sm text-red-700 flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error || "Flight not found."}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-6">
              {/* Selected Flight Summary */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="p-2.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
                      <Plane className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        {flight.airline} • {flight.flightNumber}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {formatDate(flight.scheduledDeparture)} • {cabinClass.replace("_", " ")} •{" "}
                        {flight.availableSeats} seats left
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      {activeFreeze?.active ? "Locked Fare / Traveller" : "Current Fare / Traveller"}
                    </p>
                    <p className="text-2xl font-extrabold text-blue-600">
                      ₹
                      {Number(
                        activeFreeze?.active ? activeFreeze.lockedUnitFare : breakdown.currentFare
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <div className="pt-5 grid grid-cols-3 gap-4 items-center">
                  <div>
                    <p className="text-lg font-bold text-slate-900">
                      {formatTime(flight.scheduledDeparture)}
                    </p>
                    <p className="text-xs font-semibold text-slate-700">
                      {flight.originCity} ({flight.originCode})
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {flight.terminal} • {flight.gate}
                    </p>
                  </div>

                  <div className="text-center">
                    <p className="text-xs text-slate-500 font-medium inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDuration(flight.durationMinutes)}
                    </p>
                    <div className="h-0.5 bg-slate-200 my-2" />
                    <p className="text-[11px] text-slate-400">Non-stop</p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-bold text-slate-900">
                      {formatTime(flight.scheduledArrival)}
                    </p>
                    <p className="text-xs font-semibold text-slate-700">
                      {flight.destinationCity} ({flight.destinationCode})
                    </p>
                  </div>
                </div>
              </div>

              {/* Why This Price? */}
              <PriceTransparencyCard breakdown={breakdown} />

              {/* Price History Graph */}
              {history && (
                <PriceHistoryChart history={history} days={days} onDaysChange={setDays} />
              )}

              {/* Traveller Reviews & Ratings */}
              <ReviewSection targetType="FLIGHT" targetId={flight.id} />
            </div>

            {/* Right Sidebar: Freeze Price & Continue */}
            <div className="space-y-6">
              <PriceFreezeWidget
                flightId={flight.id}
                cabinClass={cabinClass}
                currentFare={breakdown.currentFare}
                availableSeats={flight.availableSeats}
                onLockChanged={handleLockChanged}
              />

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-900">Ready to Book?</h3>
                <div className="text-xs text-slate-600 space-y-1.5">
                  <div className="flex justify-between">
                    <span>Travellers:</span>
                    <span className="font-semibold text-slate-900">{passengers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cabin Class:</span>
                    <span className="font-semibold text-slate-900">
                      {cabinClass.replace("_", " ")}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-100">
                    <span className="font-semibold text-slate-800">Estimated Airfare:</span>
                    <span className="font-bold text-blue-600">
                      ₹
                      {(
                        Number(
                          activeFreeze?.active ? activeFreeze.lockedUnitFare : breakdown.currentFare
                        ) * passengers
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={flight.availableSeats < passengers}
                  onClick={handleContinue}
                  className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <span>
                    {flight.availableSeats < passengers
                      ? "Insufficient Seats"
                      : "Continue to Passenger Details"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </FlightsTabShell>
  );
}
