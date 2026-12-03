"use client";

import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Plane,
  Building2,
  Calendar,
  Clock,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Plus,
  Check,
  RotateCw,
  Shield,
} from "lucide-react";
import { RootState } from "@/store/store";
import {
  addTrackedFlight,
  removeTrackedFlight,
  upsertSingleStatus,
} from "@/store/flightTrackerSlice";
import { setAuthModalOpen } from "@/store/authSlice";
import {
  advanceFlightSimulator,
  fetchNotifications,
  trackFlightApi,
  triggerFlightScenarioSimulator,
  untrackFlightApi,
} from "@/services/flightStatusService";
import { setNotificationsFromServer } from "@/store/flightTrackerSlice";
import { formatDate, formatDuration, formatTime, getStatusBadgeConfig } from "@/lib/formatters";
import { FlightStatusDto, FlightStatusEnum } from "@/types";
import FlightTimeline from "./FlightTimeline";

interface Props {
  flight: FlightStatusDto;
  onFeedback: (msg: string, type: "success" | "info" | "error") => void;
}

export default function FlightStatusDetailCard({ flight, onFeedback }: Props) {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const trackedNumbers = useSelector((s: RootState) => s.flightTracker.trackedNumbers);
  const isAdmin = user?.role === "ROLE_ADMIN";

  const [trackingBusy, setTrackingBusy] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const isTracked = trackedNumbers.includes(flight.flightNumber.toUpperCase());
  const isDelayed = flight.status === "DELAYED" || flight.delayMinutes > 0;
  const isCancelled = flight.status === "CANCELLED";
  const isLanded = flight.status === "LANDED";
  const badge = getStatusBadgeConfig(flight.status);

  const handleTrack = async () => {
    if (isTracked) {
      onFeedback(`Flight ${flight.flightNumber} is already in My Tracked Flights.`, "info");
      return;
    }
    setTrackingBusy(true);
    try {
      if (user) {
        const saved = await trackFlightApi(flight.flightNumber);
        dispatch(addTrackedFlight(saved));
      } else {
        dispatch(addTrackedFlight(flight));
      }
      onFeedback(`Flight ${flight.flightNumber} added to My Tracked Flights.`, "success");
    } catch (err: any) {
      onFeedback(
        err?.response?.data?.message || `Flight ${flight.flightNumber} is already tracked.`,
        "info"
      );
    } finally {
      setTrackingBusy(false);
    }
  };

  const handleUntrack = async () => {
    setTrackingBusy(true);
    try {
      if (user) {
        await untrackFlightApi(flight.flightNumber);
      }
      dispatch(removeTrackedFlight(flight.flightNumber));
      onFeedback(`Flight ${flight.flightNumber} removed from tracking.`, "info");
    } catch {
      dispatch(removeTrackedFlight(flight.flightNumber));
    } finally {
      setTrackingBusy(false);
    }
  };

  const runSimulator = async (fn: () => Promise<FlightStatusDto>) => {
    setSimulating(true);
    try {
      const updated = await fn();
      dispatch(upsertSingleStatus(updated));
      if (user) {
        const notifs = await fetchNotifications();
        dispatch(setNotificationsFromServer(notifs));
      }
      onFeedback(`Updated ${updated.flightNumber} to ${updated.statusDisplay}.`, "success");
    } catch (err: any) {
      onFeedback(err?.response?.data?.message || "Simulator action failed.", "error");
    } finally {
      setSimulating(false);
    }
  };

  const etaDiffLabel = (() => {
    if (isCancelled || !flight.scheduledArrival || !flight.estimatedArrival) return null;
    const diffMin = Math.round(
      (new Date(flight.estimatedArrival).getTime() - new Date(flight.scheduledArrival).getTime()) / 60000
    );
    if (diffMin === 0) return "On schedule";
    return diffMin > 0
      ? `+${formatDuration(diffMin)} from schedule`
      : `-${formatDuration(Math.abs(diffMin))} early`;
  })();

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
              <Plane className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900">{flight.flightNumber}</h2>
                <span className="text-sm font-medium text-slate-600">{flight.airline}</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.bg}`}
                >
                  <span className={`w-2 h-2 rounded-full ${badge.dot}`} />
                  <span>{flight.statusDisplay}</span>
                </span>
              </div>

              <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 flex-wrap">
                {flight.terminal && (
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    Terminal {flight.terminal}
                  </span>
                )}
                {flight.gate && (
                  <>
                    <span>•</span>
                    <span className="font-medium text-slate-700">{flight.gate}</span>
                  </>
                )}
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDate(flight.scheduledDeparture)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            {isTracked ? (
              <>
                <button
                  type="button"
                  onClick={handleTrack}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-500 bg-emerald-50 text-emerald-700 text-xs font-semibold"
                >
                  <Check className="w-4 h-4" />
                  <span>Already Tracking</span>
                </button>
                <button
                  type="button"
                  disabled={trackingBusy}
                  onClick={handleUntrack}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={trackingBusy}
                onClick={handleTrack}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add to My Tracked Flights</span>
              </button>
            )}
          </div>
        </div>

        {isDelayed && (
          <div className="mt-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-sm text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Delayed by {formatDuration(flight.delayMinutes)}</p>
              {flight.delayReason && (
                <p className="text-xs text-amber-800 mt-0.5">Reason: {flight.delayReason}</p>
              )}
            </div>
          </div>
        )}

        {isCancelled && (
          <div className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-900">
            <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Flight Cancelled</p>
              <p className="text-xs text-red-800 mt-0.5">
                Reason: {flight.cancellationReason || "Operational reasons."}
              </p>
            </div>
          </div>
        )}

        {flight.status === "BOARDING" && (
          <div className="mt-4 p-3.5 rounded-lg bg-blue-50 border border-blue-200 flex items-center gap-2.5 text-sm text-blue-900">
            <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
            <p className="font-medium">
              Boarding is now in progress at {flight.gate} ({flight.terminal}).
            </p>
          </div>
        )}
      </div>

      {/* Route & Schedule */}
      <div className="p-6 bg-slate-50/60 border-b border-slate-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">From</p>
            <p className="text-lg font-bold text-slate-900 mt-0.5">
              {flight.originCity}{" "}
              <span className="text-sm font-semibold text-slate-500">({flight.originCode})</span>
            </p>
            <div className="mt-2 space-y-0.5 text-xs">
              <p className="text-slate-500">
                Scheduled departure:{" "}
                <span className="font-semibold text-slate-800">
                  {formatTime(flight.scheduledDeparture)}
                </span>
              </p>
              {!isCancelled &&
                flight.revisedDeparture &&
                flight.revisedDeparture !== flight.scheduledDeparture && (
                  <p className="text-amber-700 font-semibold">
                    Revised departure: {formatTime(flight.revisedDeparture)}
                  </p>
                )}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="w-full flex items-center gap-2">
              <div className="h-1 flex-1 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    isCancelled ? "bg-red-400" : isDelayed ? "bg-amber-500" : "bg-blue-600"
                  }`}
                  style={{ width: `${isCancelled ? 0 : flight.progressPercentage}%` }}
                />
              </div>
              <Plane className="w-4 h-4 text-blue-600 shrink-0" />
              <div className="h-1 flex-1 bg-slate-200 rounded-full" />
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-medium">
              {isCancelled
                ? "Cancelled"
                : isLanded
                ? flight.baggageBelt
                  ? `Landed • ${flight.baggageBelt}`
                  : "Arrived"
                : `${flight.progressPercentage}% Journey Completed`}
            </p>
          </div>

          <div className="md:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">To</p>
            <p className="text-lg font-bold text-slate-900 mt-0.5">
              {flight.destinationCity}{" "}
              <span className="text-sm font-semibold text-slate-500">({flight.destinationCode})</span>
            </p>
            <div className="mt-2 space-y-0.5 text-xs">
              <p className="text-slate-500">
                Scheduled arrival:{" "}
                <span className="font-semibold text-slate-800">
                  {formatTime(flight.scheduledArrival)}
                </span>
              </p>
              {!isCancelled && (
                <p className={`font-semibold ${isDelayed ? "text-amber-700" : "text-blue-700"}`}>
                  {isLanded ? "Actual arrival" : "Estimated arrival"}:{" "}
                  {formatTime(isLanded ? flight.actualArrival || flight.estimatedArrival : flight.estimatedArrival)}
                  {etaDiffLabel && !isLanded && (
                    <span className="ml-1.5 text-[11px] font-normal text-slate-500">
                      ({etaDiffLabel})
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="p-6 border-b border-slate-100">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
          Flight Status Timeline
        </h3>
        <FlightTimeline status={flight.status} />
      </div>

      {/* Footer & Admin Simulator Controls */}
      <div className="px-6 py-4 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          Last updated: {formatTime(flight.lastUpdatedAt)}
        </span>

        {isAdmin ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={simulating || isLanded || isCancelled}
              onClick={() => runSimulator(() => advanceFlightSimulator(flight.flightNumber))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 disabled:opacity-50"
            >
              <RotateCw className={`w-3.5 h-3.5 ${simulating ? "animate-spin" : ""}`} />
              <span>Advance Stage</span>
            </button>
            <button
              type="button"
              disabled={simulating}
              onClick={() =>
                runSimulator(() =>
                  triggerFlightScenarioSimulator(flight.flightNumber, {
                    status: "DELAYED",
                    delayMinutes: 60,
                    reason: "Adverse weather conditions.",
                  })
                )
              }
              className="px-3 py-1.5 rounded-lg border border-amber-200 bg-white hover:bg-amber-50 text-xs font-medium text-amber-800"
            >
              Simulate 1h Delay
            </button>
            <button
              type="button"
              disabled={simulating}
              onClick={() =>
                runSimulator(() =>
                  triggerFlightScenarioSimulator(flight.flightNumber, { status: "BOARDING" })
                )
              }
              className="px-3 py-1.5 rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-xs font-medium text-blue-700"
            >
              Trigger Boarding
            </button>
            <button
              type="button"
              disabled={simulating}
              onClick={() =>
                runSimulator(() =>
                  triggerFlightScenarioSimulator(flight.flightNumber, {
                    status: "IN_AIR",
                    etaOffsetMinutes: 20,
                  })
                )
              }
              className="px-3 py-1.5 rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-xs font-medium text-blue-700"
            >
              Update ETA (+20m)
            </button>
            <button
              type="button"
              disabled={simulating}
              onClick={() =>
                runSimulator(() =>
                  triggerFlightScenarioSimulator(flight.flightNumber, {
                    status: "CANCELLED",
                    reason: "Operational reasons.",
                  })
                )
              }
              className="px-3 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-xs font-medium text-red-700"
            >
              Simulate Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => dispatch(setAuthModalOpen(true))}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Sign in as Admin to run simulator controls</span>
          </button>
        )}
      </div>
    </div>
  );
}
