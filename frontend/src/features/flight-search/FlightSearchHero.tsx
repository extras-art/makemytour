"use client";

import React from "react";
import TravelServiceBar from "@/components/layout/TravelServiceBar";
import FlightSearchPanel from "./FlightSearchPanel";

export default function FlightSearchHero() {
  return (
    <section className="bg-gradient-to-b from-slate-900 to-slate-800 py-7 sm:py-9 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="text-white max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Plan Your Journey with MakeMyTour
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            Search flights across India or check live departures, delays, and
            estimated arrival times.
          </p>
        </div>

        <TravelServiceBar />
        <FlightSearchPanel />
      </div>
    </section>
  );
}
