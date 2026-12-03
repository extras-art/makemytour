"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  Calendar,
  Users,
  Briefcase,
  Radio,
  Plane,
  AlertCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import {
  fetchAvailableAirports,
  searchFlightInventory,
} from "@/services/flightSearchService";
import { AirportOption, FlightSearchResultDto } from "@/types";
import { formatDuration, formatTime, getStatusBadgeConfig } from "@/lib/formatters";
import { subscribeSse } from "@/lib/sseClient";
import CityAirportSelect from "./CityAirportSelect";

type SortKey = "price" | "departure" | "duration";

const CABIN_OPTIONS = [
  { value: "ECONOMY", label: "Economy" },
  { value: "PREMIUM_ECONOMY", label: "Premium Economy" },
  { value: "BUSINESS", label: "Business" },
  { value: "FIRST_CLASS", label: "First Class" },
];

export default function FlightSearchPanel() {
  const tomorrowIso = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  })();
  const returnDefaultIso = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split("T")[0];
  })();

  const [airports, setAirports] = useState<AirportOption[]>([]);
  const [tripType, setTripType] = useState<"oneway" | "roundtrip">("oneway");
  const [fromCity, setFromCity] = useState("Mumbai");
  const [toCity, setToCity] = useState("Delhi");
  const [departureDate, setDepartureDate] = useState(tomorrowIso);
  const [returnDate, setReturnDate] = useState(returnDefaultIso);
  const [travellers, setTravellers] = useState<number>(1);
  const [cabinClass, setCabinClass] = useState("ECONOMY");
  const [sortBy, setSortBy] = useState<SortKey>("price");

  const [outboundResults, setOutboundResults] = useState<FlightSearchResultDto[]>([]);
  const [returnResults, setReturnResults] = useState<FlightSearchResultDto[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchSeqRef = useRef(0);

  useEffect(() => {
    fetchAvailableAirports()
      .then(setAirports)
      .catch(() => {
        // ignore; user can still type/search
      });
  }, []);

  const handleSwap = () => {
    setFromCity(toCity);
    setToCity(fromCity);
    setError(null);
  };

  const executeSearch = useCallback(async (overrideSort?: SortKey, silent = false) => {
    setError(null);
    const activeSort = overrideSort ?? sortBy;

    if (!fromCity.trim() || !toCity.trim()) {
      setError("Please select both origin and destination cities.");
      return;
    }
    if (fromCity.trim().toLowerCase() === toCity.trim().toLowerCase()) {
      setError("Origin and destination cannot be the same.");
      return;
    }
    if (!departureDate) {
      setError("Please select a departure date.");
      return;
    }
    if (tripType === "roundtrip") {
      if (!returnDate) {
        setError("Please select a return date for a round trip.");
        return;
      }
      if (returnDate < departureDate) {
        setError("Return date cannot be earlier than departure date.");
        return;
      }
    }
    if (isNaN(travellers) || travellers < 1 || travellers > 9) {
      setError("Number of travellers must be between 1 and 9.");
      return;
    }

    const seq = ++searchSeqRef.current;
    if (!silent) setLoading(true);
    try {
      const outbound = await searchFlightInventory({
        origin: fromCity.trim(),
        destination: toCity.trim(),
        departureDate,
        passengers: travellers,
        cabinClass,
        sortBy: activeSort,
        sortDir: "asc",
      });
      if (seq !== searchSeqRef.current) return;
      setOutboundResults(outbound);

      if (tripType === "roundtrip") {
        const inbound = await searchFlightInventory({
          origin: toCity.trim(),
          destination: fromCity.trim(),
          departureDate: returnDate,
          passengers: travellers,
          cabinClass,
          sortBy: activeSort,
          sortDir: "asc",
        });
        if (seq !== searchSeqRef.current) return;
        setReturnResults(inbound);
      } else {
        setReturnResults([]);
      }
      setHasSearched(true);
    } catch (err: any) {
      if (seq !== searchSeqRef.current) return;
      setError(
        err?.response?.data?.message ||
          "Unable to search flights right now. Please check your backend connection."
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, [sortBy, fromCity, toCity, departureDate, tripType, returnDate, travellers, cabinClass]);

  const executeSearchRef = useRef(executeSearch);
  useEffect(() => {
    executeSearchRef.current = executeSearch;
  }, [executeSearch]);

  useEffect(() => {
    if (!hasSearched) return;
    const unsubscribe = subscribeSse({
      path: "/api/pricing/events",
      onEvent: (eventName) => {
        if (eventName === "PRICING_UPDATED") {
          executeSearchRef.current(undefined, true);
        }
      },
      onReconnect: () => {
        executeSearchRef.current(undefined, true);
      },
    });
    return unsubscribe;
  }, [hasSearched]);

  const handleSortChange = (nextSort: SortKey) => {
    setSortBy(nextSort);
    if (hasSearched) {
      executeSearch(nextSort);
    }
  };

  const renderResultCard = (flight: FlightSearchResultDto) => {
    const badge = getStatusBadgeConfig(flight.status);
    return (
      <div
        key={`${flight.id}-${flight.cabinClass}`}
        className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5 min-w-[180px]">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <Plane className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">{flight.airline}</p>
            <p className="text-xs text-slate-500 font-medium">{flight.flightNumber}</p>
          </div>
        </div>

        <div className="flex items-center gap-6 flex-1 justify-between sm:justify-center">
          <div>
            <p className="text-base font-bold text-slate-900">{formatTime(flight.scheduledDeparture)}</p>
            <p className="text-xs font-semibold text-slate-600">
              {flight.originCity} ({flight.originCode})
            </p>
          </div>

          <div className="text-center px-3">
            <p className="text-[11px] font-medium text-slate-500 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDuration(flight.durationMinutes)}
            </p>
            <div className="w-20 h-0.5 bg-slate-200 my-1.5 mx-auto" />
            <p className="text-[10px] text-slate-400">Non-stop</p>
          </div>

          <div className="text-right">
            <p className="text-base font-bold text-slate-900">{formatTime(flight.scheduledArrival)}</p>
            <p className="text-xs font-semibold text-slate-600">
              {flight.destinationCity} ({flight.destinationCode})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
          <div className="flex flex-col items-start lg:items-end gap-1">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.bg}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
              <span>{flight.statusDisplay}</span>
            </span>
            <span className="text-[11px] text-slate-500">
              {flight.availableSeats} seats left
            </span>
          </div>

          <div className="text-right min-w-[110px]">
            {flight.originalFare && Number(flight.originalFare) !== Number(flight.price) && (
              <p className="text-[11px] text-slate-400 line-through">
                ₹{Number(flight.originalFare).toLocaleString("en-IN")}
              </p>
            )}
            <p className="text-lg font-extrabold text-slate-900">
              ₹{Number(flight.price).toLocaleString("en-IN")}
            </p>
            {flight.priceChangePercent !== 0 ? (
              <p
                className={`text-[10px] font-semibold ${
                  flight.priceChangePercent > 0 ? "text-amber-700" : "text-emerald-700"
                }`}
              >
                {flight.priceChangePercent > 0
                  ? `+${flight.priceChangePercent}% dynamic`
                  : `${flight.priceChangePercent}% off`}
              </p>
            ) : (
              <p className="text-[10px] text-slate-400">per traveller</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/flights/details/${flight.id}?cabinClass=${encodeURIComponent(
                flight.cabinClass
              )}&passengers=${travellers}`}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href={`/flights/status?flightNumber=${encodeURIComponent(flight.flightNumber)}`}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap"
            >
              <span>Status</span>
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        {/* Trip Type */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="radio"
                name="tripType"
                checked={tripType === "oneway"}
                onChange={() => setTripType("oneway")}
                className="accent-blue-600"
              />
              <span>One Way</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="radio"
                name="tripType"
                checked={tripType === "roundtrip"}
                onChange={() => setTripType("roundtrip")}
                className="accent-blue-600"
              />
              <span>Round Trip</span>
            </label>
          </div>

          <span className="text-xs text-slate-500">
            Search domestic flights across India
          </span>
        </div>

        {/* Search Fields */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeSearch();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
            <div className="md:col-span-3">
              <CityAirportSelect
                label="From"
                value={fromCity}
                options={airports}
                onChange={setFromCity}
              />
            </div>

            <div className="md:col-span-1 flex items-center justify-center">
              <button
                type="button"
                onClick={handleSwap}
                title="Swap origin and destination"
                aria-label="Swap origin and destination"
                className="p-2.5 rounded-full border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-300 text-blue-600 shadow-sm transition-colors"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            <div className="md:col-span-3">
              <CityAirportSelect
                label="To"
                value={toCity}
                options={airports}
                onChange={setToCity}
              />
            </div>

            <div className={tripType === "roundtrip" ? "md:col-span-2" : "md:col-span-2"}>
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 h-full">
                <label className="text-[11px] font-semibold uppercase text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Departure
                </label>
                <input
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="w-full bg-transparent text-xs font-bold text-slate-900 focus:outline-none mt-2"
                />
              </div>
            </div>

            {tripType === "roundtrip" && (
              <div className="md:col-span-2">
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 h-full">
                  <label className="text-[11px] font-semibold uppercase text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Return
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    min={departureDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-slate-900 focus:outline-none mt-2"
                  />
                </div>
              </div>
            )}

            <div className={tripType === "roundtrip" ? "md:col-span-1" : "md:col-span-3"}>
              <div className="grid grid-cols-2 gap-2 h-full">
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60">
                  <label className="text-[10px] font-semibold uppercase text-slate-400 flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    Travellers
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={9}
                    value={travellers}
                    onChange={(e) => setTravellers(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none mt-1.5"
                  />
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60">
                  <label className="text-[10px] font-semibold uppercase text-slate-400 flex items-center gap-1">
                    <Briefcase className="w-3 h-3" />
                    Class
                  </label>
                  <select
                    value={cabinClass}
                    onChange={(e) => setCabinClass(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-slate-900 focus:outline-none mt-1.5"
                  >
                    {CABIN_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link
              href="/flights/status"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/60 text-xs font-semibold text-slate-800 hover:text-blue-700 shadow-sm transition-colors"
            >
              <Radio className="w-4 h-4 text-blue-600" />
              <span>Flight Status</span>
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm tracking-wide shadow-sm transition-colors disabled:opacity-60"
            >
              {loading ? "SEARCHING..." : "SEARCH FLIGHTS"}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Results Section */}
      {hasSearched && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {fromCity} → {toCity}
              </h3>
              <p className="text-xs text-slate-500">
                {outboundResults.length}{" "}
                {outboundResults.length === 1 ? "flight" : "flights"} found for {departureDate}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Sort by:</span>
              {(
                [
                  { key: "price", label: "Cheapest" },
                  { key: "departure", label: "Earliest Departure" },
                  { key: "duration", label: "Shortest Duration" },
                ] as { key: SortKey; label: string }[]
              ).map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => handleSortChange(s.key)}
                  className={`px-3 py-1.5 rounded-lg font-semibold border transition-colors ${
                    sortBy === s.key
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {outboundResults.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
              <p className="text-sm font-bold text-slate-900">No flights found</p>
              <p className="text-xs text-slate-500 mt-1">
                Try another departure date or route (e.g., Mumbai → Delhi tomorrow).
              </p>
            </div>
          ) : (
            <div className="space-y-3">{outboundResults.map(renderResultCard)}</div>
          )}

          {tripType === "roundtrip" && (
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Return: {toCity} → {fromCity}
                </h3>
                <p className="text-xs text-slate-500">
                  {returnResults.length}{" "}
                  {returnResults.length === 1 ? "flight" : "flights"} found for {returnDate}
                </p>
              </div>
              {returnResults.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
                  <p className="text-sm font-bold text-slate-900">No return flights found</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Try adjusting your return date.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">{returnResults.map(renderResultCard)}</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
