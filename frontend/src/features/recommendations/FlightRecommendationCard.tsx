"use client";

import React from "react";
import Link from "next/link";
import { Plane, Clock, ArrowRight } from "lucide-react";
import { RecommendedFlightDto } from "@/types";
import { formatDuration, formatTime } from "@/lib/formatters";

interface FlightRecommendationCardProps {
  flight: RecommendedFlightDto;
}

export default function FlightRecommendationCard({
  flight,
}: FlightRecommendationCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-3">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
            <Plane className="w-3.5 h-3.5" />
            {flight.airline}
          </span>
          <span className="text-xs font-mono font-semibold text-slate-500">
            {flight.flightNumber}
          </span>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <p className="text-base font-extrabold text-slate-900">
              {flight.originCode}
            </p>
            <p className="text-[11px] text-slate-500">{flight.originCity}</p>
            <p className="text-xs font-semibold text-slate-700 mt-0.5">
              {formatTime(flight.scheduledDeparture)}
            </p>
          </div>

          <div className="text-center px-2">
            <p className="text-[11px] text-slate-400 flex items-center gap-1 justify-center">
              <Clock className="w-3 h-3" />
              {formatDuration(flight.durationMinutes)}
            </p>
            <div className="w-16 h-px bg-slate-300 my-1 mx-auto" />
            <p className="text-[10px] text-slate-400">Non-stop</p>
          </div>

          <div className="text-right">
            <p className="text-base font-extrabold text-slate-900">
              {flight.destinationCode}
            </p>
            <p className="text-[11px] text-slate-500">
              {flight.destinationCity}
            </p>
            <p className="text-xs font-semibold text-slate-700 mt-0.5">
              {formatTime(flight.scheduledArrival)}
            </p>
          </div>
        </div>
      </div>

      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          <p className="text-lg font-extrabold text-slate-900">
            ₹{Math.round(Number(flight.fare)).toLocaleString("en-IN")}
          </p>
          <p className="text-[10px] text-slate-400">
            {flight.availableSeats} seats left
          </p>
        </div>

        <Link
          href={`/flights/details/${flight.id}`}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
        >
          View Flight
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
