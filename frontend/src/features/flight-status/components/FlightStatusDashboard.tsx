"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  Plane,
  Search,
  RefreshCw,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { RootState } from "@/store/store";
import { upsertFlightStatuses, upsertSingleStatus } from "@/store/flightTrackerSlice";
import { resetDemoSimulator, searchFlightByNumber } from "@/services/flightStatusService";
import { useFlightStatusPoller } from "@/features/flight-status/hooks/useFlightStatusPoller";
import FlightStatusDetailCard from "@/features/flight-status/components/FlightStatusDetailCard";
import TrackedFlightCard from "@/features/flight-status/components/TrackedFlightCard";
import NotificationCenter from "@/features/notifications/NotificationCenter";
import { FlightStatusDto } from "@/types";

const DEMO_FLIGHTS = ["AI101", "6E301", "UK801", "SG405", "AI202"];

export default function FlightStatusDashboard() {
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const isAdmin = user?.role === "ROLE_ADMIN";
  const trackedNumbers = useSelector((s: RootState) => s.flightTracker.trackedNumbers);
  const statuses = useSelector((s: RootState) => s.flightTracker.statuses);
  const loading = useSelector((s: RootState) => s.flightTracker.loading);

  const { refetch, isPollingActive } = useFlightStatusPoller(10000);

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedNumber, setSelectedNumber] = useState<string | null>(null);
  const [searchedFlight, setSearchedFlight] = useState<FlightStatusDto | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; type: "success" | "info" | "error" } | null>(null);
  const [resetting, setResetting] = useState(false);

  const handleSearch = async (override?: string) => {
    const target = (override ?? query).trim();
    if (!target) {
      setSearchError("Please enter a flight number (e.g., AI101, 6E301, UK801).");
      return;
    }
    if (override) setQuery(override);
    setSearching(true);
    setSearchError(null);
    setFeedback(null);

    try {
      const res = await searchFlightByNumber(target);
      setSearchedFlight(res);
      setSelectedNumber(res.flightNumber);
      dispatch(upsertSingleStatus(res));
    } catch (err: any) {
      setSearchError(
        err?.response?.data?.message || `Flight "${target.toUpperCase()}" was not found.`
      );
      setSearchedFlight(null);
      setSelectedNumber(null);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    const fnParam = searchParams?.get("flightNumber");
    if (fnParam) {
      handleSearch(fnParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const activeDetail = useMemo(() => {
    const key = (selectedNumber || searchedFlight?.flightNumber || "").toUpperCase();
    if (key && statuses[key]) return statuses[key];
    return searchedFlight;
  }, [selectedNumber, searchedFlight, statuses]);

  const trackedList = useMemo(() => {
    return trackedNumbers
      .map((fn) => statuses[fn.toUpperCase()])
      .filter((f): f is FlightStatusDto => Boolean(f));
  }, [trackedNumbers, statuses]);

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      const list = await resetDemoSimulator();
      dispatch(upsertFlightStatuses(list));
      setFeedback({ text: "Demo flights reset to initial scenarios.", type: "info" });
    } catch (err: any) {
      setFeedback({
        text: err?.response?.data?.message || "Failed to reset demo scenarios.",
        type: "error",
      });
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-100 shrink-0 mt-0.5">
            <Plane className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Track Your Flight
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Stay updated with flight departures, delays, boarding and arrival information.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-center">
          {isPollingActive && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Live Polling (10s)
            </span>
          )}

          <button
            type="button"
            onClick={() => refetch()}
            disabled={loading || trackedNumbers.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
            <span>Refresh</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={handleResetDemo}
              disabled={resetting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${resetting ? "animate-spin" : ""}`} />
              <span>Reset Demo</span>
            </button>
          )}

          <NotificationCenter />
        </div>
      </div>

      {/* Search Card */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (searchError) setSearchError(null);
              }}
              placeholder="Enter flight number (e.g., AI101, 6E301, UK801, SG405, AI202)"
              className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
              aria-label="Flight Number"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="h-11 px-7 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors disabled:opacity-60 shrink-0"
          >
            {searching ? "Searching..." : "Search"}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Demo flights:</span>
          {DEMO_FLIGHTS.map((fn) => (
            <button
              key={fn}
              type="button"
              onClick={() => handleSearch(fn)}
              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-semibold border border-slate-200 transition-colors"
            >
              {fn}
            </button>
          ))}
        </div>

        {searchError && (
          <div className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-center gap-2.5 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{searchError}</span>
          </div>
        )}

        {feedback && (
          <div
            className={`mt-4 p-3.5 rounded-lg border flex items-center gap-2.5 text-sm ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : feedback.type === "error"
                ? "bg-red-50 border-red-200 text-red-700"
                : "bg-blue-50 border-blue-200 text-blue-800"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}
      </section>

      {/* Detailed Flight Card */}
      {activeDetail && (
        <section aria-label="Flight Details">
          <FlightStatusDetailCard
            flight={activeDetail}
            onFeedback={(text, type) => setFeedback({ text, type })}
          />
        </section>
      )}

      {/* My Tracked Flights */}
      <section id="tracked">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">My Tracked Flights</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Track multiple flights simultaneously with real-time schedule and arrival updates.
            </p>
          </div>
          {trackedList.length > 0 && (
            <span className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3 py-1 rounded-full">
              {trackedList.length} {trackedList.length === 1 ? "Flight" : "Flights"} Tracked
            </span>
          )}
        </div>

        {trackedList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {trackedList.map((f) => (
              <TrackedFlightCard
                key={f.flightNumber}
                flight={f}
                onViewDetails={(flight) => {
                  setSearchedFlight(flight);
                  setSelectedNumber(flight.flightNumber);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                onRemoved={(fn) =>
                  setFeedback({ text: `Flight ${fn} removed from tracking.`, type: "info" })
                }
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center max-w-lg mx-auto shadow-sm">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Plane className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              You haven&apos;t tracked any flights yet.
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Search for a flight above to start tracking live status and arrival updates.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
