"use client";

import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plane, Clock, AlertTriangle, XCircle, Eye, Trash2 } from "lucide-react";
import { RootState } from "@/store/store";
import { removeTrackedFlight } from "@/store/flightTrackerSlice";
import { untrackFlightApi } from "@/services/flightStatusService";
import { formatDuration, formatTime, getStatusBadgeConfig } from "@/lib/formatters";
import { FlightStatusDto } from "@/types";

interface Props {
  flight: FlightStatusDto;
  onViewDetails: (flight: FlightStatusDto) => void;
  onRemoved: (flightNumber: string) => void;
}

export default function TrackedFlightCard({ flight, onViewDetails, onRemoved }: Props) {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const badge = getStatusBadgeConfig(flight.status);
  const isDelayed = flight.status === "DELAYED" || flight.delayMinutes > 0;
  const isCancelled = flight.status === "CANCELLED";
  const isLanded = flight.status === "LANDED";

  const handleRemove = async () => {
    try {
      if (user) {
        await untrackFlightApi(flight.flightNumber);
      }
    } catch {
      // ignore
    }
    dispatch(removeTrackedFlight(flight.flightNumber));
    onRemoved(flight.flightNumber);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg shrink-0">
              <Plane className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">{flight.flightNumber}</h3>
                <span className="text-xs text-slate-500 truncate">{flight.airline}</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {flight.originCity} ({flight.originCode}) → {flight.destinationCity} ({flight.destinationCode})
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${badge.bg}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
            <span>{flight.statusDisplay}</span>
          </span>
        </div>

        {isDelayed && flight.delayReason && (
          <div className="mt-3 p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Delayed {formatDuration(flight.delayMinutes)}:</strong> {flight.delayReason}
            </span>
          </div>
        )}

        {isCancelled && (
          <div className="mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-800">
            <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>
              <strong>Cancelled:</strong> {flight.cancellationReason || "Operational reasons."}
            </span>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <p className="text-[11px] text-slate-500 font-medium">Departure</p>
            {isCancelled ? (
              <p className="text-sm font-semibold text-red-600 mt-0.5">Cancelled</p>
            ) : (
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span
                  className={`text-sm font-bold ${
                    isDelayed && flight.revisedDeparture !== flight.scheduledDeparture
                      ? "line-through text-slate-400"
                      : "text-slate-900"
                  }`}
                >
                  {formatTime(flight.scheduledDeparture)}
                </span>
                {isDelayed && flight.revisedDeparture && (
                  <span className="text-sm font-bold text-amber-700">
                    {formatTime(flight.revisedDeparture)}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <p className="text-[11px] text-slate-500 font-medium">
              {isLanded ? "Actual Arrival" : "Estimated Arrival"}
            </p>
            {isCancelled ? (
              <p className="text-sm font-semibold text-red-600 mt-0.5">--:--</p>
            ) : (
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-sm font-bold text-slate-900">
                  {formatTime(
                    isLanded ? flight.actualArrival || flight.estimatedArrival : flight.estimatedArrival
                  )}
                </span>
                {isDelayed && flight.scheduledArrival !== flight.estimatedArrival && (
                  <span className="text-[11px] text-slate-400 line-through">
                    {formatTime(flight.scheduledArrival)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Updated {formatTime(flight.lastUpdatedAt)}
          </span>
          <span>
            {flight.terminal} • {flight.gate}
          </span>
        </div>
      </div>

      <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onViewDetails(flight)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-xs font-semibold text-blue-600"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View Details</span>
        </button>
        <button
          type="button"
          onClick={handleRemove}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Remove</span>
        </button>
      </div>
    </div>
  );
}
