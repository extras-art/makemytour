"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import TravelServiceBar from "@/components/layout/TravelServiceBar";
import FlightSearchPanel from "./FlightSearchPanel";

const FEATURED_DESTINATIONS = [
  { city: "New Delhi", code: "DEL", tagline: "Capital heritage & culture", tag: "Popular" },
  { city: "Mumbai", code: "BOM", tagline: "Coastal metropolis & business hub", tag: "Trending" },
  { city: "Bengaluru", code: "BLR", tagline: "Garden city & tech capital", tag: "Frequent" },
  { city: "Goa", code: "GOI", tagline: "Beaches, sunsets & relaxation", tag: "Getaway" },
];

export default function FlightSearchHero() {
  return (
    <div>
      {/* Hero Banner with Travel Services & Functional Flight Search */}
      <section className="bg-gradient-to-b from-slate-900 to-slate-800 py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-5">
          <div className="text-white max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Plan Your Journey with MakeMyTour
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1">
              Search flights across India or check live departures, delays, and estimated arrival times.
            </p>
          </div>

          <TravelServiceBar />
          <FlightSearchPanel />
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Featured Travel Destinations</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Popular domestic routes connected with live flight status tracking.
            </p>
          </div>
          <Link
            href="/flights/status"
            className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
          >
            Flight Status <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURED_DESTINATIONS.map((dest) => (
            <div
              key={dest.code}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold">
                  {dest.tag}
                </span>
                <span className="text-xs font-bold text-slate-400">{dest.code}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{dest.city}</h3>
              <p className="text-xs text-slate-500 mt-1">{dest.tagline}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
